import { z } from 'zod';
import * as browser from '../lib/browser.ts';

export const createTabSchema = z.object({
  url: z.string().url().describe('The URL to open in the new tab'),
});

/**
 * Handler for the chrome_create_tab tool.
 */
export async function createTabHandler(args: z.infer<typeof createTabSchema>) {
  try {
    const { url } = args;
    // Use HTTP endpoint instead of WebSocket for stability
    const response = await fetch(`http://127.0.0.1:9222/json/new?${encodeURIComponent(url)}`);
    
    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Failed to create tab: ${text}`);
    }

    const target = await response.json() as { id: string };

    const output = {
      id: target.id,
      url: url,
      status: 'created'
    };

    return {
      content: [{ type: 'text', text: `Opened tab ${target.id} with URL ${url}` }],
      structuredContent: output
    };
  } catch (error: any) {
    return {
      content: [{ type: 'text', text: `Error: ${error.message}` }],
      isError: true,
    };
  }
}
