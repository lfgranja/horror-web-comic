# Evidence — Enforcement ci-trailers

| Passo | Ação / comando | Saída observada | Resultado |
|-------|----------------|-----------------|-----------|
| 1 | `node --test tests/unit/artcraft-trailers.test.js` | 10/10 PASS (sem trailers falha; completo passa; proveniência, normalização `v`, reject, merge-skip, CLI exit codes) | PASS |
| 2 | `node scripts/ci-trailers.mjs` (bare, worktree) | `ci-trailers: OK (19be3cd…..HEAD)` exit 0 | PASS |
| 3 | `GIT_RANGE="32fea4b^..32fea4b" node scripts/ci-trailers.mjs` | exit 1 — `commit 32fea4b… missing Authored-With trailer` | PASS (validator morde; pré-base só via range explícita) |
| 4 | `python3 scripts/ci/sdd-gate.py` | PASS (warnings pré-existentes) | PASS |
| 5 | CI do PR no head exato (step emendado roda no job `gate` em contexto PR) | [NV] — babysitter read-only; tabela no fechamento do PR | PENDING |
| 6 | ACR independente | Rodada 1 **FINDINGS**: blocker B1 (só o commit mais novo validado — hash com LF separador) + médios (range de push vazia; delegação de órfãos falsa). Corrigidos: `trim()` no hash, range `HEAD^1..HEAD` em push, checks órfão/master-sem-sidecar no loop; regressões adicionadas (suíte 10→14 testes, 14/14 PASS) | PASS (corrigido) |
