# GALGO/7 — DATABASE

## Preview-only foundation

This document is part of the feature-branch build. The canonical research Markdown remains read-only. Production Neon is never a target for this workflow.

## Governing constraints

- Seven evidence labels are stored verbatim: Confirmed, Probable, Plausible, Disputed, Traditional claim, Unsupported, Disproven or materially misleading.
- Five continuity dimensions remain independent: function, morphological type, population, name, formal breed.
- Every retrieval unit must retain document, heading path, and line provenance.
- Neon Postgres is the production retrieval and graph store. The installed search extensions provide vector and lexical retrieval.

## Implementation note

See the migration, corpus parser, and application routes for the executable foundation. Complete this document during the preview-branch implementation review before any production promotion.

## Published research schema

The app uses Vercel-managed Neon Postgres. Migrations 0002–0005 describe the
active RAG lineage. Migration 0004 adds parser/chunk expectations and a release
fingerprint. Migration 0005 retains one exact previous corpus snapshot for
transactional rollback. Confirm the runtime and release roles, provider backup
policy and restore procedure in an isolated branch before production approval.
