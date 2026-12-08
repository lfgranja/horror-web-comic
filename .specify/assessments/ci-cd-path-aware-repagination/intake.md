# Idea Intake: Repaginar o CI/CD do zero, com escopo path-aware

- **Slug**: `ci-cd-path-aware-repagination`
- **Created**: 2026-12-08T00:00:00-04:00
- **Source**: pasted text (proposta do SWE) + resumo de um assess anterior de outro ALVO (Forgejo), citado como contexto
- **Type**: improvement | cost-saving

## Idea (as captured)

> Repaginar completamente nosso CI/CD (e de cada um dos projetos ALVO - Introduzir obrigatoriamente no próximo ciclo de desenvolvimento 80/20 de cada um, a instrução OBRIGATÓRIA dessa repaginada), repensando do ZERO: Precisamos otimizar ao máximo sem reduzir confiabilidade.
> - Evitar ações/testes desnecessários rodando a cada PR;
> - Evitar ações/testes pesados que rodam a cada PR (rodar apenas quando tocam o domínio/área/arquivos do teste, por exemplo);
> - Evitar ações redundantes, ou vacuosas que só adicionam tempo, sem afetar a credibilidade
> - Toda e qualquer outra ação possível para otimização do CI/CD.

Contexto adicional colado pelo usuário: um assess anterior de outro ALVO (baseado em Forgejo) concluiu `go` faseado, rejeitando `paths:` em triggers de workflows requeridos (workflow que não dispara não cria status ⇒ check required fica pendente para sempre), adotando como base "disparar sempre → job `changes` decide dentro → jobs por domínio condicionais → um único agregador `if: always()` como required", com conjunto `shared⇒full` versionado e deploy só com prova de gate do mesmo SHA. Esse material é de outro projeto: os detalhes de Forgejo não valem automaticamente aqui, onde o remoto é GitHub.

## Restated

Reestruturar a esteira de CI/CD deste repositório (GitHub Actions) para eliminar trabalho desnecessário, redundante ou vacuoso em cada PR, mantendo a confiabilidade do gate obrigatório. A proposta quer ainda que a repaginação seja instruída como obrigatória no próximo ciclo 80/20 de cada projeto ALVO.

## Origin & Context

- **Raised by**: SWE (lfgranja), durante orquestração autônoma em 2026-12-08
- **Trigger**: percepção de que a `gate` atual roda ~40 minutos por PR e repete a mesma suíte em push e pull_request, além de jobs pesados (E2E de 5 projetos serial, perf, Lighthouse) em todo PR.
- **Objetivo de negócio/leitor**: feedback mais rápido para o desenvolvimento, sem reduzir a confiança no gate que protege `dev`/`main`.

## First-Glance Unknowns

- [NEEDS CLARIFICATION] Qual é o conjunto mínimo de checks que deve ser **obrigatório** em cada PR deste repo, e quais podem ser condicionais/agendados?
- [NEEDS CLARIFICATION] A repaginação vale para este repo apenas, ou é uma diretiva a ser replicada em cada ALVO (e nesse caso qual instrução exata deve entrar no próximo ciclo de cada um)?
- [NEEDS CLARIFICATION] Há tolerância a mover Lighthouse/perf/cobertura para pós-merge/nightly, ou esses gates devem permanecer por PR?
- [NEEDS CLARIFICATION] A proposta aceita mudanças nos workflows (código) neste ciclo, ou apenas o assess/decisão?
