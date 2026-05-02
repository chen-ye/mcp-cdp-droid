import { describe, it, expect, vi, beforeEach } from 'vitest';
import { connectToBrowser } from '../../src/lib/browser.ts';
import CDP from 'chrome-remote-interface';

vi.mock('chrome-remote-interface');

describe('browser lib', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should connect to browser successfully', async () => {
    const mockClient = {
      close: vi.fn().mockResolvedValue(),
      List: vi.fn().mockResolvedValue([]),
    };
    (CDP as any).mockResolvedValue(mockClient);

    const client = await connectToBrowser();
    expect(client).toBe(mockClient);
    expect(CDP).toHaveBeenCalled();
  });

  it('should throw error if connection fails', async () => {
    (CDP as any).mockRejectedValue(new Error('Connection refused'));
    await expect(connectToBrowser()).rejects.toThrow('CDP Connection Failed: Connection refused');
  });
});
