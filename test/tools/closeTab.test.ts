import { describe, it, expect, vi, beforeEach } from 'vitest';
import { closeTabHandler } from '../../src/tools/closeTab.ts';

describe('browser_close_tab tool', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    global.fetch = vi.fn();
  });

  it('should close a tab successfully with structured content', async () => {
    // @ts-ignore
    global.fetch.mockResolvedValue({
      ok: true
    });

    const result = await closeTabHandler({ tabId: 'tab-123' });
    
    expect(result.content[0].text).toContain('Closed tab tab-123');
    expect(result.structuredContent).toEqual({ id: 'tab-123', status: 'closed' });
    expect(global.fetch).toHaveBeenCalledWith('http://127.0.0.1:9222/json/close/tab-123');
  });

  it('should handle errors during tab closing', async () => {
    // @ts-ignore
    global.fetch.mockResolvedValue({
      ok: false,
      text: () => Promise.resolve('Tab not found')
    });
    
    const result = await closeTabHandler({ tabId: 'tab-123' });
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain('Error: Failed to close tab tab-123: Tab not found');
  });
});
