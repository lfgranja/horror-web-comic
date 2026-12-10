# ROADMAP.md — horror-web-comic

Roadmap orientado a **Outcomes (Resultados Mensuráveis)** e priorizado por ICE/80-20 (Impacto × Confiança ÷ Esforço).

> **Atualizado em:** 2026-12-09 (verificação local + inspeção `origin/dev`/PRs). Histórico 2026-11-12/2026-12-07 preservado abaixo.
> **Branch/repo:** local `dev` @ `b5af745` (behind `origin/dev` by 5); `origin/dev` tip `87be4bc` (2026-12-09, PR #211 mergeado — re-graduação R4/R7 002/005). Nenhum PR aberto. Worktree local extra: `.specify/queue/worktrees/r4r7-regrade` (`fix/r4r7-regrade-002-005`, PR mergeado). Working tree local sujo apenas por `AGENTS.md` (esta sessão).
> **Verificado agora (local, 2026-12-09):** `npm run validate` PASS; `npm run test:unit` PASS **315/315**. `build/build:images/e2e/perf/lhci` não reexecutados agora (STATE registra gates verdes nos ciclos recentes).
> **Bugs:** 38 diretórios em `.specify/bugs/`, todos com `assessment.md` + `fix.md` + `test.md`.

## 1. Estado atual (evidência)

| Área | Estado | Evidência |
|---|---|---|
| Produto/runtime | Player estático vanilla (ES modules, sem backend). 2 histórias no catálogo (`A Casa que Respira`, `O Alojamento`) | `index.html`, `alojamento.html`, `src/scripts/*`, `src/data/catalog.json` |
| Validação local (2026-12-09) | `validate` PASS; `test:unit` 315/315 PASS | execução local nesta sessão |
| Specs (SDD) | 001 **195/228 (33 abertas)**; 002 26/26; 003 69/69; 004 63/63; 005 56/56 | `specs/*/tasks.md` |
| R4/R7 (origin/dev) | 001 CONDITIONAL/NOT READY (única exceção baseline, expira 2027-01-30). 002/003/004/005 **APPROVED/RELEASED** (retroativos; 002/005 re-graduados em 2026-12-09) | `.specify/validations/*`, `.specify/releases/*`, `docs/governance/sdd-chain-baseline.json` |
| Assessments | 4 completos; `artcraft-horror-comic-reform` = needs-clarification; `ci-cd-path-aware-repagination` = go (faseado) | `.specify/assessments/*/decision.md` |
| CI/entrega (documentado) | STATE registra ciclos 80/20 com CI/gates verdes; deploy `main`/`github-pages` bloqueado por política de ambiente | `.specify/memory/STATE.md` |

## 2. Lacunas reais (o que falta)

### A. Spec 001 — único bloqueio de "pronto" no SDD (33 tarefas abertas)
Tarefas abertas são de evidência humana/dispositivo (não de feature faltando no código): usabilidade n≥10 (descoberta do controle de áudio; compreensão sem áudio), auditoria WCAG 2.2 AAA com AT real + walkthrough, matriz completa browser/orientação/dispositivo (Chrome/Firefox/WebKit/Safari desktop/mobile, 320–2560), gate FPS transição no perfil SC-001/SC-018 em contexto certificável, registro final.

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
| 1 | **Executar/registrar evidências humanas da Spec 001** (usabilidade n≥10, WCAG AAA manual/AT, matriz real de browsers/dispositivos, FPS SC-018) | artefatos de evidência anexados; 33 tarefas fechadas com prova; R4/R7 da 001 promovíveis | Humano (SWE/participantes) + agente prepara protocolo/scripts |
| 2 | **Decisão/config de deploy `main`/Pages** | deploy verde no ambiente autorizado ou decisão explícita registrada | SWE |
| 3 | **Promoção `dev → main` quando autorizado** | PR mergeado por humano; main alinhado | SWE |
| 4 | **Higiene local** | worktree/branch `r4r7-regrade` removidos; `dev` sincronizado com `origin/dev` | Dev |
| 5 | **Triagem backlog/issues e revisão estética** | issues classificadas; decisão sobre masters | Humano |

**Foco 80/20:** o código/runtime e as specs 002–005 estão fechados; o que separa o projeto de "completo" é quase todo **evidência humana/dispositivo da Spec 001** + decisão de deploy/promoção pelo SWE.
