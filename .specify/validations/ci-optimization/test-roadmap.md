# Test roadmap — ci-optimization

- **Slug**: `ci-optimization`
- **PR scope**: `.github/workflows/ci.yml` (triggers, concurrency, permissions, E2E matrix, aggregator), `tests/perf/zz-ci-budgets.spec.js` (guard updated), `STATE.md`, docs.
- **Surface**: CLI (GitHub Actions YAML + Playwright guard). No UI.
- **Preconditions**: worktree `.specify/queue/worktrees/ci-optimization` at `origin/dev` @ `6b7e515`; `node_modules` compartilhado via symlink; navegadores Playwright instalados.

## Steps

| # | Ação | Resultado esperado | Automatizável? |
|---|---|---|---|
| 1 | `python3 -c "import yaml; ..."` no `ci.yml` | YAML válido; jobs `gate`, `e2e`, `webkit-layout-gate`, `macos-webkit-compositor`, `ci-required`; `push` só em `dev`/`main` | sim |
| 2 | `npx playwright test tests/perf/zz-ci-budgets.spec.js --project=desktop-chromium` | 5 passed (guard atualizado: sem `paths:`, matriz com 5 projetos, agregador `always()` com todos os `needs`) | sim |
| 3 | `npm run test:unit` | 263 pass, 0 fail, 1 skip (teste dependente de `dist/`) | sim |
| 4 | Push do PR e observação do workflow novo | um único run `ci` por commit de feature; matriz E2E com 5 pernas; `ci-required` verde | sim (remoto) |
| 5 | Após o merge, próximo PR | runs duplicados por commit = 1 (antes: 2) | sim (remoto) |

## Rollback

Reverter o commit do PR: o `ci.yml` volta ao gatilho `push` sem filtro, ao gate único e à matriz serial; o guard volta a exigir a topologia antiga. Nenhum efeito de runtime do produto.
