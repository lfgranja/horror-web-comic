# Evidence — Isolamento de env (teste resolveRange)

| Passo | Ação / comando | Saída observada | Resultado |
|-------|----------------|-----------------|-----------|
| 1 | env push simulado (`GITHUB_EVENT_NAME=push`, `GITHUB_EVENT_PATH` p/ payload tempfile, `GITHUB_BASE_REF=dev`) + `node --test tests/unit/artcraft-trailers.test.js` | 18/18 PASS | PASS |
| 2 | sem env + `node --test tests/unit/artcraft-trailers.test.js` | 18/18 PASS | PASS |
| 3 | CI do PR; push pós-merge para `dev` | [NV] — babysitter no PR; push pós-merge observado no fechamento | PENDING |

Reprodução original (ACR PR #216): run push-to-dev 48289882580 com `gate` FAILURE no Unit tests (teste 18: range real `6383e9c..72bd56b` vs esperado `HEAD^1..HEAD`/terminação `..HEAD`), step de trailers pulado — confirmado pelo revisor com 17/18 em env push simulado.
