# Test Roadmap — Fatia 2 dos testes dos gates (spec 003)

- **Slug**: spec003-gate-tests-slice2
- **Bug**: `.specify/bugs/spec003-thin-tests` (mesma família; fatia 1 nos ciclos #10–#11)
- **Escopo**: `tests/unit/{build-images-gates,artcraft-absence,artcraft-authoring}.test.js` + frescor alpha-aware em `scripts/build-images.mjs`. Issues #73 (T015), #41 (T022b), #76 (T017).

## Passos

1. **Gates de build provados** — ação: `node --test tests/unit/build-images-gates.test.js` (pisos/ladders exatos; master >1200px rejeitado via `buildImages` em root temporário; smoke SVG; srcset só larguras preenchíveis; marketing/ ausente de manifesto e budget). Esperado: PASS. Automatizável: sim.
2. **Ausência provada** — ação: `node --test tests/unit/artcraft-absence.test.js` (git ls-files sem executável/binário artcraft; node_modules limpo; nenhum binário artcraft em PATH repo-local). Esperado: PASS. Nota: o binário do mantenedor em `/usr/bin` (fora do repo) é escopo da issue #53, documentado no teste. Automatizável: sim.
3. **Fluxo de autoria integrado** — ação: `node --test tests/unit/artcraft-authoring.test.js` (master+sidecar em root temporário → conjunto completo de variants dentro dos caps, sem extras; segundo run idempotente sem regenerar). Esperado: PASS. Automatizável: sim.
4. **Sem regressão** —ação: `npm run build:images` no repo real (exit 0, medição real) + `npm run test:unit` completa. Automatizável: sim.
5. **CI do PR + push pós-merge** — ação: babysitter no head exato; push pós-merge verde em contexto push. Automatizável: sim (observação).

## Rollback

Reverter o PR (testes + frescor alpha-aware; comportamento de encode preservado).
