# Test roadmap — a11y audit timeout

- **Slug**: `a11y-audit-timeout`
- **Branch**: `fix/a11y-audit-timeout`
- **Scope**: `tests/e2e/accessibility.spec.js` (FR-003/SC-004 da spec 004; bug `.specify/bugs/accessibility-axe-color-contrast` revisitado)
- **Surface**: CLI (Playwright, Chromium headless). Sem UI de produto alterada.

## Defeito reproduzido

Em host mais lento que o runner de CI, a varredura Axe dos 5 temas no Estado 1
excede o timeout padrão de 30 s de `playwright.config.js` e o teste falha por
timeout, não por violação de acessibilidade:

- `npx playwright test tests/e2e/accessibility.spec.js --project=desktop-chromium --grep "Estado 1" --reporter=list` → `1 failed`, `Test timeout of 30000ms exceeded` (execução de 32,9 s, 2026-12-07).
- Mesma execução com `--timeout=120000` → `1 passed` em 14,9 s, sem violações Axe.

## Correção

`test.describe.configure({ retries: 0, timeout: 90_000 })` no topo do arquivo,
com justificativa em comentário. Nenhuma asserção é alterada; o orçamento
agregado de 10 s (SC-004) continua apenas registrado em log, como antes.

## Pré-condições

- `npm ci` (ou `node_modules` compartilhado via symlink na worktree).
- Navegadores Playwright instalados (`npx playwright install --with-deps chromium`).
- Servidor de teste: o webServer do próprio `playwright.config.js`
  (`scripts/serve-e2e.mjs`, Range-capable).

## Passos

| # | Ação | Resultado esperado | Automatizável? |
|---|---|---|---|
| 1 | `npx playwright test tests/e2e/accessibility.spec.js --project=desktop-chromium --reporter=list` | 4 passed; Estado 1 sem timeout | sim |
| 2 | Conferir no log que não houve `Test timeout` nem assertiva de violação | ausência de `failed` | sim |
| 3 | `git diff` do arquivo | apenas o timeout + comentário | sim |

## Rollback

Reverter o commit: o teste volta ao timeout padrão de 30 s (comportamento
anterior), sem mudança de produto.

## Evidência

`.specify/validations/a11y-audit-timeout/evidence.md`.
