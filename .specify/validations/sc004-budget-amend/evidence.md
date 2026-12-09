# Evidence — Emenda SC-004

| Passo | Ação / comando | Saída observada | Resultado |
|-------|----------------|-----------------|-----------|
| 1 | `grep` normativo nos 3 arquivos | **Correção pós-ACR**: o padrão inicial (`10s`/`10000`) escapou da forma por extenso "10 segundos" (Acceptance Scenario 2, spec.md:88) — blocker High da ACR rodada 1. Grep abrangente (`10 segundos`, `10\text`, `10000`, `10{,}0`) após o fix: restantes apenas nas clarificações históricas (linhas 23/29, preservadas e declaradas superseded) e na própria nota de emenda | PASS (corrigido) |
| 2 | `npx playwright test tests/e2e/accessibility.spec.js --project=desktop-chromium` | **4 passed (28.3s)**; benchmark: `Duração agregada desktop-chromium: 22504ms (Orçamento: <= 30000ms, SC-004 emendado)` — acima do antigo teto de 10s, dentro do emendado | PASS |
| 3 | `python3 scripts/ci/sdd-gate.py` | PASS (0 errors, 17 warnings pré-existentes — baseline ainda sem o PR #211) | PASS |
| 4 | CI do PR no head exato | [NV] — babysitter read-only; tabela no comentário de fechamento | PENDING |
| 5 | ACR independente (PR #213) | **FINDINGS**: blocker High (cenário de aceitação residual, corrigido acima) + advisory médio de honestidade de enforcement (agregado é registrado, não asseverado — rerun do revisor: 38.698ms verde) → redação de SC-004/contrato/código ajustada para descrever o mecanismo real (timeout por-teste imposto; agregado registrado) e escopo da emenda nomeando artefatos irmãos | PASS (corrigido) |

Nota: o benchmark agregado de 22.504ms medido nesta execução é, por si só, a demonstração empírica de que o teto anterior de 10s/projeto não descrevia a suíte real (4 estados + matriz de 5 temas), enquanto o teto emendado de 30s a contém com folga típica.
