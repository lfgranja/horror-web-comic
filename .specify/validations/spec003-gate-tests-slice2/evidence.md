# Evidence — Fatia 2 dos testes dos gates (spec 003)

| Passo | Ação / comando | Saída observada | Resultado |
|-------|----------------|-----------------|-----------|
| 1 | `node --test tests/unit/build-images-gates.test.js` | PASS (pisos T015 exatos, ladders, `invalid-master-geometry` via buildImages em root temp, smoke SVG, srcset, marketing) | PASS |
| 2 | `node --test tests/unit/artcraft-absence.test.js` | PASS (ls-files sem executável/binário artcraft; node_modules limpo; PATH repo-local limpo) | PASS |
| 3 | `node --test tests/unit/artcraft-authoring.test.js` | PASS (conjunto completo exato de 30 variants dentro dos caps; segundo run sem regenerar — após correção do frescor por pixel transparente) | PASS |
| 4 | `npm run build:images` (repo real) | exit 0 com medição real; assets regenerados no host restaurados (não commitados) | PASS |
| 5 | `npm run test:unit` completa | 307 pass, 0 fail, 1 skipped (308 total; +8 líquido vs 300 do ciclo 11) | PASS |
| 6 | Regressão alpha-freshness (ACR) | master real com transparência (frame-03, alpha min 246) + encode stale sem alpha com mtime futuro → `buildImages` regenera com alpha; masters opacos seguem idempotentes (critério = pixel transparente via `stats.isOpaque`, não `metadata.hasAlpha`) | PASS |
| 6 | CI do PR + push pós-merge | [NV] — babysitter | PENDING |

Nota de frescor (achado no desenvolvimento): exigir `hasAlpha` do output falhava para masters totalmente opacos (o encoder descarta o canal legitimamente e re-encodava sempre). O critério correto é pixel transparente de fato no master (stats alpha min < 255, memoizado por input); masters opacos seguem idempotentes.
