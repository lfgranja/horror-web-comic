# Test roadmap — PR #182 cross-tab sync loop fix (executado retroativamente 2026-12-07)

Head executado: `2fd0be6` (worktree própria `.specify/queue/worktrees/pr182-verify`, detached no head exato do PR). PR: https://github.com/lfgranja/horror-web-comic/pull/182

| # | Passo | Esperado | Automatizável | Evidência |
|---|---|---|---|---|
| 1 | `npm run preflight` | toolchain ok (exceto WebKit local) | sim | 15/16; única falha `browser-launch` WebKit (libjpeg ABI do host — dispensa justificada, evidência WebKit vem do CI remoto) |
| 2 | `npm run validate` | manifestos/catálogo válidos | sim | PASS |
| 3 | `npm run test:unit` | suíte verde | sim | 236 pass / 0 fail / 1 skipped |
| 4 | `npm run build` | build + budgets ok | sim | 17315 B script / 4271 B style comprimidos |
| 5 | E2E sync/theme/persistence (chromium+firefox) | verde | sim | 57/57 |
| 6 | `tests/perf/fps.spec.js` chromium | 4/4, `appFrames=0` | sim | 4/4 |
| 7 | CI remoto nos 3 jobs no SHA exato | SUCCESS | sim | run 43140031261 |
| 8 | ACR independente (outro agente/sessão) | sem blockers | sim | PASS, 4 advisórios registrados no PR |

Rollback: revert do merge `ee32e61` em `dev` (restaura loops cross-tab — não recomendado; registrado apenas como caminho formal).
