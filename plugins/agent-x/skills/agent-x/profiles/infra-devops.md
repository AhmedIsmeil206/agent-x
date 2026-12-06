# Profile: infra-devops
kind: infra

Covers infrastructure and delivery: Terraform/OpenTofu, Pulumi, CloudFormation/CDK, Kubernetes manifests, Helm,
Kustomize, Argo CD/Flux, Docker/Compose, CI/CD pipelines (GitHub Actions, GitLab CI, CircleCI, Jenkins, Bitrise,
fastlane), Ansible, serverless configs, observability config (Prometheus rules, Grafana, Sentry, Datadog).
Project.md overrides any default.

## Architecture
- Everything as code in the repo; no console click-ops. Environments differ only by values/vars files
  (dev → testing/staging → production), never by forked templates.
- Plan before apply: every change produces a reviewable plan/diff (`terraform plan`, `pulumi preview`,
  `helm diff`, `kubectl diff`, `cdk diff`) that is attached to the ticket. Apply to shared environments is the
  human's (or CI's) action, never the engine's.
- State is remote and locked; no state files or `.terraform/` committed; no secrets in code, values files or
  pipeline YAML — secrets come from the secret manager / sealed secrets / CI secret store by reference.
- Least privilege: IAM roles/policies scoped to the resources used; no wildcard actions on `*` resources; CI uses
  OIDC federation over long-lived keys.
- Blast radius: changes to networking, IAM, DNS, databases, ingress and shared modules are C2. Destructive diffs
  (destroy/replace of stateful resources) require explicit human approval with a backup/restore plan.
- Containers: pinned base images by digest or exact tag, non-root user, minimal image, health checks, resource
  requests/limits, read-only root FS where possible.
- Kubernetes: readiness/liveness probes, PodDisruptionBudget, rolling update strategy, no `latest` tags, labels per
  the repo's convention.
- CI/CD: jobs pinned (actions by SHA or exact version), caches keyed, least-privilege `permissions:`, required
  checks named in branch protection, deploy jobs gated by environment approvals.
- Progressive delivery: route/traffic cutover, canary or blue/green as the project defines (`Cutover` in
  project.md); every rollout has a rollback that is one command or one revert.

## Commands (defaults if project.md is silent)
`terraform fmt -check`, `terraform validate`, `tflint`, `terraform plan -out` · `helm lint`, `helm template | kubeconform`,
`helm diff upgrade` · `kubectl diff -f` (read-only) · `docker build` + `hadolint` · `actionlint` for GitHub Actions ·
`checkov` / `tfsec` / `trivy config` / `kube-linter` if installed.

## Verification
- Static: fmt, validate, lint, policy scan (checkov/tfsec/trivy/conftest) — results attached.
- Plan/diff against the lowest environment, read-only; every resource change classified create / update in place /
  replace / destroy, with the stateful ones called out.
- Ephemeral checks where possible: `docker compose up` + health check, `kind`/`k3d` cluster for manifests,
  `act` for GitHub Actions jobs, `terraform plan` on a sandbox workspace.
- After the human applies to the lowest environment: health URL / probe / smoke test results recorded before
  promoting to the next environment.

## Release
Promotion order lowest → production, each step a separate approved change with its own rollback. See
`references/release.md` §infra.

## Structure checklist
- [ ] As code; env differences only in values/vars
- [ ] Plan/diff attached; stateful replace/destroy explicitly approved
- [ ] No secrets or state in the repo; secrets by reference
- [ ] Least-privilege IAM / CI `permissions`; OIDC over static keys
- [ ] Images pinned, non-root, health-checked, resources set
- [ ] K8s probes, PDB, rollout strategy; no `latest`
- [ ] CI actions pinned; required checks and environment approvals
- [ ] Policy/lint scans clean or findings waived by the human
- [ ] Rollback is one command or one revert, written down
