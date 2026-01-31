# mcp-cdp-droid

MCP server for controlling Android Chrome via the Chrome DevTools Protocol (CDP) in Termux.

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
    Follow the prompts to enter the pairing code and ports.

## Usage

### Start the MCP Server
```bash
npm start # or node bin/mcp-cdp-droid.ts start
```

### Available Tools
- `list_tabs`: List all open browser tabs (id, title, url).
- `create_tab`: Open a new tab with a specific URL.
- `close_tab`: Close a tab by its ID.

## Development

- **Run Tests:** `npm test`
- **Lint:** `npx eslint .`
- **Type Check:** `npx tsc --noEmit`
