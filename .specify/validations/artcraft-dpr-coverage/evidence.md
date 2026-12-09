# Evidence — Cobertura DPR>1 (T021/FR-009)

- **Branch**: `fix/artcraft-dpr-coverage` (worktree `.specify/queue/worktrees/dpr-coverage`)
- **Base**: `origin/dev` @ `caf1e90`
- **Roadmap**: `./test-roadmap.md`

| Passo | Ação / comando | Saída observada | Resultado | Captura |
|-------|----------------|-----------------|-----------|---------|
| 1 | `npx playwright test tests/e2e/artcraft-dpr.spec.js --project=desktop-chromium -g "production manifest"` | teste de varredura do manifesto verde (todos os `*Srcset` ≤ `image.width`) | PASS | terminal (sem efeito visual novo) |
| 2 | mesmo spec, teste "DPR 2 renders…" desktop-chromium + mobile-chromium | `devicePixelRatio=2`, imagem íntegra, selecionado `frame-01-1200.avif`, intrínseco do selecionado 1200 | PASS 4/4 (com passo 1) | `test-results/` local (gitignored); sem binário no git |
| 2b | `--project=desktop-firefox` | 2/2 verdes | PASS | terminal |
| 2c | `--project=mobile-webkit --project=desktop-webkit` | launch do WPE falha no host: `LIBJPEG_8.0 not found` | [NV-local] | log do Playwright; venue autoritativa = CI (passo 5) |
| 3 | injeção temporária de candidato `1600w` em `src/data/story.json` + reexecução do passo 1 | teste **falha** na cópia mutada; `git checkout -- src/data/story.json` restaura (árvore limpa) | PASS (red demonstrável) | terminal |
| 4 | `npm run test:unit` | 263 pass, 1 skipped, 0 fail (175s) | PASS | terminal |
| 4b | `npx playwright test tests/e2e/degradation-production.spec.js --project=desktop-chromium` | 4/4 verdes | PASS | terminal |
| 5 | CI remota do PR (checks no head exato) | head `3555079684438418fa4954799ece7b9430dbb3c0`: `gate`, `webkit-layout-gate`, `macos-webkit-compositor` (runner imediato), 5 legs `e2e`, `ci-required`, `sdd-gate` — todos SUCCESS, run https://github.com/lfgranja/horror-web-comic/actions/runs/48211707115 + https://github.com/lfgranja/horror-web-comic/actions/runs/48211707064 (babysitter read-only, 2026-12-08T22:29-04:00) | PASS | URLs dos jobs no comentário de fechamento do PR |
| 6 | ACR independente (0.4) | rodada 1 PASS advisory (`ses_da76bfed4ffe68RWbRm0hhgFTz`), sem blockers; advisories baixos (guardas anti-vacuidade, nit de roadmap) aplicados em `3555079` e revalidados local 4/4 | PASS | https://github.com/lfgranja/horror-web-comic/pull/209#issuecomment-7537950777 |

## Desvio de medição (T021 literal vs. intenção)

Sonda temporária (removida após uso) em desktop-chromium: `#frame-image`
reporta `naturalWidth=1280` tanto em DPR 1 quanto DPR 2 — o valor é o
resolvido de `sizes="100vw"` sobre o viewport 1280, não o intrínseco do
arquivo. O intrínseco do selecionado (`frame-01-1200.avif`) medido por load
direto na página, `ffprobe` e `sharp`: **1200×800** nos três formatos
(AVIF/WebP/JPG). O spec assevera o teto de 1200 sobre o recurso selecionado
e o estado não-quebrado sobre o elemento. Ver `fix.md` do bug.

## Dispensa de captura de tela

As asserções são sobre estado de DOM/recurso (`devicePixelRatio`,
`currentSrc`, dimensões intrínsecas, rede via load direto) — mesma classe
dos specs vizinhos (`degradation-production`, `first-frame`). Não há estado
visual novo para capturar; screenshots de falha do Playwright ficam em
`test-results/` (gitignored) quando ocorrem.
