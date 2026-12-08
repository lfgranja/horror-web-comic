# Evidence — ci-optimization

- **Data**: 2026-12-08 (America/Porto_Velho, UTC-4)
- **Branch/worktree**: `ci/phase-a-shard-e2e` / `.specify/queue/worktrees/ci-optimization`
- **Base**: `origin/dev` @ `6b7e515`
- **Capturas**: saídas textuais de terminal (abaixo). Sem UI.

| # | Comando/ação | Saída observada | Resultado |
|---|---|---|---|
| 1 | `python3 -c "import yaml; yaml.safe_load(open('.github/workflows/ci.yml'))"` | `yaml ok; jobs: gate, e2e, webkit-layout-gate, macos-webkit-compositor, ci-required`; `triggers: {'push': {'branches': ['dev', 'main']}, 'pull_request': None}` | **PASS** |
| 2 | `npx playwright test tests/perf/zz-ci-budgets.spec.js --project=desktop-chromium` | `5 passed (2.3s)` | **PASS** |
| 3 | `npm run test:unit` | `# pass 263`, `# fail 0`, `# skipped 1` (teste dependente de `dist/`), 36s | **PASS** |
| 4 | Workflow novo no PR #207 (run 48069562698) | `gate` 5m36s; E2E 7m18s/7m51s/8m05s/9m20s/9m27s; `ci-required` 2s; `webkit-layout-gate` 2m43s; `macos-webkit-compositor` 56s; `sdd-gate` 19s — todos SUCCESS; caminho crítico ≈9m27s vs 42m24s baseline | **PASS** |
| 5 | Dedupe pós-merge (próximo PR) | `[NV]`: esperado 1 run por commit em vez de 2 | pendente |

```
$ python3 - <<'PY'
import yaml
d = yaml.safe_load(open('.github/workflows/ci.yml'))
print('yaml ok; jobs:', ', '.join(d['jobs']))
print('triggers:', d[True] if True in d else d.get('on'))
PY
yaml ok; jobs: gate, e2e, webkit-layout-gate, macos-webkit-compositor, ci-required
triggers: {'push': {'branches': ['dev', 'main']}, 'pull_request': None}

$ npx playwright test tests/perf/zz-ci-budgets.spec.js --project=desktop-chromium
  5 passed (2.3s)

$ npm run test:unit
# pass 263
# fail 0
# skipped 1
```

## Limitações

- O YAML e o guard locais provam a forma do workflow, não a execução remota: só o run do próprio PR executa a topologia nova de ponta a ponta.
- O dedupe depende de um novo commit/PR após o merge; só então o contador de runs pode ser observado.
- CI remoto do PR: observar no PR; não afirmado aqui.
