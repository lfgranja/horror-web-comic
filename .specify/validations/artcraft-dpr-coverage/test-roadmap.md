# Test Roadmap — Cobertura DPR>1 (T021/FR-009 spec 003)

- **Slug**: artcraft-dpr-coverage
- **Bug**: `.specify/bugs/artcraft-dpr-missing-coverage`
- **Escopo**: FR-009, T021, T034 (issue #38). Critérios mensuráveis do T021.

## Pré-condições

- Worktree `.specify/queue/worktrees/dpr-coverage` a partir de `origin/dev` @ `caf1e90`
- `npm ci` na worktree (pins exatos)
- Manifesto de produção `src/data/story.json` e assets versionados presentes (servidos pelo `serve-e2e.mjs` do Playwright)

## Passos

1. **Manifesto sem candidatos mortos** — ação: executar o teste Node-side do spec (leitura de `src/data/story.json`, todos os `*Srcset` de todos os quadros). Esperado: todo candidato com descritor `Nw` e `N ≤ image.width` do quadro. Superfície: CLI (Playwright test). Automatizável: sim.
2. **Renderização em DPR 2 sem quebra** — ação: `tests/e2e/artcraft-dpr.spec.js` emula `deviceScaleFactor: 2`, abre o player de produção pausado (`openPlayer`). Esperado: `devicePixelRatio ≥ 2`; `#frame-image` íntegra (`naturalWidth > 0` no elemento; o teto de 1200px é asseverado sobre o recurso selecionado via load direto — desvio de medição documentado em `evidence.md`/`fix.md`); candidato selecionado (`currentSrc`) `≤ 1200w`; nenhum `source[srcset]` no DOM com `>1200w`. Superfície: UI real via Playwright (Chromium local; matriz completa no CI). Automatizável: sim.
3. **Teste detecta o defeito (red demonstrável)** — ação: cópia temporária local do manifesto com candidato `1600w` injetado → o passo 1 deve falhar. Esperado: FAIL na cópia mutada, PASS no manifesto real. A cópia mutada é descartada, nunca commitada. Automatizável: sim (manual local registrado).
4. **Sem regressão na suíte vizinha** — ação: `npm run test:unit` completo + spec de degradação de produção em desktop-chromium. Esperado: verde. Automatizável: sim.
5. **CI do PR** — ação: observar checks remotos no head exato. Esperado: `gate`, matriz `e2e` (5 projetos, incluindo o spec novo), `webkit-layout-gate`, `macos-webkit-compositor`, `sdd-gate` verdes; `ci-required` verde se todos verdes. Automatizável: sim (observação).

## Capturas / evidência

- Superfície com UI real → capturas Playwright quando houver falha visual; em caminho verde, evidência = saída dos comandos + tabela em `evidence.md` (artefato de teste, sem binário no git). Justificativa de dispensa de screenshot: asserções são de DOM/estado (`naturalWidth`, `currentSrc`, `devicePixelRatio`), idênticas às dos specs vizinhos; captura não agrega verificação adicional.

## Rollback

Reverter o PR (um arquivo de teste + artefatos `.specify/`). Nenhum runtime, manifesto ou workflow muda.
