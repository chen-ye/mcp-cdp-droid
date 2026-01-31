# Product Guidelines

## Project Identity
- **Name:** `mcp-cdp-droid`
- **Focus:** Bridging Android Chrome with the Model Context Protocol using the Chrome DevTools Protocol.

## Documentation Tone & Style
- **Primary:** Technical and Precise. Instructions should be clear, concise, and technically accurate.
- **Secondary:** Helpful and Instructive. Include examples and brief rationales for complex steps (e.g., *why* we need the ADB loopback).

## User Interaction & Feedback
- **Onboarding:** Use an **Interactive CLI Wizard** to guide users through the initial pairing, ADB connection, and environment setup. This aligns with the goal of "mobile ergonomics" by reducing manual command typing.
- **Error Handling:**
    - Provide **User-Friendly Suggestions** for common failure points (e.g., "Chrome is not running", "ADB pairing failed").
    - **Agent-Readable Logs:** Ensure detailed error logs are available in a structured format (e.g., JSON or clear key-value pairs) so that AI agents can parse and attempt self-correction.

## Technical Standards
- **Standardization:** Adhere to the Model Context Protocol (MCP) specification for all tool definitions and communication.
- **Security:** Ensure all debug connections are bound to the local loopback interface.
