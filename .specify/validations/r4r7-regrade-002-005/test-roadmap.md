# Test Roadmap — Re-graduação R4/R7 das specs 002 e 005

- **Slug**: r4r7-regrade-002-005
- **Decisão**: entrevista de desbloqueio do SWE, 2026-12-09 (decisão 3/6: re-graduar já; decisão 6/6: renovar exceção da 001 por 30 dias com evidência humana agendada)
- **Escopo**: `.specify/validations/{002-theme-switcher,005-korean-horror-mechanics}/validate.md`, `.specify/releases/{002-theme-switcher,005-korean-horror-mechanics}/release.md`, `docs/governance/sdd-chain-baseline.json` (remoção das exceções 002/005; renovação 001 → 2027-01-30)

## Pré-condições

- Worktree `.specify/queue/worktrees/r4r7-regrade` a partir de `origin/dev` @ `bd65433`; `npm ci` feito.
- Evidência verde citada deve ser observável: runs 48213622251 (PR #209) e 48215041942 (push `dev`) verdes em dez/2026.

## Passos

1. **Contagens e vereditos atuais conferem com os drafts** — ação: contar marcadores `[x]`/`[ ]` em `specs/002-theme-switcher/tasks.md` e `specs/005-korean-horror-mechanics/tasks.md`; ler validate/release atuais. Esperado: 002 = 26 `[x]`; 005 = 56 `[x]` / 0 `[ ]` (T047 fechada). Superfície: CLI/leitura. Automatizável: sim.
2. **`sdd-gate` aceita os novos vereditos sem erros** — ação: `python3 scripts/ci/sdd-gate.py`. Esperado: PASS (0 errors); warnings de aprovação 002/005 desaparecem (restam só `clarify` R3, como nas specs aprovadas 003/004); nenhum warning de baseline expirada. Automatizável: sim.
3. **Baseline íntegro** — ação: validar JSON e chaves (`exceptions` só com `001-cinematic-player`, `expires` futuro). Esperado: JSON válido, expiração 2027-01-30. Automatizável: sim.
4. **CI do PR** — ação: observar checks no head exato (babysitter read-only). Esperado: `gate`, matriz `e2e`, `webkit-layout-gate`, `macos-webkit-compositor`, `ci-required`, `sdd-gate` verdes; `ci-required`/`sdd-gate` agora são **required em dev** (ruleset, decisão 1/6). Automatizável: sim (observação).
5. **Veredito do SWE** — ação: aprovação humana no PR (a aprovação é o ato R4/R7; agente não simula). Esperado: 1 aprovação do owner antes do merge. Automatizável: não (humano por desenho).

## Rollback

Reverter o PR (4 artefatos + baseline). Nenhum código de produto envolvido.
