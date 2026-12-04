---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: []
---

# Surface: app shell + Painel (home)

Scope: the main window chrome of Maestro (sidebar, toolbar, main area, inspector, prototype scenes control) and the Painel as the home screen. Mode: Operate.

Audience/job: Pedro opens Maestro and, at a glance, knows where he stopped, which task needs him, and what changed while he was away. Professor/classmates watch it demoed.

Constraints: mocked data, pt-BR, desktop window, dark default + light theme, status = color + shape + text.

## Direction contract

THESIS: The window itself holds Pedro's working memory. It refuses the category default of a chat-first agent tool where state lives inside scrollback and you must ask.

OWN-WORLD: macOS-native calm. Graphite ground tinted slightly cool, a solid sidebar a step darker than the window (finish review: blur over a flat ground rendered nothing), hairline separators instead of boxes, SF/system type with tabular numerals, generous but dense-enough rows. One warm amber reserved only for "espera Pedro" and the "Você parou aqui" marker; green for working, grey for stopped. No other accents.

STORY: Pedro sees where he stopped, sees which task waits for him and how many decisions are held, sees the day pass on the ruler, and resumes with one shortcut.

FIRST VIEWPORT: Left sidebar (~260px): search, Painel, Caixa de decisões (count), Registro; Tarefas list with per-task progress and state glyph; focus block at bottom. Toolbar: title, centred day ruler (signature), "Onde eu estava?" (Ctrl+Backspace). Main: "Você parou aqui" strip, task table (partes prontas, agentes, agora, status), "Desde que você saiu". Right inspector: live agent activity, collapsible.

FORM: Operate shell, pinned direction. seed: none (pinned): "calmo, focado, Apple like"; "O prototipo, é basicamente a UI do T3code com mais artefatos visuais que ajudam a persona"; "Painel como início". Signature move: the day ruler in the toolbar (a linear 4h window around now with a true-proportion 9h-18h mini-bar, now needle, labelled "você saiu" band, amber triangles for held decisions, checks for done parts), echoing the deck's always-visible progress bar.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
