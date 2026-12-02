# GALGO/7 — CORPUS_INGESTION

## Preview-only foundation

This document is part of the feature-branch build. The canonical research Markdown remains read-only. Production Neon is never a target for this workflow.

## Governing constraints

- Seven evidence labels are stored verbatim: Confirmed, Probable, Plausible, Disputed, Traditional claim, Unsupported, Disproven or materially misleading.
- Five continuity dimensions remain independent: function, morphological type, population, name, formal breed.
- Every retrieval unit must retain document, heading path, and line provenance.
- Lakebase Search and Postgres are the sole production retrieval and graph store.

## Implementation note

See the migration, corpus parser, and application routes for the executable foundation. Complete this document during the preview-branch implementation review before any production promotion.

## Application corpus package

`corpus/sources.txt` lists the canonical Markdown and legacy ZIP entries the
app publishes. Preserve source paths and document identities when updating it.
`pnpm corpus:prepare` generates the deployment-local corpus package and fails
if a listed source or archive entry cannot be read. The app reads and caches
the generated package and never scans the repository or opens the ZIP at runtime.
The current package matches the audited 49-document corpus byte for byte.
See [deployment and rollback](DEPLOYMENT.md) for controlled database operations.
