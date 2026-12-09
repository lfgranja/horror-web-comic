# Evidence — Testes dos gates de autoria (fatia spec 003)

| Passo | Ação / comando | Saída observada | Resultado |
|-------|----------------|-----------------|-----------|
| 1 | `node --test` nos 7 arquivos do escopo | 29/29 PASS | PASS |
| 2 | sondas `measureFidelity` (pré/pós-fix do parser) | antes: `{1, 99}` para tudo; depois: par real `0.991562/45.30` PASS standard, preto-vs-cinza `0.000006/5.99` | PASS |
| 3 | `npm run build:images` (worktree) | exit 0 "processed 4 frame source(s) and 3 audio source(s)..." com medição real; assets regenerados restaurados via `git checkout -- assets/` | PASS |
| 4 | `npm run test:unit` | 298 pass, 1 skipped, 0 fail (299 total) | PASS |
| 5 | CI do PR no head exato + push pós-merge | [NV] — babysitter; push pós-merge é a prova de contexto push | PENDING |
| 6 | ACR independente | [NV] — despachada com o PR | PENDING |
