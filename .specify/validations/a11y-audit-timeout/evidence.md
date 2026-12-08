# Evidence — a11y audit timeout

- **Data**: 2026-12-07 (America/Porto_Velho, UTC-4)
- **Branch/worktree**: `fix/a11y-audit-timeout` / `.specify/queue/worktrees/a11y-audit-timeout`
- **Base**: `origin/dev` @ `4a35e55`
- **Surface**: CLI (Playwright + Chromium headless). Nenhuma UI de produto alterada.
- **Capturas**: saídas textuais de terminal (logs completos em `/tmp/opencode/a11y-*.log`, fora do git); trechos relevantes abaixo. Não há tela de produto a capturar.

## Passo → ação → saída → resultado

| # | Comando/ação | Saída observada | Resultado |
|---|---|---|---|
| 1 | `npx playwright test tests/e2e/accessibility.spec.js --project=desktop-chromium --grep "Estado 1" --reporter=list` (antes da correção) | `1 failed`; `Test timeout of 30000ms exceeded`; duração 32,9 s | **FAIL (defeito reproduzido)** |
| 2 | Mesma execução com `--timeout=120000` (antes da correção) | `1 passed` em 14,9 s; sem violações Axe confirmadas | **PASS** — confirma que a falha era timeout, não contraste |
| 3 | Após a correção: `npx playwright test tests/e2e/accessibility.spec.js --project=desktop-chromium --reporter=list` | `4 passed (1.6m)`, exit 0; nenhum `Test timeout` | **PASS** |
| 4 | `npm run test:unit` (checkout principal, mesma base) | `264` pass / `0` fail | **PASS** (suíte não afetada; mudança restrita a E2E) |
| 5 | `git diff` na worktree | apenas `test.describe.configure({ retries: 0, timeout: 90_000 })` + comentário | **PASS** (sem alteração de asserções) |

## Diagnósticos inconclusivos (não são violações)

A execução deixa 3 diagnósticos `incomplete` do Axe que exigem inspeção humana:
`color-contrast-enhanced` (6 nós), `color-contrast` (18 nós) e
`label-content-name-mismatch` (8 nós). Eles não reprovam a suíte (o Axe não
conseguiu determiná-los), mas também não são atestação de conformidade AAA
manual — o item 4 do `OBJETIVO.md` continua pendente de auditoria humana.

## Residuais e limitações

- O orçamento agregado de duração da spec 004 (10 s) é apenas registrado em log e
  continua excedido (75 s agregados no desktop-chromium). Não é gate e não foi
  alterado por esta correção.
- WebKit não foi executado localmente (limitação de host registrada em
  `AGENTS.md`); a suíte de acessibilidade roda exclusivamente nos projetos
  Chromium por declaração do próprio spec.
- CI remoto: observar o PR do ciclo; nenhum resultado remoto é afirmado aqui.
