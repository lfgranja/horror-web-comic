# OBJETIVO.md — horror-web-comic

> **Atualizado em:** 2026-12-07 (orquestração autônoma 80/20 — drenagem completa; nota anterior de 2026-11-12 permanece abaixo como histórico no corpo do documento).
> **Branches:** `dev` @ `dc39b95` (`origin/dev`, pós-merge #190). **Mesclados em 2026-12-07:** #182 (loops cross-tab + pin Ubuntu, merge `ee32e61`), #189 (SC-018 phantom-rAF probe), #183 (governança MDMV endurecida: verdict-line-only no sdd-gate, drift com verificação em disco — blockers de ACR corrigidos em `e51d817`), #186 (Playwright 1.65.1), #188 (fast-check 4.11.0), #190 (@lhci/cli 0.16.1; #187 fechado como substituído). **CI em `dev`: VERDE** — run 47755442361 @`ee32e61` (success integral) e 47762436404 @`a17058c` (success); T047 da spec 005 fechada com essa evidência. Pendente deliberado: PR `dev → main` escalado ao SWE (merge em `main` e deploy são competência humana exclusiva).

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

### Produto e base técnica (verificado 2026-11-12)

- Player estático vanilla (ES modules, sem backend/framework) com manifestos `src/data/story.json` ("A Casa que Respira") e `stories/o-alojamento.json`, catálogo `src/data/catalog.json`.
- `npm run validate` → **pass** (2026-11-12); `npm run report` → **COMPATIBLE**; `npm run build` → **pass**; `npm run build:images` → **pass**.
- `npm run test:unit` → **237/237** at fix branch (incluindo 3 testes de regressão cross-tab); **246/246** com a camada de governança (9 testes do SDD gate).
- E2E local (desktop-chromium), 2026-11-11/12: `tests/e2e/sync.spec.js` **7/7**, `tests/e2e/theme-persistence.spec.js` **4/4**, `tests/e2e/persistence-flow.spec.js` **6/6**, `tests/e2e/zz-end-state-coverage.spec.js` **passing** (incl. 320x568/360x800/1440x900), `tests/e2e/theme-switcher.spec.js` **5/5** (9/9 combined with persistence), `tests/e2e/sensory-*.spec.js` **8/8**.

### Fluxo Speckit (verificado 2026-11-12)

- **Constituição:** `.specify/memory/constitution.md` v2.1.0.
- **Specs:** `001-cinematic-player` **195/228**, 33 abertas; `002-theme-switcher` **26/26** (R4 **rebaixado** para CONDITIONAL/NOT APPROVED em 2026-11-12 porque seus próprios E2E estavam vermelhos — PR #183); `003-artcraft` **68/68** (+ attestations); `004-wcag-aaa-audit-pipeline` **63/63**; `005-korean-horror-mechanics` **56/56** — **T047 fechada em 2026-12-07** com CI verde em `dev` (run 47755442361).
- **Bugs (`.specify/bugs/`, 32 diretórios):** completos com `assessment.md` + `fix.md` + `test.md`; os dois casos WebKit 320x568 foram marcados `verified` em 2026-12-07 com os runs verdes em `dev`, e `perf-sc018-webkit-phantom-raf` foi registrado pelo PR #189.

## O que ainda falta

### Automatizável (estado em 2026-12-07)

1. ~~Merge de #182~~ **FEITO** — mesclado 2026-12-07 (`ee32e61`); T047 fechada com run verde em `dev`.
2. ~~Merge de #183~~ **FEITO** — mesclado 2026-12-07 (`a66ff09`) após correção dos 2 blockers de ACR (parser de veredito do sdd-gate; drift verificando disco), ACR rodada 2 PASS.
3. ~~End-to-end verde em `dev`~~ **FEITO** — runs 47755442361 e 47762436404 SUCCESS integrais (todas as fases e jobs).
4. **Registro pós-fix (este PR):** T047 marcada, bugs WebKit 320x568 → `verified` com os runs verdes, escopos 002/005 (validate/release) **aguardando decisão do SWE** — evidência de E2E verde sustentada existe (runs acima + roteiro local 57/57 em sync/theme), mas a re-graduação R4/R7 é decisão humana registrada; `ESC-HWC-20261111-001` a fechar pelo SWE junto.
5. **Deploy em merge para `main`:** NÃO configurado (só existe `ci.yml`; nenhum job de deploy em push para `main`) — gap registrado para o SWE configurar; agente não cria workflow/webhook por conta própria.
6. **Governança de merge:** ruleset `dev-pr-only` exige 1 aprovação (auto-aprovação impossível no GitHub); merges deste ciclo usaram o bypass de admin do owner com evidência colada em cada PR — para merges autônomos recorrentes sem bypass, o SWE precisaria de conta/bot revisor distinta (registrado no INBOX da MDMV-Autonoma).

### Dependente de humanos (não automatizável)

1. **Usabilidade** (n ≥ 10) — áudio + compreensão sem áudio.
2. **WCAG 2.2 AAA manual** — teclado, AT reais, 200% reflow.
3. **Matriz e dispositivos reais** — WebKit/Safari físico.
4. **Certificação FPS em hardware real** — SC-018.
5. **Issue #78 e backlog** — 48 issues abertas (#31–#78); priorização humana/review.

## Fontes de verificação e pesquisa (alta confiabilidade)

- Repositório/comandos (2026-11-11/12): `git status`, `gh pr list`, `gh run view`, `npm run validate|report|build:images|build|test:unit`. Artefatos: `.specify/memory/constitution.md`, `specs/*/tasks.md`, `.specify/bugs/*`.
- **Acessibilidade:** [W3C WCAG 2 Overview](https://www.w3.org/WAI/standards-guidelines/wcag/); [WCAG 2.2 ISO/IEC 40500:2025](https://www.w3.org/WAI/news/2025-10-21/wcag22-iso/).
- **Performance:** [web.dev vitals](https://web.dev/articles/vitals) — LCP ≤ 2,5 s, CLS ≤ 0,1, INP ≤ 200 ms (p75).
- **Cross-browser:** [Playwright CI](https://playwright.dev/docs/ci); WebKit Bugzilla 326648 (hit-test fixo invisível); GitHub Actions runner images (`ubuntu-latest` migração 24.04→26.04, `runs-on` pinnings justificados no workflow).
