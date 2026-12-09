# Test Roadmap — Emenda F20 + story-metadata (T022c)

- **Slug**: f20-amendment
- **Decisão**: SWE, ciclo 80/20 #13, opção A (emendar F20)
- **Escopo**: `tests/unit/story-metadata.test.js` (placeholder → real), `tests/unit/property-helpers.mjs` (EOF solto removido), textos normativos F20 (`docs/authoring-accessibility.md`, `spec.md` clarificação + FR-009, `tasks.md` T022c).

## Passos

1. **Dados passam na regra emendada** — ação: `node --test tests/unit/story-metadata.test.js` (ambos os manifestos via catálogo: alt≠description, alt≤125, durationMs≥500, property de invariância). Esperado: PASS. Automatizável: sim.
2. **Helper importável** — ação: o mesmo comando (importa `createPrng`). Esperado: sem ReferenceError (regressão do EOF residual). Automatizável: sim.
3. **Textos normativos consistentes** — ação: grep `minMs`/`F20` nos textos emendados; confirmar que nenhuma norma vigente promete a fórmula antiga para `description`. Esperado: só histórico datado + nota de emenda. Automatizável: sim.
4. **CI do PR + push pós-merge** — ação: babysitter no head exato. Esperado: matriz verde nos dois contextos. Automatizável: sim (observação).

## Rollback

Reverter o PR (textos voltam à regra antiga e o teste volta a ser placeholder — não recomendado: o teste real é o ponto).
