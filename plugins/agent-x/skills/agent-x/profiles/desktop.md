# Profile: desktop
kind: desktop

Covers Electron, Tauri, and native desktop UI (SwiftUI/AppKit on macOS, WPF/WinUI/.NET MAUI on Windows, Qt, Flutter
desktop). Project.md overrides any default. UI inside a webview (Electron renderer, Tauri frontend) also follows
`web-react.md` or `web-generic.md`.

## Architecture
- Process boundary is the main design decision. Electron: main (Node, OS access) ↔ preload (narrow `contextBridge`
  API) ↔ renderer (no Node). `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`. Tauri: Rust
  commands are the only OS surface; capabilities/allowlist scoped per window.
- IPC is a contract: typed channel names and payload schemas validated on the receiving side (the main process
  treats renderer input as untrusted). No generic "run anything" channel.
- OS integration through one module each: file system, shell/open-external (allowlist URLs), notifications, tray,
  menus, global shortcuts, deep links/protocol handlers, auto-launch.
- Persistence: app data under the OS app-data dir; secrets in the OS keychain (keytar / safeStorage /
  tauri-plugin-stronghold / Keychain / Credential Manager), never in plain JSON or localStorage.
- Windows/multi-window state, sleep/resume, offline and single-instance lock handled explicitly.
- Platform differences isolated (`process.platform` switch in one place, or per-OS files), not scattered.

## Commands (defaults if project.md is silent)
Electron: lint `npx eslint --fix <files>` · typecheck `npx tsc --noEmit` · test `npx vitest run` · e2e
`npx playwright test` (Playwright `_electron`) · package `electron-builder` / `electron-forge make`.
Tauri: `cargo clippy`, `cargo test`, frontend per its web profile, `tauri build`. Native: see `languages.md`.

## Verification
- Launch the dev build (`environment` agent / `ax env up` with the project's dev command) and drive it: Playwright
  for Electron, WebDriver (tauri-driver) for Tauri, XCUITest/Appium/WinAppDriver for native; else the built-in
  computer-use or screenshot tooling if the session has it; else `unmeasured`.
- Per OS in `constraints.platforms` (macOS / Windows / Linux): window sizes from the design (default 1024×768 and
  1440×900), light/dark theme, high-DPI scaling, keyboard shortcuts per OS (Cmd vs Ctrl), menu bar vs in-window menu.
- Packaging smoke: the packaged artifact installs, launches, and its auto-update channel resolves (dry run), when
  the ticket touches packaging, signing or update code.

## Release
Version in the manifest, changelog, code signing + notarization (macOS) / Authenticode (Windows), update feed
(electron-updater / Tauri updater / Sparkle / MSIX) with staged rollout. See `references/release.md`.

## Structure checklist
- [ ] Main / preload / renderer (or core / UI) boundary respected; no OS access from UI code
- [ ] IPC channels typed and validated on the receiving side; no catch-all channel
- [ ] `contextIsolation`, `sandbox`, no `nodeIntegration`; CSP set; `openExternal` allowlisted
- [ ] Secrets in the OS keychain; app data in the app-data dir
- [ ] Platform code isolated; shortcuts and menus per OS
- [ ] Window state, single instance, sleep/resume, offline handled
- [ ] Design system tokens in the UI; light/dark; high-DPI assets
- [ ] Unit tests for core logic; e2e for the changed flows
