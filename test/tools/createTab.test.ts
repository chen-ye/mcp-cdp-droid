import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createTabHandler } from '../../src/tools/createTab.ts';

describe('browser_create_tab tool', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    global.fetch = vi.fn();
  });

  it('should create a new tab successfully with structured content', async () => {
    const mockNewTab = { id: 'new-tab-id' };
    // @ts-ignore
    global.fetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockNewTab)
    });

    const result = await createTabHandler({ url: 'https://example.com' });
    
    expect(result.content[0].text).toContain('Opened tab new-tab-id');
    expect(result.structuredContent).toEqual({ id: 'new-tab-id', url: 'https://example.com', status: 'created' });
    expect(global.fetch).toHaveBeenCalledWith(expect.stringContaining('https%3A%2F%2Fexample.com'));
  });

  it('should handle errors during tab creation', async () => {
    // @ts-ignore
    global.fetch.mockResolvedValue({
      ok: false,
      text: () => Promise.resolve('Error creating tab')
    });
    
    const result = await createTabHandler({ url: 'https://example.com' });
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain('Error: Failed to create tab: Error creating tab');
  });
});
