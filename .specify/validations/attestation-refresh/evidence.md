# Evidence — Atestação atualizada + gate manual T039 (ciclo 80/20 #16)

Head de trabalho: branch `docs/attestation-t039-refresh` sobre `origin/dev@68508c5` (medições na worktree `.specify/queue/worktrees/attestation-refresh`).

| Passo | Ação / comando | Saída observada | Resultado |
|-------|----------------|-----------------|-----------|
| 1 | `npm ci`; `npm run build`; `npm run report -- src/data/story.json`; `CHROME_PATH=$HOME/.local/bin/google-chrome npm run ci:lighthouse`; `npm run test:unit`; `npm run validate`; `sdd-gate.py` | build: script 17520B/style 4271B gzip, raw initial=198082 maxFrame=153168 total=1604325; report: initial 193.4KB, heaviest 149.6KB, total 1.53MB, 0 findings; lhci exit 0 — perf (1.00/1.00/0.97), a11y 1.00, LCP mediana 1525ms (1504/1525/1552), CLS 0, FCP mediana 919ms; unit **315/315**; validate verde (2 manifestos+catálogo); sdd-gate PASS (0 errors) | PASS |
| 2 | `sha256sum media-src/frames/*.svg` vs hashes da atestação; trailers via `git log` nos commits de autoria | hashes idênticos aos registrados (60ce09…, bf970d…, 9dfd9a…, 8adf03…); `Authored-With: vectorcraft-cli 0.13.1` + `Reviewed-By: Luís Felipe Mesquita Granja` presentes em `5cfc184`, `c06b16d`, `939f546`, `289c324`; verificado programaticamente (hash em disco ∈ atestação ×4) | PASS |
| 3 | Checklist T039: ler `/usr/share/doc/vectorcraft/ASSETS.md`; `sha256sum`; `vectorcraft-cli --version`; `LICENSE` do repo; busca de marca em `git ls-files`/`assets/`/`src/data/` | ASSETS 87104B SHA-256 `4cf8fa8ebd190d24ae08a3677ca6fa03fde7536d052695aec6ce566dde2b1600`; único app da suíte com ASSETS no host; binário instalado **0.25.3** (masters testados-com 0.13.1); repo sob MIT (Copyright 2026 Luis F. Granja); ASSETS: MIT selected-option (hifenização, texto integral no arquivo), fontes UI MIT (NOTICE), assets próprios MIT OR Apache-2.0, marca ArtCraft restrita a README upstream (não embarca); nenhuma ocorrência de marca em `assets/`/`src/data/` (nomes só em docs) | PASS |
| 4 | Espelhos: grep `0.95`/`30 dB` em plan/attestation/code; pinos em `delivery-fidelity.mjs` | código `{0.9, 0.85, 20}`; `plan.md:37,76` alinhados (nota de emenda 2026-12-09); constituição Princípio IV mantém texto antigo ⇒ drift DEFER registrado na atestação §5/§6 (sem alegar espelho) | PASS |
| 5 | Completude #63 (T038): lista da issue × seções de `docs/authoring.md`; sidecars `review.notes` | seções presentes: Fluxo (expandido neste PR), Ferramentas/testada-com (corrigido: 0.13.1), Rastreabilidade, Licenciamento (T039), librsvg, act, Baseline+Lighthouse (medidos), áudio, Checklist Tier A, Critérios (preenchido: lista+c adência), OG/social, YAML/js-yaml+fallback; sidecars: decision=approve ×4, notes com canvas/formato/paleta + "Tier A verified" | PASS |
| 6 | (via passo 1) sdd-gate + suíte completa na worktree | 315/315; sdd-gate PASS | PASS |
| 7 | CI do PR + push pós-merge | [NV] babysitter no head exato | PENDING |

## Disposições

- **#60 (T045)**: atestação atualizada no mesmo PR (seções obrigatórias preservadas), resumo no corpo/comentário do PR. Fechamento cabível.
- **#65 (T039)**: checklist executado (passo 3) e registrado em `docs/authoring.md` §Licenciamento + atestação §2/§6. Fechamento cabível.
- **#63 (T038)**: lista integralmente coberta após os preenchimentos deste PR (passo 5). Fechamento cabível — ACR julga.
- **#53**: inalterada (mantida aberta; ver ciclo 15).
