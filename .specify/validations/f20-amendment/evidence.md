# Evidence — Emenda F20 + story-metadata

| Passo | Ação / comando | Saída observada | Resultado |
|-------|----------------|-----------------|-----------|
| 1 | sonda de dados (python) nos 2 manifestos | alt 59–83 chars (≤125 ✓), alt≠description ✓, durationMs 3100–3500 (≥500 ✓), words 81–90 (fórmula antiga daria 30000 — conflito confirmado) | PASS (dados consistentes com a emenda) |
| 2 | `node --test tests/unit/story-metadata.test.js` | 5/5 PASS após remover EOF residual de `property-helpers.mjs` (import quebrava com ReferenceError) | PASS |
| 3 | grep normativo pós-emenda | fórmula antiga só em histórico preservado + nota de emenda nos 3 textos | PASS |
| 4 | CI do PR + push pós-merge | [NV] — babysitter | PENDING |
| 5 | ACR independente | [NV] — despachada com o PR | PENDING |
