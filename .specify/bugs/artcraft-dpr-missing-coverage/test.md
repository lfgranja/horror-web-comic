# Bug Verification: Cobertura DPR>1 (T021) ausente

- **Slug**: artcraft-dpr-missing-coverage
- **Tested**: 2026-12-08
- **Assessment**: ./assessment.md
- **Fix**: ./fix.md
- **Result**: verified (local; legs WebKit via CI do PR)

## Checks performed

| Check | Command / action | Result | Notes |
|-------|------------------|--------|-------|
| Manifesto sem candidatos mortos | `npx playwright test tests/e2e/artcraft-dpr.spec.js --project=desktop-chromium` (teste 1) | PASS | todo `*Srcset` ≤ `image.width`, com `Nw` |
| Render DPR 2 sem quebra | idem (teste 2) | PASS | `devicePixelRatio ≥ 2`, elemento íntegro, selecionado ≤1200w |
| Mobile Chromium | `--project=mobile-chromium` | PASS 2/2 | |
| Desktop Firefox | `--project=desktop-firefox` | PASS 2/2 | |
| WebKit (mobile/desktop) | `--project=mobile-webkit --project=desktop-webkit` | [NV-local] | WPE não lança no host: `LIBJPEG_8.0 not found` (ESC-003); venue = CI |
| Red demonstrável | candidato `1600w` temporário no manifesto | FAIL esperado | restaurado via `git checkout`, árvore limpa |
| Regressão unitária | `npm run test:unit` | PASS | 263 pass, 1 skip, 0 fail |
| Regressão vizinha | `degradation-production.spec.js` desktop-chromium | PASS 4/4 | |

## Residual risks

- Comportamento WebKit em DPR 2 só é observado no CI do PR; se a engine
  reportar `currentSrc`/`naturalWidth` de forma divergente, o PR corrige
  antes do merge (nunca mergear vermelho).
- O critério literal `naturalWidth ≤ 1200` do T021 foi substituído pela
  medição do recurso selecionado — desvio documentado em `fix.md` com
  sondas [EV].
