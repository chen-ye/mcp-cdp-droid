import { z } from 'zod';
import * as chrome from '../lib/chrome.js';

export const listTabsSchema = z.object({});

/**
 * Handler for the list_tabs tool.
 * @returns {Promise<Object>} The MCP tool response.
 */
export async function listTabsHandler(_args: z.infer<typeof listTabsSchema>) {
  let client;
  try {
    client = await chrome.connectToChrome();
    const targets = await client.List();
    // Filter for actual browser tabs (type 'page')
    const tabs = targets
      .filter((target: any) => target.type === 'page')
      .map((target: any) => ({
        id: target.id,
        title: target.title,
        url: target.url,
      }));

    return {
      content: [{ type: 'text', text: JSON.stringify(tabs, null, 2) }],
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