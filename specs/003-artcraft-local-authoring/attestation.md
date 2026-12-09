# Attestation — Feature 003-artcraft-local-authoring

- **Feature**: `003-artcraft-local-authoring`
- **Specification**: [`specs/003-artcraft-local-authoring/spec.md`](spec.md)
- **Plan**: [`specs/003-artcraft-local-authoring/plan.md`](plan.md)
- **Tasks**: [`specs/003-artcraft-local-authoring/tasks.md`](tasks.md)
- **Ratified Constitution**: Version **2.1.0** (Ratified 2026-09-23 | Last Amended 2026-10-18) — unchanged; known threshold-text drift recorded in §5/§6.
- **Status**: **Approved — refreshed 2026-12-09** (ciclo 80/20 #16). All technical gates pass with dated evidence below; residual blockers are external SWE actions/decisions (§6) and reopen no technical gate.

---

## 1. Armazenamento

- **Location**: `specs/003-artcraft-local-authoring/attestation.md`
- **Repository**: `horror-web-comic`
- **Target Branch**: `dev`
- **Scope**: Local authoring pipeline, SVG fail-closed sanitizer, SHA-256 sidecar provenance, Tier B SSIM/PSNR fidelity gate, atomic write guarantees, and git trailer audit enforcement.
- **Refresh note**: previous version 2026-10-28. This refresh (2026-12-09) re-measures every claim below on current code; claims found stale were corrected, not carried over (see §5 mirror correction and §2 trailer-scope correction).

---

## 2. Gates

| Gate | Comando | Resultado | Evidência / Notas |
|:---|:---|:---:|:---|
| **Preflight (CI)** | step 9 do job `gate` (`npm run preflight`) | **PASS** | Run hospedado 48381604730 (2026-12-09), steps 9–15 do `gate` SUCCESS. Lançamento local do WebKit neste host Fedora é limitado (§6); a matriz completa roda no CI. |
| **Manifest Validation** | `npm run validate` | **PASS** | 2026-12-09 (worktree): `story.json` e `o-alojamento.json` válidos contra o schema; catálogo válido; zero referências externas/inseguras. |
| **Unit & Integration Suite** | `npm run test:unit` | **PASS (315/315)** | 2026-12-09 (worktree e CI): 315 pass, 0 fail, 0 skipped. |
| **Media Generation** | `npm run build:images` (step 11 do `gate`) | **PASS** | 96 medições de fidelidade hermética em JS registradas no run do ciclo 14; sanitize/digest/Tier B executam no pipeline. |
| **Production Build** | `npm run build` | **PASS** | 2026-12-09: `17520 compressed script bytes, 4271 compressed style bytes, raw assets: initial=198082, maxFrame=153168, total=1604325` — dentro de `budget.json` (§3). |
| **Lighthouse CI Audit** | `npm run ci:lighthouse` (local, 3 runs) | **PASS** | Refresh 2026-12-09 (Chrome local headless, mobile 360×800, throttle simulado): performance mediana **1.00** (1.00/1.00/0.97), acessibilidade **1.00**, LCP mediano **1525 ms** (1504/1525/1552; ≤2500), CLS **0**, FCP mediano 919 ms. Step 15 do `gate` hospedado também verde. |
| **Tokenizer Viability (T023a)** | probe sobre `sanitizeSvg` | **PASS (medido)** | 2026-12-09 (ciclo 15): 14/14 vetores hostis rejeitados; fixture T011b + 4 masters aceitos sem falso positivo; mediana **3.92 ms** em fixture sintética de 982472 B (20 runs; gate ≤100 ms). Evidência: `.specify/validations/residual-sweep-spec003/evidence.md`. |
| **Baseline Orçamentário (T005a)** | `npm run report` + build | **PASS (registrado)** | 2026-12-09: initial 198082 B, frame mais pesado 153168 B, total publicável 1604325 B; registrado em `docs/authoring.md` §Baseline. |
| **Zero Binaries no Repo (T031a)** | `artcraft-absence.test.js` | **PASS (escopo repo)** | 3/3 (2026-12-09): nenhum binário ArtCraft trackeado, em `node_modules` ou em PATH repo-local. O critério literal de PATH do host segue **aberto na issue #53** (binário do mantenedor em `/usr/bin/vectorcraft-cli`, fora do repo, por design) — decisão do SWE (§6). |
| **Git Trailers (T036)** | step 14 do `gate` (`ci-trailers.mjs`) | **PASS (forward-only)** | Enforcement vale da base `19be3cd` em diante (desenho registrado); os 4 commits de autoria dos masters carregam os trailers (§4, reverificado via `git log` em 2026-12-09); commits pré-base são grandfathered (ex.: `32fea4b`), documentado em `docs/authoring.md` §Rastreabilidade. |
| **Host Prerequisite** | `pkg-config librsvg-2.0` | **PASS** | 2.62.4 no host local (2026-12-09); CI instala os pacotes do step 5 do `gate`. |
| **Licença/Trademark (T039)** | revisão manual do `ASSETS.md` | **PASS (registrado)** | 2026-12-09: checklist executado sobre `/usr/share/doc/vectorcraft/ASSETS.md` (SHA-256 `4cf8fa8e…`, ver §6 e `docs/authoring.md` §Licenciamento); opção MIT verificada; nenhuma redistribuição de trademark ArtCraft neste repo. |

---

## 3. Budgets

Limits from `budget.json`; measured by `npm run build` + `npm run report` on 2026-12-09 (worktree at `68508c5`):

| Métrica | Limite (`budget.json`) | Valor Medido | Margem | Status |
|:---|:---:|:---:|:---:|:---:|
| Script comprimido (gzip) | ≤ 50000 B | **17520 B** | ~65% livre | **PASS** |
| Estilo comprimido (gzip) | ≤ 15000 B | **4271 B** | ~72% livre | **PASS** |
| Código comprimido (script+estilo) | ≤ 65000 B | **21791 B** | ~66% livre | **PASS** |
| Cena inicial (assets brutos) | ≤ 1500000 B | **198082 B** | ~87% livre | **PASS** |
| Maior frame isolado | ≤ 300000 B | **153168 B** | ~49% livre | **PASS** |
| Total de ativos | ≤ 30000000 B | **1604325 B** | ~95% livre | **PASS** |

---

## 4. Tier A (Proveniência, Rastreabilidade e Masters)

Hashes **reverificados em 2026-12-09** (`sha256sum` sobre os masters atuais — idênticos aos registrados na versão anterior); digests dos sidecars conferem (suíte verde); trailers conferidos nos corpos dos commits de autoria (`289c324`, `939f546`, `c06b16d`, reautoria `5cfc184`):

| Master | Hash SHA-256 Calculado | Sidecar Digest | Review Decision | Trailers Presentes |
|:---|:---|:---|:---:|:---|
| `frame-01.svg` | `60ce097820adba58c9407bb5f827c556a58c176306e8df160d2eb7f0ce4890f8` | `60ce09…` (match) | `approve` | `Authored-With: vectorcraft-cli 0.13.1` / `Reviewed-By: Luís Felipe Mesquita Granja` |
| `frame-02.svg` | `bf970dc23e881a7425a7dc5004896583b44bc5d57eedd0ec189759380c72b11f` | `bf970d…` (match) | `approve` | idem |
| `frame-03.svg` | `9dfd9a82108e350e4533ff24b917cdbaffcf2a599943e430cfcaa82d34bbca27` | `9dfd9a…` (match) | `approve` | idem |
| `frame-04.svg` | `8adf03023a9e12c23479e2182fc612a736835e1ee4ac577b69100af51bebf38b` | `8adf03…` (match) | `approve` | idem |

- **Revisão Tier A**: `review.decision: approve` nos 4 sidecars; as `notes` registram canvas 1200×800, formato SVG, paleta/impressão qualitativa e "Tier A verified" (frame-01 enumera os 4 quesitos explicitamente). Proveniência: `vectorcraft-cli 0.13.1` (sidecars).
- **Gate legal T039**: licença/trademark do tooling revisados em 2026-12-09 (§6); nenhum asset de marca ArtCraft é redistribuído por este repo.
- **Princípio V (Coerência Visual)**: homologação estética permanece qualitativa (revisão humana Tier A), sem pontuação numérica no CI — ver blocker em §6.

---

## 5. Constitution & Fidelidade de Entrega

- **Versão da Constituição**: **2.1.0** (Ratificada 2026-09-23; Última emenda 2026-10-18) — vigente, **sem alteração neste refresh**.
- **Pinos vigentes de fidelidade** (`scripts/delivery-fidelity.mjs`, emendados na SC-007a em 2026-12-09, ciclos 11/14): `ssimStandard: 0.90`, `ssimLight: 0.85` (warn-only), `psnrFloor: 20 dB`. A versão anterior desta atestação afirmava espelho estrito `{0.95, 0.90, 30 dB}` — **incorreto hoje**; corrigido aqui.
- **Mirror Verification (C10)**: **reverificado em 2026-12-09** — após o alinhamento de `plan.md` (linhas 37/76) aos pinos emendados neste mesmo PR, os textos normativos tocados por esta atestação (`spec.md` SC-007a, `plan.md`, `docs/authoring.md`) não afirmam os valores antigos como vigentes. Restam menções históricas datadas (ex.: clarificações Q&A do spec registrando a pergunta original) e o drift da constituição abaixo — ambos explicitamente classificados, não como piso vigente.
- **Exceção Tier B light (documentada)**: variantes `-light-*` são warn-only (SSIM < 0.85 apenas avisa) — desvio deliberado ao Princípio IV, registrado na SC-007a; variantes standard permanecem fail-fast.
- **Drift conhecido (DEFER)**: o texto do Princípio IV da constituição ainda declara `SSIM ≥ 0,95 / PSNR ≥ 30 dB`. Pelas regras de precedência vigentes, código + incidente provado prevalecem até a emenda constitucional (portaria própria do SWE) — esta atestação **não** alega espelho com a constituição neste ponto.

---

## 6. Blockers, Residual Risks & Tool Gaps

| Item | Natureza | Status | Justificativa / Mitigação |
|:---|:---:|:---:|:---|
| **Deploy em `main` (env `github-pages`)** | Operacional (SWE) | **Bloqueado externo** | Branch `main` não está nos deployment branches do ambiente (6ª rejeição, run 48387154459, 2026-12-09); site 404. Ação: incluir `main` em Settings→Environments e reexecutar os jobs `deploy` falhos. Nenhum gate técnico depende disso. |
| **Aprovação PR #211 (R4/R7)** | Decisão (SWE) | **Pendente** | Re-gradação specs 002/005 MERGEABLE+GREEN (`021bbeb`), zero reviews. Evidência humana do spec 001: exceção de baseline renovada até 2027-01-30, agendamento é do SWE. |
| **Critério literal de PATH (#53/T031a)** | Decisão (SWE) | **Aberto por design** | Binário do mantenedor em `/usr/bin/vectorcraft-cli` está fora do repo (tooling); o teste estreita a superfície para PATH repo-local e documenta o estreitamento. Fechar a issue exige mudar o critério — decisão de governança. |
| **Drift de thresholds na constituição** | Governança | **DEFER** | Princípio IV declara pisos pré-recalibração; emenda via portaria própria. Código+incidente prevalecem (§5). Pinos vivos corretos e testados (`delivery-fidelity.test.js`). |
| **Gate legal T039** | Verificação manual | **Resolvido 2026-12-09** | `ASSETS.md` do vectorcraft revisado (SHA-256 `4cf8fa8ebd190d24ae08a3677ca6fa03fde7536d052695aec6ce566dde2b1600`, /usr/share/doc/vectorcraft/, binário instalado 0.25.3; masters testados-com 0.13.1): opções MIT confirmadas (hifenização "MIT selected option" com texto integral no arquivo; fontes UI MIT no NOTICE; assets próprios MIT OR Apache-2.0); política de marca respeitada (trademark restrita a README upstream, não embarca); nenhuma redistribuição de trademark neste repo. Registro completo em `docs/authoring.md` §Licenciamento. |
| **`frames-low-quality` (homologação estética)** | Homologação | **Partial** | Masters cumprem requisitos técnicos/sanitização; aprovação estética final (Eddie Campbell / Alan Moore) depende de revisão visual subjetiva do stakeholder. |
| **WebKit local neste host** | Tool gap | **Mitigado via CI** | Lançamento headless local do WebKit falha neste host Fedora (ESC-003); a matriz de 5 projetos roda no CI (incl. compositor macOS-15). |
| **Mudança de versão do tooling** | Risco técnico | **Mitigado** | Allow-list validada mecanicamente (T011b + probe T023a medido); ao trocar o binário de autoria, revalidar contra o primeiro export correspondente (cadência em `docs/authoring.md` §Critérios). |
| **Validação YAML em CI** | Dependência | **Documentado** | `js-yaml` transitiva quando presente; fallback de revisão manual documentado em `docs/authoring.md`. |

### Addendum 2026-12-09 (ciclo 17) — nits ACR PR #228

Correções documentais dos 4 nits baixos (não-bloqueantes) registrados na revisão independente do PR #228: (1) §Licenciamento/T039 em `docs/authoring.md` agora registra explicitamente o escopo por app (vectorcraft = único autor dos masters; único `ASSETS.md` no host) e o fallback #65 antes de usar outro app da suíte; (2) a frase “nomes aparecem só em docs” foi estreitada para referência nominativa (docs, nomes de testes/spec internos, proveniência de sidecar), nunca asset de marca redistribuído; (3) §5 deste atestado esclarece o escopo da varredura de espelho (textos normativos tocados por este atestado; menções históricas datadas e drift da constituição permanecem classificados, não como piso vigente); (4) `docs/authoring.md` referencia `docs/authoring-accessibility.md` (companheiro, não duplicado), sanando a omissão do mapa de completude do #63. Nenhum gate técnico reaberto.

---

## 7. Conclusão da Atestação

Em 2026-12-09, todos os portões técnicos executáveis da feature **003-artcraft-local-authoring** estão verdes com evidência datada (suíte 315/315, budgets dentro dos limites, Lighthouse dentro das assertions, probe/baseline medidos, Tier A reverificado, gate legal T039 executado). As pendências restantes (§6) são ações/decisões externas ao escopo de implementação do spec-003 — deploy, aprovações do SWE e emendas de governança — e nenhuma reabre um gate técnico acima.
