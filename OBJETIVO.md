# OBJETIVO.md — horror-web-comic

> **Atualizado em:** 2026-12-09 (verificação local + inspeção de `origin/dev`/PRs). Histórico 2026-11-12/2026-12-07 preservado abaixo.
> **Repo/branches:** local `dev` @ `b5af745` (behind `origin/dev` by 5); `origin/dev` tip `87be4bc` (2026-12-09, merge PR #211). Worktrees: checkout principal (`dev`) + `.specify/queue/worktrees/r4r7-regrade` em `fix/r4r7-regrade-002-005` @ `021bbeb` (PR #211 já **MERGED**). Working tree local: apenas `AGENTS.md` modificado (esta sessão); sem outros arquivos sujos rastreados. PRs abertos: nenhum (gh, 2026-12-09).
> **Verificado agora (local, 2026-12-09):** `npm run validate` PASS (2 manifests + catalog); `npm run test:unit` PASS (**315/315**). Não executei `build/build:images/e2e/perf/lhci` nesta verificação.
> **Evidência documental/CI (STATE, não reexecutada agora):** ciclos 80/20 até #16 registram gates verdes locais/CI em PRs recentes (incl. build/lhci/perf/trailers citados no STATE). `OBJETIVO/ROADMAP` anteriores citavam CI verde em dev nos runs 47755442361/47762436404 (2026-12-07). Deploy em `main`/`github-pages` segue bloqueado por política de ambiente (STATE).

## Visão

Player cinematográfico de quadros em HTML, CSS e JavaScript vanilla, **estático e sem backend**, que entrega narrativas em quadrinhos animadas com áudio, acessibilidade e desempenho, verificáveis por portões automatizados (preflight, validate, unit, build:images, build, e2e, perf, lighthouse), conforme manifesto/contratos do projeto.

## Objetivo final (definição de “pronto”)

O projeto está “pronto” quando, **simultaneamente**:

1. **`npm run ci` passa integralmente** — **verde em `dev`** (2026-12-07): runs 47755442361 (@`ee32e61`) e 47762436404 (@`a17058c`) SUCCESS integrais. Histórico: `#42825569449`/`#43020030961` (nov/2026) falharam por loops cross-tab de escrita `hwc.sensoryMode`/`hwc.theme`, corrigidos no PR #182 mesclado 2026-12-07.
2. **Matriz de 5 projetos Playwright** — **passando em `dev`** nos mesmos runs verdes (matriz completa dentro do job `gate`, incluindo WebKit/Firefox); o job `macos-webkit-compositor` passou em todos os runs do ciclo (o phantom SC-018 de 43134037388 não recurriu; probe agora captura stacks — PR #189).
3. **Lighthouse**: thresholds (perf ≥ 0,9, a11y ≥ 0,95, CLS ≤ 0,1, LCP ≤ 2500 ms) **verificados pelo job `gate`** nos runs verdes acima (etapa `ci:lighthouse` dentro da cadeia, após E2E).
4. **WCAG 2.2 AAA** manual (teclado, leitores de tela reais, 200% reflow) — **pendente humano**; perna automatizada (axe-core, Spec 004) implementada.
5. **Estudos de usabilidade** (≥ 10 participantes) — **não executados** (dependem de participantes humanos).
6. **Gates de autoria/entrega** verdes para masters — **verde** (spec 003).
7. **Atestação final** registrada — **presente** (`specs/003-artcraft-local-authoring/attestation.md`).

## Quanto do caminho já percorremos

### Produto e base técnica (verificado localmente em 2026-12-09, salvo nota)

- Player estático vanilla (ES modules, sem backend/framework). Duas entradas: `index.html` e `alojamento.html` (shells quase idênticos), ambas usando `src/scripts/main.js`.
- Conteúdo/manifestos: `src/data/catalog.json` (2 histórias) → `src/data/story.json` ("A Casa que Respira") e `src/data/stories/o-alojamento.json` ("O Alojamento"). `npm run validate` **PASS** (2 manifests + catalog, 2026-12-09).
- `npm run test:unit` **PASS 315/315** (2026-12-09, local). `build`/`build:images`/`test:e2e`/`test:perf`/`lhci` **não reexecutados** nesta verificação; STATE registra ciclos recentes com essas gates verdes.
- Runtime implementado (código + testes presentes): carregamento/validação de manifesto (fail-closed), player cinematográfico (auto-advance, navegação quadro/cena/início/fim, overlay de fim, retomada), áudio (bed + stings, mute/volume, desbloqueio por gesto, fallback silencioso), storage local `hwc.*` + sync cross-tab (BroadcastChannel + storage), temas (cinema/noir/eldritch/industrial/shadow-props), diálogo/catalogo sensorial, memória/ilusão por história, acessibilidade (teclado, reduced-motion, alvos, live region), build com budgets/injeção de primeiro frame/checagens de mídia.
- Bugs registrados: **38** diretórios em `.specify/bugs/`, cada um com `assessment.md` + `fix.md` + `test.md`.

### Fluxo Speckit (estado em `origin/dev` 87be4bc, 2026-12-09)

- **Constituição:** `.specify/memory/constitution.md` v2.1.0.
- **Assessments:** 4 (`artcraft` needs-clarification; `ci-cd-path-aware-repagination` go/faseado; `theme-switcher` go; `wcag-aaa-audit-pipeline` go). Cadeia intake→decision completa.
- **Specs:**
  - `001-cinematic-player`: 196/228 tarefas concluídas, **32 abertas** (T070 fechada com evidência CI 2026-12-09; restantes bloqueadas por evidência humana/dispositivo/AT); checklists 5/5 sem itens abertos; R4 **CONDITIONAL/NOT APPROVED**; R7 **NOT READY** (baseline: única exceção ativa, expira 2027-01-30).
  - `002-theme-switcher`: 26/26; R4 **APPROVED** (retroativo, 2026-12-09); R7 **RELEASED** (retroativo).
  - `003-artcraft-local-authoring`: 68/68; R4 **APPROVED**; R7 **RELEASED** (retroativo) + atestação/T039 registradas.
  - `004-wcag-aaa-audit-pipeline`: 63/63; R4 **APPROVED**; R7 **RELEASED** (retroativo, escopo automatizado).
  - `005-korean-horror-mechanics`: 56/56; R4 **APPROVED** (re-graduação 2026-12-09); R7 **RELEASED** (retroativo, ressalvas declaradas).
- **Governança:** `.specify/validations/` (26 entradas) e `.specify/releases/` presentes; `docs/governance/sdd-chain-baseline.json` só mantém exceção da 001 (32 tarefas abertas).

## O que ainda falta

### Automatizável / engenharia (estado atual)

1. **Spec 001 — fechar as 32 tarefas abertas restantes** (de 33; T070 fechada com evidência CI 2026-12-09): probe/usabilidade de descoberta de áudio (n≥10), estudo de compreensão sem áudio (n≥10), matriz completa browser/orientação/dispositivo real (incl. Safari/iOS físico ou decisão SWE sobre WebKit Playwright), gate FPS SC-018 em dispositivo físico de referência, auditoria WCAG 2.2 AAA com AT real + walkthrough final. Código existe; falta evidência formal humana/dispositivo.
2. **Promoção `dev → main` / deploy em `main`**: dependem de decisão/configuração do SWE (deploy em `main`/`github-pages` bloqueado por política de ambiente, conforme STATE). Agente não mescla `main` nem cria workflow/deploy por conta própria.
3. **Higiene de branches/worktree**: manter apenas worktree/branch ativos com dono; remover worktrees/branches mergeados. (Worktree `r4r7-regrade` removida em 2026-12-09; PR #232 aberto para evidence pack.)
4. **Atualizar OBJETIVO/ROADMAP quando o estado mudar** (este update corrige a defasagem de dez/2026).

### Dependente de humanos (não automatizável)

1. **Usabilidade** (n ≥ 10) — descoberta do controle de áudio + compreensão sem áudio.
2. **WCAG 2.2 AAA manual** — teclado, leitores de tela/AT reais, reflow 200%.
3. **Matriz e dispositivos reais** — WebKit/Safari físico e hardware de referência.
4. **Certificação FPS em hardware real** — SC-018.
5. **Triagem/priorização do backlog de issues** (confirmar contagem/estado atual no GitHub antes de agir).
6. **Revisão estética final dos masters** (decisão humana).

## Fontes de verificação e pesquisa (alta confiabilidade)

- Repositório/comandos (2026-11-11/12): `git status`, `gh pr list`, `gh run view`, `npm run validate|report|build:images|build|test:unit`. Artefatos: `.specify/memory/constitution.md`, `specs/*/tasks.md`, `.specify/bugs/*`.
- **Acessibilidade:** [W3C WCAG 2 Overview](https://www.w3.org/WAI/standards-guidelines/wcag/); [WCAG 2.2 ISO/IEC 40500:2025](https://www.w3.org/WAI/news/2025-10-21/wcag22-iso/).
- **Performance:** [web.dev vitals](https://web.dev/articles/vitals) — LCP ≤ 2,5 s, CLS ≤ 0,1, INP ≤ 200 ms (p75).
- **Cross-browser:** [Playwright CI](https://playwright.dev/docs/ci); WebKit Bugzilla 326648 (hit-test fixo invisível); GitHub Actions runner images (`ubuntu-latest` migração 24.04→26.04, `runs-on` pinnings justificados no workflow).
