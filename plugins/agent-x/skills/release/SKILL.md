---
name: release
description: >-
  Prepare a release for any kind of project (web, mobile OTA/store, desktop, backend, database, infra, data,
  library): pick what ships by ticket trailer, classify the release type, bump the version, write changelog and
  release notes, build the QC pack and ship checklist, then guide the post-release watch with rollback first.
  Never publishes, applies or deploys itself. Trigger on "/agent-x:release", "cut a release", "prepare the train",
  "release notes", "what's ready to ship".
---

# agent-x:release

Rules: `<AGENTX_HOME>/references/release.md` (AGENTX_HOME = the agent-x skill folder). The project's own release
scripts, branch model and project.md `Release` section always win. Evidence rules: `<AGENTX_HOME>/references/evidence.md`.

1. **Scope.** Ask once, batched: release kind(s) from project.md packages · base (last release tag / `main`) and
   integration ref (`develop` / default branch) · target version or "suggest" · train or full release · audience
   locales for notes · Jira sync yes/no.
2. **Candidates.** `node <AGENTX_HOME>/setup/ax.mjs train candidates <base> <integration>` → keys with commits and
   `Ships-with` groups. Show them with each key's Release-Type and age; flag groups that are incomplete and work
   older than 14 days. The human picks the keys (a `Ships-with` group ships whole or not at all).
3. **Classify.** From the picked commits' diff, apply `release.md` §2 per kind; the highest type wins. A forced or
   breaking type needs a reason and named sign-offs before continuing.
4. **Prepare** (through `git-manager`, human-chosen branch names): `pick/<train>` branch with cherry-picks in merge
   order (conflict → STOP), version bump, `CHANGELOG.md` entry, QC notes and consumer notes per locale from
   `Release-Note` trailers. One commit per concern; PR into the release branch. Never merge the integration
   branch wholesale into a release branch.
5. **QC pack.** Run `/agent-x:qc release <base>..<pick-branch>` for the regression pack and any manifests QC needs.
6. **Ship checklist.** Present `release.md` §6 filled for this release: build/sign, artifact check output,
   rollout plan, migration vs deploy order, rollback command, dashboards. The human (or CI) ships.
7. **After ship.** Record the tag in each run's run-state (`phase: Released`) and `ax status`; propose
   `sync` of the tag back into the integration branch (git-manager PR). Then the **watch** (`release.md` §7): compare
   crash/error/latency/funnel against the pre-release baseline with the monitoring tools available; on a spike
   say "rollback first" with the exact command ready, then root-cause and an RCA document (`<AGENTX_HOME>/references/root-cause.md`).
8. Jira (if synced): comment the release/tag and set Fix version on every shipped key.

Output: candidates table, chosen keys, release type with reasons, version, notes paths, QC pack path, ship
checklist, rollback command, watch result. Everything not run is listed with its reason.
