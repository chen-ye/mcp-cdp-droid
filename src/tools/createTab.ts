import { z } from 'zod';
import * as chrome from '../lib/chrome.ts';

export const createTabSchema = z.object({
  url: z.string().url().describe('The URL to open in the new tab'),
});

/**
 * Handler for the chrome_create_tab tool.
 */
export async function createTabHandler(args: z.infer<typeof createTabSchema>) {
  let client;
  try {
    const { url } = args;
    client = await chrome.connectToChrome();
    const target = await client.New({ url });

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
  } finally {
    if (client) {
      await client.close();
    }
  }
}
