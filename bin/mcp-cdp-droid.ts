#!/usr/bin/env node
import { Command } from 'commander';
import { logger } from '../src/utils/logger.ts';
import { setup } from '../src/commands/setup.ts';
import { McpServer } from '../src/server.ts';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';

const program = new Command();

program
  .name('mcp-cdp-droid')
  .description('MCP server for controlling Android browsers via CDP')
  .version('1.0.0');

program
  .command('setup')
  .description('Run the interactive setup wizard to connect to an Android browser')
  .action(async () => {
    try {
      await setup();
    } catch (error: any) {
      logger.error(`Setup failed: ${error.message}`);
      process.exit(1);
    }
  });

program
  .command('start')
  .description('Start the MCP server')
  .action(async () => {
    try {
      const server = new McpServer();
      const transport = new StdioServerTransport();
      await server.run(transport);
    } catch (error: any) {
      logger.error(`Failed to start server: ${error.message}`);
      process.exit(1);
    }
  });

program.parse(process.argv);
