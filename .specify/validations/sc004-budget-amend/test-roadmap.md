# Test Roadmap — Emenda SC-004 (≤10s → ≤30s alinhado)

- **Slug**: sc004-budget-amend
- **Decisão**: entrevista de desbloqueio do SWE, 2026-12-09 (decisão 4/6)
- **Escopo**: `specs/004-wcag-aaa-audit-pipeline/spec.md` (SC-004 + menções normativas), `contracts/test-suite-api.md`, `tests/e2e/accessibility.spec.js` (string de benchmark + comentário). Sem mudança de asserções, timeouts ou cobertura.

## Passos

1. **Consistência textual** — ação: `grep` por `10s`/`10000` nos três arquivos. Esperado: nenhum valor normativo antigo restante fora das clarificações históricas (preservadas e declaradas superseded na emenda). Automatizável: sim.
2. **Suíte de acessibilidade verde** — ação: `npx playwright test tests/e2e/accessibility.spec.js --project=desktop-chromium`. Esperado: PASS, benchmark agregado registrado. Automatizável: sim.
3. **`sdd-gate` PASS** — ação: `python3 scripts/ci/sdd-gate.py`. Esperado: PASS (warnings pré-existentes apenas). Automatizável: sim.
4. **CI do PR** — ação: babysitter read-only no head exato. Esperado: matriz verde (a suíte emendada roda em todas as legs). Automatizável: sim.

## Rollback

Reverter o PR; nenhum comportamento de teste muda (só texto/comentário/string de log).
