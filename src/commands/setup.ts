import { logger } from '../utils/logger.ts';
import inquirer from 'inquirer';
import * as adb from '../utils/adb.ts';

/**
 * Runs the interactive CLI wizard to set up the ADB connection to Chrome.
 */
export async function setup(): Promise<void> {
  const isAdbInstalled = await adb.checkAdbInstalled();
  if (!isAdbInstalled) {
    logger.error('Error: ADB is not installed. Please install android-tools using "pkg install android-tools".');
    return;
  }

  logger.log('Welcome to mcp-cdp-droid setup!');
  logger.log('Please enable "Wireless Debugging" in Android Developer Options.');

  const { shouldPair } = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'shouldPair',
      message: 'Do you need to pair a new device (required for first-time setup)?',
      default: false,
    },
  ]);

  let defaultIp = '127.0.0.1';

  if (shouldPair) {
    const pairing = await inquirer.prompt([
      {
        type: 'input',
        name: 'pairingHost',
        message: 'Enter the Pairing IP address:',
        default: '127.0.0.1',
      },
      {
        type: 'input',
        name: 'pairingPort',
        message: 'Enter the Pairing Port:',
      },
      {
        type: 'input',
        name: 'pairingCode',
        message: 'Enter the 6-digit Wi-Fi pairing code:',
      },
    ]);

    try {
      logger.log(`Pairing with ${pairing.pairingHost}:${pairing.pairingPort}...`);
      await adb.adbPair(pairing.pairingHost, pairing.pairingPort, pairing.pairingCode);
      logger.log('Pairing successful!');
      defaultIp = pairing.pairingHost;
    } catch (error: any) {
      logger.error(`Pairing failed: ${error.message}`);
      return;
    }
  }

  const connection = await inquirer.prompt([
    {
      type: 'input',
      name: 'connectHost',
      message: 'Enter the Wireless Debugging IP address (Connect IP):',
      default: defaultIp,
    },
    {
      type: 'input',
      name: 'connectPort',
      message: 'Enter the Wireless Debugging Port (Connect Port):',
    },
  ]);

  try {
    logger.log(`Connecting to ${connection.connectHost}:${connection.connectPort}...`);
    await adb.adbConnect(connection.connectHost, connection.connectPort);
    logger.log('Connection successful!');
  } catch (error: any) {
    logger.error(`Connection failed: ${error.message}`);
    return;
  }

  try {
    const deviceSerial = `${connection.connectHost}:${connection.connectPort}`;

    const { browserChoice } = await inquirer.prompt([
      {
        type: 'list',
        name: 'browserChoice',
        message: 'Select the browser you want to target:',
        choices: [
          { name: 'Chrome (Stable/Beta/Dev)', value: 'localabstract:chrome_devtools_remote' },
          { name: 'Microsoft Edge', value: 'localabstract:chrome_devtools_remote' },
          { name: 'Custom Socket', value: 'custom' },
        ],
      },
    ]);

    let remoteSocket = browserChoice;
    if (browserChoice === 'custom') {
      const { customSocket } = await inquirer.prompt([
        {
          type: 'input',
          name: 'customSocket',
          message: 'Enter the remote socket name (e.g., localabstract:chrome_devtools_remote):',
          default: 'localabstract:chrome_devtools_remote',
        },
      ]);
      remoteSocket = customSocket;
    }

    logger.log(`Establishing port forwarding (9222 -> ${remoteSocket})...`);
    await adb.adbForward('9222', remoteSocket, deviceSerial);
    logger.log('Port forwarding established.');
  } catch (error: any) {
    logger.error(`Port forwarding failed: ${error.message}`);
    return;
  }

  try {
    logger.log('Verifying connection to browser...');
    const response = await fetch('http://localhost:9222/json/version');
    if (response.ok) {
      const data = (await response.json()) as { Browser: string };
      logger.log('Browser DevTools is accessible!');
      logger.log(`Detected Browser: ${data.Browser}`);
      logger.log('\nSetup complete! You can now start the MCP server.');
    } else {
      throw new Error(`Browser returned status ${response.status}`);
    }
  } catch (error: any) {
    logger.error(`Verification failed: ${error.message}. Is the browser running on the device?`);
  }
}
