# Technology Stack

## Core Runtime & Language
- **Runtime:** Node.js (Latest stable version in Termux)
- **Language:** JavaScript (ES Modules)

## Primary Libraries
- **MCP Integration:** `@modelcontextprotocol/sdk` (Official SDK)
- **Chrome Interaction:** `chrome-remote-interface` (Lightweight CDP client)
- **Validation:** `zod` (Schema definition and input validation)

## CLI & User Experience
- **Interactive Prompts:** `inquirer` (Setup wizard)
- **Command Management:** `commander` (CLI arguments and subcommands)

## Infrastructure & Tooling
- **Environment:** Termux (Android)
- **Package Management:** `npm`
- **Testing:** `vitest` (Unit and integration testing)
- **External Dependencies:**
    - `android-tools` (Must be installed via `pkg install android-tools` in Termux for `adb` functionality).
    - `adb` (Requires manual setup for Wireless Debugging and port forwarding: `tcp:9222 -> localabstract:chrome_devtools_remote`).
