---
name: review
description: >-
  Standalone senior code review of a diff, branch or PR against the repo's profile and project rules,
  with blocking vs non-blocking findings and file:line evidence. Trigger on "/agent-x:review",
  "review this PR", "review my changes".
---

# agent-x:review

1. Resolve the diff: an explicit PR/branch/commit range from the user, else `git diff` of the working
   tree against the merge base (read-only git commands only).
2. Load `.agent-x/project.md` (+ lessons.md) and the profile(s) for the touched packages.
3. Pick reviewers from the diff (diff-driven): always `code-reviewer`. In parallel: `security-auditor` when the
   diff touches auth, input handling, secrets, SQL, file I/O, permissions, IPC/preload, IAM, CI workflows or
   infra; `a11y-auditor` when it touches UI; `integration-tester` when it touches a contract (API schema, DB
   migration, public library export, event/topic, IPC channel) or infra plans. Also flag the release type the
   diff implies (`<AGENTX_HOME>/references/release.md` §2, e.g. native files → store binary).
4. Every blocking/critical/high finding is re-read in the code before it is reported (`<AGENTX_HOME>/references/evidence.md` §5).
   Merge all reviewers into one severity-sorted table with a verdict: APPROVE / APPROVE WITH NITS / CHANGES
   REQUESTED. On someone else's PR, post the review only after the user's yes; never approve or request changes on
   the platform on their behalf.
5. Present findings grouped: **blocking** · **should fix** · **nit**, each with file:line and a concrete fix.
   Report the structure checklist score. Do not edit code unless the user then asks; if they do, hand the
   fixes to `implementer` in quick mode.
