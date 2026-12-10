# ROADMAP.md — horror-web-comic

Roadmap orientado a **Outcomes (Resultados Mensuráveis)** e priorizado por ICE/80-20 (Impacto × Confiança ÷ Esforço).

> **Atualizado em:** 2026-12-09 (verificação local + inspeção `origin/dev`/PRs/CI). Histórico 2026-11-12/2026-12-07 preservado abaixo.
> **Branch/repo:** `dev` local = `origin/dev` @ `87be4bc` (PR #211 mergeado). PR aberto: #232 (`docs/spec001-evidence-closure`, CI verde no head 8504029; ACR pendente). Worktree ativa: `.specify/queue/worktrees/spec001-evidence`.
> **Verificado agora (local, 2026-12-09):** `npm run validate` PASS; `npm run test:unit` PASS **315/315**. `build/build:images/e2e/perf/lhci` não reexecutados agora (STATE registra gates verdes nos ciclos recentes).
> **Bugs:** 38 diretórios em `.specify/bugs/`, todos com `assessment.md` + `fix.md` + `test.md`.

## 1. Estado atual (evidência)

| Área | Estado | Evidência |
|---|---|---|
| Produto/runtime | Player estático vanilla (ES modules, sem backend). 2 histórias no catálogo (`A Casa que Respira`, `O Alojamento`) | `index.html`, `alojamento.html`, `src/scripts/*`, `src/data/catalog.json` |
| Validação local (2026-12-09) | `validate` PASS; `test:unit` 315/315 PASS | execução local nesta sessão |
| Specs (SDD) | 001 **196/228 (32 abertas)** (T070 fechada com evidência CI 2026-12-09); 002 26/26; 003 68/68; 004 63/63; 005 56/56 | `specs/*/tasks.md` |
| R4/R7 (origin/dev) | 001 CONDITIONAL/NOT READY (única exceção baseline, expira 2027-01-30). 002/003/004/005 **APPROVED/RELEASED** (retroativos; 002/005 re-graduados em 2026-12-09) | `.specify/validations/*`, `.specify/releases/*`, `docs/governance/sdd-chain-baseline.json` |
| Assessments | 4 completos; `artcraft-horror-comic-reform` = needs-clarification; `ci-cd-path-aware-repagination` = go (faseado) | `.specify/assessments/*/decision.md` |
| CI/entrega (documentado) | STATE registra ciclos 80/20 com CI/gates verdes; deploy `main`/`github-pages` bloqueado por política de ambiente | `.specify/memory/STATE.md` |

## 2. Lacunas reais (o que falta)

### A. Spec 001 — único bloqueio de "pronto" no SDD (32 tarefas abertas restantes)
Tarefas abertas são de evidência humana/dispositivo (não de feature faltando no código): usabilidade n≥10 (descoberta do controle de áudio; compreensão sem áudio), auditoria WCAG 2.2 AAA com AT real + walkthrough, matriz completa browser/orientação/dispositivo real (incl. Safari/iOS físico ou decisão SWE sobre evidência Playwright WebKit CI), gate FPS transição SC-018 em dispositivo físico de referência (CI macOS compositor verde, mas insuficiente para certificação física), registro final.

### B. Operação/decisão
- Promoção `dev → main` e deploy em `main`/GitHub Pages: decisão/configuração do SWE (ambiente rejeita deploy).
- Limpeza: worktree/branch local do PR #211 já mergeado.
- Backlog de issues/estética de masters: triagem/revisão humana (confirmar estado atual no GitHub).

### C. Não-bloqueios claros
- 002–005: tecnicamente convergidos e re-graduados em R4/R7 (com limites declarados onde aplicável).
- 003: atestação/T039 registradas; drift de constituição (C10) anotado como DEFER no STATE.

## 3. Próximos passos (ICE/80-20)

| Pri | Iniciativa (outcome) | Critério mensurável | Dono |
|---:|---|---|---|
| 1 | **Mesclar PR #232 (evidence pack) após ACR verde** | PR #232 mergeado em `dev` com triade completa | Agente/SWE |
| 2 | **Executar/registrar evidências humanas/dispositivo da Spec 001** (usabilidade n≥10, WCAG AAA manual/AT, matriz real Safari/iOS ou decisão SWE, FPS SC-018 físico) | artefatos de evidência anexados; 32 tarefas restantes fechadas com prova; R4/R7 da 001 promovíveis | Humano (SWE/participantes) + agente prepara protocolo/scripts |
| 3 | **Decisão/config de deploy `main`/Pages** | deploy verde no ambiente autorizado ou decisão explícita registrada | SWE |
| 4 | **Promoção `dev → main` quando autorizado** | PR mergeado por humano; main alinhado | SWE |
| 5 | **Higiene local** | worktrees/branches mergeados removidos; `dev` sincronizado | Dev |

**Foco 80/20:** o código/runtime e as specs 002–005 estão fechados; o que separa o projeto de "completo" é quase todo **evidência humana/dispositivo da Spec 001** + decisão de deploy/promoção pelo SWE.
