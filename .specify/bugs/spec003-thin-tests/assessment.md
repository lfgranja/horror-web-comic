# Bug Assessment: Testes placeholder/finos sob tasks `[x]` do spec 003 + dois gates mascarados

- **Slug**: spec003-thin-tests
- **Created**: 2026-12-09
- **Source**: varredura de issues do ciclo 80/20 #9 (decisão D5 do SWE) — issues #31/#33/#36/#70/#71/#72/#75 mantidas abertas por evidência insuficiente; verificação do agente no ciclo #11
- **Verdict**: valid
- **Severity**: medium (registros falso-concluídos; dois defeitos reais de gate escondidos sob eles)

## Current behavior [EV 2026-12-09]

- `tests/unit/artcraft-sidecar.test.js`, `artcraft-svg-gate.test.js`, `artcraft-fidelity.test.js`: placeholders literais (`assert.ok(true)`, 6 linhas).
- `sidecar.test.js` (17 linhas, 2 testes), `svg-sanitize.test.js` (18 linhas, 3), `delivery-fidelity.test.js` (11 linhas, 2 asserts), `atomic-write.test.js` (13 linhas, 1 happy-path) — cobertura muito abaixo dos critérios T012–T020 das tasks marcadas `[x]`.
- **Defeito 1 (fidelidade mascarada):** `measureFidelity` lia só stdout em caminho de sucesso; as stats SSIM/PSNR do ffmpeg vão para stderr → toda medição caía nos defaults `{ssim:1, psnr:99}` (provado: preto-vs-cinza media 1/99). O gate Tier B de `build:images` nunca pôde reprovar por fidelidade.
- **Defeito 2 (PI escapa):** o regex de declaração XML `/^<\?xml[^?]*\?>/` casava `<?xml-stylesheet …?>` como declaração — processing instructions com alvo `xml-*` escapavam do reject.

## Expected behavior

Testes que provam os critérios das tasks (schema/digest/órfão de sidecar; allow-list + rejeições + caps do sanitizer aplicados aos masters reais; thresholds e medição real de fidelidade; atomicidade com limpeza em falha) e os dois defeitos corrigidos na implementação.

## Preserved behavior

- APIs públicas inalteradas (`measureFidelity` mantém shape `{ssim, psnr}` e defaults para `inf`; `sanitizeSvg` mantém assinatura e a declaração `<?xml …?>` legítima continua aceita).
- Thresholds de fidelidade inalterados (0.95/0.90/30) — só a medição volta a ser real.
- Nenhum asset, manifesto ou workflow muda.
