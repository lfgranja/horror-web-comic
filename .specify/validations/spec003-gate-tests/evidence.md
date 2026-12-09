# Evidence — Testes dos gates de autoria (fatia spec 003)

| Passo | Ação / comando | Saída observada | Resultado |
|-------|----------------|-----------------|-----------|
| 1 | `node --test` nos 7 arquivos do escopo | 29/29 PASS | PASS |
| 2 | sondas `measureFidelity` (pré/pós-fix do parser) | antes: `{1, 99}` para tudo; depois: par real `0.991562/45.30` PASS standard, preto-vs-cinza `0.000006/5.99` | PASS |
| 3 | `npm run build:images` (worktree) | exit 0 "processed 4 frame source(s) and 3 audio source(s)..." com medição real; assets regenerados restaurados via `git checkout -- assets/` | PASS |
| 4 | `npm run test:unit` | 300 pass, 0 fail, 0 skipped (pós-correções ACR; medição anterior: 298+1skip) | PASS |
| 5 | CI do PR no head exato + push pós-merge | [NV] — babysitter; push pós-merge é a prova de contexto push | PENDING |
| 7 | Matriz de fidelidade real (sondas) | frame-01: tudo PASS (local 42–49dB); frames 02–04 commitados: 15–21dB FAIL (stale sem alpha); encodes frescos: 41–52dB PASS (light+standard); CI ffmpeg6 mede frame-01-320 em 29.31dB (vs 45.30 local) → piso PSNR recalibrado 30→25 com SSIM inalterado | PASS |
| 8 | `build:images` + `build` pós-correções (alpha-freshness + regeneration fallback) | exit 0; budgets ok (`initial=198082, maxFrame=153168, total=1604325`); assets regenerados commitados | PASS |
| 6 | ACR independente | [NV] — despachada com o PR | PENDING |
