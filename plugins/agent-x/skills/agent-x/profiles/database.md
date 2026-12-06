# Profile: database
kind: database

Covers schema and data work: SQL (PostgreSQL, MySQL/MariaDB, SQL Server, SQLite), NoSQL (MongoDB, DynamoDB,
Redis, Cassandra), search (Elasticsearch/OpenSearch), ORMs and migration tools (Prisma, Drizzle, TypeORM,
Sequelize, Alembic, Django migrations, Flyway, Liquibase, golang-migrate, Rails/Laravel/EF Core migrations).
Project.md overrides any default. App code that calls the database follows its backend profile.

## Architecture
- Every schema change is a versioned migration in the repo's tool; never a manual change on a shared environment.
- Zero-downtime by default — **expand → migrate → contract** as separate tickets/deploys: add nullable column / new
  table / dual-write → backfill in batches → switch reads → drop old only after the release that stops using it.
  Renames are add + copy + drop, never in-place on a live table.
- Locking awareness: large-table `ALTER`, index creation (`CREATE INDEX CONCURRENTLY` / online DDL / `pt-osc` /
  `gh-ost`), `NOT NULL` with default, foreign keys with `NOT VALID` then `VALIDATE` — state the lock taken and the
  table size assumption.
- Every migration has a tested down/rollback, or a written reason it is irreversible plus a restore plan (backup /
  PITR point) approved at the PLAN GATE.
- Data migrations/backfills: idempotent, batched, resumable, throttled, with a dry-run count and a verification
  query (row counts / checksums before vs after).
- Constraints in the database (PK, FK, unique, check, not null) not only in app code; indexes justified by a query.
- Queries: parameterized only; no N+1; pagination by keyset for large sets; `EXPLAIN (ANALYZE)` for new or changed
  hot queries.
- PII: classified columns, encryption/masking where policy requires, retention and deletion paths; no production
  data copied into fixtures.

## Commands (defaults if project.md is silent)
Migrate up/down against a disposable database (docker compose service or testcontainers): `prisma migrate dev`,
`drizzle-kit migrate`, `alembic upgrade head` / `downgrade -1`, `python manage.py migrate`, `flyway migrate`,
`rails db:migrate` / `db:rollback`. Lint SQL with `squawk` / `sqlfluff` if present.

## Verification
- On a disposable DB seeded to a realistic shape: up → app tests → down → up again (round-trip clean).
- Schema diff (before/after dump) is the contract axis; integration-tester lists every consumer of changed
  tables/collections (grep, graphify, ORM models, views, reports, ETL jobs).
- Performance claims only with `EXPLAIN` output or a timed run on a stated row count; else `unmeasured`.
- Backfill: dry-run counts, then verification query results recorded in the ticket.

## Release
Migration ordering vs app deploy stated (migrations before code for expand; code before migration for contract),
production runbook with lock/time estimate, backup/PITR confirmation, and the rollback step. See
`references/release.md` §database. Running a migration on a shared/production database is always the human's call.

## Structure checklist
- [ ] Versioned migration in the repo's tool; no manual DDL
- [ ] Expand/migrate/contract split for any breaking change; no in-place rename/drop on live data
- [ ] Lock and duration stated; online/concurrent DDL for large tables
- [ ] Down migration tested, or irreversibility approved with a restore plan
- [ ] Backfill idempotent, batched, resumable, verified
- [ ] Constraints and indexes in the DB, each index tied to a query
- [ ] Parameterized queries; no N+1; keyset pagination for large sets
- [ ] PII classified and handled; fixtures synthetic
- [ ] Round-trip (up/down/up) passes on a disposable DB
