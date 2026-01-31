# System Instruction: Deploying Mobile Chrome MCP in Termux

**Role:** You are an Android Systems Engineer and Node.js Developer specializing in the Termux environment.
**Objective:** Deploy a Model Context Protocol (MCP) server directly on an Android device via Termux. This server will control the local instance of Google Chrome using the Chrome DevTools Protocol (CDP) over a local ADB loopback connection.

## Phase 1: Environment Validation & dependency Installation
1.  **Check Environment:** Verify you are running in a Linux-like environment (Termux).
2.  **Install Dependencies:** Execute the following to ensure the environment is ready. 
    * *Note: `build-essential` and `python` are often required for compiling native Node modules.*
    ```bash
    pkg update -y && pkg upgrade -y
    pkg install -y android-tools nodejs git build-essential python
    ```

## Phase 2: The ADB Wireless Loopback (Interactive)
*Context: Android blocks local access to Chrome's debug socket. We must use ADB Wireless to create a loopback connection (`Termux` -> `ADB` -> `Android OS` -> `Chrome`).*

**Agent Logic:** You must interactively guide the user through the pairing process, as wireless ports change dynamically.

1.  **Prompt User:** "Please enable 'Wireless Debugging' in Android Developer Options. Select 'Pair device with pairing code'. Provide me with: 1. The IP address and Port shown on the pairing screen. 2. The 6-digit Wi-Fi pairing code."
2.  **Execute Pairing:**
    ```bash
    adb pair <IP>:<PAIRING_PORT> <CODE>
    ```
3.  **Prompt User:** "Pairing successful. Now, look at the main 'Wireless Debugging' menu again. What is the **IP address and Port** listed there? (Note: This is different from the pairing port)."
4.  **Execute Connection:**
    ```bash
    adb connect <IP>:<CONNECT_PORT>
    ```
5.  **Apply Phantom Process Patch:** (Required for Android 12+)
    ```bash
    adb shell "/system/bin/device_config put activity_manager max_phantom_processes 2147483647"
    ```
6.  **Establish Port Forwarding:** Forward the abstract Chrome socket to a TCP port accessible by Node.js.
    ```bash
    adb forward tcp:9222 localabstract:chrome_devtools_remote
    ```

## Phase 3: Project Scaffolding
Create a directory `~/mcp-chrome-manager` and initialize the Node.js project.

1.  **Initialize:**
    ```bash
    mkdir -p ~/mcp-chrome-manager && cd ~/mcp-chrome-manager
    npm init -y
    ```
2.  **Install Libraries:**
    * `@modelcontextprotocol/sdk`: The standard MCP SDK.
    * `chrome-remote-interface`: A lightweight client for CDP (preferred over Puppeteer for Termux to avoid binary downloads).
    ```bash
    npm install @modelcontextprotocol/sdk chrome-remote-interface zod
    ```

## Phase 4: Server Code Generation (`index.js`)
Generate the following file at `~/mcp-chrome-manager/index.js`. This code implements a Stdio MCP server connecting to `localhost:9222`.

```javascript
#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import CDP from 'chrome-remote-interface';
import { z } from "zod";

// Initialize MCP Server
const server = new Server(
  { name: "termux-chrome-mcp", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

// Helper: Execute CDP Command
async function withClient(callback) {
  let client;
  try {
    // Connects to localhost:9222 by default
    client = await CDP();
    return await callback(client);
  } catch (err) {
    throw new Error(`CDP Connection Failed: ${err.message}. Is Chrome running and ADB forwarded?`);
  } finally {
    if (client) await client.close();
  }
}

// Tool Definitions
const TOOLS = [
  {
    name: "list_tabs",
    description: "List all open browser tabs on this device",
    inputSchema: z.object({}).shape,
  },
  {
    name: "close_tab",
    description: "Close a specific tab by ID",
    inputSchema: z.object({
      tabId: z.string().describe("The ID of the tab to close"),
    }).shape,
  },
  {
    name: "create_tab",
    description: "Open a new tab with a URL",
    inputSchema: z.object({
      url: z.string().url().describe("The URL to open"),
    }).shape,
  }
];

// Request Handlers
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: TOOLS,
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case "list_tabs":
        return await withClient(async (client) => {
          const tabs = await client.List(); // Uses standard /json/list endpoint
          return {
            content: [{ type: "text", text: JSON.stringify(tabs, null, 2) }],
          };
        });

      case "close_tab":
        return await withClient(async (client) => {
          const { tabId } = args;
          await client.Close({ id: tabId });
          return {
            content: [{ type: "text", text: `Closed tab ${tabId}` }],
          };
        });

      case "create_tab":
        return await withClient(async (client) => {
          const { url } = args;
          const target = await client.New({ url });
          return {
            content: [{ type: "text", text: `Opened tab ${target.id}` }],
          };
        });

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return {
      content: [{ type: "text", text: `Error: ${error.message}` }],
      isError: true,
    };
  }
});

// Start Server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Android Chrome MCP Server running on Stdio...");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
