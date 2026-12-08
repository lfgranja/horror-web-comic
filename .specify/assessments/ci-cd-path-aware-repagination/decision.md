# Decision: Repaginação do CI/CD com escopo path-aware

- **Slug**: `ci-cd-path-aware-repagination`
- **Decided**: 2026-12-08T01:35:00-04:00
- **Verdict**: go (faseado: B agora, C depois de estável)
- **Artifacts reviewed**: intake.md | research.md | problem.md | concept.md

## Scorecard

| Criterion | Rating | Justification |
|-----------|--------|---------------|
| Problem validity | strong | Medido neste repo: 2 runs do mesmo SHA por PR (ex.: `e363c26` 39m59s + 39m52s), o `gate` de 42m24s (push em `main`) com 88% em E2E, e um commit só de docs custando 49m03s + 58m19s [EV: gh api runs, 2026-12-08]. |
| Evidence strength | adequate | Fatos do repositório medidos [EV] e semântica do GitHub confirmada em docs oficiais (a mesma frase de "Pending" conferida nas traduções pt/es/zh/ja/ko/de/fr/ru); porém o ganho do sharding é [INF] até ser medido, a pesquisa multilíngue não teve fontes independentes (rate limit 429) e detalhes de preço são [NV]. |
| Value vs. inaction | strong | Ação remove ~40 runner-minutos de run duplicado por commit e ~70% [INF] do caminho crítico com B, sem custo em dólares (repo público). Inação mantém ~80 runner-min por commit e ~40 min de espera, inclusive para docs-only e dependabot. |
| Feasibility / appetite | adequate | Option B tem apetite small/medium e usa recursos nativos do Playwright/GitHub, sem dependências novas. O `webkit-layout-gate` prova seleção por `--project` em um job, não um job por projeto, merge de blob reports ou balanceamento de shards; isso precisa ser medido no próximo ciclo. |
| Strategic fit | strong | Não migra provider nem toca no runtime; preserva a matriz de engines que já pegou bugs reais e mantém acessibilidade/orçamentos. Precedência constitucional: o gate completo continua exigido antes de promoção a `main`/release; reduções por PR só com canário obrigatório (a constituição exige orçamentos de performance verificados antes de concluir e a matriz de navegadores testada). |
| Risk posture | adequate | Riscos-chave identificados: agregador falso-verde sem `always()`; `paths:` no trigger required; balanceamento dos shards; cegueira se pesados saírem do PR. Mitigações: agregador que inspeciona `needs.*.result`, `paths` só como `if:` interno, medição antes/depois e canários. Ainda não provados em execução real. |

## Verdict & Rationale

**Go, faseado.** A evidência é forte e o alvo é preciso: 88% do custo está na matriz E2E serial, e o mesmo commit roda duas vezes. A Option B (dedupe + shard por projeto + agregador único) ataca o principal sem remover nenhum projeto da matriz por PR nem introduzir seleção condicional arriscada; A entra junto por ser barata e segura. A Option C (gating path-aware e pesados no pós-merge/nightly) é valiosa, mas só depois de B estável e com canários, porque a falha silenciosa ali é justamente a classe que o repo já sofreu (engine-specific). Nada aqui exige provider novo, merge queue ou seleção de testes afetados como gate.

## Decision Matrix

| Classe | Decisão | Itens |
|---|---|---|
| **ADOPT** | sim | `push` restrito a `dev`/`main` + `concurrency` (cancelar só PR); E2E em jobs por projeto + `merge-reports`; agregador único `if: always()` como required; cache de dependências e de navegadores por lockfile; timeouts de job e retenção curta de artefatos; suíte completa pós-merge/nightly como rede; conjunto `shared ⇒ full` versionado (lockfiles, workflows, gate/policy, toolchain); deploy só com prova de gate do mesmo SHA (quando existir deploy). |
| **ADAPT** | sim, medindo | Path-aware via job `changes` + `if:` interno (nunca `paths:` no workflow required); sharding por projeto primeiro; Lighthouse/perf fora do PR só após B estável; seleção "changed" (Node/Vitest/Playwright) em shadow, não gate; `fail-fast: false` na matriz; pin de actions por SHA + Dependabot `github-actions` (segurança). |
| **DEFER** | depois | Merge queue (tráfego atual não justifica); Nx/Turborepo/Bazel (pacote único); Dagger; `dorny/paths-filter` se um script nativo de `git diff` bastar; seleção de testes afetados como gate. |
| **AVOID/REJECT** | não fazer | `paths:`/`paths-ignore` no trigger de workflow cujo check seja obrigatório; mover o E2E completo para nightly como primeiro passo; auto-merge ou qualquer forma de burlar gate; reduzir cobertura/asserções para ganhar minutos; habilitar `cancel-in-progress` em `main`/deploy/merge-group. |

## Phased Plan

- **Fase A (agora, small):** dedupe de runs, concurrency, timeouts, cache de navegadores, unificação de apt, remoção do `validate` duplicado, `build:images` condicionado a `media-src/**`, `permissions:` mínimo e pin por SHA dos actions tocados. Canários: PR docs-only, PR com arquivo compartilhado e falha plantada.
- **Fase B (próximo ciclo de implementação, após `/speckit-specify`; small/medium):** matriz E2E em 5 jobs por projeto com `fail-fast: false` + blob/`merge-reports`; agregador `ci-required` (`if: always()`, `needs` de todos os votantes, inspeção explícita de `needs.*.result`) como único required check; medir antes/depois com os runs reais.
- **Fase C (só após B estável):** gating por domínio com `changes` sempre executado, pesados em pós-merge/nightly com alerta, e canários de aceite. A instrução abaixo é o que deve ser levado aos ALVOs.

## Mandatory Instruction for ALVO Projects

Texto pronto para colar no próximo ciclo 80/20 de cada projeto ALVO:

> **INSTRUÇÃO OBRIGATÓRIA — Repaginação de CI/CD (path-aware, sem perder gate).** Antes de qualquer feature nova neste ciclo, avalie e implemente a repaginação do CI/CD com estes requisitos:
> 1. **Nunca** use `paths:`/`paths-ignore` no trigger de um workflow cujo check seja obrigatório. Mantenha o workflow sempre disparado; um job `changes` determinístico decide dentro, jobs pesados ficam condicionais por `if:`, e **um único job agregador** (`if: always()`, `needs: [todos os votantes]`, nome estável) é o único required check **produzido por este workflow** (preserve contextos de governança existentes, como `head-must-be-dev` em `main`). O agregador deve **falhar** em `failure`/`cancelled` e não pode aceitar um job pulado por dependência como verde.
> 2. Elimine runs duplicados do mesmo SHA: `push` restrito a branches de integração e `concurrency` com `cancel-in-progress` **apenas** em PR (nunca em `main`, deploy ou merge group).
> 3. Meça antes de otimizar: distribua o tempo por etapa, shardize a suíte mais cara em partições balanceadas (ex.: por projeto Playwright) e mescle os relatórios; não mova trabalho pesado para fora do PR antes de a versão shardada estar estável.
> 4. Mantenha a suíte completa em pós-merge (push em `dev`/`main`) e/ou nightly com alerta de falha; todo item movido para lá precisa de um canário que prove que a regressão ainda é detectada.
> 5. Preserve segurança: `permissions:` mínimo por workflow/job, actions pinadas por SHA completo, Dependabot para `github-actions`, cache só de dependências (nunca de resultados/segredos), e deploy separado com prova de que o SHA publicado passou o gate.
> 6. **Canários de aceite:** PR só de docs pula jobs pesados e ainda consegue mergear; mudança em arquivo compartilhado (lockfile, workflow, gate/policy) força a suíte completa; uma falha plantada ainda reprova o check obrigatório. Sem os três, a repaginação não está concluída.

## If go — Handoff to `/speckit-specify`

- **Problem**: O CI/CD roda a mesma esteira duas vezes por commit e gasta ~40 min de caminho crítico por PR, 88% em E2E serial, mesmo quando a mudança não afeta o que é testado.
- **Chosen approach**: Option B (dedupe + shard E2E por projeto + agregador required), com A como pré-requisito; C fica condicionada à estabilização.
- **In scope / out of scope**: otimizar a esteira deste repo sem perder a matriz por PR; fora de escopo provider novo, merge queue, seleção de testes como gate, deploy e a implementação nos demais ALVOs (só a instrução).
- **Success metrics**: runs duplicados 2 → 1; caminho crítico ≥50% menor; docs-only rápido; canário de falha plantada ainda reprova; zero deadlock de required check.
- **Carried-forward open questions**: quais checks serão required; se o entregável é só o assess ou também os workflows; tolerância a mover pesados; aprovador distinto exigido pelo ruleset.
