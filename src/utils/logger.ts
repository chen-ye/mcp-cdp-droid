/**
 * Simple logger for mcp-cdp-droid.
 * Ensures all logs go to stderr to avoid interfering with MCP stdio transport.
 */
export const logger = {
  log: (...args: any[]) => console.error(...args),
  error: (...args: any[]) => {
    const errorMsg = args.map(arg => 
      arg instanceof Error ? arg.message : typeof arg === 'object' ? JSON.stringify(arg) : arg
    ).join(' ');
    // Output critical errors as JSON for agent parsability
    console.error(JSON.stringify({ level: 'error', message: errorMsg, timestamp: new Date().toISOString() }));
  },
  info: (...args: any[]) => console.error('[INFO]', ...args),
  warn: (...args: any[]) => console.error('[WARN]', ...args),
};
