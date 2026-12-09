# Bug Assessment: Cobertura DPR>1 (T021) marcada concluída sem o entregável existir

- **Slug**: artcraft-dpr-missing-coverage
- **Created**: 2026-12-08
- **Source**: ciclo 80/20 #8 — auditoria de entregáveis do spec 003 (tasks `[x]` vs arquivos)
- **Verdict**: valid
- **Severity**: medium (registro de release falso-verde; comportamento de produto não afetado)

## Report

`specs/003-artcraft-local-authoring/tasks.md` marca T021 como concluída
(`[x] Escrever teste E2E de cobertura DPR>1 em tests/e2e/artcraft-dpr.spec.js`)
e T034 como concluída (`[x] Verificar a cobertura DPR>1 executando
npx playwright test tests/e2e/artcraft-dpr.spec.js --project=desktop-chromium`),
mas o arquivo nunca existiu:

- `git log --all --oneline -- tests/e2e/artcraft-dpr.spec.js` → vazio [EV 2026-12-08]
- dos 20 paths de teste citados em `tasks.md`, este é o **único** ausente [EV]
- nenhum teste usa `deviceScaleFactor` (`grep -rn deviceScaleFactor tests/ playwright.config.js` → vazio) [EV]

Ou seja: a verificação DPR>1 que FR-009 exige ("adiciona-se cobertura DPR>1
à matriz de testes, para detectar regressão de nitidez por upscaling") nunca
foi executada, embora o spec 003 conste APPROVED/RELEASED. Issue #38 (T021)
segue aberta no GitHub.

## Expected vs actual

- Esperado (FR-009/T021): suíte E2E emula `deviceScaleFactor: 2`; nenhum
  candidato `srcset` excede a largura declarada do quadro (teto de master
  1200px); quadro renderiza sem estado de imagem quebrada
  (`naturalWidth > 0`); upscaling do navegador em DPR≥2 não reprova.
- Atual: nenhum spec cobre DPR; um candidato morto (>1200w) no manifesto ou
  uma imagem quebrada só em DPR alto passaria por toda a matriz.

## Suspected paths

- Ausência: `tests/e2e/artcraft-dpr.spec.js` (nunca criado)
- Contrato: `specs/003-artcraft-local-authoring/spec.md` (FR-009), `tasks.md` (T021/T034)

## Fix direction

Criar o spec com os critérios mensuráveis do próprio T021, usando o padrão
do repositório (`openPlayer(page, 'src/data/story.json', { pause: true })`,
como `tests/e2e/degradation-production.spec.js`) e varredura determinística
do manifesto de produção. Sem mudança de runtime (FR-009 manda não alterar
player/schema/projetos).
