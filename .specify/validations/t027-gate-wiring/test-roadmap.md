# Test Roadmap — Fiação T027 dos gates do build-images

- **Slug**: t027-gate-wiring
- **Bug**: `.specify/bugs/spec003-thin-tests` (fatia 3 — integração T027)
- **Escopo**: `scripts/build-images.mjs` (pisos na escada, escrita atômica em imagem/áudio, sanitize nomeando frame + regex `/\.svg$/` corrigido) + testes em `build-images-gates.test.js`. Issue #32 (T027).

## Passos

1. **Piso de qualidade falha nomeando o frame** — ação: master de ruído fotográfico (PNG) em root temporário → `buildImages()` deve lançar erro de piso nomeando o output (WebP q45 = ~430KB > cap 300KB medido). Automatizável: sim.
2. **Sanitize nomeia o frame** — ação: master SVG com `<script>` em root temporário → `buildImages()` lança `/evil.svg: /`. Automatizável: sim.
3. **Build real íntegro** — ação: `npm run build:images` no repo (com sanitize agora realmente executando nos masters). Esperado: exit 0. Automatizável: sim.
4. **Suíte completa** — ação: `npm run test:unit`. Esperado: 0 fail. Automatizável: sim.
5. **CI do PR + push pós-merge** — ação: babysitter (PR e push contexts; o push exercita o step de trailers e o build). Automatizável: sim (observação).

## Rollback

Reverter o PR (escada volta a descer abaixo dos pisos sem nomear; sanitize volta a não executar — comportamento anterior, não recomendado).
