# ROADMAP.md — horror-web-comic

Roadmap orientado a **Outcomes (Resultados Mensuráveis)** e priorizado pela metodologia **ICE / 80-20 (Impacto × Confiança ÷ Esforço)**. Cada marco especifica o objetivo de negócio/leitor, o comando Speckit associado e os critérios de validação.

> **Atualizado em:** 2026-12-07 (drenagem autônoma completa; histórico 2026-11-12 preservado abaixo).
> **Branch defaults:** `dev` (`origin/dev` @ `dc39b95`).
> **Verificado em 2026-12-07:** CI push em `dev` **verde** nos runs 47755442361 (@`ee32e61`) e 47762436404 (@`a17058c`) — workflow `ci` com jobs `gate` (preflight→validate→unit→build:images→build→E2E matriz→perf→trailers→lighthouse), `webkit-layout-gate`, `macos-webkit-compositor` SUCCESS; workflows irmãos `SDD Gate`/`Policy Drift`/`Telemetry` SUCCESS nos seus runs do mesmo push (ex.: 47762436378). `test:unit` local 249/249 na branch lhci; roteiros locais executados por PR (ver `## Issues addressed` de cada PR mesclado).
> **PRs mesclados 2026-12-07:** #182, #189, #183 (com correções deblocker ACR em `e51d817`), #186, #188, #190 (#187 fechado como substituído por #190). **Nenhum PR aberto para `dev`** ao fim do ciclo; pendente deliberado: `dev → main` escalado ao SWE.
> **Bugs:** 31 completos + `perf-sc018-webkit-phantom-raf` (assess→fix→test, PR #189) = 32 diretórios com tríade completa.

## 1. Estado atual do projeto (evidência)

| Área | Estado | Evidência |
|---|---|---|
| Produto / runtime | vanilla, estático, sem backend | `index.html`/`alojamento.html`, `src/scripts/*` |
| Especificações | 001 **195/228**, 002 **26/26** (R4 **rebaixado** 2026-11-12), 003 **68/68**, 004 **63/63**, 005 **56/56** (T047 fechada 2026-12-07) | `specs/*/tasks.md` |
| CI em `dev` | **verde** (2026-12-07): runs 47755442361 e 47762436404 SUCCESS integrais. (Histórico: vermelho em nov/2026 por loops cross-tab, corrigido no PR #182.) | https://github.com/lfgranja/horror-web-comic/actions/runs/47755442361 |
| PRs do ciclo 2026-12-07 | #182, #189, #183, #186, #188, #190 **mesclados**; #187 fechado como substituído (#190). Nenhum PR aberto para `dev` | https://github.com/lfgranja/horror-web-comic/pulls |
| Governança MDMV (PR #183) | Gate SDD R4/R7 endurecido (+9 testes); telemetria `--strict-redaction`; 025 exceção explícita; CODEOWNERS completo; registros honestos (002) | PR #183 |
| Matriz E2E | mobile/desktop-chromium, mobile/desktop-webkit, desktop-firefox | `playwright.config.js` |

## 2. O que está planejado

### A. Engenharia de produto (Specs 001-005)

| Lacuna | Observação | Dono |
|---|---|---|
| **Spec 001** (195/228) | 33 tarefas abertas: usabilidade n≥10, WCAG AAA manual/AT real, matriz browser/orientação/dispositivo, SC-018 com aparelho real, registros | Humano + evidência automatizada parcial |
| **Spec 005 T047** | ~~Verificar `npm run ci` verde integralmente~~ **FEITO** — run 47755442361 SUCCESS em `dev` | Automação (CI) concluído |
| **Spec 005 validate** | Promoção de R4 condicionada após CI verde; R7 ao final | Humano (release) |
| **Spec 002 validate** | Promoção de R4 somente após evidência E2E verde sustentada (rebaixada 2026-11-12) | Automação (CI + review humano) |
| **Spec 004 / a11y** | Cobertura automatizada atual (axe-core) cobre subconjunto; complementar com AT manual | Humano |

### B. Qualidade de entrega e CI

| Lacuna | Observação | Referências |
|---|---|---|
| **Runner WebKit** | Fedora local bloqueado por ABI libjpeg (pré-existente); WebKit gilt através de CI (Linux WPE + macos-15) | `AGENTS.md`, `docs/delivery.md` |
| **Lighthouse** | Verde dentro do job `gate` (etapa `ci:lighthouse` após E2E) nos runs 47755442361/47762436404 | `.lighthouserc.json` |
| **Governança MDMV** | Camada adotada (PRs #182/#183); **enforcement** (required checks) **não configurado** (decisão/admin) — ver ESC-HWC-20261111-004 | `docs/governance/satellite-adoption-checklist.md` |
| **policy 025** | Não adotada (exceção explícita auditável no satellite-manifest) | `docs/governance/satellite-manifest.json` |

### C. Qualidade humana e backlog

| Lacuna | Observação |
|---|---|
| **Revisão estética de masters** | Pendente no contexto de qualidade visual (`frames-low-quality`) |
| **Assessment `artcraft-horror-comic-reform`** | `needs-clarification`; promoção a SDD bloqueada até clarificação/decisão |
| **48 issues abertas (#31–#78)** | Backlog a priorizar; não assumir resolução sem evidência/merge |

## 3. Próximos passos priorizados (ICE / 80-20)

| Prioridade | Iniciativa (outcome) | Critério mensurável | Tipo |
|---:|---|---|---|
| 1 | ~~**Merge de #182 + CI verde em `dev`**~~ | **FEITO 2026-12-07** — runs 47755442361/47762436404 SUCCESS em `dev` | CI (concluído) |
| 2 | ~~**Fechar Spec 005 T047**~~ | **FEITO 2026-12-07** — `[x]` com run 47755442361; ESC-HWC-20261111-001 aguarda fechamento pelo SWE | Automação (concluído) |
| 3 | ~~**Merge de #183** (camada MDMV)~~ | **FEITO 2026-12-07** (`a66ff09`); blockers ACR corrigidos em `e51d817`, rodada 2 PASS | CI (concluído) |
| 4 | **Fechar convergência de registros (002/005)** com o run verde | `validate.md`/`release.md` 002/005 re-graduados — evidência pronta (runs verdes + roteiro 57/57), decisão R4/R7 do SWE pendente; SC-018 não regressou em macos (sucesso em todos os runs do ciclo) | Decisão SWE |
| 5 | **Completar evidência automatizável da spec 001** (registros/avisos/testes/auditorias automatizadas); delega o resto a humanos | Processos com evidência no próprio fluxo | Automação parcial |
| 6 | **Triagem do backlog 48 issues** | Triagem inicial categorizada (blocantes/técnicos/humanos) com critérios | Humano + automação |

**Foco 80/20 (próximo):** com a drenagem concluída e `dev` verde sustentado, o desbloqueio de maior alavancagem é a **decisão do SWE sobre o PR `dev → main`** (único pendente deliberado) e, em seguida, a **re-graduação R4/R7 das specs 002/005** com a evidência já verde; as demais lacunas (usabilidade n≥10, WCAG AAA manual, dispositivos reais, deploy em `main`) permanecem dependentes de humanos/decisão.
