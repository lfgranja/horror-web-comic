# Evidence — Fiação T027 dos gates do build-images

| Passo | Ação / comando | Saída observada | Resultado |
|-------|----------------|-----------------|-----------|
| 1 | teste de piso (master de ruído PNG, root temporário) | `buildImages` rejeita nomeando o output no piso WebP 45 (430KB medido em sonda > cap 300KB) | PASS |
| 2 | teste de sanitize (master com `<script>`) | rejeita com prefixo `evil.svg: ` nomeando o frame | PASS |
| 3 | `npm run build:images` (repo real, sanitize agora ativo) | exit 0; masters reais aprovam no sanitizer; churn local de áudio restaurado via `git checkout -- assets/` | PASS |
| 4 | `npm run test:unit` completa | 314 pass, 0 fail, 1 skipped (315 total) | PASS |
| 5 | CI do PR + push pós-merge | [NV] — babysitter | PENDING |
| 6 | Métrica hermética JS (pós-CI vermelho por variância ffmpeg 6×8) | `measureFidelity` em JS sobre sharp-decoded raw (flatten preto): escopo 18/18, `build:images` exit 0 em 27s com 96 medições, valores ≈ ffmpeg nos pares reais (frame-01-320.avif JS 0.9908/44.0) | PASS |

Achado estrutural do desenvolvimento: o branch de sanitização em `buildImages` usava regex `/\\.svg$/i` (barra dupla pré-existente no histórico) — nunca casava nomes reais de arquivo, então o sanitizer **nunca executava** no pipeline (só nos testes diretos). Corrigido para `/\.svg$/`; masters reais passam (ver passo 3).
