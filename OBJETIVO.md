# OBJETIVO.md — horror-web-comic

> **Atualizado em:** 2026-12-10 (verificação local + inspeção de `origin/dev`/`origin/main`/PRs/CI). Histórico 2026-11-12/2026-12-07 preservado abaixo.
> **Repo/branches:** `dev` local = `origin/dev` @ `be493e7`; `origin/main` @ `43f1b43` (promoção #242 mergeada pelo SWE em 2026-12-10). Abertura desta sessão sem worktrees ativas além do checkout principal (exceto a worktree/PR #243 deste sync de docs, em curso). PRs abertos: nenhum além do #243 (gh, 2026-12-10). PRs #236/#239/#240/#241/#242 mergeados; #235 fechado pelo #236; #238 fechado pelo #239.
> **Verificado agora (local, 2026-12-10):** `npm run validate` PASS (2 manifests + catalog); `npm run test:unit` PASS (**319/319**); `npm run preflight` 16/16; `npm run build` PASS.
> **Evidência documental/CI:** ciclos 80/20 até #20 concluídos (#19/#20 com CI+ACR verdes; #21 foi drenagem/babysitter da promoção, sem PR novo; #22 em curso neste sync). CI verde em `dev`/`main` nos runs citados; deploy publicado e verde (run `48642197404`, site 200). Proteções: rulesets `dev-pr-only`/`main-pr-only` com `ci-required`+`sdd-gate` (não-strict), 0 approvals, resolução de conversas, bypass de admin; proteção clássica removida.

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

### Produto e base técnica (verificado localmente em 2026-12-10, salvo nota)

- Player estático vanilla (ES modules, sem backend/framework). Duas entradas: `index.html` e `alojamento.html` (shells quase idênticos), ambas usando `src/scripts/main.js`.
- Conteúdo/manifestos: `src/data/catalog.json` (2 histórias) → `src/data/story.json` ("A Casa que Respira") e `src/data/stories/o-alojamento.json` ("O Alojamento"). `npm run validate` **PASS** (2 manifests + catalog, 2026-12-10).
- `npm run test:unit` **PASS 319/319** (2026-12-10, local). `build` PASS no mesmo ciclo; `build:images`/`test:e2e`/`test:perf`/`lhci` cobertos pelo gate de CI dos PRs #239/#240/#242.
- Runtime implementado (código + testes presentes): carregamento/validação de manifesto (fail-closed), player cinematográfico (auto-advance, navegação quadro/cena/início/fim, overlay de fim, retomada), áudio (bed + stings, mute/volume, desbloqueio por gesto, fallback silencioso), storage local `hwc.*` + sync cross-tab (BroadcastChannel + storage), temas (cinema/noir/eldritch/industrial/shadow-props), diálogo/catalogo sensorial, memória/ilusão por história, acessibilidade (teclado, reduced-motion, alvos, live region), build com budgets/injeção de primeiro frame/checagens de mídia.
- Bugs registrados: **40** diretórios em `.specify/bugs/`, cada um com `assessment.md` + `fix.md` + `test.md`.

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
2. **Promoção `dev → main` / deploy em `main`**: **concluídos** — PR #242 mergeado pelo SWE em `main@43f1b43` (2026-12-10); deploy verde (run `48642197404`), site 200. Fluxo vigente: sync `main→dev` antes de promoções quando houver divergência de conteúdo; agente não mergeia `main` nem deploya.
3. **Higiene de branches/worktree**: manter apenas worktree/branch ativos com dono; remover worktrees/branches mergeados. (Em 2026-12-10: nenhuma worktree ativa além do checkout principal, exceto a worktree/PR #243 deste sync, em curso; branches dos PRs #236/#239/#240 removidas após merge.)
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
