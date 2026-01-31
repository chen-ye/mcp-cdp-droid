import { describe, it, expect, vi, beforeEach } from 'vitest';
import { closeTabHandler } from '../../src/tools/closeTab.js';
import * as chrome from '../../src/lib/chrome.js';

vi.mock('../../src/lib/chrome.js');

describe('close_tab tool', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should close a tab successfully', async () => {
    const mockClient = {
      Close: vi.fn().mockResolvedValue({}),
      close: vi.fn().mockResolvedValue()
    };
    
    chrome.connectToChrome.mockResolvedValue(mockClient);

    const result = await closeTabHandler({ tabId: 'tab-123' });
    
    expect(result.content[0].text).toContain('Closed tab tab-123');
    expect(mockClient.Close).toHaveBeenCalledWith({ id: 'tab-123' });
    expect(mockClient.close).toHaveBeenCalled();
  });

  it('should handle errors during tab closing', async () => {
    chrome.connectToChrome.mockResolvedValue({
      Close: vi.fn().mockRejectedValue(new Error('Close failed')),
      close: vi.fn().mockResolvedValue()
    });
    
    const result = await closeTabHandler({ tabId: 'tab-123' });
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain('Error: Close failed');
  });
});
