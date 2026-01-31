import { describe, it, expect, vi, beforeEach } from 'vitest';
import { connectToChrome } from '../../src/lib/chrome.js';
import CDP from 'chrome-remote-interface';

vi.mock('chrome-remote-interface');

describe('chrome lib', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should connect to Chrome successfully', async () => {
    const mockClient = {
      close: vi.fn().mockResolvedValue(),
      List: vi.fn().mockResolvedValue([]),
    };
    CDP.mockResolvedValue(mockClient);

    const client = await connectToChrome();
    expect(client).toBe(mockClient);
    expect(CDP).toHaveBeenCalled();
  });

  it('should throw error if connection fails', async () => {
    CDP.mockRejectedValue(new Error('Connection refused'));
    await expect(connectToChrome()).rejects.toThrow('CDP Connection Failed: Connection refused');
  });
});
