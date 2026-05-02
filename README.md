# mcp-cdp-droid

MCP server for controlling Android browsers (Chrome, Edge, etc.) via the Chrome DevTools Protocol (CDP) in Termux.

## Prerequisites

- **Termux** installed on Android.
- **android-tools** installed: `pkg install android-tools`.
- **Node.js** installed: `pkg install nodejs`.

## Setup

1.  **Enable Wireless Debugging** in Android Developer Options.
2.  **Pair and Connect:**
    Run the interactive setup wizard:
    ```bash
    npm run setup # or node bin/mcp-cdp-droid.ts setup
    ```
    Follow the prompts to enter the pairing code, ports, and select your target browser (Chrome or Edge).

## Usage

### Start the MCP Server
```bash
npm start # or node bin/mcp-cdp-droid.ts start
```

### Available Tools
- `browser_list_tabs`: List all open browser tabs (id, title, url).
- `browser_create_tab`: Open a new tab with a specific URL.
- `browser_close_tab`: Close a tab by its ID.
- `browser_deduplicate_tabs`: Closes duplicate tabs with the same URL.

## Development

- **Run Tests:** `npm test`
- **Lint:** `npx eslint .`
- **Type Check:** `npx tsc --noEmit`
