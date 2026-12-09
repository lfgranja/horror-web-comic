# Test roadmap — ciclo 17 (ACR nits PR #228 + residual #53/#49)

- Scope: doc-only fixes for the 4 low non-blocking ACR findings from PR #228
  (comment https://github.com/lfgranja/horror-web-comic/pull/228#issuecomment-7563995106)
  + explicit justification for #49 (act absent) + evidence re-run for #53.
- Files touched: `docs/authoring.md`,
  `specs/003-artcraft-local-authoring/attestation.md`,
  `.specify/validations/acr-nits-residual/{test-roadmap,evidence}.md`.

## Steps

1. [automatable] Re-run `node --test tests/unit/artcraft-absence.test.js` (3/3).
2. [automatable] Confirm `act` is not installed (`command -v act`).
3. [automatable] Confirm no ArtCraft binaries tracked / no node_modules offenders /
   repo-local PATH clean; record host `/usr/bin/vectorcraft-cli` as out-of-repo tooling.
4. [automatable] Verify T039 text now records per-app scope + #65 fallback and
   narrows nominative-reference claim; verify attestation §5 states sweep scope;
   verify authoring references `docs/authoring-accessibility.md`.
5. [automatable] `git diff --name-only` shows only the 4 doc/evidence files.
