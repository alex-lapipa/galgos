# querodias agent rules

1. Read the `00_` methodology corpus before altering application logic.
2. Preserve the exact seven evidence categories and five continuity dimensions.
3. Never invent historical links, sources, metadata, coordinates, or quantitative values.
4. Never silently modify research Markdown; treat GitHub Markdown as human-readable canonical source.
5. Use a Neon branch for every development change; never run corpus migrations against production.
6. Preserve document, section, line, source, claim, and relationship provenance.
7. Keep database migrations and parser changes synchronized; test retrieval before promotion.
8. Consult current Vercel and Neon documentation before changing platform integrations.

## Release operations

Application builds must be credential-free and must never invoke database scripts.
Read [deployment and rollback](docs/DEPLOYMENT.md) before any release activity.
Verify the provider project, preview branch, compute endpoint and role before
configuring the separate write connection. A preview label alone cannot establish
isolation. Production migrations, deployment and promotion require explicit approval.
