import { z } from 'zod';
import CDP from 'chrome-remote-interface';

export const deduplicateTabsSchema = z.object({
  dryRun: z.boolean().default(false).describe('If true, only returns the tabs that would be closed without actually closing them.'),
});

/**
 * Handler for the chrome_deduplicate_tabs tool.
 */
export async function deduplicateTabsHandler(args: z.infer<typeof deduplicateTabsSchema>) {
  try {
    const { dryRun } = args;
    
    // 1. Fetch current tabs
    const targets = await CDP.List({ host: '127.0.0.1', port: 9222 });
    const pages = targets.filter((t: any) => t.type === 'page');
    
    const seenUrls = new Set<string>();
    const toClose: Array<{ id: string; title: string; url: string }> = [];
    const kept: Array<{ id: string; title: string; url: string }> = [];

    for (const page of pages) {
      if (seenUrls.has(page.url)) {
        toClose.push({ id: page.id, title: page.title, url: page.url });
      } else {
        seenUrls.add(page.url);
        kept.push({ id: page.id, title: page.title, url: page.url });
      }
    }

    const results = {
      closedCount: 0,
      toClose,
      keptCount: kept.length,
      dryRun
    };

    if (toClose.length === 0) {
      return {
        content: [{ type: 'text', text: 'No duplicate tabs found.' }],
        structuredContent: results
      };
    }

    if (dryRun) {
      let text = `# Deduplication Dry Run\n\nFound ${toClose.length} duplicate tabs to close:\n\n`;
      text += toClose.map(t => `- **${t.title}** (${t.url})`).join('\n');
      return {
        content: [{ type: 'text', text }],
        structuredContent: results
      };
    }

    // 2. Close duplicates
    for (const tab of toClose) {
      const response = await fetch(`http://127.0.0.1:9222/json/close/${tab.id}`);
      if (response.ok) {
        results.closedCount++;
      }
    }

    let summaryText = `# Deduplication Complete\n\n`;
    summaryText += `Successfully closed ${results.closedCount} duplicate tabs. ${kept.length} unique tabs remain open.`;
    
    if (results.closedCount < toClose.length) {
      summaryText += `\n\n⚠️ Warning: Failed to close ${toClose.length - results.closedCount} tabs.`;
    }

    return {
      content: [{ type: 'text', text: summaryText }],
      structuredContent: results
    };

  } catch (error: any) {
    return {
      content: [{ type: 'text', text: `Error: ${error.message}` }],
      isError: true,
    };
  }
}
