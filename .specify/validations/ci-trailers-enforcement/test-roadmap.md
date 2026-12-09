# Test Roadmap — Enforcement ci-trailers (T036/T040)

- **Slug**: ci-trailers-enforcement
- **Bug**: `.specify/bugs/ci-trailers-noop-enforcement`
- **Escopo**: `scripts/ci-trailers.mjs` (main + range + sidecar/provenance), `tests/unit/artcraft-trailers.test.js` (placeholder → testes reais T022), `docs/authoring.md` (base forward-only gravada). Issues #64 (T036), #47 (T040), #40 (T022).

## Pré-condições

- Worktree `.specify/queue/worktrees/ci-trailers` de `origin/dev` @ `19be3cd`; `npm ci` feito.
- Base forward-only = `19be3cd3098ba7130dc12c47bf6e6b92413da2cc` (merge-base na implementação); violações pré-base (ex. `32fea4b`) fora do range padrão.

## Passos

1. **Fixture sem trailers falha** — ação: repo git temporário, commit tocando `media-src/` sem trailers; chamar `validateCommitTrailers('HEAD~1..HEAD', {cwd})` e o binário via subprocesso com `GIT_RANGE`. Esperado: throw `missing Authored-With trailer` / exit 1. Automatizável: sim.
2. **Fixture completa passa** — ação: commit com `Authored-With: vectorcraft-cli 0.13.1` + `Reviewed-By:` + sidecar válido (`review.decision: approve`, proveniência concordante). Esperado: sem throw / exit 0. Automatizável: sim.
3. **Proveniência divergente falha** — ação: trailer `vectorcraft-cli 9.9.9` vs sidecar `toolVersion: 0.13.1`. Esperado: throw de proveniência. Normalização (espaços colapsados, `v` inicial removido) coberta. Automatizável: sim.
4. **Review não-aprovado falha; não-media passa** — ação: sidecar com `decision: reject` → throw; commit fora de `media-src/` sem trailers → passa. Automatizável: sim.
5. **Range padrão não alcança o pré-base** — ação: invocar o binário sem args na worktree (HEAD == origin/dev == base..HEAD vazio). Esperado: exit 0 sem validação de histórico. Automatizável: sim.
6. **Suíte unitária + CI do PR** — ação: `node --test tests/unit/artcraft-trailers.test.js`, `npm run test:unit` focado, `sdd-gate` local; babysitter no head do PR (o step emendado roda no job `gate`). Automatizável: sim.

## Rollback

Reverter o PR: o script volta a ser biblioteca sem `main` (comportamento atual preservado por consumidores que importam os exports).
