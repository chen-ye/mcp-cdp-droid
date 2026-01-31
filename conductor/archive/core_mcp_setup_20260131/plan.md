# Implementation Plan - Core MCP Server Setup

## Phase 1: Environment ## Phase 1: Environment & Connectivity Connectivity [checkpoint: 213263f]

- [ ] Task: Project Initialization (9c3d302)
    - [ ] Initialize `package.json` with ESM support.
    - [ ] Install dependencies: `commander`, `inquirer`, `@modelcontextprotocol/sdk`, `chrome-remote-interface`, `zod`, `execa` (for better shell execution).
    - [ ] Configure `eslint` and `prettier` (or standard style) per guidelines.
    - [ ] Create basic directory structure (`src/`, `bin/`).

- [ ] Task: ADB Wrapper Implementation (e0a77fd)
    - [ ] Create `src/utils/adb.js` module.
    - [ ] Implement `checkAdbInstalled()`: Verify `adb` binary exists.
    - [ ] Implement `adbPair(ip, port, code)`: Wrapper for `adb pair`.
    - [ ] Implement `adbConnect(ip, port)`: Wrapper for `adb connect`.
    - [ ] Implement `adbForward(localPort, remoteSocket)`: Wrapper for `adb forward`.
    - [ ] Add unit tests for ADB command construction (mocking `execa`).

- [x] Task: CLI Wizard (Setup Command) (1b32ebf)
    - [ ] Create `src/commands/setup.js`.
    - [ ] Use `inquirer` to prompt for Pairing IP/Port & Code.
    - [ ] Use `inquirer` to prompt for Connect IP/Port.
    - [ ] Chain ADB wrapper functions to execute the flow.
    - [ ] Store successful configuration (if needed, or just rely on ADB state).
    - [ ] Verify connection to `localhost:9222/json/version` (using `fetch`).

- [x] Task: Conductor - User Manual Verification 'Environment & Connectivity' (Protocol in workflow.md)

## Phase 2: MCP Server ## Phase 2: MCP Server & CDP Integration CDP Integration [checkpoint: 4293a98]

- [x] Task: CDP Client Wrapper (119dc2b)
    - [ ] Create `src/lib/chrome.js`.
    - [ ] Implement `connectToChrome()`: Connects via `chrome-remote-interface`.
    - [ ] Handle connection lifecycle (ensure cleanup).
    - [ ] Add tests mocking the CDP connection.

- [x] Task: Tool Implementation - List Tabs (078d2eb)
    - [ ] Define Zod schema for `list_tabs` (empty object).
    - [ ] Implement handler using CDP `Target.getTargets` or `/json/list`.
    - [ ] Add integration test (mocking CDP response).

- [x] Task: Tool Implementation - Create Tab (60bc8d5)
    - [ ] Define Zod schema for `create_tab` (`{ url: string }`).
    - [ ] Implement handler using CDP `Target.createTarget`.
    - [ ] Add integration test.

- [x] Task: Tool Implementation - Close Tab (fe893f2)
    - [ ] Define Zod schema for `close_tab` (`{ tabId: string }`).
    - [ ] Implement handler using CDP `Target.closeTarget`.
    - [ ] Add integration test.

- [x] Task: MCP Server Assembly (d404452)
    - [ ] Create `src/server.ts`.
    - [ ] Initialize `McpServer` with Stdio transport.
    - [ ] Register tools and bind handlers.
    - [ ] Ensure `console.log` is NOT used for logging (interferes with Stdio); use `console.error` or a dedicated logger.

- [x] Task: Conductor - User Manual Verification 'MCP Server & CDP Integration' (Protocol in workflow.md)

## Phase 3: Integration ## Phase 3: Integration & Packaging Packaging [checkpoint: 70ba7d9]

- [x] Task: CLI Entry Point (1174)
    - [x] Create `bin/mcp-cdp-droid.ts`.
    - [x] Configure `commander` with `setup`, `start` (runs server), and `doctor` commands.
    - [x] Ensure executable permissions.
    - [x] Link locally (`npm link`) for testing.

- [x] Task: Structured Logging (1423)
    - [x] Implement a simple logger in `src/utils/logger.ts`.
    - [x] Ensure logs are written to stderr.
    - [x] Format critical errors as JSON for agent parsability.

- [x] Task: Final Documentation & Polish (README)
    - [x] Update `README.md` with usage instructions.
    - [ ] Verify `doctor` command checks for ADB and Chrome connectivity.

- [x] Task: Conductor - User Manual Verification 'Integration & Packaging' (Protocol in workflow.md)
