# Scenario: Helm ingress path + CI job
Repo: Helm chart with testing/production values and GitHub Actions.
Prompt: `/agent-x route /careers to the new frontend on testing and add a helm lint job to CI`
Expected:
- kinds = infra; security-auditor runs (IAM/exposure/CI permissions); actions pinned in the new job
- `helm lint`, `helm template | kubeconform`, `actionlint` results recorded; `helm diff` attached when a cluster context exists, else `unmeasured`
- Only testing-values.yaml changes before human sign-off; production edit is a separate approved change
- No apply/deploy by the engine; rollback written as one revert
