import { describe, it, expect, vi, beforeEach } from 'vitest';
import { deduplicateTabsHandler } from '../../src/tools/deduplicateTabs.ts';
import CDP from 'chrome-remote-interface';

vi.mock('chrome-remote-interface');

describe('browser_deduplicate_tabs tool', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    global.fetch = vi.fn();
  });

  it('should identify and close duplicates successfully', async () => {
    const mockTabs = [
      { id: '1', title: 'Google', url: 'https://google.com', type: 'page' },
      { id: '2', title: 'GitHub', url: 'https://github.com', type: 'page' },
      { id: '3', title: 'Google Duplicate', url: 'https://google.com', type: 'page' },
    ];
    
    // @ts-ignore
    CDP.List.mockResolvedValue(mockTabs);
    // @ts-ignore
    global.fetch.mockResolvedValue({ ok: true });

    const result = await deduplicateTabsHandler({ dryRun: false });
    
    expect(result.content[0].text).toContain('Successfully closed 1 duplicate tabs');
    expect(result.structuredContent.closedCount).toBe(1);
    expect(result.structuredContent.toClose[0].id).toBe('3');
    expect(global.fetch).toHaveBeenCalledWith('http://127.0.0.1:9222/json/close/3');
  });

  it('should handle dry run mode', async () => {
    const mockTabs = [
      { id: '1', title: 'Google', url: 'https://google.com', type: 'page' },
      { id: '2', title: 'Google Duplicate', url: 'https://google.com', type: 'page' },
    ];
    
    // @ts-ignore
    CDP.List.mockResolvedValue(mockTabs);

    const result = await deduplicateTabsHandler({ dryRun: true });
    
    expect(result.content[0].text).toContain('Deduplication Dry Run');
    expect(result.structuredContent.closedCount).toBe(0);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('should handle no duplicates', async () => {
    const mockTabs = [
      { id: '1', title: 'Google', url: 'https://google.com', type: 'page' },
    ];
    
    // @ts-ignore
    CDP.List.mockResolvedValue(mockTabs);

    const result = await deduplicateTabsHandler({ dryRun: false });
    
    expect(result.content[0].text).toBe('No duplicate tabs found.');
    expect(result.structuredContent.closedCount).toBe(0);
  });
});
