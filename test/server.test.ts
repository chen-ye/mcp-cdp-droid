import { describe, it, expect, vi, beforeEach } from 'vitest';
import { McpServer } from '../src/server.ts';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';

// Mock the SDK's McpServer class
vi.mock('@modelcontextprotocol/sdk/server/mcp.js', () => {
  return {
    McpServer: function () {
      return {
        registerTool: vi.fn(),
        connect: vi.fn().mockResolvedValue(undefined),
      };
    },
  };
});

describe('MCP Server Assembly', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should initialize McpServer and register tools', async () => {
    const serverInstance = new McpServer();
    
    // Check if tools were registered
    // Access the mocked instance of SdkMcpServer
    const sdkServer = serverInstance.server;
    
    expect(sdkServer.registerTool).toHaveBeenCalledTimes(4);
    
    // Verify tool names
    const registeredTools = (sdkServer.registerTool as any).mock.calls.map((call: any[]) => call[0]);
    expect(registeredTools).toContain('browser_list_tabs');
    expect(registeredTools).toContain('browser_create_tab');
    expect(registeredTools).toContain('browser_close_tab');
    expect(registeredTools).toContain('browser_deduplicate_tabs');
  });

  it('should connect to transport on run', async () => {
    const serverInstance = new McpServer();
    const transport = new StdioServerTransport();
    
    await serverInstance.run(transport);
    
    expect(serverInstance.server.connect).toHaveBeenCalledWith(transport);
  });
});