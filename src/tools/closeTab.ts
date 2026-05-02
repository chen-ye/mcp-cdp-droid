import { z } from 'zod';
import * as browser from '../lib/browser.ts';

export const closeTabSchema = z.object({
  tabId: z.string().describe('The ID of the tab to close'),
});

/**
 * Handler for the chrome_close_tab tool.
 */
export async function closeTabHandler(args: z.infer<typeof closeTabSchema>) {
  try {
    const { tabId } = args;
    // Use HTTP endpoint instead of WebSocket for stability
    const response = await fetch(`http://127.0.0.1:9222/json/close/${tabId}`);
    
    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Failed to close tab ${tabId}: ${text}`);
    }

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
  }
}
