# Release — 002-theme-switcher

- **Slug:** 002-theme-switcher
- **Spec:** `specs/002-theme-switcher/spec.md`
- **Gate:** R7
- **Tipo:** retroativo (governança SDD) — re-graduação 2026-12-09
- **Data:** 2026-12-09
- **Status:** **RELEASED** (retroativo)

## Validação (R4)

- `.specify/validations/002-theme-switcher/validate.md` — **APPROVED** (retroativo, com limites declarados): tarefas 26/26, loop cross-tab corrigido (PR #182 + ciclos #193/#196/#201) e matriz E2E verde sustentada (runs 48213622251 e 48215041942 em dez/2026). Substitui o veredito CONDITIONAL/NOT READY de 2026-11-12, cujo bloqueio (E2E vermelho) está sanado.

## Escopo / versão (SemVer)

- Feature de UI integrada ao produto (theme switcher, 5 atmosferas, persistência/sincronização conforme spec). Registro retroativo; versionamento/publicação do produto seguem o repositório e histórico em `dev`/`main` (sem tag criada nesta re-graduação).

## Changelog (síntese rastreável)

- **FRs/tasks:** implementação conforme `specs/002-theme-switcher/{spec,plan,tasks}.md` (T001–T026 concluídas): controle de atmosfera, temas/tokens, persistência/sincronização, conformidade de layout/a11y prevista na spec, integrado ao player.
- **Correções posteriores rastreáveis:** PR #182 (loop cross-tab de escrita tema/sensorial — causa raiz dos runs vermelhos de nov/2026); PRs #193/#196/#201 (write-backs residuais, durabilidade de recebimento — ciclos 80/20 #2–#4).
- **Evidência:** matriz E2E completa verde em dez/2026 (runs citados no validate.md), incluindo as suítes `theme-persistence`/`theme-switcher`/`sync`/`persistence-flow` em todas as legs.

## Estado autoritativo

R7 sustentado por R4 aprovado nesta re-graduação. A exceção correspondente foi removida de `docs/governance/sdd-chain-baseline.json`.

## Rollback

- Reverter commits da feature no histórico git e reconstruir (`npm run build`); estado de preferência de tema em storage do cliente é tolerante a ausência do controle (fallback de tema/default conforme produto).

## Comunicação

- **Mantenedores:** contratos em spec/plan/tasks/checklists; mudanças afetam UI/estilos/storage de tema.
- **Usuários:** capacidade de seleção/persistência de atmosfera visual presente na build entregue.

## Limitações

- Retroativo; sem re-execução isolada completa de E2E/perf/Lighthouse dedicada à feature nesta validação `[NV]` (evidência = matriz completa verde). Sessões manuais/AT permanecem no escopo da spec 001.
