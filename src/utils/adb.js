import { execa } from 'execa';

/**
 * Checks if ADB is installed and accessible in the system PATH.
 * @returns {Promise<boolean>}
 */
export async function checkAdbInstalled() {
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
export async function adbPair(ip, port, code) {
  await execa('adb', ['pair', `${ip}:${port}`, code]);
}

/**
 * Connects to an Android device using wireless debugging.
 * @param {string} ip
 * @param {string} port
 * @returns {Promise<void>}
 */
export async function adbConnect(ip, port) {
  await execa('adb', ['connect', `${ip}:${port}`]);
}

/**
 * Forwards a local TCP port to a remote socket on the Android device.
 * @param {string|number} localPort
 * @param {string} remoteSocket
 * @returns {Promise<void>}
 */
export async function adbForward(localPort, remoteSocket) {
  await execa('adb', ['forward', `tcp:${localPort}`, remoteSocket]);
}
