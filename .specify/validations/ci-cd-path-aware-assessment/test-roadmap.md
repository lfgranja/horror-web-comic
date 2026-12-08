# Test roadmap — ci-cd-path-aware-assessment

- **Slug**: `ci-cd-path-aware-assessment`
- **PR scope**: docs-only (assessment artifacts). No FR/T code, no runtime, no workflow change.
- **Surface**: repository (Markdown artifacts). No UI, no HTTP.
- **Preconditions**: worktree `.specify/queue/worktrees/ci-cd-assess` at `origin/dev` @ `e363c26`.

## Steps

| # | Ação | Resultado esperado | Automatizável? |
|---|---|---|---|
| 1 | `git diff --name-only origin/dev...HEAD` | somente paths sob `.specify/**` (assessment + docs de validação) | sim |
| 2 | Conferir a existência de `intake.md`, `research.md`, `problem.md`, `concept.md`, `decision.md` | 5 arquivos presentes | sim |
| 3 | `git diff --name-only origin/dev...HEAD -- ':!.specify'` | vazio (nenhum arquivo de runtime/config/teste tocado) | sim |
| 4 | Ler `decision.md` | veredito `go` e seções de handoff; `problem.md` e `concept.md` existem (pré-requisitos do go) | sim |
| 5 | `npm run validate` (checkout principal, mesma base) | `manifest valid` ×2 + `catalog valid` | sim |

## Rollback

Reverter todos os commits do PR (`git revert e9af379 8a08509` ou revert do merge commit); nenhum efeito de runtime a desfazer.
