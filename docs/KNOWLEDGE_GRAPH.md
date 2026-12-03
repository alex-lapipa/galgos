# GALGOS knowledge graph

The application queries the active institutional-map document and its stored graph in Neon. Canonical Markdown remains the source of the graph vocabulary and documented relationships.

## Institutional view

- `/api/institutional-graph` exposes the explicit institutional view in `nodes` and `relationships`. Every relationship resolves through its `sourceId` and `targetId`, while the existing source and target labels remain available.
- The response places document classification and coverage links in `metadata`, with their own endpoint nodes. The visual graph displays documented institutional edges.
- The boundary validates the four institutional node types and seven institutional predicates against the map, including typed endpoint existence, uniqueness and presence of stored explicit edges. A malformed or incomplete graph fails the request, and the interface identifies its deterministic fallback.
- Node IDs use the ingestion identity based on type and normalised label. Edge IDs use the ordered endpoint IDs and predicate in the institutional source. Existing short node and edge aliases still resolve. Both screen layouts use the same graph payload and selection URL.
- Stored relationship provenance exposes the public repository path and available source location fields. Related passages come from a separate search and are labelled accordingly. Coordinates describe layout. Confidence describes curation, and the graph makes no claim of statistical probability, causality or equal evidence quality.

## Research integrity

The seven evidence labels are Confirmed, Probable, Plausible, Disputed, Traditional claim, Unsupported, and Disproven or materially misleading. The five independent continuity dimensions are function, morphological type, population, name and formal breed. These classifications are independent of the graph’s presentation.

Validate changes to the view with the canonical frontmatter contract tests, then exercise live nodes, edges, source links and related passages on an isolated preview before release. Corpus metadata remediation, ingestion, snapshot recovery and the full Gold retrieval evaluation follow the procedures in [deployment and rollback](DEPLOYMENT.md).
