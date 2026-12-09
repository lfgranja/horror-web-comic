# Bug Fix: Testes finos do spec 003 elevados + fidelidade real + PI rejeitada

- **Slug**: spec003-thin-tests
- **Fixed**: 2026-12-09
- **Assessment**: ./assessment.md
- **Status**: applied

## Summary

Seis arquivos de teste elevados aos critérios das tasks (sidecar schema/digest/órfão em unit+integração; sanitizer allow/reject/caps + masters reais; fidelidade thresholds + medição real via ffmpeg; atomic-write com overwrite/falha/limpeza). Dois defeitos reais corrigidos no caminho: `measureFidelity` agora captura stderr via `spawnSync` (stats SSIM/PSNR lidas de verdade; ffmpeg ausente vira erro duro, não máscara) e o regex de declaração XML exige whitespace/`?>` após `xml` (PIs `xml-*` rejeitadas). `writeFileAtomic` limpa o temporário quando o rename falha.

## Changes

| File | Change |
|------|--------|
| `scripts/delivery-fidelity.mjs` | spawnSync com stdout+stderr sempre; erro de spawn propaga |
| `scripts/svg-sanitize.mjs` | regex de declaração XML estrita |
| `scripts/atomic-write.mjs` | cleanup do temp em falha de rename |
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

- Escopo: 7 arquivos, **29/29 PASS** [EV]
- `npm run build:images`: exit 0 com medição **real** (todos os variants padrão ≥0.95 de fato; assets regenerados no host foram restaurados, não commitados) [EV]
- `npm run test:unit` completa: **298 pass, 1 skip, 0 fail** [EV]

## Follow-ups

- Issues #31 (T018), #33 (T019), #36 (T020), #70 (T012), #71 (T013), #72 (T014), #75 (T016): fecháveis com a evidência deste PR quando mergeado.
- Restam finos para ciclos seguintes: `build-images-gates` (#73/T015), `artcraft-absence` (#41/T022b), `story-metadata` (#42/T022c — inclui o conflito F20 nos manifestos, adjudicação de produto do SWE), `artcraft-authoring` (#77 fechado na varredura; #76/T017 integração pendente), `artcraft-trailers` já resolvido no ciclo #10.
