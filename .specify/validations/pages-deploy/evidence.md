# Evidence — Deploy GitHub Pages

| Passo | Ação / comando | Saída observada | Resultado |
|-------|----------------|-----------------|-----------|
| 1 | parse YAML (python yaml) + inspeção de permissões/guards | jobs `build`/`deploy`; trigger `push:[main]`+dispatch; topo `contents: read`; deploy `pages: write`+`id-token: write`; environment `github-pages`; guards `refs/heads/main` nos dois jobs | PASS |
| 2 | `npm ci && npm run build` na worktree | `build complete` (initial=203004, maxFrame=160252, total=1606670); `dist/index.html`+`alojamento.html` presentes; `dist` 2,0M | PASS |
| 3 | PR p/ `dev` não dispara deploy | [NV] até a abertura — workflow só dispara em `push:[main]`/dispatch com guard; menção registrada no comentário de abertura | PENDING |
| 4 | CI do PR no head exato | [NV] — babysitter read-only; tabela no comentário de fechamento | PENDING |
| 5 | primeiro deploy real pós-promoção | [NV] — depende do merge `dev→main` do SWE; workflow dispara sozinho no push para `main` | PENDING |

Fontes oficiais usadas no desenho (acessadas 2026-12-09): docs.github.com Pages (configuring a publishing source; limits), actions/configure-pages, actions/upload-pages-artifact, actions/deploy-pages READMEs.
