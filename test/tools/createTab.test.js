import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createTabHandler } from '../../src/tools/createTab.js';
import * as chrome from '../../src/lib/chrome.js';

vi.mock('../../src/lib/chrome.js');

describe('create_tab tool', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should create a new tab successfully', async () => {
    const mockNewTab = { id: 'new-tab-id' };
    const mockClient = {
      New: vi.fn().mockResolvedValue(mockNewTab),
      close: vi.fn().mockResolvedValue()
    };
    
    chrome.connectToChrome.mockResolvedValue(mockClient);

    const result = await createTabHandler({ url: 'https://example.com' });
    
    expect(result.content[0].text).toContain('Opened tab new-tab-id');
    expect(mockClient.New).toHaveBeenCalledWith({ url: 'https://example.com' });
    expect(mockClient.close).toHaveBeenCalled();
  });

  it('should handle errors during tab creation', async () => {
    chrome.connectToChrome.mockResolvedValue({
      New: vi.fn().mockRejectedValue(new Error('Creation failed')),
      close: vi.fn().mockResolvedValue()
    });
    
    const result = await createTabHandler({ url: 'https://example.com' });
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain('Error: Creation failed');
  });
});
