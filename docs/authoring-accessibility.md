# Authoring Accessibility (F20)

Rule: update alt and description in same change that modifies image/narrative beat.
Recompute durationMs only if min change >10% or crosses 500ms floor.
Pass criteria: alt != description; alt <= 125 chars; description reproduces visible lettering; durationMs >= minMs where minMs = 500 + (words/150)*60000 + 1000 clamped [500,30000].

**Emenda 2026-12-09 (decisão do SWE, ciclo 80/20 #13, opção A):** a fórmula de permanência por contagem de palavras aplica-se apenas a texto **visível na tela** (lettering na arte); `description` é narração para leitor de tela e fica **fora** da fórmula. Critérios automatizáveis vigentes: `alt != description`; `alt <= 125 chars`; `durationMs >= 500` (piso) para todos os quadros, independente da contagem de palavras da narração. O critério "description reproduz todo o lettering visível" permanece verificação editorial Tier A (FR-007), não asserção automatizável a partir do JSON. O gatilho de recomputação (>10% de mudança da permanência mínima ou cruzamento do piso de 500ms) permanece. Validação automatizada: `tests/unit/story-metadata.test.js` (T022c emendada).
