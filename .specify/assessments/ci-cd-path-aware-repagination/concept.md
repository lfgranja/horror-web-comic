# Concept: Repaginação incremental e path-aware do CI/CD

- **Slug**: `ci-cd-path-aware-repagination`
- **Created**: 2026-12-08T01:20:00-04:00
- **Recommended option**: Option B (dedupe + shard), followed by Option C once stable

## Options

### Option 0 — Não fazer nada (baseline)
- **Sketch**: A esteira atual continua: dois runs completos por commit de PR, ~40 min de caminho crítico, sem cancelamento de runs superados e sem agregador required. O mantenedor convive com a espera e não há risco novo.
- **Appetite**: pequeno (zero esforço)
- **Trade-offs**: Não ganha nada; preserva 100% do comportamento atual e da cobertura. É o custo de inação medido no `problem.md` (~80 runner-minutos por commit, 49 min para um PR só de docs).
- **Rabbit holes**: nenhum; serve de referência para comparar A/B/C.

### Option A — Higiene mínima (dedupe + micro-ganhos)
- **Sketch**: O mantenedor deixa de pagar duas esteiras pelo mesmo commit e de esperar runs superados. O `push` passa a rodar só em `dev`/`main`, `concurrency` cancela runs antigos de PR, jobs ganham timeout, downloads de navegador são cacheados, as passadas de apt são unificadas, o `validate` duplicado sai e o `build:images` é pulado quando `media-src/` não mudou. A matriz E2E continua exatamente como está, serial, de 5 projetos.
- **Appetite**: small (1 dia)
- **Trade-offs**: Ganha ~40 runner-minutos por commit de PR (elimina o run duplicado) e reduz desperdício de runs superados; não encurta a espera do mantenedor, porque os dois runs já são concorrentes — só o sharding faz isso. Custo de risco muito baixo, sem mudar o que é testado. O caminho crítico de um PR ainda é dominado pelos ~37 min da matriz E2E, e o feedback útil continua lento.
- **Rabbit holes**: `cancel-in-progress` cancelar um run cujo check é obrigatório (deixar o PR bloqueado); automação futura de required checks depender de nomes estáveis.

### Option B — A + matriz E2E shardada por projeto
- **Sketch**: Além de A, a matriz E2E vira um job por projeto (`mobile-chromium`, `mobile-webkit`, `desktop-chromium`, `desktop-firefox`, `desktop-webkit`), cada um instalando só o seu navegador, com blob report e um `merge-reports`, `fail-fast: false`, e um único job agregador `if: always()` como check obrigatório. O leitor mantenedor vê o PR ficar verde em ~8–15 min em vez de ~40, sem perder nenhum projeto da matriz por PR.
- **Appetite**: small/medium (2–3 dias)
- **Trade-offs**: Maior ganho por esforço: caminho crítico cai ~70% [INF, a medir], mantém 100% da matriz por PR e a cobertura de engines que já pegou bugs reais. Sacrifica simplicidade (5 jobs + merge de relatórios + agregador) e consome mais runners em paralelo (gratuitos em repo público). Risco: um agregador mal escrito vira falso-verde se não inspecionar `needs.*.result`.
- **Rabbit holes**: balanceamento dos shards (um projeto WebKit pode dominar); merge de blob reports; nomes de check únicos e estáveis; `workers: 1` dentro de cada job continua necessário (o vazamento de BroadcastChannel é entre contextos no mesmo processo, não entre runners) — validar com specs de sync.
- **Variante medida**: se a medição mostrar desequilíbrio entre projetos, usar `--shard=i/n` (o Playwright balanceia por arquivo ou teste) em vez de um job por projeto; a escolha entre as duas é medida, não assumida.

### Option C — B + gating path-aware + pesados no pós-merge/nightly
- **Sketch**: Além de B, um job `changes` sempre executado decide dentro do workflow quais domínios rodar (`if:` por job), o agregador `always()` continua sendo o único required, PR só de docs pula a esteira pesada, e Lighthouse/macOS compositor/matriz WebKit completa migram para pós-merge em `dev`/`main` + nightly com alerta, mantendo no PR um smoke Chromium, o WebKit layout gate e a auditoria de acessibilidade. A instrução obrigatória para os demais ALVOs é redigida como artefato de decisão.
- **Appetite**: medium (1–2 semanas)
- **Trade-offs**: Máxima economia (docs-only de 49 min para minutos) e mantém a matriz completa em algum lugar; porém o feedback de regressões de engine passa a chegar depois do merge (janela de até 24 h), exige canários (docs-only, shared⇒full, falha plantada) e é mais superfície para erro silencioso. Sacrifica a garantia "todo PR rodou tudo".
- **Rabbit holes**: path filter no workflow required (deadlock); conjunto de arquivos compartilhados que força full (lockfiles, workflows, gate/policy); agregador que aceita job pulado por dependência; cache envenenado por PR; alerta de nightly que ninguém vê; auto-disable de schedule após 60 dias.

## Recommendation

Recomendo **Option B como 80/20 imediato**: 88% do tempo está na matriz E2E, e shardá-la por projeto ataca exatamente isso sem abrir mão de nenhum projeto por PR nem introduzir a maquinaria de gating condicional. A Option A deve entrar junto (é pré-requisito barato e seguro). A Option C só depois de B estável por alguns ciclos verdes, com os canários definidos no decide; ela é a evolução natural, não o primeiro passo. Não recomendo Option C "de uma vez": docs-only é 1 classe de PR, e o risco de cegueira condicional supera a economia enquanto o agregador e os canários não estiverem provados.

## Out of Scope (for the recommended option)

- Migrar provider de CI, adotar Bazel/Nx/Turborepo, merge queue.
- Mover E2E/Lighthouse/perf para fora do PR (fica para Option C, após estabilização).
- Reduzir cobertura ou relaxar asserções para ganhar minutos.
- Deploy em produção: continua competência do SWE.
- A repaginação dos demais ALVOs: a instrução obrigatória é entregue como texto no `decision.md`, não implementada aqui.

## Assumptions to Validate

- `dev` não tem required checks e `main` exige `head-must-be-dev` (contexto não produzido por este repo) [EV 2026-12-08]; o agregador é o único required check **produzido por este workflow** e não substitui contextos de governança existentes.
- Rodar cada projeto Playwright em jobs separados não reintroduz o vazamento de progresso cross-tab (cada job é um processo; validar com `sync.spec.js`/`persistence-flow.spec.js`).
- Runners standard do repo público seguem gratuitos, então paralelizar não gera custo em dólares.
- O tempo de 37m22s da matriz é dominado por CPU/worker único e se distribui de forma aproveitável entre 5 jobs [INF].
- O mantenedor aceita um agregador novo como único required check produzido pelo workflow, preservando `head-must-be-dev` em `main`, e mantém o nome estável.
