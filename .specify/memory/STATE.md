# STATE.md — horror-web-comic

## 2026-12-07 — Orquestração autônoma 80/20 (drenagem + SC-018)

- **Sessão:** `20261207-horror-8020-drenagem-sc018` — título: `horror-web-comic - orquestração autônoma 80/20 (drenagem #182/#183 + SC-018 phantom rAF)`. Ledger: `.specify/queue/concurrency.jsonl` (runtime, gitignored a partir deste PR).
- **Âncora:** ALVO `lfgranja/horror-web-comic` (público, GitHub, default `dev`); FONTE_FACTORY local `be1703e9` (prompt registrava `b1deab1` — divergência observada, sem ação).
- **Gate autoritativo do ALVO:** jobs `gate` + `webkit-layout-gate` + `macos-webkit-compositor` (`.github/workflows/ci.yml`) + workflows de governança do PR #183 (`sdd-gate`, `policy-drift`, `telemetry-ingest`). Ruleset `dev-pr-only` exige 1 aprovação — merges do ciclo via bypass de admin do owner, transparente em cada PR ([EV] `gh api rulesets/23913544`).
- **Drenagem (0.0/0.1):** herdados sem ledger desde 2026-11-12: PRs #182/#183, branch `chore/status-evidence-truth` (snapshot docs, sem PR), assessment untracked `perf-sc018-webkit-phantom-raf`. Mesclados: #182 `ee32e61`, #189 `f31e273`, #183 `a66ff09`, #186 `e7332f2`, #188 `a17058c`, #190 `dc39b95`; #187 fechado como substituído por #190. Zero stashes; zero worktrees alheias ativas.
- **ACR (0.4):** #182 PASS (4 advisórios); #183 FINDINGS→blockers corrigidos (`e51d817`)→rodada 2 PASS; #189 PASS (advisórios aplicados); #190 FINDINGS→ausência de deref asseverada (`136fe1d`)→rodada 2 PASS.
- **Ciclo novo (80/20):** CORREÇÃO SC-018 — probe de `tests/perf/fps.spec.js` captura stacks de rAF não atribuídos (orçamento 0 intacto); DoD: falha macOS futura nomeia o registrador; consumidor: job `macos-webkit-compositor`. MacOS verde em todos os runs do ciclo ([EV]).
- **T047 (spec 005):** FECHADA — CI verde integral em `dev` run 47755442361 @`ee32e61` ([EV]), reconfirmado 47762436404 @`a17058c`.
- **Pendente deliberado único:** PR `dev → main` escalado ao SWE (merge em `main` nunca por agente; deploy em push p/ `main` NÃO configurado — gap [EV] sem job de deploy em `.github/workflows/`).
- **Backlog de fechamento restante:** re-graduação R4/R7 specs 002/005 (decisão SWE, evidência pronta); usabilidade n≥10; WCAG 2.2 AAA manual; dispositivos reais/SC-018 físico; triagem issues #31–#78 (spec 003) e spec 001 (33 tarefas majoritariamente humanas); advisórios ACR registrados nos PRs.

## Histórico

_(sem entradas anteriores — arquivo criado em 2026-12-07)_
