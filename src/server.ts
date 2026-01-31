import { logger } from './utils/logger.ts';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { listTabsHandler, listTabsSchema } from './tools/listTabs.ts';
import { createTabHandler, createTabSchema } from './tools/createTab.ts';
import { closeTabHandler, closeTabSchema } from './tools/closeTab.ts';
import { Transport } from '@modelcontextprotocol/sdk/shared/transport.js';
import { z } from 'zod';

type Tool = {
  name: string;
  description: string;
  schema: z.ZodObject<any>;
  handler: (args: any) => Promise<any>;
};

/**
 * Main McpServer class for mcp-cdp-droid.
 */
export class McpServer {
  public server: Server;
  public tools: Tool[];

  constructor() {
    this.server = new Server(
      {
        name: 'mcp-cdp-droid',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.tools = [
      {
        name: 'list_tabs',
        description: 'List all open browser tabs on this device',
        schema: listTabsSchema,
        handler: listTabsHandler,
      },
      {
        name: 'create_tab',
        description: 'Open a new tab with a URL',
        schema: createTabSchema,
        handler: createTabHandler,
      },
      {
        name: 'close_tab',
        description: 'Close a specific tab by ID',
        schema: closeTabSchema,
        handler: closeTabHandler,
      },
    ];

    this.setupHandlers();
  }

  private setupHandlers() {
    // List tools handler
    this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: this.tools.map((tool) => ({
        name: tool.name,
        description: tool.description,
        inputSchema: tool.schema.shape,
      })),
    }));

    // Call tool handler
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;
      const tool = this.tools.find((t) => t.name === name);

      if (!tool) {
        throw new Error(`Unknown tool: ${name}`);
      }

      try {
        // Validate arguments
        const validatedArgs = tool.schema.parse(args);
        return await tool.handler(validatedArgs);
      } catch (error: any) {
        return {
          content: [{ type: 'text', text: `Error: ${error.message}` }],
          isError: true,
        };
      }
    });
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