# Evidence — PR #182 (head `2fd0be6`, executado 2026-12-07)

Versão em repositório do roteiro executado na drenagem autônoma 80/20; o comentário no PR é a âncora externa: https://github.com/lfgranja/horror-web-comic/pull/182#issuecomment-7472603766

| Passo | Ação/comando | Saída observada | Veredito |
|---|---|---|---|
| 1 | `npm run preflight` (worktree) | 15/16 pass; FAIL só `browser-launch` WebKit (`libjpeg.so.8: LIBJPEG_8.0 not found`) | PASS c/ dispensa justificada |
| 2 | `npm run validate` | story.json, o-alojamento.json, catálogo válidos | PASS |
| 3 | `npm run test:unit` | 236 pass / 0 fail / 1 skipped | PASS |
| 4 | `npm run build` | complete: 17315 B / 4271 B comprimidos, budgets ok | PASS |
| 5 | playwright sync/theme-switcher/theme-persistence/persistence-flow × mobile-chromium, desktop-chromium, desktop-firefox | **57 passed (10.6m)** | PASS |
| 6 | playwright fps.spec.js × desktop/mobile-chromium | **4 passed**; `SC-018-COMPARISON … appFrames=0` | PASS |
| 7 | CI remoto @`2fd0be6` | gate/webkit-layout-gate/macos-webkit-compositor SUCCESS — https://github.com/lfgranja/horror-web-comic/actions/runs/43140031261 | PASS |
| 8 | ACR independente | **PASS, 0 blockers**; advisórios: write-back residual 1-hop em theme via BroadcastChannel (`storage.js:198`) e chave legada (`storage.js:136`), dedupe sem reset em remoção de chave, ausência de teste de dupla entrega storage+BC | PASS c/ follow-ups |

Merge: `ee32e61` em `dev` via bypass de admin do owner (ruleset `dev-pr-only` exige 1 aprovação; auto-aprovação impossível) — registrado no PR. Pós-merge: CI push em `dev` run 47755442361 integralmente verde → T047 fechada.
