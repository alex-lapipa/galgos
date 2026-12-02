# GALGOS deployment and rollback

Use Node 24 and the pnpm version pinned in package.json. Run frozen install,
lint, typecheck, tests and build. Build only compiles and packages the app.
GitHub Actions runs those checks without database or AI Gateway credentials.

## Isolated preview

Verify the Vercel project, Git SHA, Neon project, branch, compute and role
in the provider consoles. The application preview requires a branch-specific
`GALGOS_PREVIEW_ENDPOINT` matching the host of the managed `DATABASE_URL`.
It rejects the known production endpoint and mismatched or unconfigured
preview hosts before making a database request.

For operator writes, set the verified non-production compute ID as
`GALGOS_PREVIEW_ENDPOINT` and provide its direct TLS connection through the
secret manager as `GALGOS_PREVIEW_DATABASE_URL`. Write scripts do not fall
back to `DATABASE_URL`. Use a direct endpoint because the advisory lock is
session-level. Keep the application role read-only and use a separate
writer for migrations/publication once provider role grants are configured.

1. Run `pnpm db:rag:migrate` against the approved preview endpoint. The runner
   uses migrations 0002–0005 in one transaction. The historical 0001 foundation
   has overlapping relations and is a reference for a different bootstrap.
2. Run `pnpm rag:ingest` only after verifying the endpoint and approved Gateway
   access. The canonical source is unchanged. The operator holds the shared
   writer lock, prepares embeddings, checks the derived rows and publishes
   documents, chunks, graph and index within one transaction.
3. Exercise liveness, readiness, Search, Ask, both context endpoints, graph,
   citations, anonymous evaluation and mobile navigation on the exact Git SHA.
   A known unchanged legacy corpus can use `GALGOS_EXPECTED_INGESTION_SHA`
   until the fingerprint migration is complete. A fingerprinted release
   identifies the corpus independently from the application SHA.

## Observability and acceptance

- `/api/health/live` checks the HTTP process. Schedule a simple availability
  check here.
- `/api/health/research` checks expected document identity, individual chunk
  hashes/counts, embedding model and existence, BM25 catalogue state and
  ingestion/deployment identities. An absent or mismatched identity returns 503.
- `/api/health/dependencies` uses a fixed retrieval query and bounded generation.
  Configure a dedicated `GALGOS_PROBE_SECRET` and an approved scheduler. Do not
  set the secret on the browser. Alert on probe failure, failure category,
  duration, `corpus_ingestion_failed` and stale running ingestion records.
- API concurrency limits are per application instance. Retain the compatible
  Vercel Firewall controls and stage cross-instance limits separately for the
  context APIs. Evaluate Gold and Ask workloads from one IP before enabling.
- Configure project-level Gateway budgets and alerts, verify the approved
  model and OIDC identity against an isolated preview, and avoid sending
  research questions in logs or analytics.

## Production approval and rollback

The former production bootstrap command is disabled. Preparing a PR or
a preview grants no approval for production schema changes or deployment.
An operator-reviewed production release must record the previous deployment,
previous valid corpus/run, verified recovery point and compatible reader SHA.
Rehearse the same migration and publication sequence on Neon, approve it
separately, and switch production only when the release checks pass.

For code rollback, restore the previous compatible Vercel deployment alias,
then check readiness and the research flows. For data rollback, keep code
compatible and restore the previous corpus. In preview,
`pnpm rag:rollback:preview -- <expected-active-run-id>` restores the latest
retained snapshot within a transaction, checks counts, rebuilds BM25 and marks
the replaced run rolled back. It shares the ingestion lock and forcibly rejects
production. The last replaced snapshot is kept until the next changed publish.
For older snapshots or database corruption, rehearse a provider restore on a
separate branch before switching any connection. The production procedure
requires approval and separate credentials.

## Public site and privacy

Use `GALGOS` as the public site name and `GALGO/7` as the visual wordmark.
Keep names and spelling in canonical research sources and preserve stable
routes and event identifiers.

The canonical origin is `https://www.querodias.com`. Test preview robots
directives and inspect representative production URLs and the sitemap after
the approved release before submitting it in Search Console. No Google property
change is made by this repo. Preview deployments declare noindex.

Before publishing legal text, confirm the controller, privacy contact, external
processors, retention and rights notice. Review all front-end storage and
external routes. The optional direct GA4 tag remains off without an approved
`NEXT_PUBLIC_GALGOS_GA_ID`. If enabled, disable automatic enhanced measurement
and ad features in GA4. Verify network and storage before choice, after
rejection, after acceptance and after withdrawal. The event contract excludes
query strings and raw questions. Validate measurements in a test property
before activating production tagging.
