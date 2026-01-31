import { z } from 'zod';
import * as chrome from '../lib/chrome.js';

export const createTabSchema = z.object({
  url: z.string().url().describe('The URL to open in the new tab'),
});

/**
 * Handler for the create_tab tool.
 * @param {Object} args The tool arguments.
 * @returns {Promise<Object>} The MCP tool response.
 */
export async function createTabHandler(args) {
  let client;
  try {
    const { url } = args;
    client = await chrome.connectToChrome();
    const target = await client.New({ url });

    return {
      content: [{ type: 'text', text: `Opened tab ${target.id}` }],
    };
  } catch (error) {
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
