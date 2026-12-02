# Dependency security verification

The audited lockfile contained 68 distinct advisory IDs, 52 in the production
dependency graph. The original advisory CSV was unavailable. The approval plan
contains the original 68-ID inventory. The frozen replacement lockfile resolves
all production graph advisories reported in the new pnpm scan. Scans are
point-in-time observations and must be repeated at release.

- Next and its ESLint configuration moved together to 16.4.6. Next/Sharp and
  image/OG feature conditions were considered during triage. The patched Next
  release is used regardless of whether a particular condition applies.
- AI SDK and Gateway were patched within their existing majors. The compatible
  release set has no minimum-release-age policy exceptions.
- AdmZip and gray-matter's YAML dependency are patched. The app package now
  prepares the explicitly listed research files and ZIP entries before runtime.
- The scoped pnpm overrides keep affected transitive dependencies on compatible
  release lines. ESLint 9.39.5 is the common peer-compatible release for the
  current Next lint plugins, and is deprecated. Keep this toolchain development
  only and move to ESLint 10 when the dependency peer ranges support it.
- Two moderate minimatch advisories remain in the TypeScript ESLint tree via
  minimatch 10.2.5. [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249)
  and [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4)
  have no compatible patch reported for that line. Lint consumes repository
  controlled config and paths in CI. The dependency is absent from the
  production audit. Follow the TypeScript ESLint update rather than forcing
  minimatch 11 into its dependency range.

Verification uses a frozen install followed by peer check, lint, typecheck,
tests and a build with release credentials absent. Audit separately with
`pnpm audit --json` and `pnpm audit --prod --json`.

pnpm 11 permits only the reviewed, exact esbuild 0.28.2 and unrs-resolver
1.11.1 install scripts. Verify the lockfile, fixed versions and clean install
again when their versions change.
