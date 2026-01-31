import { z } from 'zod';
import * as chrome from '../lib/chrome.ts';

export const closeTabSchema = z.object({
  tabId: z.string().describe('The ID of the tab to close'),
});

/**
 * Handler for the chrome_close_tab tool.
 */
export async function closeTabHandler(args: z.infer<typeof closeTabSchema>) {
  let client;
  try {
    const { tabId } = args;
    client = await chrome.connectToChrome();
    await client.Close({ id: tabId });

    const output = {
      id: tabId,
      status: 'closed'
    };

    return {
      content: [{ type: 'text', text: `Closed tab ${tabId}` }],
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
