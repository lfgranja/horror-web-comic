# Bug Fix: Passo de enforcement de trailers roda script sem `main`

- **Slug**: ci-trailers-noop-enforcement
- **Fixed**: 2026-12-09
- **Assessment**: ./assessment.md
- **Status**: applied

## Summary

`scripts/ci-trailers.mjs` ganhou entrypoint real: resolve o range (env `GIT_RANGE` > contexto PR `origin/<GITHUB_BASE_REF>` > merge-base local, sempre com piso forward-only `FORWARD_ONLY_BASE`), valida commits não-merge que tocam `media-src/` (trailers `Authored-With`/`Reviewed-By`), valida sidecars alterados no commit (`validateSidecarSchema` + `validateReviewBlock` + concordância de proveniência trailer↔sidecar com normalização de espaços/`v` inicial), e sai com código 1 em qualquer violação. O placeholder `tests/unit/artcraft-trailers.test.js` foi substituído por 10 testes reais em repositório git temporário (critérios T022/T040). Base forward-only gravada em `docs/authoring.md` §Rastreabilidade.

## Changes

| File | Change |
|------|--------|
| `scripts/ci-trailers.mjs` | main ESM, `resolveRange`, `FORWARD_ONLY_BASE`, loop com sidecar/provenance, skip de merges; exports existentes preservados |
| `tests/unit/artcraft-trailers.test.js` | placeholder → 10 testes (fixtures git reais) |
| `docs/authoring.md` | §Rastreabilidade com base SHA e semântica do enforcement |
| `.specify/bugs/ci-trailers-noop-enforcement/` | assessment/fix/test |
| `.specify/validations/ci-trailers-enforcement/` | roadmap + evidence |

## Deviations / decisions

- Range inválido agora **propaga erro** (fail-closed) em vez do fallback silencioso para `HEAD~1` do stub — em CI, range quebrado deve ser vermelho visível, não verde vacuo.
- Commits de merge são pulados (convenção: trailers valem para commits de autor); os commits integrados são validados nas próprias entradas do range.
- A base forward-only é o merge-base na implementação (`19be3cd`), conforme T036; violações pré-base conhecidas (ex. `32fea4b`) ficam grandfathered — provado por range explícita que as alcança e falha.
- **Correções da ACR rodada 1 (PR #215)**: (B1, blocker) o hash de cada registro do `git log` após o primeiro carrega o LF separador entre registros `%x1e` — sem `trim()`, `diff-tree` falhava e o commit era pulado silenciosamente (só o mais novo era validado); corrigido com regressão multi-commit. (M-push) em evento `push` o range por merge-base era vazio — agora `HEAD^1..HEAD` revalida os commits introduzidos (merges pulados, autores rechecados); o ponto autoritativo segue sendo o contexto `pull_request`. (M-órfãos) a delegação ao build gate era falsa (`findOrphanSidecars` sem caller; `verifySidecar` no-op sem sidecar) — checks de master-sem-sidecar e sidecar-órfão entraram no loop de `ci-trailers` via `ls-tree` no commit.

## Local verification

- `node --test tests/unit/artcraft-trailers.test.js`: **18/18 PASS** [EV] (10 originais + regressões ACR R1/R2)
- **Correções da ACR rodada 2**: deleções legítimas (master+sidecar juntos, rename de ambos) passavam a falhar "has no sidecar" — a checagem virou simétrica por existência no commit dos dois lados (master presente exige sidecar; master deletado com sidecar retido é órfão); range de push passo a usar `before..after` do payload do evento quando disponível (fallback `HEAD^1..HEAD`).
- Bare `node scripts/ci-trailers.mjs` na worktree: `OK (19be3cd..HEAD)` exit 0 [EV]
- `GIT_RANGE="32fea4b^..32fea4b" node scripts/ci-trailers.mjs`: exit 1 `missing Authored-With trailer` [EV] — o validator morde quando o range o alcança

## Follow-ups

- Issues #64 (T036), #47 (T040) e #40 (T022): fecháveis com a evidência deste PR quando mergeado.
- Placeholders irmãos do spec 003 (ex.: `build-images-gates`, `artcraft-absence` com `assert.ok(true)`) permanecem como backlog — fora do escopo desta correção.
