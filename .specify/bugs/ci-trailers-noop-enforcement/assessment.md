# Bug Assessment: Passo de enforcement de trailers roda script sem `main` (exit 0 fazendo nada)

- **Slug**: ci-trailers-noop-enforcement
- **Created**: 2026-12-09
- **Source**: varredura de issues do ciclo 80/20 #9 (issues #64/T036 e #47/T040 mantidas abertas); verificação pessoal do agente no ciclo #10
- **Verdict**: valid
- **Severity**: high (falso-verde de gate: o job `gate` declara "Tier A review enforcement" sem enforcement)

## Current behavior [EV]

- `scripts/ci-trailers.mjs` (40 linhas) apenas **exporta** `validateReviewBlock` e `validateCommitTrailers`; não tem entrypoint. `node scripts/ci-trailers.mjs` termina `exit=0` sem executar nenhuma validação (verificado 2026-12-09).
- O step do CI (`.github/workflows/ci.yml:109-110`, "Commit trailers and Tier A review enforcement") executa exatamente esse comando: sempre verde, nunca falha.
- Dentro de `validateCommitTrailers`, o bloco de sidecar é um comentário TODO ("require review block in sidecar / parse trailer... if sidecar present") — nunca implementado. `validateReviewBlock` nunca é chamada.
- `tests/unit/artcraft-trailers.test.js` é um placeholder literal (`test('artcraft-trailers placeholder', () => assert.ok(true))`), portanto a ausência do `main` não é detectada pela suíte.

## Expected behavior

Conforme o contrato T036 (issue #64) e T022 (spec 003): validação **fail-closed** para commits que tocam `media-src/` a partir da base forward-only — trailers `Authored-With`/`Reviewed-By` presentes, bloco `review` do sidecar com `decision: approve`, e concordância de proveniência trailer↔sidecar (tool/version normalizados). Detecção de sidecar órfão permanece delegada ao gate `build:images` (não revalidar aqui). **[Correção pós-ACR 2026-12-09:** essa delegação era falsa na prática (`findOrphanSidecars` sem caller runtime; `verifySidecar` no-op sem sidecar) — os checks de órfão/master-sem-sidecar foram implementados no loop de `ci-trailers` (ver fix.md).**]**

## Preserved behavior (declaração pré-fix)

- Formatos existentes intocados: trailers (`Authored-With: vectorcraft-cli 0.13.1`), schema de sidecar (`schemaVersion 1.0`), exports atuais de `ci-trailers.mjs`/`sidecar.mjs`.
- Invocação no CI inalterada (`node scripts/ci-trailers.mjs`, sem args; `fetch-depth: 0` já presente no job `gate`).
- Histórico pré-base intocado: violações antigas conhecidas (ex.: `32fea4b`, deleção de JPGs sem trailers) são grandfathered pela base forward-only — o range padrão nunca as alcança.
- Commits de merge (2+ parents) continuam fora da exigência de trailers (a exigência vale para commits de autor na branch do PR).

## Reproduction

```bash
node scripts/ci-trailers.mjs   # exit 0, nenhuma saída, nenhuma validação
grep -n "process.argv\|import.meta" scripts/ci-trailers.mjs   # vazio: sem main
```

## Fix direction

Adicionar entrypoint ESM com resolução de range (env `GIT_RANGE` > contexto PR `origin/<base>` > merge-base local, sempre com piso forward-only `FORWARD_ONLY_BASE` = merge-base na implementação, gravado aqui e em `docs/authoring.md`), pular merges, e completar o loop: trailers + sidecars alterados no commit validados via `validateSidecarSchema` + `validateReviewBlock` + concordância de proveniência. Substituir o placeholder por testes reais em repositório git temporário (critérios T022/T040).
