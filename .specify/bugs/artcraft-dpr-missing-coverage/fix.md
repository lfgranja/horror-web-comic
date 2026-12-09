# Bug Fix: Cobertura DPR>1 (T021) marcada concluída sem o entregável existir

- **Slug**: artcraft-dpr-missing-coverage
- **Fixed**: 2026-12-08
- **Assessment**: ./assessment.md
- **Status**: applied

## Summary

Criado `tests/e2e/artcraft-dpr.spec.js` com os critérios mensuráveis do
próprio T021: emulação `deviceScaleFactor: 2`, manifesto de produção sem
candidato `srcset` mais largo que o quadro declarado, e primeiro quadro
renderizado sem estado de imagem quebrada com o recurso selecionado dentro
do teto intrínseco de 1200px. Nenhuma mudança de runtime, schema, manifesto
ou projetos Playwright (FR-009).

## Changes

| File | Change |
|------|--------|
| `tests/e2e/artcraft-dpr.spec.js` | novo — 2 testes (manifesto + render DPR 2) |
| `.specify/bugs/artcraft-dpr-missing-coverage/` | assessment/fix/test |
| `.specify/validations/artcraft-dpr-coverage/` | test-roadmap + evidence |
| `.specify/memory/STATE.md` | nota do ciclo 80/20 #8 |

## Deviations from Assessment

A assessment repetia o critério literal do T021 (`naturalWidth ≤ 1200` no
elemento). Sonda determinística em 2026-12-08 (spec temporário, removido)
mostrou que, no Chromium desktop, `#frame-image` reporta
`naturalWidth=1280` (o valor resolvido de `sizes="100vw"` sobre o viewport
1280) em DPR 1 **e** DPR 2, enquanto o recurso selecionado
(`frame-01-1200.avif`) tem intrínseco 1200×800 por três medições
independentes: load direto via `Image()` na página, `ffprobe` e `sharp`.
A intenção do T021 (teto intrínseco do master) foi preservada medindo o
recurso selecionado diretamente; o elemento segue asseverado como
não-quebrado (`naturalWidth > 0`). O desvio está documentado no código do
spec.

## Local verification

- `artcraft-dpr.spec.js` desktop-chromium + mobile-chromium: **4/4** [EV]
- `artcraft-dpr.spec.js` desktop-firefox: **2/2** [EV]
- WebKit local: binário WPE não lança neste host
  (`LIBJPEG_8.0 not found`, gap pré-existente ESC-003/BF-20) — legs WebKit
  verificadas pela venue remota (CI do PR) [NV-local]
- Red demonstrável: candidato `1600w` injetado temporariamente no manifesto
  faz o teste de manifesto falhar; manifesto restaurado (`git checkout`) [EV]
- `npm run test:unit`: **263 pass, 1 skip, 0 fail** [EV]
- `degradation-production.spec.js` desktop-chromium: **4/4** [EV]

## Follow-ups

- Fechar a issue #38 com a evidência do PR (T021/T034 passam a ter o
  entregável e a execução que as tasks declaram).
- Host local WebKit segue ESC-003 (env, não repo): qualquer spec WebKit
  falha no launch neste host; CI ubuntu é a venue.
