import { describe, it, expect, vi, beforeEach } from 'vitest';
import { listTabsHandler } from '../../src/tools/listTabs.js';
import * as chrome from '../../src/lib/chrome.js';

vi.mock('../../src/lib/chrome.js');

describe('list_tabs tool', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should list all open tabs successfully', async () => {
    const mockTabs = [
      { id: '1', title: 'Google', url: 'https://google.com', type: 'page' },
      { id: '2', title: 'GitHub', url: 'https://github.com', type: 'page' },
      { id: '3', title: 'Service Worker', url: 'https://example.com/sw.js', type: 'service_worker' }
    ];
    
    const mockClient = {
      List: vi.fn().mockResolvedValue(mockTabs),
      close: vi.fn().mockResolvedValue()
    };
    
    chrome.connectToChrome.mockResolvedValue(mockClient);

    const result = await listTabsHandler({});
    
    expect(result.content[0].type).toBe('text');
    const tabs = JSON.parse(result.content[0].text);
    // Should only include 'page' types
    expect(tabs).toHaveLength(2);
    expect(tabs[0].title).toBe('Google');
    expect(mockClient.List).toHaveBeenCalled();
    expect(mockClient.close).toHaveBeenCalled();
  });

  it('should handle connection errors', async () => {
    chrome.connectToChrome.mockRejectedValue(new Error('CDP Failed'));
    
    const result = await listTabsHandler({});
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain('Error: CDP Failed');
  });
});
