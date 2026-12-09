# Bug Fix: Testes finos do spec 003 elevados + fidelidade real + PI rejeitada

- **Slug**: spec003-thin-tests
- **Fixed**: 2026-12-09
- **Assessment**: ./assessment.md
- **Status**: applied

## Summary

Seis arquivos de teste elevados aos critérios das tasks (sidecar schema/digest/órfão em unit+integração; sanitizer allow/reject/caps + masters reais; fidelidade thresholds + medição real via ffmpeg; atomic-write com overwrite/falha/limpeza). Três defeitos reais corrigidos no caminho: `measureFidelity` agora captura stderr via `spawnSync` **e lança em status ≠ 0 do ffmpeg** (stats lidas de verdade; entrada ausente/corrompida/dimensões divergentes falham fechado, não caem nos defaults 1/99 — blocker High da ACR); o regex de declaração XML exige whitespace/`?>` após `xml` (PIs `xml-*` rejeitadas); e `writeFileAtomic` limpa o temporário em qualquer falha de escrita/rename. Com a medição real, os variants commitados dos frames 02–04 revelaram-se encodes stale **sem alpha** de masters com alpha (PSNR 15–21dB), mantidos pelo frescor só-por-mtime: `build-images` agora trata perda de alpha como staleness e regenera uma vez quando a medição reprova (`measureWithRegeneration`); os assets regenerados são commitados neste PR. O piso de PSNR foi recalibrado 30→25dB com evidência (mesmo par: 45.3dB no ffmpeg 8 local vs 29.31dB no ffmpeg 6 do CI; SSIM estável ~0.99 nos dois) — stale de verdade (15–21dB) continua reprovado.

## Changes

| File | Change |
|------|--------|
| `scripts/delivery-fidelity.mjs` | spawnSync com stdout+stderr sempre; lança em status≠0 (fail-closed); piso PSNR 30→25 recalibrado com evidência cross-version |
| `scripts/build-images.mjs` | frescor ciente de alpha (avif/webp) + `measureWithRegeneration` (regenera uma vez se a medição reprovar) |
| `assets/frames/generated/*`, `assets/audio/*` | regenerados dos masters atuais (alpha preservado; medição real verde; budgets ok) |
| `scripts/svg-sanitize.mjs` | regex de declaração XML estrita |
| `scripts/atomic-write.mjs` | cleanup do temp em qualquer falha (sem mascarar o erro original) |
| `tests/unit/delivery-fidelity.test.js` | thresholds exatos, standard/ligh, medição real (pares sintéticos) |
| `tests/unit/artcraft-fidelity.test.js` | placeholder → integração com par real commitado (SSIM medido 0.9916) |
| `tests/unit/sidecar.test.js` | schema rejeita em todos os níveis; verifySidecar digest/nome/órfão; findOrphanSidecars |
| `tests/unit/artcraft-sidecar.test.js` | placeholder → integração digest/órfão em árvore temporária |
| `tests/unit/svg-sanitize.test.js` | elementos/attrs/referências perigosas, DOCTYPE/PI, caps, declaração legítima |
| `tests/unit/artcraft-svg-gate.test.js` | placeholder → masters reais commitados + fixture hostil |
| `tests/unit/atomic-write.test.js` | overwrite, nested, sem temporários, falha atômica |
| `.specify/bugs/spec003-thin-tests/` | triade |
| `.specify/validations/spec003-gate-tests/` | roadmap + evidence |

## Local verification

- Escopo: 7 arquivos, **30/30 PASS** [EV] (incl. regressão fail-closed de fidelidade)
- `npm run build:images`: exit 0 com medição **real** — variants regenerados medem 41–52dB; os stale commitados (15–21dB) são detectados pela medição e regenerados no mesmo run; `npm run build` aprova budgets (`initial=198082, total=1604325`) [EV]
- `npm run test:unit` completa pós-correções: **300 pass, 0 fail, 0 skipped** [EV 2026-12-09]

## Follow-ups

- Issues #31 (T018), #33 (T019), #36 (T020), #70 (T012), #71 (T013), #72 (T014), #75 (T016): fecháveis com a evidência deste PR quando mergeado.
- Restam finos para ciclos seguintes: `story-metadata` (#42/T022c — inclui o conflito F20 nos manifestos, adjudicação de produto do SWE). **Fatia 2 entregue no ciclo #12** (PR seguinte a este): `build-images-gates` (#73/T015), `artcraft-absence` (#41/T022b, escopo repo com exceção documentada do binário do mantenedor fora do repo — questão literal de PATH segue na #53), `artcraft-authoring` (#76/T017); frescor de alpha refinado para pixel transparente de fato (masters opacos idempotentes).
- **Fatia 3 (ciclo #14, fiação T027 — issue #32)**: `build-images-gates` ganha os casos de piso de qualidade (throw nomeando o frame/output) e de sanitize nomeando o frame via `buildImages` em root temporário; `scripts/build-images.mjs` passa a (i) limitar a escada de qualidade aos pisos `QUALITY_FLOORS` (antes definidos e nunca usados — a escada descia a 25/10 silenciosamente), lançando ao estourar o cap no piso, (ii) escrever outputs de imagem via buffer + `writeFileAtomic` e de áudio via arquivo temporário com extensão preservada + rename (antes: escrita direta no path publicado; o import de `writeFileAtomic` era decorativo), (iii) nomear o frame em erros de sanitização, e (iv) corrigir o regex do branch de sanitização (`/\\.svg$/` pré-existente casava backslash literal — o sanitizer nunca executava no pipeline). Ver `.specify/validations/t027-gate-wiring/`.
- **Recalibrações de fidelidade (ciclo #14, após 2 vermelhos no CI)**: com a métrica já hermética, quem varia é a referência — rasterizada do SVG a cada run, com `<text>` em fonte de sistema (`sans-serif`; frame-03 `monospace`) renderizada pelas fontes do host. Legítimos mediram SSIM 0.9306 (CI) vs 0.9698 (local) e PSNR 24.606 (CI, frame-01-640.webp) vs 38–52 (local), enquanto o step Unit do CI (encodes frescos no mesmo ambiente) mediu ≥39.99dB. Pisos recalibrados com evidência registrada (código + emenda SC-007a/data-model): SSIM standard/light 0.95/0.90→0.90/0.85 (ACR R4) e PSNR 25→20dB (ACR R5, simulação font-swap 24.83dB @640 ≈ mínimo do CI); papel residual dos pisos = falha catastrófica de encode (lixo ≈6dB/~0), com staleness tratada estruturalmente por frescor+regeneração. Fatia 3 (T027, issue #32) entregue pelo PR #223 (`78028d0` em `dev`).
- **Métrica hermética (ciclo #14, após vermelho no CI)**: mesmo com inputs normalizados via sharp, o filtro SSIM do ffmpeg variou entre versões no CI (0.934 no ffmpeg 6 vs 0.990 local no ffmpeg 8, mesmo par). A medição migrou para JS puro sobre pixels decodificados pelo sharp pinado (SSIM janela 11×11 via SAT + PSNR de MSE, flatten preto determinístico) — determinística local/CI por construção; valores calibrados contra o ffmpeg nos pares reais (frame-01-320: JS 0.9908/44.0 vs ffmpeg 0.9905/45.2).
