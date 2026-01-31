# Track Specification: Core MCP Server Setup

## Overview
This track focuses on establishing the foundational infrastructure for `mcp-cdp-droid`. The goal is to create a functional MCP server running in Termux that can communicate with the local Android Chrome instance via ADB and CDP. This includes an interactive CLI wizard for seamless setup (pairing, connecting) and the implementation of basic tab management tools.

## Goals
1.  **Project Initialization:** Set up the Node.js project structure, dependencies, and TypeScript/ESM configuration.
2.  **CLI Wizard:** Implement an interactive onboarding flow using `inquirer` to handle ADB wireless pairing and connection.
3.  **ADB Integration:** Create a robust wrapper around `adb` commands to manage the loopback connection and port forwarding.
4.  **MCP Server:** Initialize an MCP server using `@modelcontextprotocol/sdk` over Stdio.
5.  **CDP Connectivity:** Integrate `chrome-remote-interface` to control Chrome.
6.  **Core Tools:** Implement `list_tabs`, `create_tab`, and `close_tab` tools.

## Detailed Requirements

### 1. Environment & Connectivity
-   **Dependencies:** `android-tools`, `nodejs` (assumed present per `tech-stack.md`).
-   **ADB Wrapper:**
    -   Check if `adb` is in PATH.
    -   `adb pair <ip>:<port> <code>`: For initial pairing.
    -   `adb connect <ip>:<port>`: For establishing the connection.
    -   `adb forward tcp:9222 localabstract:chrome_devtools_remote`: For port forwarding.
    -   `adb shell ...`: For phantom process patch (optional but recommended).
-   **Wizard Flow:**
    -   Prompt user for Pairing IP/Port & Code.
    -   Execute pairing.
    -   Prompt user for Connect IP/Port.
    -   Execute connection.
    -   Setup port forwarding.
    -   Validate connection by attempting to fetch `http://localhost:9222/json/version`.

### 2. MCP Server & Tools
-   **Server:** Stdio transport.
-   **CDP Client:**
    -   Connect to `localhost:9222` on demand or persistently.
    -   Handle connection errors gracefully (e.g., Chrome closed).
-   **Tool: `list_tabs`**
    -   Input: None.
    -   Output: JSON list of open tabs (id, title, url).
-   **Tool: `create_tab`**
    -   Input: `{ url: string }`.
    -   Output: JSON with new tab ID.
-   **Tool: `close_tab`**
    -   Input: `{ tabId: string }`.
    -   Output: Success message or error if ID not found.

### 3. CLI Entry Point
-   Use `commander` to define commands:
    -   `setup`: Runs the wizard.
    -   `start`: Starts the MCP server (requires prior setup).
    -   `doctor`: Checks environment health (ADB status, Chrome connection).

## Non-Functional Requirements
-   **Error Handling:** All errors must be logged in a structured format (JSON lines preferred for agent parsing) to stderr, while keeping stdout clean for MCP communication (when in server mode).
-   **Performance:** Minimal startup time.
-   **Security:** Bind ADB forward to localhost only (default behavior).
