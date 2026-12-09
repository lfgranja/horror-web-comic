# Test Roadmap — Deploy GitHub Pages em push para `main`

- **Slug**: pages-deploy
- **Decisão**: entrevista de desbloqueio do SWE, 2026-12-09 (decisão 2/6: GitHub Pages via Actions)
- **Escopo**: `.github/workflows/deploy-pages.yml` (build `dist/` → artifact → deploy-pages, só em `main`)

## Pré-condições

- Worktree `.specify/queue/worktrees/pages-deploy` a partir de `origin/dev` @ `bd65433`; `npm ci` feito.
- Repo público (runners standard gratuitos); `dist/` ~2 MB (teto Pages 1 GB).
- **Pré-condição do SWE antes do primeiro run em `main`:** Settings → Pages → Source = GitHub Actions (uma vez; sem isso o passo Configure Pages falha — ACR B1 no PR #212).

## Passos

1. **YAML válido e estrutura conforme fontes oficiais** — ação: parse do workflow (python yaml) + conferência contra actions/configure-pages, upload-pages-artifact, deploy-pages. Esperado: YAML parseia; permissões mínimas (`contents: read` topo; `pages: write` + `id-token: write` só no job deploy); guards `if: ref == main` nos dois jobs. Automatizável: sim.
2. **Build local produz `dist/`** — ação: `npm run build` na worktree. Esperado: exit 0, budgets respeitados, `dist/index.html` presente. Automatizável: sim.
3. **PR não dispara deploy** — ação: abrir PR p/ `dev` e observar checks. Esperado: workflow `Deploy to GitHub Pages` ausente nos runs do PR (trigger só `push:[main]` + dispatch com guard). Automatizável: sim (observação).
4. **CI do PR verde** — ação: babysitter read-only. Esperado: `gate`, matriz `e2e`, `webkit-layout-gate`, `macos-webkit-compositor`, `ci-required`, `sdd-gate` verdes no head exato. Automatizável: sim.
5. **Primeiro deploy real (pós-promoção)** — ação: após merge em `dev` + promoção `dev→main` pelo SWE, observar o run em `main` e a URL do Pages. Esperado: build+deploy SUCCESS, `page_url` publicada respondendo 200. Automatizável: sim (observação). **Status neste PR: [NV]** — depende da promoção humana; nunca executar deploy por agente fora do workflow disparado pelo merge em `main`.

## Rollback

Remover `.github/workflows/deploy-pages.yml` (reverter o PR). Pages pode ser desligado em Settings → Pages pelo mantenedor; nenhum dado é migrado.
