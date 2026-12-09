# Evidence — ciclo 17 (ACR nits PR #228 + residual #53/#49)

[EV] 2026-12-09T17:47:29-04:00 (worktree /home/luis/development/horror-web-comic, branch fix/acr-nits-residual-close@3f51805)

## #53 (repo-scoped absence gate) — PASS
- `node --test tests/unit/artcraft-absence.test.js` => 3/3 pass (suites: no ArtCraft binary tracked in git; none under node_modules; no repo-local PATH entry).
- `git ls-files -z | rg artcraft|vectorcraft` => only spec/docs/tests/fixture paths; no binaries. `node_modules` offenders: (none). Repo-local PATH entries: none offending.
- Host fact (out of repo, tooling): `/usr/bin/vectorcraft-cli` present (maintainer host) — outside repo scope; the automated gate intentionally covers the repo-controllable surface (CI-greenfield identical). Literal "PATH" criterion remains a SWE governance decision (issue kept open).

## #49 (act / nektos) — OMITTED WITH JUSTIFICATION
- `command -v act` => NOT_INSTALLED on maintainer host (2026-12-09). Agent did not install (operator action). CI gate `node scripts/ci-trailers.mjs` (workflow job `gate`) is the authoritative enforcement; local simulation optional per task/spec. Documented in `docs/authoring.md` §nektos/act.

## ACR PR #228 low nits — fixed (doc-only)
1. `docs/authoring.md` §Licenciamento: per-app scope recorded (vectorcraft = sole master-authoring app, sole ASSETS.md on host) + explicit #65 fallback before using any other suite app; nominative-reference claim narrowed (docs/tests/spec names/provenance sidecars; not a redistributed brand asset).
2. (same text) removed "only in docs" overclaim; now states "referência nominativa (docs, nomes de testes/spec internos e proveniência de sidecar), nunca como asset de marca redistribuído".
3. `specs/003-artcraft-local-authoring/attestation.md` §5: mirror-sweep sentence scoped to normative texts touched by this attestation (spec.md SC-007a, plan.md, docs/authoring.md); historical Q&A mentions and constitution drift remain explicitly classified, not "current floor".
4. `docs/authoring.md`: added "Acessibilidade de autoria" section referencing `docs/authoring-accessibility.md` (companion, not duplicated) — closes the #63 completeness-map omission.
5. Attestation addendum 2026-12-09 (ciclo 17) records the four fixes.

## Diff scope
- Only `docs/authoring.md`, `specs/003-artcraft-local-authoring/attestation.md`, and this validation folder (roadmap+evidence) changed. No src/tests/scripts/assets/media-src.
