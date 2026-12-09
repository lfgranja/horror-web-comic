# Test Roadmap — Atestação spec-003 atualizada + gate manual T039 (ciclo 80/20 #16)

- **Slug**: attestation-refresh
- **Issues**: #60 (T045 atestação final), #65 (T039 gate manual MIT/ASSETS); avaliação de completude do #63 (T038) contra `docs/authoring.md` atual.
- **Escopo**: `specs/003-artcraft-local-authoring/attestation.md` (refresh com evidência fresca), `docs/authoring.md` (Licenciamento T039 + coerência Ferramentas), `specs/003-artcraft-local-authoring/plan.md` (espelho de thresholds alinhado), STATE + esta pasta. Sem mudança de comportamento/código.

## Passos

1. **Medições frescas de gates/budgets** — ação: na worktree, `npm ci`, `npm run validate`, `npm run test:unit`, `npm run build`, `npm run report -- src/data/story.json`, `CHROME_PATH=… npm run ci:lighthouse` → valores para as tabelas Gates/Budgets da atestação (com data/venue). Esperado: suíte 315/315, budgets dentro dos limites, lhci exit 0. Automatizável: sim.
2. **Reverificação Tier A** — ação: `sha256sum media-src/frames/*.svg` vs hashes da atestação; digests dos sidecars; trailers (`Authored-With`/`Reviewed-By`) nos commits dos 4 masters via `git log`. Esperado: hashes idênticos aos registrados; trailers presentes nos 4 commits de autoria. Automatizável: sim.
3. **Checklist T039** — ação: ler `/usr/share/doc/vectorcraft/ASSETS.md` (único app da suíte com ASSETS no host); SHA-256 do arquivo; versão instalada (`vectorcraft-cli --version`) vs testada-com dos masters (0.13.1, sidecars); opção MIT adotada (repo `LICENSE` + entradas MIT do ASSETS); ausência de redistribuição de trademark (busca em `git ls-files`/`assets/`/`src/data/`). Esperado: checklist pass/fail registrado em `docs/authoring.md` §Licenciamento e na atestação. Automatizável: verificação manual estruturada (leitura documentada).
4. **Espelhos de thresholds** — ação: alinhar `plan.md:37,76` aos pinos vigentes `{ssimStandard 0.9, ssimLight 0.85, psnrFloor 20}` com nota de emenda datada; §5 da atestação reescreve o C10 como verdade reverificada + drift da constituição (Princípio IV) registrado como DEFER com causa (código+incidente prevalecem, §1 do prompt). Esperado: nenhum espelho vivo afirma `{0.95, 30dB}` como vigente. Automatizável: verificação (grep).
5. **Completude #63 (T038)** — ação: confrontar cada item da lista T038 com as seções atuais de `docs/authoring.md`. Esperado: mapa item→seção; gaps pequenos podem ser preenchidos no escopo (ex.: coerência Ferramentas), gaps estruturais ficam registrados como residuais (não fecha #63 por tabela). Automatizável: verificação.
6. **Suíte + sdd-gate locais** — já no passo 1 + `python3 scripts/ci/sdd-gate.py`. Esperado: PASS. Automatizável: sim.
7. **CI do PR + push pós-merge** — babysitter no head exato + recheck pré-merge. Automatizável: observação.

## Rollback

Reverter o PR (atestação volta à versão de outubro; nenhuma mudança de comportamento).
