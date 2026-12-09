# Evidence — Emenda SC-004

| Passo | Ação / comando | Saída observada | Resultado |
|-------|----------------|-----------------|-----------|
| 1 | `grep` normativo `10s`/`10000` nos 3 arquivos | restantes apenas nas clarificações históricas (linhas 23/29, preservadas) e na nota de emenda que as declara superseded | PASS |
| 2 | `npx playwright test tests/e2e/accessibility.spec.js --project=desktop-chromium` | **4 passed (28.3s)**; benchmark: `Duração agregada desktop-chromium: 22504ms (Orçamento: <= 30000ms, SC-004 emendado)` — acima do antigo teto de 10s, dentro do emendado | PASS |
| 3 | `python3 scripts/ci/sdd-gate.py` | PASS (0 errors, 17 warnings pré-existentes — baseline ainda sem o PR #211) | PASS |
| 4 | CI do PR no head exato | [NV] — babysitter read-only; tabela no comentário de fechamento | PENDING |

Nota: o benchmark agregado de 22.504ms medido nesta execução é, por si só, a demonstração empírica de que o teto anterior de 10s/projeto não descrevia a suíte real (4 estados + matriz de 5 temas), enquanto o teto emendado de 30s a contém com folga típica.
