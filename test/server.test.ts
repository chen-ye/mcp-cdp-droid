import { describe, it, expect, vi, beforeEach } from 'vitest';
import { McpServer } from '../src/server.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';

vi.mock('@modelcontextprotocol/sdk/server/index.js', () => {
  return {
    Server: function () {
      return {
        setRequestHandler: vi.fn(),
        connect: vi.fn().mockResolvedValue(),
      };
    },
  };
});

describe('MCP Server Assembly', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should initialize McpServer successfully', async () => {
    const server = new McpServer();
    const transport = new StdioServerTransport();
    await server.run(transport);
    
    expect(server.server.setRequestHandler).toHaveBeenCalled();
    expect(server.server.connect).toHaveBeenCalledWith(transport);
  });

  it('should list tools', async () => {
    const server = new McpServer();
    // Find the handler for ListToolsRequestSchema (tools/list)
    // We assume the first call with 'tools/list' or simply the one that returns tools list structure.
    // However, reliably inspecting Zod schema mocks is hard. Let's rely on the fact that
    // ListToolsRequestSchema is used first or check simpler properties.
    // ListToolsRequestSchema usually doesn't require params. CallToolRequestSchema does.
    
    // Let's iterate and check the schema structure more loosely or assume order since we control the code.
    // Code order: 1. ListTools, 2. CallTool.
    const listHandler = server.server.setRequestHandler.mock.calls[0][1];
    
    const result = await listHandler();
    expect(result.tools).toHaveLength(3);
    expect(result.tools[0].name).toBe('list_tabs');
  });

  it('should call tool successfully', async () => {
    const server = new McpServer();
    // Code order: 1. ListTools, 2. CallTool.
    const callHandler = server.server.setRequestHandler.mock.calls[1][1];

    // Mock the handler for list_tabs
    const mockTool = server.tools.find((t) => t.name === 'list_tabs');
    mockTool.handler = vi.fn().mockResolvedValue({ content: [{ type: 'text', text: '[]' }] });

    const result = await callHandler({ params: { name: 'list_tabs', arguments: {} } });
    expect(result.content[0].text).toBe('[]');
    expect(mockTool.handler).toHaveBeenCalled();
  });

  it('should return error for unknown tool', async () => {
    const server = new McpServer();
    const callHandler = server.server.setRequestHandler.mock.calls[1][1];

    await expect(
      callHandler({ params: { name: 'unknown_tool', arguments: {} } })
    ).rejects.toThrow('Unknown tool: unknown_tool');
  });

  it('should return error if tool schema validation fails', async () => {
    const server = new McpServer();
    const callHandler = server.server.setRequestHandler.mock.calls[1][1];

    const result = await callHandler({
      params: { name: 'create_tab', arguments: { not_a_url: 'invalid' } },
    });
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain('Error');
  });
});
