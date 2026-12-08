# Evidence — ci-cd-path-aware-assessment

- **Data**: 2026-12-08 (America/Porto_Velho, UTC-4)
- **Branch/worktree**: `docs/ci-cd-path-aware-assessment` / `.specify/queue/worktrees/ci-cd-assess`
- **Base**: `origin/dev` @ `e363c26`
- **Capturas**: saídas textuais de terminal (abaixo). Sem UI.

| # | Comando/ação | Saída observada | Resultado |
|---|---|---|---|
| 1 | `git diff --name-only origin/dev...HEAD \| grep -v '^\.specify/'` | vazio (todos os paths são `.specify/**`) | **PASS** |
| 2 | `find .specify/assessments/ci-cd-path-aware-repagination -type f` | `intake.md`, `research.md`, `problem.md`, `concept.md`, `decision.md` | **PASS** |
| 3 | `git diff --name-only origin/dev...HEAD -- ':!.specify'` | vazio | **PASS** |
| 4 | Leitura de `decision.md` | `Verdict: go (faseado: B agora, C depois de estável)`; `problem.md` e `concept.md` presentes | **PASS** |
| 5 | `npm run validate` (checkout principal @ `e363c26`, nesta sessão) | `manifest valid: story.json`; `manifest valid: o-alojamento.json`; `catalog valid` | **PASS** |
| 6 | `gh api repos/lfgranja/horror-web-comic/branches/main/protection` | `required_status_checks.contexts: ["head-must-be-dev"]`, `strict: true`; `dev` sem required checks | **PASS** (correção do achado alto da ACR) |

```
$ git diff --name-only origin/dev...HEAD | grep -v '^\.specify/'
(sem saída)
```

## Limitações

- PR docs-only: não há comportamento de runtime a exercitar; a verificação é de integridade do artefato e de ausência de mudanças fora de `.specify/`.
- CI remoto do PR: observar no PR; não afirmado aqui.
- A pesquisa web teve rate limit (HTTP 429) no front multilíngue; a cobertura real está declarada em `research.md`.
