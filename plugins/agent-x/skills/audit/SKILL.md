---
name: audit
description: >-
  Standalone audit of a path, feature or the whole app (web, mobile, desktop, backend, database, infra, data):
  security, accessibility, i18n/RTL, tokens, permissions/scopes/IAM, dependencies/licenses, performance — report-only. Trigger on "/agent-x:audit", "security audit", "a11y audit", "is this secure/accessible".
---

# agent-x:audit

1. Scope: the path/feature the user names; whole repo only if asked (then sample by risk: auth, payments,
   input boundaries, file upload, admin).
2. Audit registry — run the ones that apply to the scope's kinds, in parallel, read-only (`all` = every row):
   | audit | runs when | by |
   |---|---|---|
   | security | always | security-auditor |
   | accessibility | UI (web/mobile/desktop) | a11y-auditor |
   | i18n / RTL | the project supports locales or RTL | a11y-auditor (hard-coded strings, missing keys, physical left/right) |
   | design tokens | UI with a design system | code-reviewer (raw values where tokens exist) |
   | permissions / scopes | mobile manifests & Info.plist vs actual use; OAuth scopes; IAM policies; CSP | security-auditor |
   | dependencies & licenses | always when a manifest is in scope | security-auditor (`npm audit`/`pip-audit`/`osv-scanner`, license list) |
   | performance | perf budget set or hot path in scope | code-reviewer (measured or `unmeasured`) |
   | infra policy | infra in scope | security-auditor (checkov/tfsec/trivy/kube-linter if installed) |
   | data / PII | database or data in scope | security-auditor |
   Pass the profile paths. Anything other than clean fails an `/agent-x` gate unless the human waives it.
3. Report findings by severity (critical / high / medium / low) with file:line, exploit or user impact,
   and fix. Anything not checkable with available tooling is listed as `unmeasured`, not passed.
