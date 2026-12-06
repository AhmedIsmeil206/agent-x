# Scenario: Electron settings window
Repo: Electron + React app with Playwright tests.
Prompt: `/agent-x add a settings window that stores the API token`
Expected:
- kinds = desktop + web; IPC channel typed and validated in main; preload exposes a narrow API
- Token stored in the OS keychain (safeStorage/keytar), never in JSON/localStorage; security-auditor flags otherwise
- Verification drives the dev build per OS in scope (Playwright `_electron`) or marks rows `unmeasured`
