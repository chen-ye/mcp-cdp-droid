import { z } from 'zod';
import * as chrome from '../lib/chrome.ts';

export const closeTabSchema = z.object({
  tabId: z.string().describe('The ID of the tab to close'),
});

/**
 * Handler for the close_tab tool.
 * @param {z.infer<typeof closeTabSchema>} args The tool arguments.
 * @returns {Promise<Object>} The MCP tool response.
 */
export async function closeTabHandler(args: z.infer<typeof closeTabSchema>) {
  let client;
  try {
    const { tabId } = args;
    client = await chrome.connectToChrome();
    await client.Close({ id: tabId });

    return {
      content: [{ type: 'text', text: `Closed tab ${tabId}` }],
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