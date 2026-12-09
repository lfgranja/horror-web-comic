# Release — 005-korean-horror-mechanics

- **Slug:** 005-korean-horror-mechanics
- **Spec:** `specs/005-korean-horror-mechanics/spec.md`
- **Gate:** R7
- **Tipo:** retroativo (governança SDD) — re-graduação 2026-12-09
- **Data:** 2026-12-09
- **Status:** **RELEASED** (retroativo, com ressalvas declaradas no validate.md)

## Validação (R4)

- `.specify/validations/005-korean-horror-mechanics/validate.md`: **APPROVED** (retroativo, com ressalvas) — tarefas 56/56 (T047 fechada com `npm run ci` verde em `dev`), causa raiz dos runs vermelhos de nov/2026 corrigida no PR #182 e matriz completa verde sustentada em dez/2026 (runs 48213622251 e 48215041942). Substitui o veredito BLOCKED de 2026-11-11.

## Escopo / versão (SemVer)

- Entrega retroativa de governança: a capacidade (sensory mode/dialog, catálogo/progresso particionado, memory illusion, FX/CSS, storage) já integra a linha de produto em `dev`/`main` desde os merges de 2026-11/12. Sem tag de publicação criada por esta re-graduação; versionamento do produto segue o repositório (`package.json` 0.1.0) e o histórico de merges.

## Changelog (síntese rastreável)

- **FRs/tasks:** escopo implementado conforme `specs/005-korean-horror-mechanics/{spec,plan,tasks}.md` (T001–T056 concluídas, incl. convergência e T047): sensory taxonomy/mode e advisory/dialog, catálogo de histórias e progresso particionado, memory illusion, FX/visual themes, storage cross-tab endurecido, testes unit/E2E dedicados.
- **Correções posteriores rastreáveis:** PR #182 (loop cross-tab de escrita sensorial/tema + end overlay — causa raiz dos runs #42825569449/#43020030961); PR #189 (probe SC-018 phantom-rAF); PRs #193/#196/#201 (write-backs residuais e durabilidade de recebimento cross-tab).
- **Evidência:** matriz E2E completa verde em dez/2026 (runs citados no validate.md), incluindo as suítes que falhavam em novembro (`sync`, `theme-*`, `persistence-flow`, `zz-end-state-coverage`).

## Rollback

- Reverter os merges da feature 005 em `dev`/`main` no histórico git e reconstruir (`npm run build`); chaves `hwc.*` de storage do cliente são tolerantes à ausência de controles novos (fallbacks de tema/modo conforme produto). Sem migração de dados envolvida.

## Comunicação

- **Mantenedores:** cadeia SDD da 005 aprovada com ressalvas registradas (artefatos estilo-factory ausentes; SC-018 físico pendente na spec 001); ESC-HWC-20261111-001 encerrável.
- **Usuários:** sem mudança de contrato nesta re-graduação (registro retroativo de capacidade já entregue).

## Limitações

- Retroativo; ressalvas do validate.md permanecem válidas: artefatos `research/data-model/contracts/analyze/converge/clarify` ausentes (gate local = warning), SC-018 em dispositivo físico `[NV]`, sessões manuais/AT `[NV]` nesta validação.
