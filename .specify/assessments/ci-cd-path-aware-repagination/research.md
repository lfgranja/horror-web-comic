# Idea Research: Repaginação path-aware do CI/CD

- **Slug**: `ci-cd-path-aware-repagination`
- **Created**: 2026-12-08
- **Evidence confidence (overall)**: high for the repository facts (measured); medium for solution payoff (the sharding gain is `[INF]` until measured). All research fronts completed.

## Users & Demand

- The only known user is the maintainer (SWE `lfgranja`); there is no external customer signal. Demand is stated, not observed: the request itself plus the measured cost below. (confidence: medium, ASSUMPTION for demand)
- Measured cost on this repo: every PR executes the full `gate` twice (a `push` run and a `pull_request` run) because `ci.yml` declares `on: push` with no branch filter and `on: pull_request`. PR #203's two `gate` legs took 41m32s and 40m22s; PR #204 took ~39m56s and ~39m48s. [source: .github/workflows/ci.yml:3-5; gh pr checks 203/204, 2026-12-07/08] (confidence: high, cited)
- The 5-project Playwright matrix is serial (`workers: 1`) by design; the same matrix is run by `gate` and partly duplicated by `webkit-layout-gate` (4 explicit specs) and `macos-webkit-compositor` (webkit perf only). [source: playwright.config.js:9; .github/workflows/ci.yml]
- Branch governance today: `dev` has branch protection with `enforce_admins: true` and **no required checks**; `main` has classic branch protection requiring the `head-must-be-dev` context (`strict: true`, 1 approving review, `enforce_admins: false`), and both rulesets also require 1 approval. `head-must-be-dev` is not produced by any workflow in this repo (its status is pending), so `main` already carries a permanently pending required check — the exact failure class this assessment is about; PR #204 merged only because admins are not enforced. [source: gh api repos/lfgranja/horror-web-comic/branches/main/protection and /branches/dev/protection, 2026-12-08]
- An earlier ruleset-only read missed classic branch protection and concluded the checklist was stale; the checklist (`docs/governance/satellite-adoption-checklist.md:21`) is accurate. Rulesets and classic protection must both be read. [same source]
- Measured duplication per PR commit (run elapsed, same SHA): `e363c26` 39m59s + 39m52s; `7830548` 41m35s + 40m27s; `20f3ee8` 40m21s + 41m10s ⇒ ~80 runner-minutes per commit. A docs-only commit (`55f1c97`) ran 49m03s on the PR and 58m19s on the push twin. [source: gh run view --json createdAt,updatedAt, 2026-12-08; .github/workflows/ci.yml:3-5] (confidence: high)
- Gate duration distribution in run `47981089355` (push to main): 42m24s total, of which the E2E matrix is 37m22s (88%), perf 2m16s, Lighthouse 42s, setup and static checks ≈1.5 min. Optimizations that do not touch E2E are rounding error. [source: gh run view timings, 2026-12-08] (confidence: high)

## Prior Art

- Current pipeline (GitHub Actions): `gate` = preflight → validate → unit → build:images → build → E2E matrix → perf → trailers → Lighthouse, plus `webkit-layout-gate` (4 specs × 2 WebKit projects) and `macos-webkit-compositor` (`test:perf:webkit`). [source: .github/workflows/ci.yml]
- A prior assessment on another ALVO (Forgejo-based, pasted by the user) reached a phased `go` with a structural rejection of `paths:` on required workflow triggers and adopted: always trigger → `changes` job → domain jobs → single `if: always()` aggregator as the required context. Its Forgejo specifics are [NV] here; the GitHub equivalents are covered in the Data & Constraints section.
- Change-based test selectors exist and are documented: Vitest `--changed`, Jest `--changedSince`, Nx `affected`, Turborepo filters, Bazel target selection, pytest-testmon, Playwright `--only-changed`. Their failure modes are documented by their own maintainers (see Evidence Against).

## Market & Context

- GitHub is the CI provider here (public repo, standard runners). Public-repo standard runners are free on every OS including macOS; larger runners are billed. [source: docs.github.com billing pages, accessed 2026-12-08] (confidence: high, cited; pricing [NV] because it changes)
- The current architecture predates any required-check enforcement; the "optimize CI" question is therefore about wall-clock latency and signal quality, not about dollar cost (public repo = $0 on standard runners).
- Alternatives users rely on today: none needed for correctness; the cost of doing nothing is a ~40-minute feedback loop and two full runs per PR.

## Data & Constraints

- **Skipped workflow vs skipped job**: a workflow skipped by path/branch filters creates no status → a required check stays **Pending** and blocks merge. A *job* skipped by `if:` reports **success** (accepted required states: success, skipped, neutral). Recommended pattern: always-run workflow + `changes` job + conditional domain jobs + one `if: always()` aggregator carrying the required context name. [source: docs.github.com workflow syntax, status checks, troubleshooting required status checks, accessed 2026-12-08] (confidence: high, cited)
- **Concurrency**: `cancel-in-progress` on PRs saves duplicate runs; a cancelled required check is `cancelled` (not accepted) and blocks until a new run passes. Never cancel `main`/deploy/merge-queue runs. [source: docs.github.com concurrency + status checks, accessed 2026-12-08] (confidence: high)
- **Merge queue**: batches PRs on `gh-readonly-queue/*`, rebuilds later entries when an earlier one fails, requires the `merge_group` event in every workflow reporting a required check. Worth it only for high-traffic branches. [source: docs.github.com managing a merge queue, accessed 2026-12-08] (confidence: high on mechanics, medium on worth)
- **Caching**: 10 GB per repo, entries unused for 7 days evicted, immutable, shared across branches. PR-created caches are scoped to `refs/pull/.../merge`; forks can read base-branch caches, so never cache secrets or privileged binaries. [source: GitHub Actions limits + dependency caching docs, accessed 2026-12-08]
- **Artifacts**: 90-day default retention; upload only on failure with shorter retention. [source: actions/upload-artifact docs, accessed 2026-12-08]
- **Billing limits**: `fail-fast` defaults true; job timeout default 360 min, hosted hard cap 6 h; explicit 30–45 min timeouts catch hangs sooner. [source: workflow syntax + limits docs, accessed 2026-12-08]
- **Affected-test selection**: only a selector with a provably complete dependency graph over all inputs may gate. Documented blind spots: Vitest does not track `toMatchFileSnapshot` files; Jest requires a static graph ("no dynamic requires"); Nx ignores undeclared inputs and generator-time changes; Turborepo treats all packages as changed on shallow checkout; pytest-testmon inherits coverage.py limits and cannot merge parallel results; Bazel correctness depends on hermeticity. Node's built-in runner has **no** changed-file selection at all. [source: official docs of each tool, accessed 2026-12-08] (confidence: high, cited)
- **Sharding**: Playwright `--shard` splits by file unless `fullyParallel`, where it balances tests; blob report + `merge-reports` is the documented way to merge shard reports; matrix max 256 jobs. [source: playwright.dev/test-sharding, accessed 2026-12-08]
- **Flaky quarantine**: retries classify results as passed/flaky/failed; `--fail-on-flaky-tests` turns flakes back into failures; quarantine should keep running the test non-blocking with an owner, issue link and expiry, not delete it. [source: Playwright retries/annotations docs; pytest flaky docs; Google Testing Blog, accessed 2026-12-08]
- **Aggregator pattern**: one job with `if: always()`, `needs: [all voting jobs]` and a stable `name:` is the only required context. A `needs` job defaults to REQUIRED (only `success` accepted); a job skipped because a dependency failed also reports `skipped`, which branch protection accepts, so without `always()` the aggregator is a false green. alls-green caveats: every voting job must be in `needs` (unlisted jobs are invisible), it covers one workflow only, and it costs an extra runner. [source: docs.github.com use-jobs + troubleshooting required status checks; github.com/re-actors/alls-green, accessed 2026-12-08]
- **No `paths` filter exists on `merge_group`** (only branch filters). A required path-filtered workflow must also run on the merge group or the queue stalls until the status-check timeout. [source: docs.github.com workflow syntax + merge queue docs, accessed 2026-12-08]
- **Platform limits**: matrix max 256 jobs per run; 50,000 check runs per suite; workflow file ≤500 KB; Free-plan concurrency 20 jobs total / 5 macOS; required-check names must be unique across workflows; a check must have run in the last 7 days to be selectable as required; a required check can be pinned to the app that reported it. [source: docs.github.com Actions limits + protected branches, accessed 2026-12-08]
- **Security must-keeps** for any redesign: explicit `permissions:` (the current `ci.yml` declares none), every action pinned to a full commit SHA (currently `@v4` tags), Dependabot for `github-actions` (currently npm only), no `pull_request_target` + head checkout + execution, cache writes only from trusted `push` runs, deploy isolated behind an environment with OIDC/attestation, and no `cancel-in-progress` on deploy/merge-group runs. [source: docs.github.com secure-use, OIDC, dependency caching, pull_request_target docs; SLSA; OpenSSF Scorecard, accessed 2026-12-08]
- **Measured redundancies in this repo**: `validate` runs twice per gate (standalone at `ci.yml:81-82` + inside `npm run build`); `webkit-layout-gate` re-runs four specs already in the matrix (its own comment says it adds no coverage); the macOS compositor re-runs WebKit fps specs; no `concurrency` (superseded commits keep running); no job timeouts; Playwright browser downloads uncached (~34 s gate, 43 s layout, 11 s macOS); three apt passes (~20 s + 34 s). [source: delegated repo audit of .github/workflows/ci.yml, playwright.config.js, package.json, 2026-12-08] (confidence: high)
- **Path-scopeable sets (audit)**: docs/`.specify`/root md → whole gate except trailers; `media-src/**` only → `build:images`/`build`/unit **and** the E2E specs that read the generated assets (`zz-content-audit-published`, degradation-production), since a media change can change OCR/degradation results; `src/scripts|styles|HTML` → no `build:images`, but full E2E/perf/Lighthouse; `src/data`/schema/`budget.json` → validate+build always; `tests/unit/**` → unit; `tests/e2e/**` → E2E; workflow changes → perf guard + trailers. `npm run build` and `ci-trailers.mjs` stay required for anything that can affect delivery. [source: same audit, corrected after review against tests/e2e/zz-content-audit-published.spec.js:13 and degradation-production.spec.js:50] (confidence: high)
- **Moving heavy suites post-merge**: full E2E is the only coverage for engine-specific classes this repo already hit (WebKit 320px/200% overflow, Firefox audio latch); Lighthouse is only 42 s. Safer order: dedupe + shard E2E + cache setup + path-gate docs-only, keeping a Chromium smoke + WebKit layout gate on PR and the full matrix post-merge/nightly. [source: audit §5] (confidence: medium-high)
- **Multilingual coverage (2026-12-08)**: web search was rate-limited (HTTP 429) in every language after the first English query, so per-language search was not possible. Direct reads of GitHub Docs localized pages verified the exact "Pending" warning sentence in pt, es, zh, ja, ko, de, fr and ru (it/nl return 404). No independent non-English community source was found in any language; the ja/ko pages are explicitly partly machine-translated. No non-English-only technical fact emerged. Localized "Pending" terms for future searches: Pendente (pt), Pendiente (es), 挂起 (zh), 保留中 (ja), 보류 중 (ko), Ausstehend (de), En attente (fr), Ожидание (ru). [source: docs.github.com/<locale>/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow, accessed 2026-12-08] (confidence: high for the docs read; low for the absence of community content)

## Evidence Against the Idea

- **Naive path filters on a required workflow deadlock merges** (skipped workflow → Pending). This is the strongest argument against the literal proposal "rodar apenas quando tocam o domínio/área/arquivos do teste".
- **Affected-test selection as a gate is unsound for this repo**: `node:test` has no changed-file selection, and E2E selection would be file-level (Playwright `--only-changed`), missing shared fixtures/helpers. A hand-built map would be unproven. Recommended: shadow mode + full suite in merge queue/nightly, promote only after a zero-escape period.
- **Moving heavy suites (Lighthouse/perf/full E2E) off PRs increases detection latency** and shifts regressions to main; it needs a compensating post-merge/nightly alert and a canary, otherwise "optimized" becomes "unobserved".
- **Merge queue is premature**: it multiplies runs and adds latency; docs frame it for busy branches. This repo has one maintainer and low PR volume.
- **CI redesign can become meta-work**: without a measured before/after and a preserved required gate, re-organization is not progress (repo prompt 0.9). Complexity (aggregators, `changes` sets, shadow selectors) is itself a maintenance cost and a bus-factor risk for a single maintainer.
- **Public repo = no dollar savings**; the only wins are wall-clock latency and duplicate-run elimination, so the case for aggressive path-scoping is weaker than it would be on a metered private repo.
- **A required aggregator can be a false green** if it lacks `always()` and a dependency fails: the dependent job reports `skipped`, which satisfies branch protection. The aggregator must inspect `needs.*.result` explicitly (or use alls-green with a non-skippable `changes` job).
- **A speed-focused redesign can widen supply-chain gaps**: the current workflow has no `permissions:`, tag-pinned actions, no `github-actions` Dependabot, and no deploy attestation. Optimization must not trade these away for minutes.
- **Wholesale moving E2E to nightly loses the main engine-specific signal**; the audit's safer order is dedupe/shard/path-gate first. [source: repo audit §5]

## Gaps & Open Questions

- [NEEDS CLARIFICATION] Which checks must remain required per PR, and which may be post-merge/nightly?
- [NEEDS CLARIFICATION] Does the repagination apply only to this repo, or must a mandatory instruction be added to every ALVO's next 80/20 cycle?
- [NEEDS CLARIFICATION] Is the deliverable of this cycle the assessment only, or also the workflow changes?
- [DONE] GitHub-semantics front: workflow skip = Pending; job skip = Success; a dependent skip can false-green a required aggregator; `merge_group` is mandatory for a merge queue. Sources in Data & Constraints.
- [DONE] Security/supply-chain front: MUST-KEEP constraints recorded in Data & Constraints.
- [DONE] Repo-audit front: measured gate distribution, redundancy inventory and top-5 optimizations (see Data & Constraints).
- [DONE, partial] Multilingual triangulation front: web search was rate-limited (HTTP 429) in every language after the first English query; official GitHub Docs translations were read directly in pt/es/zh/ja/ko/de/fr/ru (it/nl 404). No independent non-English community source was found, and no non-English-only technical fact emerged.

## Sources

- https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax (host: docs.github.com, policy: external, retrieved by delegated research agent; untrusted content)
- https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency (host: docs.github.com, policy: external)
- https://docs.github.com/en/pull-requests/reference/status-checks (host: docs.github.com, policy: external)
- https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches (host: docs.github.com, policy: external)
- https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue (host: docs.github.com, policy: external)
- https://docs.github.com/en/actions/reference/limits (host: docs.github.com, policy: external)
- https://docs.github.com/en/billing/reference/actions-runner-pricing (host: docs.github.com, policy: external)
- https://vitest.dev/config/changed (host: vitest.dev, policy: external)
- https://jestjs.io/docs/cli (host: jestjs.io, policy: external)
- https://nx.dev/ci/features/affected (host: nx.dev, policy: external)
- https://turborepo.com/docs/reference/run (host: turborepo.com, policy: external)
- https://bazel.build/basics/hermeticity (host: bazel.build, policy: external)
- https://github.com/tarpas/pytest-testmon (host: github.com, policy: allowlisted)
- https://testmon.org/ci/ (host: testmon.org, policy: external)
- https://playwright.dev/docs/test-sharding (host: playwright.dev, policy: external)
- https://playwright.dev/docs/test-retries (host: playwright.dev, policy: external)
- https://nodejs.org/api/test.html (host: nodejs.org, policy: external)
- https://docs.pytest.org/en/stable/flaky.html (host: docs.pytest.org, policy: external)
- https://testing.googleblog.com/2016/05/flaky-tests-at-google-and-how-we.html (host: testing.googleblog.com, policy: external)
- https://docs.github.com/en/actions/how-tos/manage-workflow-runs/skip-workflow-runs (host: docs.github.com, policy: external)
- https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks (host: docs.github.com, policy: external)
- https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-jobs-with-conditions (host: docs.github.com, policy: external)
- https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-jobs (host: docs.github.com, policy: external)
- https://github.com/re-actors/alls-green (host: github.com, policy: allowlisted)
- https://github.com/dorny/paths-filter (host: github.com, policy: allowlisted)
- https://docs.github.com/en/actions/reference/security/secure-use (host: docs.github.com, policy: external)
- https://docs.github.com/en/actions/reference/security/oidc (host: docs.github.com, policy: external)
- https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target (host: docs.github.com, policy: external)
- https://docs.github.com/en/actions/reference/workflows-and-actions/dependency-caching (host: docs.github.com, policy: external)
- https://docs.github.com/en/actions/concepts/security/artifact-attestations (host: docs.github.com, policy: external)
- https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments (host: docs.github.com, policy: external)
- https://securitylab.github.com/resources/github-actions-preventing-pwn-requests/ (host: securitylab.github.com, policy: external)
- https://github.com/ossf/scorecard/blob/main/docs/checks.md (host: github.com, policy: allowlisted)
- https://slsa.dev/spec/v1.0/requirements (host: slsa.dev, policy: external)
- https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow (host: docs.github.com, policy: external; localized variants verified under /pt, /es, /zh, /ja, /ko, /de, /fr, /ru)
