# Evidence — a11y audit timeout

- **Data**: 2026-12-07 (America/Porto_Velho, UTC-4)
- **Branch/worktree**: `fix/a11y-audit-timeout` / `.specify/queue/worktrees/a11y-audit-timeout`
- **Base**: `origin/dev` @ `4a35e55`
- **Surface**: CLI (Playwright + Chromium headless). Nenhuma UI de produto alterada.
- **Capturas**: saídas textuais de terminal, reproduzidas abaixo. Logs completos em `/tmp/opencode/a11y-*.log` (fora do git, não retidos); os trechos decisivos estão colados aqui.

## Passo → ação → saída → resultado

| # | Comando/ação | Saída observada | Resultado |
|---|---|---|---|
| 1 | `npx playwright test tests/e2e/accessibility.spec.js --project=desktop-chromium --grep "Estado 1" --reporter=list` (antes) | `1 failed`; `Test timeout of 30000ms exceeded`; 32,9 s | **FAIL (defeito reproduzido)** |
| 2 | Mesma execução com `--timeout=120000` (antes) | `1 passed` em 14,9 s; sem violações Axe confirmadas | **PASS** — a falha era timeout, não contraste |
| 3 | Após a correção (`test.slow()` no Estado 1): `npx playwright test tests/e2e/accessibility.spec.js --project=desktop-chromium --reporter=list` | `4 passed (20.7s)`, exit 0; Estado 1 em 6,3 s | **PASS** |
| 4 | `npm run test:unit` (checkout principal, mesma base) | `264` pass / `0` fail | **PASS** (suíte não afetada; mudança restrita a E2E) |
| 5 | `git diff origin/dev...HEAD -- tests/e2e/accessibility.spec.js` | `test.slow()` no Estado 1 + comentário; `retries: 0` inalterado | **PASS** (sem alteração de asserções) |

## Trechos brutos

```
# passo 1 (antes)
  1) [desktop-chromium] › tests/e2e/accessibility.spec.js:105:3 › Estado 1 ...
    Test timeout of 30000ms exceeded.

# passo 2 (antes, --timeout=120000)
  ✓  1 [desktop-chromium] › ... Estado 1 ... (14.9s)
  1 passed (18.7s)

# passo 3 (depois)
  ✓  1 ... Estado 1 ... (6.3s)
  ✓  2 ... Estado 2 ... (4.0s)
  ✓  3 ... Estado 3 ... (4.2s)
  [A11Y-BENCHMARK] Duração agregada da esteira desktop-chromium: 17289ms (Orçamento: <= 10000ms)
  ✓  4 ... Estado 4 ... (3.9s)
  4 passed (20.7s)
```

A duração é dependente de carga do host: o mesmo Estado 1 mediu 5,3 s, 6,3 s, 14,9 s e 32,9 s (timeout) em execuções sucessivas no mesmo dia. O teto de 30 s é, portanto, um limite instável, e é isso que `test.slow()` (90 s, triplo do padrão) remove.

## Conflito com SC-004 (registrado, não resolvido)

- `specs/004-wcag-aaa-audit-pipeline/spec.md` SC-004 exige teto de **10 s por projeto Chromium**, "formalmente imposto através da configuração de timeout da suíte (`timeout: 10000`)".
- `specs/004-wcag-aaa-audit-pipeline/contracts/test-suite-api.md` §1 e §5.4 declaram `timeout: 30_000` como verificação do mesmo orçamento — spec e contrato já divergem entre si.
- Esta correção **não** declara SC-004 atendido. O orçamento agregado continua apenas registrado em log e foi excedido (17,3 s no passo 3; 75 s em execução sob carga). A decisão de como impor ou reajustar SC-004 é escalada ao SWE.

## Diagnósticos inconclusivos (não são violações)

O Axe deixa 3 diagnósticos `incomplete` que exigem inspeção humana: `color-contrast-enhanced` (6 nós), `color-contrast` (18 nós) e `label-content-name-mismatch` (8 nós). Eles não reprovam a suíte, mas não atestam conformidade AAA manual — o item 4 do `OBJETIVO.md` continua pendente de auditoria humana.

## Limitações

- WebKit não foi executado localmente (limitação de host registrada em `AGENTS.md`); a suíte roda exclusivamente nos projetos Chromium por declaração do próprio spec.
- CI remoto: os checks do PR #203 estavam verdes no head anterior (`20f3ee8`: gate, macOS, WebKit layout e sdd-gate); este head revisado exige nova observação — não afirmo aqui resultado remoto do head final.
