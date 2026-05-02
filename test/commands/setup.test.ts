import { describe, it, expect, vi, beforeEach } from 'vitest';
import { setup } from '../../src/commands/setup.ts';
import inquirer from 'inquirer';
import * as adb from '../../src/utils/adb.ts';
import { logger } from '../../src/utils/logger.ts';

vi.mock('inquirer');
vi.mock('../../src/utils/adb.ts');
vi.mock('../../src/utils/logger.ts');

describe('setup command', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock global fetch for connection verification
    global.fetch = vi.fn();
  });

  it('should run the complete setup flow (with pairing) successfully', async () => {
    adb.checkAdbInstalled.mockResolvedValue(true);
    
    inquirer.prompt
      .mockResolvedValueOnce({ shouldPair: true })
      .mockResolvedValueOnce({
        pairingHost: '192.168.1.10',
        pairingPort: '55555',
        pairingCode: '123456'
      })
      .mockResolvedValueOnce({
        connectHost: '192.168.1.10',
        connectPort: '44444'
      })
      .mockResolvedValueOnce({
        browserChoice: 'localabstract:chrome_devtools_remote'
      });

    adb.adbPair.mockResolvedValue();
    adb.adbConnect.mockResolvedValue();
    adb.adbForward.mockResolvedValue();

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ 'Browser': 'Chrome/144.0' })
    });

    await setup();

    expect(adb.checkAdbInstalled).toHaveBeenCalled();
    expect(adb.adbPair).toHaveBeenCalledWith('192.168.1.10', '55555', '123456');
    expect(adb.adbConnect).toHaveBeenCalledWith('192.168.1.10', '44444');
    expect(adb.adbForward).toHaveBeenCalledWith('9222', 'localabstract:chrome_devtools_remote', '192.168.1.10:44444');
    expect(global.fetch).toHaveBeenCalledWith('http://localhost:9222/json/version');
    expect(logger.log).toHaveBeenCalledWith(expect.stringContaining('Setup complete'));
  });

  it('should run setup flow skipping pairing successfully', async () => {
    adb.checkAdbInstalled.mockResolvedValue(true);
    
    inquirer.prompt
      .mockResolvedValueOnce({ shouldPair: false }) // User chooses NOT to pair
      .mockResolvedValueOnce({
        connectHost: '192.168.1.10',
        connectPort: '44444'
      })
      .mockResolvedValueOnce({
        browserChoice: 'localabstract:chrome_devtools_remote'
      });

    adb.adbConnect.mockResolvedValue();
    adb.adbForward.mockResolvedValue();

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ 'Browser': 'Chrome/144.0' })
    });

    await setup();

    expect(adb.checkAdbInstalled).toHaveBeenCalled();
    expect(adb.adbPair).not.toHaveBeenCalled(); // Should NOT call pair
    expect(adb.adbConnect).toHaveBeenCalledWith('192.168.1.10', '44444');
    expect(adb.adbForward).toHaveBeenCalledWith('9222', 'localabstract:chrome_devtools_remote', '192.168.1.10:44444');
    expect(logger.log).toHaveBeenCalledWith(expect.stringContaining('Setup complete'));
  });

  it('should fail if ADB is not installed', async () => {
    adb.checkAdbInstalled.mockResolvedValue(false);

    await setup();

    expect(logger.error).toHaveBeenCalledWith(expect.stringContaining('ADB is not installed'));
  });

  it('should handle pairing failure', async () => {
    adb.checkAdbInstalled.mockResolvedValue(true);
    inquirer.prompt
      .mockResolvedValueOnce({ shouldPair: true })
      .mockResolvedValueOnce({ pairingHost: '127.0.0.1', pairingPort: '5555', pairingCode: '123' });
    adb.adbPair.mockRejectedValue(new Error('Pair failed'));

    await setup();

    expect(logger.error).toHaveBeenCalledWith(expect.stringContaining('Pairing failed: Pair failed'));
  });

  it('should handle connection failure', async () => {
    adb.checkAdbInstalled.mockResolvedValue(true);
    inquirer.prompt
      .mockResolvedValueOnce({ shouldPair: false })
      .mockResolvedValueOnce({ connectHost: '127.0.0.1', connectPort: '5555' });
    adb.adbPair.mockResolvedValue();
    adb.adbConnect.mockRejectedValue(new Error('Connect failed'));

    await setup();

    expect(logger.error).toHaveBeenCalledWith(expect.stringContaining('Connection failed: Connect failed'));
  });

  it('should handle port forwarding failure', async () => {
    adb.checkAdbInstalled.mockResolvedValue(true);
    inquirer.prompt
      .mockResolvedValueOnce({ shouldPair: false })
      .mockResolvedValueOnce({ connectHost: '127.0.0.1', connectPort: '5555' })
      .mockResolvedValueOnce({ browserChoice: 'localabstract:chrome_devtools_remote' });
    adb.adbPair.mockResolvedValue();
    adb.adbConnect.mockResolvedValue();
    adb.adbForward.mockRejectedValue(new Error('Forward failed'));

    await setup();

    expect(logger.error).toHaveBeenCalledWith(expect.stringContaining('Port forwarding failed: Forward failed'));
  });

  it('should handle verification failure (not ok)', async () => {
    adb.checkAdbInstalled.mockResolvedValue(true);
    inquirer.prompt
      .mockResolvedValueOnce({ shouldPair: false })
      .mockResolvedValueOnce({ connectHost: '127.0.0.1', connectPort: '5555' })
      .mockResolvedValueOnce({ browserChoice: 'localabstract:chrome_devtools_remote' });
    adb.adbPair.mockResolvedValue();
    adb.adbConnect.mockResolvedValue();
    adb.adbForward.mockResolvedValue();
    global.fetch.mockResolvedValueOnce({ ok: false, status: 500 });

    await setup();

    expect(logger.error).toHaveBeenCalledWith(expect.stringContaining('Verification failed: Browser returned status 500'));
  });
});