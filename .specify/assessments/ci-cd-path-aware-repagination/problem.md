# Problem Definition: CI/CD caro, duplicado e cego a mudanças

- **Slug**: `ci-cd-path-aware-repagination`
- **Created**: 2026-12-08T01:00:00-04:00
- **Inputs used**: intake.md | research.md

## Problem Statement

Cada commit de PR neste repositório consome a esteira completa duas vezes (um run `push` e um run `pull_request` do mesmo SHA, ~80 runner-minutos por commit) e o caminho crítico de um PR é de ~40 minutos, dos quais 88% são a matriz E2E serial de 5 projetos. O custo é pago mesmo quando a mudança não pode afetar o que é testado (um commit só de documentação levou 49m03s no PR e 58m19s no push), commits superados continuam rodando, e não existe um agregador de check obrigatório que permita escopar jobs por domínio sem travar merges. O mantenedor espera antes de saber se pode entregar, e cada PR de dependabot também custa ~40 minutos.

## Affected Users & Stakeholders

- **Users**: mantenedor/desenvolvedor (único hoje) — espera ~40 min por feedback e paga o custo de atenção de runs duplicados; qualquer colaborador futuro herda o mesmo custo. [source: research.md Users & Demand]
- **Stakeholders**: dono do repositório/SWE (`lfgranja`) — decide required checks, proteções de branch, política de promoção `dev → main` e deploy; nenhum humano externo depende do produto ainda. [source: rulesets via gh api, 2026-12-08]

## Goals

- Reduzir o tempo de relógio por PR e eliminar trabalho duplicado, sem reduzir a confiabilidade do gate de merge.
- Manter a cobertura de classes de regressão já observadas no repositório (defeitos específicos de engine WebKit/Firefox) em algum lugar do pipeline.
- Preservar/fortalecer a postura de segurança e supply chain da esteira (permissões mínimas, pin por SHA, cache seguro, deploy separado).
- Manter um único check obrigatório determinístico e estável, imune a falso-verde por job pulado ou "pendente para sempre" por workflow filtrado.
- Produzir uma instrução obrigatória, reutilizável, para o próximo ciclo 80/20 de cada projeto ALVO (diretiva do SWE).

## Non-Goals

- Migrar de provider de CI ou adotar Bazel/Nx/Turborepo para um site estático de pacote único.
- Ativar merge queue com o tráfego atual.
- Reduzir cobertura do gate sem uma rede de segurança compensatória (pós-merge/nightly + canário).
- Otimizar custo em dólares (repositório público usa runners standard gratuitos).
- Implementar as mudanças de workflow antes de `decide = go` (este ciclo é de assess).
- Adjudicar a política de orçamento SC-004 da spec 004 (decisão do SWE, registrada no PR #204).

## Success Metrics

- Runs duplicados por commit de PR: 2 → 1 (baseline: 2 runs do mesmo SHA [EV: gh api runs, 2026-12-08]).
- Tempo de relógio do gate obrigatório em PR: baseline 39m52s–41m10s medidos nas pernas de PR (`47974972654`, `47961974067`) → meta a confirmar no decide (direção: ≥50% menor, sem perder sinal). O valor 42m24s citado em research é um push em `main`, não um PR.
- PR só de documentação: baseline 49m03s → deve pular jobs pesados (canário de aceite).
- Canário de falha plantada: uma quebra real introduzida no PR ainda deve reprovar o check obrigatório (garantia de que escopo não virou cegueira).
- Zero deadlocks de required check: um PR docs-only deve conseguir mergear.
- Nenhuma nova ação de terceiros sem pin por SHA; `permissions:` explícito em todo workflow tocado.

## Cost of Inaction

O mantenedor continua pagando ~80 runner-minutos e ~40 min de espera por commit, duas execuções concorrentes por PR, e até 10 PRs de dependabot abertos × 40 min cada. O feedback lento desencoraja mudanças pequenas e aumenta o risco de acumular trabalho em andamento. O repositório tem `dev` sem required checks e `main` com o contexto `head-must-be-dev` (não produzido por nenhum workflow deste repo), então a automação do gate segue incompleta e cada PR ainda depende de revisão humana. a oportunidade de tornar o gate realmente automático e confiável fica parada. Não há custo em dólares (repo público), mas há custo real de tempo, energia e risco de deriva entre o que o CI diz e o que foi testado.

## Open Questions

- [NEEDS CLARIFICATION] Quais checks devem ser obrigatórios por PR e quais podem ir para pós-merge/nightly?
- [NEEDS CLARIFICATION] A repaginação vale só para este repo, ou a instrução obrigatória deve entrar em todos os ALVOs?
- [NEEDS CLARIFICATION] O ciclo deve entregar só o assess ou também as mudanças de workflow?
- [NEEDS CLARIFICATION] Há tolerância para mover Lighthouse/perf/E2E completo para fora do PR?
- [NEEDS CLARIFICATION] Quem é o aprovador distinto exigido pelo ruleset (hoje 1 aprovação) quando o agente for o autor do PR?
- [NEEDS CLARIFICATION] O contexto required `head-must-be-dev` em `main` não é produzido por nenhum workflow deste repo: é um app externo, configuração esquecida ou decisão de admin a revisar? [NV]
