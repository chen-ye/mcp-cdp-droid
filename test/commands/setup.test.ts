import { describe, it, expect, vi, beforeEach } from 'vitest';
import { setup } from '../../src/commands/setup.ts';
import inquirer from 'inquirer';
import * as adb from '../../src/utils/adb.ts';

vi.mock('inquirer');
vi.mock('../../src/utils/adb.ts');

describe('setup command', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock global fetch for connection verification
    global.fetch = vi.fn();
  });

  it('should run the complete setup flow successfully', async () => {
    adb.checkAdbInstalled.mockResolvedValue(true);
    
    inquirer.prompt.mockResolvedValueOnce({
      pairingHost: '192.168.1.10',
      pairingPort: '55555',
      pairingCode: '123456'
    }).mockResolvedValueOnce({
      connectHost: '192.168.1.10',
      connectPort: '44444'
    });

    adb.adbPair.mockResolvedValue();
    adb.adbConnect.mockResolvedValue();
    adb.adbForward.mockResolvedValue();

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ 'Browser': 'Chrome/144.0' })
    });

    const consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    
    await setup();

    expect(adb.checkAdbInstalled).toHaveBeenCalled();
    expect(adb.adbPair).toHaveBeenCalledWith('192.168.1.10', '55555', '123456');
    expect(adb.adbConnect).toHaveBeenCalledWith('192.168.1.10', '44444');
    expect(adb.adbForward).toHaveBeenCalledWith('9222', 'localabstract:chrome_devtools_remote');
    expect(global.fetch).toHaveBeenCalledWith('http://localhost:9222/json/version');
    expect(consoleLogSpy).toHaveBeenCalledWith(expect.stringContaining('Setup complete'));
    
    consoleLogSpy.mockRestore();
  });

  it('should fail if ADB is not installed', async () => {
    adb.checkAdbInstalled.mockResolvedValue(false);
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    await setup();

    expect(consoleErrorSpy).toHaveBeenCalledWith(expect.stringContaining('ADB is not installed'));
    consoleErrorSpy.mockRestore();
  });

  it('should handle pairing failure', async () => {
    adb.checkAdbInstalled.mockResolvedValue(true);
    inquirer.prompt.mockResolvedValueOnce({ pairingHost: '127.0.0.1', pairingPort: '5555', pairingCode: '123' });
    adb.adbPair.mockRejectedValue(new Error('Pair failed'));
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    await setup();

    expect(consoleErrorSpy).toHaveBeenCalledWith(expect.stringContaining('Pairing failed: Pair failed'));
    consoleErrorSpy.mockRestore();
  });

  it('should handle connection failure', async () => {
    adb.checkAdbInstalled.mockResolvedValue(true);
    inquirer.prompt.mockResolvedValueOnce({ pairingHost: '127.0.0.1', pairingPort: '5555', pairingCode: '123' })
      .mockResolvedValueOnce({ connectHost: '127.0.0.1', connectPort: '5555' });
    adb.adbPair.mockResolvedValue();
    adb.adbConnect.mockRejectedValue(new Error('Connect failed'));
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    await setup();

    expect(consoleErrorSpy).toHaveBeenCalledWith(expect.stringContaining('Connection failed: Connect failed'));
    consoleErrorSpy.mockRestore();
  });

  it('should handle port forwarding failure', async () => {
    adb.checkAdbInstalled.mockResolvedValue(true);
    inquirer.prompt.mockResolvedValueOnce({ pairingHost: '127.0.0.1', pairingPort: '5555', pairingCode: '123' })
      .mockResolvedValueOnce({ connectHost: '127.0.0.1', connectPort: '5555' });
    adb.adbPair.mockResolvedValue();
    adb.adbConnect.mockResolvedValue();
    adb.adbForward.mockRejectedValue(new Error('Forward failed'));
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    await setup();

    expect(consoleErrorSpy).toHaveBeenCalledWith(expect.stringContaining('Port forwarding failed: Forward failed'));
    consoleErrorSpy.mockRestore();
  });

  it('should handle verification failure (not ok)', async () => {
    adb.checkAdbInstalled.mockResolvedValue(true);
    inquirer.prompt.mockResolvedValueOnce({ pairingHost: '127.0.0.1', pairingPort: '5555', pairingCode: '123' })
      .mockResolvedValueOnce({ connectHost: '127.0.0.1', connectPort: '5555' });
    adb.adbPair.mockResolvedValue();
    adb.adbConnect.mockResolvedValue();
    adb.adbForward.mockResolvedValue();
    global.fetch.mockResolvedValueOnce({ ok: false, status: 500 });
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    await setup();

    expect(consoleErrorSpy).toHaveBeenCalledWith(expect.stringContaining('Verification failed: Chrome returned status 500'));
    consoleErrorSpy.mockRestore();
  });
});
