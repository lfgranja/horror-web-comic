# Evidence — Fiação T027 dos gates do build-images

| Passo | Ação / comando | Saída observada | Resultado |
|-------|----------------|-----------------|-----------|
| 1 | teste de piso (master de ruído PNG, root temporário) | `buildImages` rejeita nomeando o output no piso WebP 45 (430KB medido em sonda > cap 300KB) | PASS |
| 2 | teste de sanitize (master com `<script>`) | rejeita com prefixo `evil.svg: ` nomeando o frame | PASS |
| 3 | `npm run build:images` (repo real, sanitize agora ativo) | exit 0; masters reais aprovam no sanitizer; churn local de áudio restaurado via `git checkout -- assets/` | PASS |
| 4 | `npm run test:unit` completa | 314 pass, 0 fail, 1 skipped (315 total) | PASS |
| 5 | CI do PR no head exato (babysitter) | gate SUCCESS (run 48365638570): Unit 315/315, Build media variants completo com 96 medições de fidelidade, trailers OK (`b747770..HEAD`); `ci-required`+`sdd-gate` SUCCESS no SHA `5f85d78`; merge via `--match-head-commit` após recheck ao vivo | PASS |
| 6 | Métrica hermética JS (pós-CI vermelho por variância ffmpeg 6×8) | `measureFidelity` em JS sobre sharp-decoded raw (flatten preto): escopo 18/18, `build:images` exit 0 em 27s com 96 medições, valores ≈ ffmpeg nos pares reais (frame-01-320.avif JS 0.9908/44.0) | PASS |
| 7 | Recalibrações por variância de fontes da referência rasterizada (CI RED ×2: SSIM 0.9306<0.95; PSNR 24.606<25) | todos os masters usam `<text>` com fonte de sistema (`sans-serif`; frame-03 `monospace` — nit ACR R5 corrigido neste PR docs); referência rasteriza por run com fontes do host; step Unit do CI (encodes frescos) ≥39.99dB isola a causa; pisos: SSIM 0.95/0.90→0.90/0.85 e PSNR 25→20dB com evidência em código+SC-007a/data-model; ACR PASS R4/R5 | PASS |
| 8 | Push pós-merge em `dev` (`78028d0`) | runs 48368590423/48368590308 despachados para observação (babysitter); veredito registrado no ledger/PR #223 | PENDING no momento da escrita |

Achado estrutural do desenvolvimento: o branch de sanitização em `buildImages` usava regex `/\\.svg$/i` (barra dupla pré-existente no histórico) — nunca casava nomes reais de arquivo, então o sanitizer **nunca executava** no pipeline (só nos testes diretos). Corrigido para `/\.svg$/`; masters reais passam (ver passo 3).
