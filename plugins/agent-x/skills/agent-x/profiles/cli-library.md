# Profile: cli-library
kind: library

Covers command-line tools, SDKs, shared packages, design-system packages and other code whose "UI" is a public API
or a terminal. Any language (`languages.md` for commands). Project.md overrides any default.

## Architecture
- The public surface is the contract: exported API, CLI commands/flags/exit codes/stdout format, config file
  schema. It is listed explicitly (barrel/`__all__`/`pub` items/manifest `exports`) and diffed on every change.
- Semver: breaking change = major (removed/renamed export, changed signature or default, changed exit code or
  machine-readable output); new optional capability = minor; fix = patch. Deprecate before removing.
- CLIs: parse args with the repo's parser; `--help` and `--version`; stdout for data, stderr for logs; non-zero exit
  on failure; `--json` (or the repo's machine format) stable; no interactive prompt when stdin is not a TTY.
- Libraries: no side effects on import; tree-shakeable exports (JS); no global state; errors typed; peer
  dependencies for frameworks; zero runtime dependency added without the plan saying so.
- Cross-platform paths/line endings/shells when the tool runs on more than one OS.

## Commands (defaults if project.md is silent)
From `languages.md`, plus the package build (`tsup`/`tsc -b`, `python -m build`, `cargo build --release`,
`go build`) and an API-surface check if the repo has one (api-extractor, `cargo semver-checks`, `griffe check`).

## Verification
- qa-tester drives the CLI as a user would: each command with valid, invalid, missing and conflicting flags,
  piped vs TTY, exit codes, `--json` output parsed. Libraries: the public API from a scratch consumer (pack →
  install into a temp project → import → call), not only from in-repo tests.
- integration-tester owns the contract axis: public-surface diff classified breaking/additive and checked against
  the planned version bump.

## Release
Version bump matching the surface diff, changelog entry, `npm pack --dry-run` / `twine check` / `cargo package`
content check, publish only by the human or CI. See `references/release.md` §library.

## Structure checklist
- [ ] Public surface listed; diff classified; version bump matches it
- [ ] Deprecations before removals; migration note for breaking changes
- [ ] CLI: help, version, exit codes, stdout/stderr split, stable machine output, non-TTY safe
- [ ] Library: no import side effects, typed errors, no new runtime dependency without approval
- [ ] Cross-platform behavior where the tool supports more than one OS
- [ ] Tests from the consumer's side (scratch install) plus unit tests
