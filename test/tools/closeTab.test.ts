import { describe, it, expect, vi, beforeEach } from 'vitest';
import { closeTabHandler } from '../../src/tools/closeTab.ts';
import * as chrome from '../../src/lib/chrome.ts';

vi.mock('../../src/lib/chrome.ts');

describe('chrome_close_tab tool', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should close a tab successfully with structured content', async () => {
    const mockClient = {
      Close: vi.fn().mockResolvedValue({}),
      close: vi.fn().mockResolvedValue()
    };
    
    // @ts-ignore
    chrome.connectToChrome.mockResolvedValue(mockClient);

    const result = await closeTabHandler({ tabId: 'tab-123' });
    
    expect(result.content[0].text).toContain('Closed tab tab-123');
    expect(result.structuredContent).toEqual({ id: 'tab-123', status: 'closed' });
    
    expect(mockClient.Close).toHaveBeenCalledWith({ id: 'tab-123' });
    expect(mockClient.close).toHaveBeenCalled();
  });

  it('should handle errors during tab closing', async () => {
    // @ts-ignore
    chrome.connectToChrome.mockResolvedValue({
      Close: vi.fn().mockRejectedValue(new Error('Close failed')),
      close: vi.fn().mockResolvedValue()
    });
    
    const result = await closeTabHandler({ tabId: 'tab-123' });
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain('Error: Close failed');
  });
});