# Test Roadmap — Isolamento de env no teste de formato do resolveRange

- **Slug**: test-push-env-isolation
- **Contexto**: ACR da promoção PR #216 achou determinístico: em contexto `push`, o teste de formato falhava (range `before..after` real do payload não termina em `..HEAD`) — todo push para `dev`/`main` ficaria com `gate` vermelho até a correção. Fix trivial (§4 direto): isolar `GITHUB_EVENT_NAME`/`GITHUB_EVENT_PATH`/`GITHUB_BASE_REF`/`GIT_RANGE` no teste, como os demais testes de env já fazem.

## Passos

1. **Suíte verde em env simulado de push** — ação: `GITHUB_EVENT_NAME=push GITHUB_EVENT_PATH=<payload> GITHUB_BASE_REF=dev node --test tests/unit/artcraft-trailers.test.js`. Esperado: 18/18. Automatizável: sim.
2. **Suíte verde sem env** — ação: `node --test tests/unit/artcraft-trailers.test.js`. Esperado: 18/18. Automatizável: sim.
3. **CI do PR + push pós-merge** — ação: babysitter no head do PR; após merge, o push para `dev` roda o job `gate` em contexto push (a prova definitiva). Esperado: ambos verdes. Automatizável: sim (observação).

## Rollback

Reverter o PR (só o arquivo de teste muda).
