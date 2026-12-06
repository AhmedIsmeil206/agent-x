# Profile: data-pipeline
kind: data

Covers batch and streaming data work: dbt, Airflow/Dagster/Prefect, Spark/PySpark, Beam, Kafka/Kinesis consumers,
warehouse SQL (BigQuery, Snowflake, Redshift, Databricks), notebooks promoted to jobs, and ML training/serving
code. Project.md overrides any default.

## Architecture
- Layered models (staging → intermediate → marts, or bronze → silver → gold); one source of truth per metric.
- Jobs are idempotent and re-runnable for a partition/date; no "append and hope". Late and duplicate events
  handled explicitly (dedupe keys, watermarks).
- Schemas are contracts: source and output schemas declared (dbt contracts/sources, Avro/Protobuf/JSON Schema with
  a registry); breaking changes versioned like an API.
- Data quality checks at boundaries: not null, unique, accepted values, referential, freshness, row-count deltas
  (dbt tests, Great Expectations, Soda).
- Backfills are parameterized, batched and resumable, with a dry-run row estimate and cost estimate.
- PII classified; masking/hashing in staging; no production extracts in fixtures or notebooks committed with
  outputs.
- ML: training reproducible (pinned data snapshot, seed, config), metrics logged, evaluation on a held-out set
  against the current model before promotion; feature definitions shared between training and serving.

## Commands (defaults if project.md is silent)
`dbt build --select <model>+` / `dbt test` · `sqlfluff lint` · `pytest` for transforms · Airflow
`dags test <dag> <date>` · Spark local mode tests.

## Verification
- Run the changed models/jobs on a sample or dev dataset; compare row counts, key metrics and schema before/after
  (the contract axis); list every downstream consumer (dashboards, exports, ML features) of a changed model.
- Data-quality tests green; freshness unchanged or improved.
- Cost/perf claims only with the warehouse's query profile or bytes-scanned numbers; else `unmeasured`.
- ML: offline metrics vs baseline with the same evaluation set; no promotion on a regression without approval.

## Release
Deploy order (schema/registry first, producers before consumers for additive changes), backfill runbook, and
rollback (re-point to the previous model/table version). See `references/release.md` §data.

## Structure checklist
- [ ] Layering respected; one definition per metric
- [ ] Idempotent, partition-scoped, re-runnable jobs; late/duplicate data handled
- [ ] Input/output schemas declared; breaking changes versioned
- [ ] Data-quality tests at boundaries
- [ ] Backfill parameterized, batched, resumable, estimated
- [ ] PII masked; no real data or notebook outputs committed
- [ ] ML: reproducible training, baseline comparison, shared feature definitions
