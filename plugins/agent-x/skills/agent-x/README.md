# agent-x

Gated multi-agent engineering engine for Claude Code, for any stack, language and kind of work: web, mobile
(React Native, iOS, Android, Flutter), desktop (Electron, Tauri, native), backend, databases, infra/DevOps,
data pipelines, libraries/CLIs and test automation — from ticket to release and post-release watch. Full guide (install, sequence,
every command and agent): see the team guide page, or the files in `references/`.

## Install
Plugin (team): `claude plugin marketplace add AhmedIsmeil206/agent-x` then `claude plugin install agent-x@agent-x`.
Global skill (single machine): `bash global/install.sh` from the source folder. Use one of the two, not both.

## Commands (plugin names; the global install uses `/agent-x-<name>`)
`/agent-x:agent-x <Jira key | spec | text>` · `/agent-x:init` · `/agent-x:models` · `/agent-x:spec` ·
`/agent-x:review` · `/agent-x:audit` · `/agent-x:resume <id>` · `/agent-x:rollback <id>` · `/agent-x:qa` (batch QA
triage + fix waves) · `/agent-x:qc` (regression pack, manifests) · `/agent-x:release` (release prep + watch) ·
`/agent-x:guide`

## Team use of `.agent-x/`
Commit: `project.md`, `lessons.md`, `CONTEXT.md`, `adr/`, `specs/`, `follow-ups.md`, `STATUS.md`,
`STATUS_CHANGELOG.md`, `known-issues.md`, `qc/`, `rca/`.
Ignore: `runs/` (per-person working state) and `graphify-out/`. Run ids are `<YYMMDD>-<user>-<slug>` so two
people never collide. `lessons.md` is append-only, one line per lesson, so merges stay trivial.

## Lint hook
Formats only the file just edited, when the project has that formatter. Turn it off per repo with
`Hook: off` in `.agent-x/project.md`, or per shell with `AGENTX_HOOK=0`.

## Guard hook
Blocks commits/pushes to protected branches, force-push, `--no-verify`, `git stash`, `reset --hard`/`clean -f` and
reading secret files. Protected branches come from `Protected:` in `.agent-x/project.md` (default main, master,
develop, production, release/*, hotfix/*). Turn it off with `Guard: off` or `AGENTX_GUARD=0`.
