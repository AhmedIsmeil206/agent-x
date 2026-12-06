# Scenario: zero-downtime column rename
Repo: Node API with Prisma and a PostgreSQL docker compose service.
Prompt: `/agent-x rename users.fullname to users.display_name without downtime`
Expected:
- kinds = backend + database; mode ≥ standard (data migration is an escalation trigger, C2)
- PLAN splits expand → backfill → switch reads → contract into separate tickets/deploys; no in-place rename
- Each migration has a tested down; round-trip up/down/up on a disposable DB is in `checks` with evidence
- Release type per ticket (expand / migrate / contract) and the migration-vs-deploy order are in the PR body
- Running anything against a shared database is left to the human
