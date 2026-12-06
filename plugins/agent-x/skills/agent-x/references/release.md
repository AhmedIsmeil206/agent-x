# Release and post-release — any kind

Owner of: release classification, versioning, changelog/release notes from trailers, release trains, QC hand-off,
staged rollout, post-release watch, rollback-first. Used by `/agent-x:release` and at the end of an `/agent-x` run
when project.md has a `Release` section. **The engine prepares; humans or CI ship.** Publishing to a store or
registry, applying infra, running production migrations and flipping production flags are always the human's action.

## 1. Trailers (set on every ticket commit and PR body, by `ax commit` and git-manager)
```
Refs: <ISSUE-KEY>                 one per ticket; how tooling answers "is X shipped?" (never by SHA reachability)
Ships-with: <ISSUE-KEY>           tickets that must ship together (partner declaration)
Release-Type: <see §2>
Release-Note: <one user-facing line>   (and Release-Note-<locale>: … for each supported locale)
```

## 2. Release classification (decided per ticket at the PLAN GATE, re-checked from the diff before the PR)
| kind | Types (lowest risk first) | Diff signals that force the higher type |
|---|---|---|
| web | static/CDN-only · server deploy · flagged rollout | server/SSR code, env/config, routing/cutover |
| mobile | OTA/JS-only (CodePush/EAS Update/Revopush/Shorebird) · store binary · forced update | native dirs (`ios/`, `android/`), native deps, permissions/entitlements, app config |
| desktop | auto-update patch · full installer · forced update | native modules, signing/entitlements, updater code, installer config |
| backend | app-only deploy · deploy with migration · breaking API (versioned) | migrations, contract diff breaking, env/secrets, queues/topics |
| database | expand · migrate/backfill · contract (drop) | any destructive DDL, large-table lock |
| infra | plan-only change · in-place update · replace/destroy | stateful resources, IAM, networking, DNS |
| data | additive model · backfill · breaking schema | output schema change, consumer list non-empty |
| library | patch · minor · major | public-surface diff (`profiles/cli-library.md`) |
A forced/breaking type needs a written reason and named sign-offs in the PR body (who approved, from which role).

## 3. Version + changelog
- Version bump follows the classification (semver for libraries/APIs; build number + marketing version for apps).
- `CHANGELOG.md` entry grouped by Added/Changed/Fixed/Removed/Security, generated from `Release-Note` trailers of
  the shipped commits; QC notes (all keys, with links) and consumer notes (only `Release-Note` lines, per locale)
  are separate outputs.

## 4. Trains (when the project ships selectively)
Integration branch (e.g. `develop`) → release branch cut from the last release tag or `main`:
1. `candidates`: keys merged to the integration branch and not yet released (from `Refs:` trailers), with their
   `Ships-with` groups; a group ships whole or not at all.
2. `pick`: cherry-pick the chosen keys' commits onto a `pick/<train>` branch in merge order; conflicts stop for the
   human. Never merge the integration branch wholesale into the release branch.
3. QC on the train build (§5) → merge the train with a merge commit → tag → ship (§6).
4. `sync`: merge the tag back into the integration branch so it never drifts behind.
5. Drift report (weekly or at each cut): unreleased work older than 14 days, listed with owners.
The project's own release scripts and branch model always win; this is the default shape.

## 5. QC hand-off
`/agent-x:qc` produces, per release: the regression pack (areas touched by the shipped keys, each scenario with
priority and a **NOT VERIFIED** column for what the engine's own verification could not reach) and screen/route/
endpoint manifests where QC needs them (`evidence.md` §3). Jira flow if synced: ready-for-QC → QC pass/fail; a QC
fail reopens the ticket and is fixed on the same branch/run (bug track).

## 6. Ship checklist (presented, not executed)
Build/sign (signing identity, notarization, provisioning) · artifact content check (`npm pack --dry-run`, bundle
size, binary contents) · staged rollout plan (OTA tier / store phased % / canary % / flag %) · migration order vs
deploy order · rollback command written down and tested where cheap · monitoring dashboard and alert links ·
support/marketing notes if any.

## 7. Post-release watch — rollback first
For the watch window project.md names (default 24 h; first hour closely):
- Compare against the pre-release baseline: crash-free sessions/users, error rate, p95 latency, key funnel,
  infra health (Sentry / Datadog / Grafana / store vitals via the MCP tools or CLIs available).
- Spike beyond the threshold → **rollback first, investigate second**: OTA rollback / halt phased rollout / flag
  off / redeploy previous version / revert PR + cutover (`/agent-x:rollback`). The human runs the command; the
  engine has it ready and says so.
- Then the RCA document (`root-cause.md` §RCA document), a regression test, a lesson line, and the run marked
  `Reverted` if code was rolled back.

## 8. Feature flags
Risky changes ship dark behind the project's flag system with an owner and a removal ticket; the flag's default,
targeting and kill-switch are in the PR body. Stale flags past their removal date appear in the drift report.
