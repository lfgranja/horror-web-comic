# Test Roadmap — Varredura residual spec-003 (ciclo 80/20 #15)

- **Slug**: residual-sweep-spec003
- **Issues**: #43 (T023a probe tokenizer), #68 (T005a baseline), #74 (T015b deltas), #35 (T028a F20), #37 (T029 trailers), #53 (T031a ausência — reexecução, sem fechamento)
- **Escopo**: medição/verificação executada + registros em `docs/authoring.md`, `STATE.md` e esta pasta. Nenhuma mudança de comportamento; código só se um delta do #74 estiver realmente ausente (aí vira correção com teste novo).

## Passos

1. **Probe T023a (a) vetores rejeitados** — ação: importar `sanitizeSvg` do worktree e rodar a lista de vetores hostis de `tests/unit/svg-sanitize.test.js` (elementos perigosos, atributos `on*`, refs externas/data/protocol-relative, DOCTYPE/XXE, PI) → cada um deve lançar. Esperado: todos rejeitados. Automatizável: sim (script `/tmp`, saída colada no evidence.md).
2. **Probe T023a (b) allow-list sem falso positivo** — ação: `sanitizeSvg` sobre os 4 masters reais + fixture `tests/fixtures/vectorcraft-export-sample.svg` → nenhum erro. Esperado: passam. Automatizável: sim.
3. **Probe T023a (c) tempo de parse** — ação: medir `sanitizeSvg` (parse+checks; `tokenize` não é exportado) em fixture sintética ~1MB com vocabulário permitido (repetição de `<path>`), mediana de 20 execuções → ≤100ms. Esperado: mediana ≤100ms. Automatizável: sim.
4. **Baseline T005a (report)** — ação: `npm run report -- src/data/story.json` (+ `--json` para extrair) → frame mais pesado e total de assets. Esperado: números registrados em `docs/authoring.md`. Automatizável: sim.
5. **Baseline T005a (LCP)** — ação: `npm run build` + `CHROME_PATH=<chrome> npm run ci:lighthouse` (lhci autorun contra `dist/`) → LCP registrado com venue/comando/data. Falha ambiental ⇒ lacuna registrada em `docs/authoring.md` (fallback previsto na própria issue), #68 permanece aberta. Automatizável: sim (condicional).
6. **Mapa #74** — ação: para cada um dos 4 deltas, apontar teste+linha com asserção real nas suítes sucessoras; delta ausente ⇒ escrever o teste (sem relaxar). Esperado: mapa completo no evidence.md. Automatizável: verificação (grep/leitura).
7. **Conformidade #35** — ação: `node --test tests/unit/story-metadata.test.js` + `npm run validate` → verdes nos 2 manifestos do catálogo. Esperado: F20 emendada satisfeita pelos dados atuais. Automatizável: sim.
8. **Reexecução #53** — ação: `node --test tests/unit/artcraft-absence.test.js` + checagem literal de PATH (`command -v vectorcraft-cli`) → teste verde; binário do mantenedor presente fora do repo ⇒ #53 **permanece aberta** (estreitamento documentado no próprio teste). Automatizável: sim.
9. **Suíte + gates locais** — ação: `npm run test:unit` completa + `python3 scripts/ci/sdd-gate.py` na worktree. Esperado: 0 fail; sdd-gate PASS. Automatizável: sim.
10. **CI do PR + push pós-merge** — ação: babysitter (head exato) + recheck pré-merge. Automatizável: observação.

## Rollback

Reverter o PR (registros voltam aos placeholders/fallback; nenhuma mudança de comportamento para reverter).
