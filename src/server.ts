import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { McpServer as SdkMcpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { listTabsHandler, listTabsSchema } from './tools/listTabs.ts';
import { createTabHandler, createTabSchema } from './tools/createTab.ts';
import { closeTabHandler, closeTabSchema } from './tools/closeTab.ts';
import { deduplicateTabsHandler, deduplicateTabsSchema } from './tools/deduplicateTabs.ts';
import type { Transport } from '@modelcontextprotocol/sdk/shared/transport.js';
import { z } from 'zod';
import { logger } from './utils/logger.ts';

/**
 * Main McpServer class for mcp-cdp-droid.
 * Uses the high-level McpServer from the SDK for better type safety and pattern compliance.
 */
export class McpServer {
  public server: SdkMcpServer;

  constructor() {
    this.server = new SdkMcpServer({
      name: 'mcp-cdp-droid',
      version: '1.0.0',
    });

    this.registerTools();
  }

  private registerTools() {
    this.server.registerTool(
      'browser_list_tabs',
      {
        title: 'List Browser Tabs',
        description: 'List all open browser tabs on this device with pagination support.',
        inputSchema: listTabsSchema,
      },
      listTabsHandler
    );

    this.server.registerTool(
      'browser_create_tab',
      {
        title: 'Create Browser Tab',
        description: 'Open a new tab with a specified URL.',
        inputSchema: createTabSchema,
      },
      createTabHandler
    );

    this.server.registerTool(
      'browser_close_tab',
      {
        title: 'Close Browser Tab',
        description: 'Close a specific tab by its ID.',
        inputSchema: closeTabSchema,
      },
      closeTabHandler
    );

    this.server.registerTool(
      'browser_deduplicate_tabs',
      {
        title: 'Deduplicate Browser Tabs',
        description: 'Closes duplicate tabs with the same URL, keeping only the first instance.',
        inputSchema: deduplicateTabsSchema,
      },
      deduplicateTabsHandler
    );
  }

  /**
   * Connects the server to a transport.
   * @param {Transport} transport
   */
  async run(transport: Transport): Promise<void> {
    await this.server.connect(transport);
    logger.error('mcp-cdp-droid server running on Stdio...');
  }
}
