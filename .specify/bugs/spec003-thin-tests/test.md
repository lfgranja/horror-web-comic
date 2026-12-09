# Bug Verification: Testes placeholder/finos do spec 003

- **Slug**: spec003-thin-tests
- **Tested**: 2026-12-09
- **Assessment**: ./assessment.md
- **Fix**: ./fix.md
- **Result**: verified (local; CI do PR como venue final)

## Checks performed

| Check | Command / action | Result | Notes |
|-------|------------------|--------|-------|
| Escopo novo | `node --test` nos 7 arquivos alterados | PASS 29/29 | incl. masters reais e par de fidelidade real |
| Fidelidade mascarada (antes) | `measureFidelity(black, grey)` pré-fix | `{1, 99}` (máscara) | reproduzido em sonda |
| Fidelidade real (depois) | par real frame-01-320 vs master | `ssim 0.991562, psnr 45.30` → standard PASS | preto-vs-cinza: `0.000006 / 5.99` |
| PI escape (antes/depois) | `sanitizeSvg('<?xml-stylesheet …?>')` | antes: aceitava; depois: throw | declaração legítima segue aceita |
| Build com medição real | `npm run build:images` | exit 0 | assets do host restaurados (não commitados) |
| Suíte completa | `npm run test:unit` | 298 pass, 1 skip, 0 fail | |

## Residual risks

- `measureFidelity` com ffmpeg de outra major pode variar formato de saída — os testes asseveram faixas (par real ≥0.95; sintéticos extremos), não valores exatos, exceto thresholds puros.
- O teste de integração de fidelidade depende dos assets commitados atuais; se um master/variant for reautorizado, a suíte acusa — comportamento desejado.
