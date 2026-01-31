import { execa } from 'execa';

/**
 * Checks if ADB is installed and accessible in the system PATH.
 * @returns {Promise<boolean>}
 */
export async function checkAdbInstalled(): Promise<boolean> {
  try {
    await execa('adb', ['--version']);
    return true;
  } catch (_error) {
    return false;
  }
}

/**
 * Pairs with an Android device using wireless debugging.
 * @param {string} ip
 * @param {string} port
 * @param {string} code
 * @returns {Promise<void>}
 */
export async function adbPair(ip: string, port: string, code: string): Promise<void> {
  await execa('adb', ['pair', `${ip}:${port}`, code]);
}

/**
 * Connects to an Android device using wireless debugging.
 * @param {string} ip
 * @param {string} port
 * @returns {Promise<void>}
 */
export async function adbConnect(ip: string, port: string): Promise<void> {
  await execa('adb', ['connect', `${ip}:${port}`]);
}

/**

 * Forwards a local TCP port to a remote socket on the Android device.

 * @param {string|number} localPort

 * @param {string} remoteSocket

 * @param {string} [serial] Optional device serial to target.

 * @returns {Promise<void>}

 */

export async function adbForward(localPort: string | number, remoteSocket: string, serial?: string): Promise<void> {

  const args = ['forward', `tcp:${localPort}`, remoteSocket];

  if (serial) {

    args.unshift('-s', serial);

  }

  await execa('adb', args);

}
