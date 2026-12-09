# Bug Verification: ci-trailers sem `main`

- **Slug**: ci-trailers-noop-enforcement
- **Tested**: 2026-12-09
- **Assessment**: ./assessment.md
- **Fix**: ./fix.md
- **Result**: verified (local; CI do PR como venue final)

## Checks performed

| Check | Command / action | Result | Notes |
|-------|------------------|--------|-------|
| Spec de trailers (novo) | `node --test tests/unit/artcraft-trailers.test.js` | PASS 18/18 | fixtures git temporárias reais (incl. regressões ACR rodadas 1–2: multi-commit, deleções/rename simétricos, range de push) |
| CLI sem trailers (fixture) | subprocesso com `GIT_RANGE=HEAD~1..HEAD` em repo temporário | exit 1, `missing Authored-With trailer` | T040 |
| CLI com trailers completos | idem, commit bom | exit 0, `ci-trailers: OK` | |
| Bare na worktree do PR | `node scripts/ci-trailers.mjs` | exit 0 `OK (19be3cd..HEAD)` | range padrão forward-only |
| Range explícita pré-base | `GIT_RANGE="32fea4b^..32fea4b" node scripts/ci-trailers.mjs` | exit 1 nomeando o commit | prova de que o validator morde; pré-base grandfathered no range padrão |
| Proveniência/normalização/reject/merge-skip | casos dedicados no spec | PASS | `v0.13.1` aceito; `9.9.9` vs `0.13.1` rejeitado; merge commit pulado |

## Residual risks

- O range em contexto de PR (`origin/<base>` em checkout `fetch-depth: 0`) é exercitado de fato no CI deste PR (job `gate` roda o step emendado sem args em contexto `pull_request`) — se a resolução de ref falhar nesse contexto, o step fica vermelho e o PR não mergea (fail-closed por desenho).
- Commits squash-merged futuros: o range `base..HEAD` em push inclui o squash commit; se ele tocar `media-src/` sem trailers no corpo, o gate falha — comportamento desejado (fail-closed), com a saída sendo trailers no corpo do squash.
