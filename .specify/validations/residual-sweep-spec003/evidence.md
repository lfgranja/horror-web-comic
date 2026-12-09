# Evidence — Varredura residual spec-003 (ciclo 80/20 #15)

Head de trabalho: branch `docs/residual-sweep-spec003` sobre `origin/dev@7ca6798`.
Execução local na worktree `.specify/queue/worktrees/residual-sweep` (docs-only + medições em `/tmp`).

| Passo | Ação / comando | Saída observada | Resultado |
|-------|----------------|-----------------|-----------|
| 1 | Probe T023a (a): 14 vetores hostis via `sanitizeSvg` (script probe em `/tmp`, import do worktree) | 14/14 rejeitados (elementos perigosos/não-listados, `on*`, href externo/protocol-relative/`data:`, `url()` externo, DOCTYPE/XXE, PI `xml-stylesheet`) | PASS |
| 2 | Probe T023a (b): fixture T011b (843B) + 4 masters reais | todos aceitos sem falso positivo (843 / 5214 / 3699 / 3733 / 4222 bytes) | PASS |
| 3 | Probe T023a (c): timing `sanitizeSvg` em fixture sintética 982472B (100 `<path>`), 20 runs | mediana **3.92ms**, min 3.52ms, max 4.92ms (limite 100ms); master frame-01 ~0.83ms. `tokenize()` não é exportado — medição é o total parse+checks, declarado em `docs/authoring.md` | PASS |
| 4 | Baseline T005a: `npm run report -- src/data/story.json` | initial 193.4KB (limite 1.43MB), heaviest frame 149.6KB (limite 293.0KB), publishable total 1.53MB (limite 28.61MB), 63 referências/0 faltantes; checks todos pass; `build` raw: initial=198082, maxFrame=153168, total=1604325 | PASS |
| 5 | Baseline T005a: `npm run build` + `CHROME_PATH=$HOME/.local/bin/google-chrome npm run ci:lighthouse` (3 runs, mobile throttled) | lhci exit 0, todas as assertions verdes; perf mediana 0.99 (0.94/0.99/0.99), a11y 1.00, **LCP mediana 1582ms** (1556/1582/1965; ≤2500), CLS 0, FCP mediana 919ms | PASS |
| 6 | Mapa #74 (T015b) — ver tabela abaixo | 4 deltas presentes nas suítes sucessoras com asserções reais; nenhum delta ausente ⇒ nenhuma edição de teste necessária | PASS |
| 7 | Conformidade #35 (T028a/F20): `node --test tests/unit/story-metadata.test.js` + `npm run validate` | 5/5 pass; manifest/catalog válidos nos 2 manifestos; dados atuais já conformes à F20 emendada (ciclo 13/PR #221: alt≠description, alt≤125, piso 500ms, narração fora da fórmula) | PASS |
| 8 | Reexecução #53 (T031a): `node --test tests/unit/artcraft-absence.test.js`; `command -v vectorcraft-cli` | teste 3/3 pass (git/node_modules/PATH repo-local limpos); binário do mantenedor presente em `/usr/bin/vectorcraft-cli` **fora** do repo ⇒ questão literal de PATH segue aberta por design (estreitamento documentado no cabeçalho do teste) | PASS (teste) / issue **mantida aberta** |
| 9 | Suíte completa + gates: `npm run test:unit`; `python3 scripts/ci/sdd-gate.py`; `npm run validate` (worktree) | **315 pass / 0 fail / 0 skipped**; sdd-gate PASS (0 errors, 17 warnings); validate verde; sem churn de assets | PASS |
| 10 | CI do PR + push pós-merge | [NV] até o babysitter observar o head exato | PENDING |

## Mapa #74 (T015b/U1): delta → onde mora hoje

| Delta esperado | Arquivo citado na issue | Onde está (suíte sucessora) | Asserção real |
|----------------|-------------------------|------------------------------|---------------|
| Variante standard abaixo do SSIM ⇒ throw | `delivery.test.js` | `tests/unit/delivery-fidelity.test.js:20` | `assert.throws(assertFidelity({ssim:0.89,psnr:40},{light:false}), /standard variant SSIM/)` |
| Variante light abaixo ⇒ warn | `delivery.test.js` | `tests/unit/delivery-fidelity.test.js:25` | `doesNotThrow` + `console.warn` capturado `/light variant SSIM/` |
| Sidecar digest mismatch ⇒ throw | `integrity-media.test.js` | `tests/unit/sidecar.test.js:73` (+ integração `artcraft-sidecar.test.js`) | `assert.throws(verifySidecar, /digest mismatch/)` |
| Sidecar órfão ⇒ throw | `integrity-media.test.js` | `tests/unit/sidecar.test.js:87` | `/orphan sidecar/` em `verifySidecar` + `findOrphanSidecars` deepEqual |
| Master >1200px ⇒ throw `invalid-master-geometry` | `media-generation.test.js` | `tests/unit/build-images-gates.test.js:50` | `assert.rejects(buildImages, /big.svg: invalid-master-geometry/)` |
| Piso de qualidade ⇒ throw nomeando frame | `media-generation.test.js` | `tests/unit/build-images-gates.test.js:93` (T027, ciclo 14) | `assert.rejects(buildImages, /noise.webp.*quality floor (45)/)` |

Nenhuma asserção relaxada: os arquivos citados na issue continuam cobrindo seu território (delivery/integrity/media-generation verdes na suíte 315/315); os deltas moram nas suítes dedicadas criadas nas fatias 1–3 do spec-003.

## Disposições por issue

- **#43 (T023a)**: probe executado (passos 1–3); métricas substituem o fallback "not measured" em `docs/authoring.md`. Fechamento cabível.
- **#68 (T005a)**: baseline medido e registrado (passos 4–5; placeholders substituídos). Fechamento cabível.
- **#74 (T015b)**: mapa acima — deltas todos presentes. Fechamento cabível.
- **#35 (T028a)**: dados conformes à F20 emendada; fórmula antiga de permanência foi superada pela emenda da opção A (ciclo 13) e a conformidade é imposta por `story-metadata.test.js`. Fechamento cabível.
- **#37 (T029)**: trailers em commits históricos de `media-src/` exigiriam reescrita de histórico e contradizem a decisão registrada de enforcement forward-only com base `19be3cd` (grandfathering documentado em `docs/authoring.md`, seção Rastreabilidade; zero commits em `media-src/` pós-base até aqui). Fechamento como superado — registrando a ressalva para o SWE/ACR.
- **#53 (T031a)**: teste reexecutado verde (passo 8), mas o critério literal (ausência em PATH) é falso no host do mantenedor por design (`/usr/bin/vectorcraft-cli`, tooling fora do repo). **Mantida aberta** — fechá-la exigiria mudar o critério, decisão de governança além desta varredura.
