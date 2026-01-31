import { z } from 'zod';
import * as chrome from '../lib/chrome.ts';

export const listTabsSchema = z.object({
  limit: z.number().int().min(1).max(100).default(50).describe('Maximum number of tabs to return'),
  offset: z.number().int().min(0).default(0).describe('Number of tabs to skip'),
});

/**
 * Handler for the chrome_list_tabs tool.
 */
export async function listTabsHandler(args: z.infer<typeof listTabsSchema>) {
  let client;
  try {
    client = await chrome.connectToChrome();
    const targets = await client.List();
    
    // Filter for actual browser tabs (type 'page')
    const allTabs = targets
      .filter((target: any) => target.type === 'page')
      .map((target: any) => ({
        id: target.id,
        title: target.title,
        url: target.url,
      }));

    const total = allTabs.length;
    const paginatedTabs = allTabs.slice(args.offset, args.offset + args.limit);
    
    const output = {
      total,
      count: paginatedTabs.length,
      offset: args.offset,
      items: paginatedTabs,
      has_more: total > args.offset + paginatedTabs.length,
      next_offset: total > args.offset + paginatedTabs.length ? args.offset + paginatedTabs.length : null
    };

    let textContent = `# Open Tabs (${paginatedTabs.length}/${total})\n\n`;
    if (paginatedTabs.length === 0) {
      textContent += "No tabs found.";
    } else {
      textContent += paginatedTabs.map(t => {
        return '- **' + t.title + '**\n  ID: `' + t.id + '`\n  URL: ' + t.url;
      }).join('\n\n');
    }

    return {
      content: [{ type: 'text', text: textContent }],
      structuredContent: output
    };
  } catch (error: any) {
    return {
      content: [{ type: 'text', text: `Error: ${error.message}` }],
      isError: true,
    };
  } finally {
    if (client) {
      await client.close();
    }
  }
}
