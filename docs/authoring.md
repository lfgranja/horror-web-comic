# Authoring Guide

## Baseline (pre-integration)

Measured 2026-12-09 (ciclo 80/20 #15, T005a): `npm run report -- src/data/story.json`
+ `npm run build` (raw bytes) + `CHROME_PATH=$HOME/.local/bin/google-chrome npm run ci:lighthouse`
(local Chrome headless, `lighthouserc.json`: mobile 360x800, simulated throttling
rtt 150ms / 1638.4Kbps, 3 runs; see "Baseline Lighthouse" below).

- Initial scene: 198082 B (193.4 KB) — budget limit 1.43 MB
- Heaviest frame: 153168 B (149.6 KB) — per-frame limit 293.0 KB
- Publishable total: 1604325 B (1.53 MB) — total limit 28.61 MB
- Declared asset bytes: 916.7 KB (63 references, 0 missing); all report checks pass, no findings.

These are the pre-integration baseline numbers SC-006 is measured against; the
budgets themselves live in `budget.json`/`lighthouserc.json` and are enforced by
`npm run build` and the CI Lighthouse step.

## Fluxo de autoria

1. Criar/editar o master no app de autoria (vectorcraft-cli, versão testada-com abaixo) e exportar o SVG.
2. Gravar em `media-src/frames/` (`<stem>.svg`) junto do sidecar `<stem>.json` (proveniência + `review` Tier A; digest SHA-256 do master).
3. Rodar `npm run build:images`: sanitização fail-closed, verificação de digest e Tier B rodam antes de publicar qualquer variante em `assets/`.
4. Validar com `npm run validate && npm run test:unit` e conferir os orçamentos (`budget.json`).
5. Commitar master+sidecar com trailers `Authored-With:`/`Reviewed-By:` (enforcement fail-closed no CI, ver Rastreabilidade).

## Ferramentas e versão "testada-com"

vectorcraft-cli **0.13.1** — versão testada-com de todos os masters (proveniência `toolVersion` dos sidecars + trailers de autoria) e da validação de export real T011b (2026-10-19; ver §SVG allow-list validation). Binário instalado no host do mantenedor: `/usr/bin/vectorcraft-cli` (0.25.3 verificado em 2026-12-09) — os masters existentes permanecem artefatos 0.13.1; revalidar contra um export real antes de autorar masters novos com binário mais novo. Áudio: qualquer DAW estável (WAV). Validation date: 2026-10-19 (T011b).

## Rastreabilidade

Trailers: `Authored-With: <tool> <version>` e `Reviewed-By: <nome>` em todo commit que toca `media-src/`; sidecar `.json` com proveniência concordante e `review.decision: approve`. Enforcement fail-closed: `node scripts/ci-trailers.mjs` (passo do job `gate` no CI; localmente ele valida o range resolvido — `GIT_RANGE` explícito para auditorias).

**Forward-only base:** `19be3cd3098ba7130dc12c47bf6e6b92413da2cc` — o `git merge-base HEAD origin/dev` no momento da implementação do enforcement (2026-12-09, T036). Commits anteriores a essa base são grandfathered (ex.: `32fea4b`, deleção de JPGs pré-enforcement, sem trailers — não revalidados). A base é uma constante em `scripts/ci-trailers.mjs` (`FORWARD_ONLY_BASE`); movê-la é decisão registrada aqui, nunca retroativa silenciosa.

## Licenciamento MIT

Preserve copyright/license notices; never redistribute trademark.

Registro T039 (2026-12-09): este repositório está sob MIT (`LICENSE`, Copyright 2026 Luis F. Granja). O `ASSETS.md` da instalação local do app efetivamente usado foi revisado — `vectorcraft` (`/usr/share/doc/vectorcraft/ASSETS.md`, 87104 bytes, SHA-256 `4cf8fa8ebd190d24ae08a3677ca6fa03fde7536d052695aec6ce566dde2b1600`, do binário instalado 0.25.3): opções MIT adotadas nas entradas de padrões de hifenização (licença completa no arquivo) e nas fontes de UI (texto MIT integral no NOTICE); assets próprios do VectorCraft sob MIT OR Apache-2.0. Política de marca do ASSETS: assets ArtCraft de `docs/brand/` são trademark, restritos ao README upstream e não embarcam no app.

Escopo/fallback por app (ACR PR #228, nit 1): `vectorcraft` é o único app da suíte que gerou masters neste repositório (todos os 4 sidecars: `toolVersion 0.13.1`, `inputs: []`) e o único com `ASSETS.md` encontrado no host (`find /usr/share -iname ASSETS.md` → só vectorcraft). Outros binários da suíte podem existir no host, mas **nenhum asset deles existe neste repo**; antes de usar qualquer outro app como fonte de master, revisar o `ASSETS.md` correspondente e registrar aqui o mesmo gate (fallback #65). Ausência de redistribuição verificada: nenhum asset de marca/logo ArtCraft neste repositório (`assets/` e `src/data/` sem referência à marca); nomes "ArtCraft/vectorcraft" aparecem apenas como referência nominativa (docs, nomes de testes/spec internos e proveniência de sidecar), nunca como asset de marca redistribuído.

## Arte promocional

marketing/ directory, outside pipeline.

## Pré-requisito de host: librsvg

Required for SVG rasterization by sharp. Install via pkg-config librsvg-2.0.

## nektos/act (opcional)

Optional CI simulation (T040a). `nektos/act` **não está instalado** neste host (`command -v act` → ausente, verificado 2026-12-09, ciclo 17) e a instalação requer ação do operador (não executada pelo agente). Simulação local omitida com justificativa registrada, conforme a própria tarefa permite. O enforcement real roda no CI no job `gate` (`node scripts/ci-trailers.mjs`, workflow `.github/workflows/ci.yml`), que é a evidência autoritativa.

## Baseline Lighthouse

Measured 2026-12-09 (T005a, local run of `npm run ci:lighthouse` against a fresh
`npm run build` of `dist/`; venue: headless Chrome local, mobile form factor,
360x800, simulated throttling per `lighthouserc.json`, numberOfRuns=3):

- Performance: median 0.99 (runs 0.94/0.99/0.99) — assertion >= 0.9
- Accessibility: 1.00 (all runs) — assertion >= 0.95
- LCP: median 1582 ms (runs 1556/1582/1965) — assertion <= 2500 ms
- CLS: 0 (all runs) — assertion <= 0.1
- FCP: median 919 ms (runs 912/919/937)

All lhci assertions passed (exit 0). Local-host numbers are a baseline, not a
device lab result; CI re-runs the same assertions on every gate.

## Autoria de áudio (follow-up)

WAV from any stable DAW. Target -14/-16 LUFS, true peak <= -1 dBTP.

## Validação YAML

`js-yaml` (dependência transitiva, quando presente) pode validar `.github/workflows/ci.yml`; fallback: revisão manual documentada — sem dependência nova adicionada (T037).

## Critérios da versão "testada-com"

App válido (origem de master neste repo): `vectorcraft-cli 0.13.1` (data de validação do export real T011b: 2026-10-19; `tests/fixtures/vectorcraft-export-sample.svg`, SHA-256 registrado em §SVG allow-list validation). Binário instalado no host pode ser mais novo (0.25.3 em 2026-12-09) — os masters existentes permanecem artefatos 0.13.1; **antes de autorar masters novos com binário mais novo, revalidar a allow-list contra o primeiro export real correspondente** e atualizar esta seção + os sidecars/trailers. Status de validação atual: export real (T011b) + probe de tokenizer medido (T023a); fallback sintético não é caminho ativo.

## Acessibilidade de autoria

Ver `docs/authoring-accessibility.md` (companheiro; referenciado, não duplicado): regra de atualizar `alt`/`description` na mesma mudança, critérios de durabilidade/legenda e nota sobre narração fora da fórmula de permanência.

## Checklist Tier A

- tamanho
- formato
- impressão qualitativa
- paleta/intervalo tonal

## Critérios da versão 'testada-com'

Apps validados: **vectorcraft-cli 0.13.1** (os 4 masters + export real T011b, 2026-10-19). Evidência: `provenance.toolVersion` nos sidecars, trailers `Authored-With: vectorcraft-cli 0.13.1` nos commits de autoria, e sanitizer/digest reverificados a cada build. Cadência: ao trocar a versão do binário de autoria, revalidar contra um export real antes de produzir masters novos; bump de versão não invalida masters existentes (os portões do pipeline os reverificam a cada build).

## Decisão OG/social

No OG/social image copy to dist/ in this feature.

## Validação YAML

js-yaml transitive; fallback manual review.

## Glossário

"master autoral" = file in media-src/frames/ or media-src/audio/. "fixture sintético" = file under tests/fixtures/.

## SVG allow-list validation

T011b result: **real export validated** using `vectorcraft-cli` 0.13.1
(`/usr/bin/vectorcraft-cli`), 2026-10-19T00:41:07Z. Fixture:
`tests/fixtures/vectorcraft-export-sample.svg` (SHA-256:
302fa1dedb0bb3a2d952b7440456aee47245b364c2b67b92f2fd8760b5a344e9, 843 bytes).

Real export (`vc-test4.svg`) exercises elements: svg, title, g, path, text, tspan
and attributes: xmlns, xmlns:xlink, width, height, viewbox, viewBox, id,
data-name, d, fill, stroke, stroke-miterlimit, transform, x, y, xml:space,
font-family, font-size.

Diff applied to `scripts/svg-sanitize.mjs` (allow-list adjusted, fail-closed
preserved):
- Processing instruction handling: permit a leading `<?xml ...?>` declaration
  (stripped before parsing); all other `<?` still rejected (XXE guard).
- Added attributes: `data-name`, `xml:space`.
- Normalized allow-list entries to lowercase to match the sanitizer's
  case-folding of attribute names: `viewBox`→`viewbox`, `preserveAspectRatio`→
  `preserveaspectratio`, `gradientUnits`→`gradientunits`, `gradientTransform`→
  `gradienttransform`, `patternUnits`→`patternunits`, `patternTransform`→
  `patterntransform`.

Result: real export passes `sanitizeSvg()` with no rejection. Synthetic-fallback
risk closed; revalidation no longer required for this export.

## Tokenizer probe (T023a)

JS-pure tokenizer viability probe: fixture <= 1MB, parse <= 100ms. Measured
2026-12-09 (ciclo 80/20 #15) against the shipped `sanitizeSvg` in
`scripts/svg-sanitize.mjs` (the tokenizer itself is not exported, so timing is
`sanitizeSvg` total — parse plus allow-list/reference checks):

- (a) Hostile vectors: 14/14 rejected — script/foreignObject/style/animate/iframe
  elements, non-allow-listed `<image>`, `onload`/`onclick` attributes, external,
  protocol-relative and `data:` hrefs, external `url()` fill, DOCTYPE/XXE,
  `xml-stylesheet` processing instruction.
- (b) Allow-list false positives: none — the T011b fixture (843 B) and all four
  real masters (`frame-01..04.svg`, 3.7-5.2 KB) pass `sanitizeSvg`.
- (c) Timing: synthetic fixture 982472 B (100 allowed `<path>` elements, within
  `SVG_DOS_CAPS`) — median 3.92 ms, min 3.52 ms, max 4.92 ms over 20 runs
  (limit 100 ms); frame-01 master ~0.83 ms.

Result: pass — fail-closed JS-pure tokenizer is viable at the 1MB/100ms gate.

## Baseline (pre-integration)

(measured values in the Baseline section at the top of this guide — T005a, ciclo 80/20 #15)