# Validação de Entrega: 005-korean-horror-mechanics

- **Slug:** 005-korean-horror-mechanics
- **Spec:** `specs/005-korean-horror-mechanics/spec.md`
- **Plan:** `specs/005-korean-horror-mechanics/plan.md`
- **Tasks:** `specs/005-korean-horror-mechanics/tasks.md`
- **Gate:** R4
- **Tipo:** avaliação de estado atual — re-graduação com evidência atual (substitui a avaliação BLOCKED de 2026-11-11)
- **Data:** 2026-12-09
- **Resultado:** **APPROVED** (retroativo, com ressalvas declaradas; re-graduação decidida pelo SWE no ciclo 9 de `.specify/memory/STATE.md` e mergeada no PR #211, sem review explícito registrado — ver `.specify/validations/r4r7-regrade-002-005/evidence.md`)

> **Baseline:** a exceção `blocked` da 005 em `docs/governance/sdd-chain-baseline.json` é removida nesta re-graduação; o gate autoritativo do ALVO (`sdd-gate.py`) é a autoridade de cadeia, não o checklist de artefatos da factory.

## Pré-requisitos

- `spec.md`, `plan.md`, `tasks.md`, `checklists/` presentes.
- Tasks: **56 concluídas / 0 abertas** (marcadores verificados em 2026-12-09), incluindo **T047 fechada** (gate `npm run ci` verde em `dev`, runs 47755442361 @`ee32e61` e 47762436404 @`a17058c`, registrados no ciclo 80/20 de drenagem).

## Evidência disponível

| Fonte | Evidência | Status |
|---|---|---|
| `specs/005-korean-horror-mechanics/tasks.md` | 56/56 concluídas (Fases 1–6, convergência e T047 registradas) | PASS |
| Implementação (presente no repo/histórico) | Módulos/manifests/entradas/UI/efeitos/testes da spec integrados (sensory taxonomy/mode, catalog, memory illusion, FX/CSS, storage particionado, testes unit/E2E) | PRESENTE (conforme tasks/commits) |
| Correção da causa raiz dos runs vermelhos de nov/2026 | Loop cross-tab de escrita sensorial/tema corrigido no PR #182 (mergeado `ee32e61`), com endurecimento posterior (ciclos #2–#4: PRs #193/#196/#201) e probe SC-018 (PR #189) — tudo integrado a `main` | PASS (histórico git) |
| CI `dev`/`main` (matriz completa, dez/2026) | Run 48213622251 (head do PR #209): 5 legs `e2e` + `gate` + `webkit-layout-gate` + `macos-webkit-compositor` + `ci-required` SUCCESS; run 48215041942 (push `dev@bd65433`): idem SUCCESS — incluindo as suítes `sync`, `theme-*`, `persistence-flow` e `zz-end-state-coverage` que falhavam nos runs bloqueadores de novembro | PASS (evidência remota observada) |
| Regressão local atual | `npm run test:unit` 263 pass + 1 skip (2026-12-08); `sdd-gate` PASS (warnings de baseline apenas) | PASS |

Os dois bloqueios registrados em 2026-11-11 (T047 aberta; runs #42825569449/#43020030961 vermelhos) estão sanados: a causa raiz foi corrigida e mergeada, a T047 foi fechada com CI verde, e a matriz completa segue verde em dezembro.

## Ressalvas declaradas

- **Artefatos no estilo factory ausentes:** `research.md`/`research/`, `data-model.md`, `quickstart.md`, `contracts/`, `analyze*`, `converge*`, `clarify*` não existem nesta spec. (Precisão verificada na ACR: `research/data-model/quickstart/contracts` existem nas specs 001–004; `analyze*`/`converge*`/`clarify*` não existem em nenhuma spec do repo.) A autoridade de cadeia deste repositório é o gate local (`sdd-gate.py`), que emite warning apenas para a ausência de `clarify` e nem verifica os demais artefatos; a aprovação registra a ressalva em vez de fabricar artefatos retroativos sem consumidor.
- **[NV] SC-018 em dispositivo físico** de referência (~4 GB, 360×800) não executado — fora do escopo decidível em CI (job `macos-webkit-compositor` cobre o composto real; ver spec 001, cuja evidência humana foi agendada pelo SWE em 2026-12-09).
- **[NV] Re-execução isolada** de sessões manuais/AT atribuíveis a esta spec não reivindicada nesta validação.

## Veredito

**APPROVED** (retroativo) para fins de cadeia R4: tarefas 56/56 (T047 fechada com CI verde), causa raiz corrigida e mergeada, matriz completa verde sustentada em `dev`/`main` — com as ressalvas acima registradas, não ocultas.

## Próximo passo

- R7 `.specify/releases/005-korean-horror-mechanics/release.md`: **RELEASED** (retroativo) consistente com esta validação.
- Baseline: exceção da 005 removida; ESC-HWC-20261111-001 pode ser encerrada pelo mantenedor.
