import inquirer from 'inquirer';
import * as adb from '../utils/adb.js';

/**
 * Runs the interactive CLI wizard to set up the ADB connection to Chrome.
 */
export async function setup(): Promise<void> {
  const isAdbInstalled = await adb.checkAdbInstalled();
  if (!isAdbInstalled) {
    console.error('Error: ADB is not installed. Please install android-tools using "pkg install android-tools".');
    return;
  }

  console.log('Welcome to mcp-cdp-droid setup!');
  console.log('Please enable "Wireless Debugging" in Android Developer Options.');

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
    console.log(`Pairing with ${pairing.pairingHost}:${pairing.pairingPort}...`);
    await adb.adbPair(pairing.pairingHost, pairing.pairingPort, pairing.pairingCode);
    console.log('Pairing successful!');
  } catch (error: any) {
    console.error(`Pairing failed: ${error.message}`);
    return;
  }

  const connection = await inquirer.prompt([
    {
      type: 'input',
      name: 'connectHost',
      message: 'Enter the Wireless Debugging IP address (Connect IP):',
      default: pairing.pairingHost,
    },
    {
      type: 'input',
      name: 'connectPort',
      message: 'Enter the Wireless Debugging Port (Connect Port):',
    },
  ]);

  try {
    console.log(`Connecting to ${connection.connectHost}:${connection.connectPort}...`);
    await adb.adbConnect(connection.connectHost, connection.connectPort);
    console.log('Connection successful!');
  } catch (error: any) {
    console.error(`Connection failed: ${error.message}`);
    return;
  }

  try {
    console.log('Establishing port forwarding (9222 -> localabstract:chrome_devtools_remote)...');
    await adb.adbForward('9222', 'localabstract:chrome_devtools_remote');
    console.log('Port forwarding established.');
  } catch (error: any) {
    console.error(`Port forwarding failed: ${error.message}`);
    return;
  }

  try {
    console.log('Verifying connection to Chrome...');
    const response = await fetch('http://localhost:9222/json/version');
    if (response.ok) {
      const data = await response.json() as { Browser: string };
      console.log('Chrome DevTools is accessible!');
      console.log(`Browser: ${data.Browser}`);
      console.log('\nSetup complete! You can now start the MCP server.');
    } else {
      throw new Error(`Chrome returned status ${response.status}`);
    }
  } catch (error: any) {
    console.error(`Verification failed: ${error.message}. Is Chrome running on the device?`);
  }
}