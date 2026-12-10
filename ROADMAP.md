# ROADMAP.md — horror-web-comic

Roadmap orientado a **Outcomes (Resultados Mensuráveis)** e priorizado por ICE/80-20 (Impacto × Confiança ÷ Esforço).

> **Atualizado em:** 2026-12-10 (verificação local + inspeção de `origin/dev`/`origin/main`/PRs/CI). Histórico 2026-11-12/2026-12-07 preservado abaixo.
> **Branch/repo:** `dev` local = `origin/dev` @ `be493e7`; `origin/main` @ `43f1b43` (promoção #242 mergeada pelo SWE em 2026-12-10). Abertura sem worktrees ativas além do checkout principal (exceto a worktree/PR #243 deste sync, em curso). PRs abertos: nenhum além do #243. PRs #236/#239/#240/#241/#242 mergeados.
> **Verificado agora (local, 2026-12-10):** `npm run validate` PASS; `npm run test:unit` PASS **319/319**; `npm run preflight` 16/16; `npm run build` PASS.
> **Bugs:** 40 diretórios em `.specify/bugs/`, todos com `assessment.md` + `fix.md` + `test.md`.

## 1. Estado atual (evidência)

| Área | Estado | Evidência |
|---|---|---|
| Produto/runtime | Player estático vanilla (ES modules, sem backend). 2 histórias no catálogo (`A Casa que Respira`, `O Alojamento`) | `index.html`, `alojamento.html`, `src/scripts/*`, `src/data/catalog.json` |
| Validação local (2026-12-10) | `validate` PASS; `test:unit` 319/319 PASS; `preflight` 16/16 | execução local nesta sessão |
| Specs (SDD) | 001 **196/228 (32 abertas)** (T070 fechada com evidência CI 2026-12-09); 002 26/26; 003 68/68; 004 63/63; 005 56/56 | `specs/*/tasks.md` |
| R4/R7 (origin/dev) | 001 CONDITIONAL/NOT READY (única exceção baseline, expira 2027-01-30). 002/003/004/005 **APPROVED/RELEASED** (retroativos; 002/005 re-graduados em 2026-12-09) | `.specify/validations/*`, `.specify/releases/*`, `docs/governance/sdd-chain-baseline.json` |
| Assessments | 4 completos; `artcraft-horror-comic-reform` = needs-clarification; `ci-cd-path-aware-repagination` = go (faseado) | `.specify/assessments/*/decision.md` |
| CI/entrega (documentado) | CI verde em `dev` (evento de PR da promoção #242, run `48634953474`; o run duplicado de push no mesmo SHA falhou só por cancelamento de runner macOS) e em `main` (run `48642197392`); deploy publicado e verde (run `48642197404`, site 200); rulesets exigem `ci-required`+`sdd-gate` nos dois branches (0 approvals, não-strict) | runs de CI + `gh api rulesets` (2026-12-10) |

## 2. Lacunas reais (o que falta)

### A. Spec 001 — único bloqueio de "pronto" no SDD (32 tarefas abertas restantes)
Tarefas abertas são de evidência humana/dispositivo (não de feature faltando no código): usabilidade n≥10 (descoberta do controle de áudio; compreensão sem áudio), auditoria WCAG 2.2 AAA com AT real + walkthrough, matriz completa browser/orientação/dispositivo real (incl. Safari/iOS físico ou decisão SWE sobre evidência Playwright WebKit CI), gate FPS transição SC-018 em dispositivo físico de referência (CI macOS compositor verde, mas insuficiente para certificação física), registro final.

### B. Operação/decisão
- Promoção `dev → main` e deploy em `main`/GitHub Pages: **concluídos** (#242 em `main@43f1b43`; deploy verde, site 200). Fluxo vigente: sync `main→dev` antes de promoções quando houver divergência de conteúdo; checks agregadores obrigatórios nos dois branches.
- Limpeza: branches/worktrees mergeadas removidas (2026-12-10); `dev` sincronizado com `origin/dev`.
- Backlog de issues/estética de masters: triagem/revisão humana (confirmar estado atual no GitHub).

### C. Não-bloqueios claros
- 002–005: tecnicamente convergidos e re-graduados em R4/R7 (com limites declarados onde aplicável).
- 003: atestação/T039 registradas; drift de constituição (C10) anotado como DEFER no STATE.

## 3. Próximos passos (ICE/80-20)

| Pri | Iniciativa (outcome) | Critério mensurável | Dono |
|---:|---|---|---|
| 1 | **Executar/registrar evidências humanas/dispositivo da Spec 001** (usabilidade n≥10, WCAG AAA manual/AT, matriz real Safari/iOS ou decisão SWE, FPS SC-018 físico) | artefatos de evidência anexados; 32 tarefas restantes fechadas com prova; R4/R7 da 001 promovíveis | Humano (SWE/participantes) + agente prepara protocolo/scripts |
| 2 | **Revisão estética final dos masters + arte final** | decisão estética registrada; masters finais com sidecars/trailers | Humano (SWE) |
| 3 | **Higiene de issues** (#53 critério PATH — decisão SWE; #49 `act` opcional) | triagem registrada no GitHub | SWE |
| 4 | **Manter docs de status sincronizados** (este update) | headers de OBJETIVO/ROADMAP e checklist de proteções conferem com a API/runs | Dev |

**Foco 80/20:** o código/runtime, as specs 002–005, a promoção e o deploy estão fechados e publicados; o que separa o projeto de "completo" é **evidência humana/dispositivo da Spec 001** e **arte final** (decisões humanas).
