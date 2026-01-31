import { describe, it, expect, vi, beforeEach } from 'vitest';
import { checkAdbInstalled, adbPair, adbConnect, adbForward } from '../../src/utils/adb.ts';
import { execa } from 'execa';

vi.mock('execa');

describe('adb utils', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('checkAdbInstalled', () => {
    it('should return true if adb is installed', async () => {
      execa.mockResolvedValueOnce({ exitCode: 0 });
      const result = await checkAdbInstalled();
      expect(result).toBe(true);
      expect(execa).toHaveBeenCalledWith('adb', ['--version']);
    });

    it('should return false if adb is not installed', async () => {
      execa.mockRejectedValueOnce(new Error('command not found'));
      const result = await checkAdbInstalled();
      expect(result).toBe(false);
    });
  });

  describe('adbPair', () => {
    it('should call adb pair with correct arguments', async () => {
      execa.mockResolvedValueOnce({ stdout: 'Successfully paired', exitCode: 0 });
      await adbPair('127.0.0.1', '5555', '123456');
      expect(execa).toHaveBeenCalledWith('adb', ['pair', '127.0.0.1:5555', '123456']);
    });

    it('should throw error if pairing fails', async () => {
      execa.mockRejectedValueOnce(new Error('Pairing failed'));
      await expect(adbPair('127.0.0.1', '5555', '123456')).rejects.toThrow('Pairing failed');
    });
  });

  describe('adbConnect', () => {
    it('should call adb connect with correct arguments', async () => {
      execa.mockResolvedValueOnce({ stdout: 'connected to 127.0.0.1:5555', exitCode: 0 });
      await adbConnect('127.0.0.1', '5555');
      expect(execa).toHaveBeenCalledWith('adb', ['connect', '127.0.0.1:5555']);
    });
  });

  describe('adbForward', () => {
    it('should call adb forward with correct arguments', async () => {
      execa.mockResolvedValueOnce({ exitCode: 0 });
      await adbForward('9222', 'localabstract:chrome_devtools_remote');
      expect(execa).toHaveBeenCalledWith('adb', ['forward', 'tcp:9222', 'localabstract:chrome_devtools_remote']);
    });

    it('should call adb forward with serial if provided', async () => {
      execa.mockResolvedValueOnce({ exitCode: 0 });
      await adbForward('9222', 'localabstract:chrome_devtools_remote', '192.168.1.5:5555');
      expect(execa).toHaveBeenCalledWith('adb', ['-s', '192.168.1.5:5555', 'forward', 'tcp:9222', 'localabstract:chrome_devtools_remote']);
    });
  });
});
