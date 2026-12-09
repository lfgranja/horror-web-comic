# Test Roadmap — Testes dos gates de autoria (spec 003, fatia 1)

- **Slug**: spec003-gate-tests
- **Bug**: `.specify/bugs/spec003-thin-tests`
- **Escopo**: `tests/unit/{sidecar,artcraft-sidecar,svg-sanitize,artcraft-svg-gate,delivery-fidelity,artcraft-fidelity,atomic-write}.test.js` + fixes em `scripts/{delivery-fidelity,svg-sanitize,atomic-write}.mjs`. Issues #31/#33/#36/#70/#71/#72/#75.

## Passos

1. **Escopo verde** — ação: `node --test` nos 7 arquivos. Esperado: todos PASS. Automatizável: sim.
2. **Medição de fidelidade é real** — ação: sondas preto-vs-cinza e par real commitado via `measureFidelity`. Esperado: valores medidos (não defaults) e par real ≥0.95. Automatizável: sim.
3. **Build com gate real** — ação: `npm run build:images`. Esperado: exit 0. Automatizável: sim.
4. **Suíte completa** — ação: `npm run test:unit`. Esperado: 0 fail. Automatizável: sim.
5. **CI do PR** — ação: babysitter no head exato. Esperado: matriz verde (inclui push pós-merge: sem regressão de env). Automatizável: sim (observação).

## Rollback

Reverter o PR (testes + 3 fixes pequenos de script). Assets regenerados localmente nunca são commitados.
