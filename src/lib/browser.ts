import CDP from 'chrome-remote-interface';

/**
 * Connects to the local browser instance via CDP.
 * Assumes ADB port forwarding is already established on port 9222.
 * @returns {Promise<CDP.Client>} The CDP client.
 */
export async function connectToBrowser(): Promise<CDP.Client> {
  try {
    const client = await CDP({
      host: '127.0.0.1',
      port: 9222
    });
    return client;
  } catch (err: any) {
    throw new Error(`CDP Connection Failed: ${err.message}. Is the browser running and ADB forwarded?`);
  }
}
