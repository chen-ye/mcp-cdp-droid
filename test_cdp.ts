import CDP from 'chrome-remote-interface';

async function test() {
  try {
    console.log('Connecting to 127.0.0.1:9222...');
    const client = await CDP({ host: '127.0.0.1', port: 9222 });
    console.log('Connected!');
    const version = await CDP.Version({ host: '127.0.0.1', port: 9222 });
    console.log('Version:', JSON.stringify(version, null, 2));
    await client.close();
  } catch (err) {
    console.error('Error:', err);
  }
}

test();
