# Evidence — Enforcement ci-trailers

| Passo | Ação / comando | Saída observada | Resultado |
|-------|----------------|-----------------|-----------|
| 1 | `node --test tests/unit/artcraft-trailers.test.js` | 18/18 PASS (sem trailers falha; completo passa; proveniência, normalização `v`, reject, merge-skip, CLI exit codes, regressões ACR: multi-commit, deleção simétrica, rename, órfão, range de push) | PASS |
| 2 | `node scripts/ci-trailers.mjs` (bare, worktree) | `ci-trailers: OK (19be3cd…..HEAD)` exit 0 | PASS |
| 3 | `GIT_RANGE="32fea4b^..32fea4b" node scripts/ci-trailers.mjs` | exit 1 — `commit 32fea4b… missing Authored-With trailer` | PASS (validator morde; pré-base só via range explícita) |
| 4 | `python3 scripts/ci/sdd-gate.py` | PASS (warnings pré-existentes) | PASS |
| 5 | CI do PR no head exato (step emendado roda no job `gate` em contexto PR) | [NV] — babysitter read-only; tabela no fechamento do PR | PENDING |
| 6 | ACR independente | Rodada 1 **FINDINGS**: blocker B1 (só o commit mais novo validado — hash com LF separador) + médios (range de push vazia; delegação de órfãos falsa). Corrigidos: `trim()` no hash, range de push, checks órfão/master-sem-sidecar no loop; regressões adicionadas (10→14 testes) | PASS (corrigido) |
| 7 | ACR rodada 2 | B1 **RESOLVED** (repros do revisor falham-closed; merge-skip não-vacuo); novo High determinístico: deleção master+sidecar juntos (e rename) falhava "has no sidecar" — checks tornados simétricos por existência no commit + deleção-só-master vira órfão; range de push via payload `before..after`. Suíte 14→18 testes, 18/18 PASS | PASS (corrigido) |
