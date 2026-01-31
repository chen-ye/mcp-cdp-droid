import { describe, it, expect, vi, beforeEach } from 'vitest';
import { listTabsHandler } from '../../src/tools/listTabs.ts';
import * as chrome from '../../src/lib/chrome.ts';

vi.mock('../../src/lib/chrome.ts');

describe('chrome_list_tabs tool', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should list all open tabs successfully with structured content', async () => {
    const mockTabs = [
      { id: '1', title: 'Google', url: 'https://google.com', type: 'page' },
      { id: '2', title: 'GitHub', url: 'https://github.com', type: 'page' },
      { id: '3', title: 'Service Worker', url: 'https://example.com/sw.js', type: 'service_worker' }
    ];
    
    const mockClient = {
      List: vi.fn().mockResolvedValue(mockTabs),
      close: vi.fn().mockResolvedValue()
    };
    
    // @ts-ignore
    chrome.connectToChrome.mockResolvedValue(mockClient);

    const result = await listTabsHandler({ limit: 50, offset: 0 });
    
    // Verify Text Content
    expect(result.content[0].type).toBe('text');
    expect(result.content[0].text).toContain('Google');
    expect(result.content[0].text).toContain('GitHub');
    
    // Verify Structured Content
    expect(result.structuredContent).toBeDefined();
    expect(result.structuredContent.items).toHaveLength(2);
    expect(result.structuredContent.total).toBe(2);
    expect(result.structuredContent.items[0].title).toBe('Google');
    
    expect(mockClient.List).toHaveBeenCalled();
    expect(mockClient.close).toHaveBeenCalled();
  });

  it('should handle pagination', async () => {
    const mockTabs = Array.from({ length: 5 }, (_, i) => ({
      id: `${i}`,
      title: `Tab ${i}`,
      url: `http://tab${i}.com`,
      type: 'page'
    }));
    
    const mockClient = {
      List: vi.fn().mockResolvedValue(mockTabs),
      close: vi.fn().mockResolvedValue()
    };
    
    // @ts-ignore
    chrome.connectToChrome.mockResolvedValue(mockClient);

    // Request limit 2, offset 1 (should return tabs 1 and 2)
    const result = await listTabsHandler({ limit: 2, offset: 1 });
    
    expect(result.structuredContent.count).toBe(2);
    expect(result.structuredContent.items[0].title).toBe('Tab 1');
    expect(result.structuredContent.items[1].title).toBe('Tab 2');
    expect(result.structuredContent.has_more).toBe(true);
    expect(result.structuredContent.next_offset).toBe(3);
  });

  it('should handle connection errors', async () => {
    // @ts-ignore
    chrome.connectToChrome.mockRejectedValue(new Error('CDP Failed'));
    
    const result = await listTabsHandler({ limit: 50, offset: 0 });
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain('Error: CDP Failed');
  });
});