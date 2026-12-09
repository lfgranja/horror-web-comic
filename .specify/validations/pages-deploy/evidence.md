# Evidence — Deploy GitHub Pages

| Passo | Ação / comando | Saída observada | Resultado |
|-------|----------------|-----------------|-----------|
| 1 | parse YAML (python yaml) + inspeção de permissões/guards | jobs `build`/`deploy`; trigger `push:[main]`+dispatch; topo `contents: read`; deploy `pages: write`+`id-token: write`; environment `github-pages`; guards `refs/heads/main` nos dois jobs | PASS |
| 2 | `npm ci && npm run build` na worktree | `build complete` (initial=203004, maxFrame=160252, total=1606670); `dist/index.html`+`alojamento.html` presentes; `dist` 2,0M | PASS |
| 3 | PR p/ `dev` não dispara deploy | [NV] até a abertura — workflow só dispara em `push:[main]`/dispatch com guard; menção registrada no comentário de abertura | PENDING |
| 4 | CI do PR no head exato | [NV] — babysitter read-only; tabela no comentário de fechamento | PENDING |
| 5 | primeiro deploy real pós-promoção | [NV] — depende do merge `dev→main` do SWE; workflow dispara sozinho no push para `main` | PENDING |

| 6 | ACR independente (PR #212) | **FINDINGS**: blocker B1 — `configure-pages` enablement exige token != GITHUB_TOKEN e `has_pages=false` [EV reviewer `gh api …/pages`→404]; correção aplicada: removido `enablement`, upgrade upload@v4/deploy@v5, passo de settings do SWE documentado como pré-requisito. Advisory A2 (SHA-pin) declinado com racional (precedente `ci.yml`); advisory A3 (frescura de assets) **corrigido na causa**: job de deploy agora roda `build:images` antes do build (a justificativa inicial superestimava o gate, que regenera sem comparar com os commitados — registrado no comentário de correção) | PASS (corrigido) |

Fontes oficiais usadas no desenho (acessadas 2026-12-09): docs.github.com Pages (configuring a publishing source; limits), actions/configure-pages, actions/upload-pages-artifact, actions/deploy-pages READMEs.
