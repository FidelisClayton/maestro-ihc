---
name: Maestro
description: A calm, macOS-native window that holds Pedro's working memory while many AI agents work.
colors:
  window: "oklch(0.19 0.009 255)"
  surface: "oklch(0.225 0.009 255)"
  sidebar: "oklch(0.16 0.011 255)"
  popover: "oklch(0.26 0.01 255)"
  hover: "oklch(1 0 0 / 0.06)"
  selected: "oklch(1 0 0 / 0.1)"
  line: "oklch(1 0 0 / 0.08)"
  line-strong: "oklch(1 0 0 / 0.15)"
  fg: "oklch(0.96 0.004 255)"
  fg-2: "oklch(0.76 0.01 255)"
  fg-3: "oklch(0.64 0.012 255)"
  working: "oklch(0.76 0.15 150)"
  stopped: "oklch(0.6 0.01 255)"
  amber: "oklch(0.82 0.15 80)"
  amber-ink: "oklch(0.84 0.13 82)"
  amber-wash: "oklch(0.82 0.15 80 / 0.09)"
  accent: "oklch(0.57 0.19 258)"
  accent-ink: "oklch(0.79 0.12 255)"
  accent-wash: "oklch(0.6 0.18 258 / 0.16)"
  on-accent: "oklch(0.99 0 0)"
  ring: "oklch(0.74 0.14 256)"
  chart-1: "oklch(0.72 0.14 255)"
  chart-2: "oklch(0.76 0.11 195)"
  chart-3: "oklch(0.72 0.14 305)"
  chart-4: "oklch(0.74 0.13 350)"
  chart-5: "oklch(0.7 0.02 255)"
typography:
  headline:
    fontFamily: "SF Pro Text, -apple-system, BlinkMacSystemFont, Inter Variable, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: 1.4
  title:
    fontFamily: "SF Pro Text, -apple-system, BlinkMacSystemFont, Inter Variable, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: 1.45
  section:
    fontFamily: "SF Pro Text, -apple-system, BlinkMacSystemFont, Inter Variable, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.43
  body:
    fontFamily: "SF Pro Text, -apple-system, BlinkMacSystemFont, Inter Variable, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.45
    fontFeature: "tnum"
  label:
    fontFamily: "SF Pro Text, -apple-system, BlinkMacSystemFont, Inter Variable, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: 1.33
    fontFeature: "tnum"
  key:
    fontFamily: "SF Pro Text, -apple-system, BlinkMacSystemFont, Inter Variable, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 500
    lineHeight: 1
rounded:
  segment: "2px"
  gap: "3px"
  key: "5px"
  md: "6px"
  lg: "8px"
  xl: "12px"
  full: "9999px"
spacing:
  hair: "2px"
  xs: "4px"
  sm: "8px"
  row-x: "10px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  2xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.md}"
    height: "28px"
    padding: "0 10px"
    typography: "{typography.body}"
  button-outline:
    textColor: "{colors.fg}"
    rounded: "{rounded.md}"
    height: "28px"
    padding: "0 10px"
    typography: "{typography.body}"
  button-ghost:
    textColor: "{colors.fg-2}"
    rounded: "{rounded.md}"
    height: "28px"
    padding: "0 10px"
  button-ghost-hover:
    backgroundColor: "{colors.hover}"
    textColor: "{colors.fg}"
  button-icon:
    textColor: "{colors.fg-2}"
    rounded: "{rounded.md}"
    size: "28px"
  sidebar-row:
    textColor: "{colors.fg-2}"
    rounded: "{rounded.md}"
    height: "32px"
    padding: "0 10px"
  sidebar-row-hover:
    backgroundColor: "{colors.hover}"
  sidebar-row-selected:
    backgroundColor: "{colors.accent-wash}"
    textColor: "{colors.accent-ink}"
  search-field:
    backgroundColor: "{colors.hover}"
    textColor: "{colors.fg}"
    rounded: "{rounded.md}"
    height: "32px"
    padding: "0 10px"
  decision-count:
    backgroundColor: "{colors.amber-wash}"
    textColor: "{colors.amber-ink}"
    rounded: "{rounded.full}"
    padding: "0 6px"
    typography: "{typography.label}"
  resume-strip-away:
    backgroundColor: "{colors.amber-wash}"
    textColor: "{colors.fg}"
    rounded: "{rounded.xl}"
    padding: "12px 16px"
  resume-strip-present:
    textColor: "{colors.fg}"
    rounded: "{rounded.xl}"
    padding: "12px 16px"
  code-block:
    backgroundColor: "{colors.window}"
    textColor: "{colors.fg}"
    rounded: "{rounded.lg}"
    padding: "4px 0"
  before-after-after:
    backgroundColor: "{colors.accent-wash}"
    textColor: "{colors.accent-ink}"
    rounded: "{rounded.lg}"
    padding: "12px"
  key-cap:
    backgroundColor: "{colors.hover}"
    textColor: "{colors.fg-2}"
    rounded: "{rounded.key}"
    height: "18px"
    padding: "0 5px"
    typography: "{typography.key}"
  popover:
    backgroundColor: "{colors.popover}"
    textColor: "{colors.fg}"
    rounded: "{rounded.xl}"
    padding: "6px"
  tooltip:
    backgroundColor: "{colors.popover}"
    textColor: "{colors.fg}"
    rounded: "{rounded.md}"
    padding: "6px 10px"
    typography: "{typography.label}"
  scenes-pill:
    backgroundColor: "{colors.window}"
    textColor: "{colors.fg-2}"
    rounded: "{rounded.full}"
    height: "32px"
    padding: "0 14px"
    typography: "{typography.label}"
---

# Design System: Maestro

## Overview

**Creative North Star: "The Quiet Window"**

Maestro looks like a native macOS app that has gone still. A cool graphite ground, a darker sidebar, a slightly lifted main surface and hairline separators carry the whole structure; there are no cards, no gradients and no glow. The window is the working memory: state is drawn on the screen (glyphs, segment bars, a "Você parou aqui" strip, artifacts inside the chat) so Pedro reads where things stand instead of asking.

Density is desktop-calm: 13px body type, 32px rows, tabular numerals everywhere, generous outer margins. Color does jobs. Blue is the one brand hue and means "yours": the primary action, the selected navigation item and tab, links, the focus ring, the recommended option and Pedro's own progress. Green, grey and amber stay the agent status vocabulary, and amber means exactly one thing: something waits for Pedro. A small categorical palette colors chart series only. Dark is the default theme; light mirrors every token with the same roles.

Agent replies avoid walls of text by carrying one artifact per idea (code, chart, sequence or flow diagram, before and after, facts, steps), each under a quiet one-line title and separated by a hairline.

**Key Characteristics:**
- Graphite neutrals tinted cool (hue 255), three ground tones: sidebar, window, surface.
- Hairlines (`line`, `line-strong`) instead of boxes; depth only on floating layers.
- One blue accent for "yours", a four-state status vocabulary for agents, amber reserved for Pedro.
- A five-token chart palette, validated in both themes, used only for chart series.
- System type at small sizes, semibold for headings, tabular numerals throughout.
- Motion is limited to press feedback, panel width and popover fade; all of it is `motion-safe`.

## Colors

A graphite palette with one blue voice for Pedro's own actions, a status vocabulary for agents and a small categorical palette for charts.

### Primary
- **Maestro Blue** (`accent`, dark oklch(0.57 0.19 258), light oklch(0.55 0.19 258)): the primary button fill (with `on-accent` text), the filled part of a segment bar, the active tab underline, the switch, diagram emphasis. Hover mixes 12% of `fg` into it and press 24% (`color-mix` in oklch), so it lightens in dark and darkens in light.
- **Blue Ink** (`accent-ink`, light oklch(0.47 0.19 258)): blue as text: links, the selected navigation item, a selected filter, the "Depois" label of a before and after.
- **Blue Wash** (`accent-wash`): the fill of the selected sidebar row, the selected request or question card, the focused timeline point and the "Depois" panel, with an `accent` ring at 40% where it needs an edge.
- **Focus Ring** (`ring`): the 2px focus outline, the same blue family.

### Secondary
- **Working Green** (`working`): the circle glyph for an agent or task that is working, the "foco ativo" dot and added lines in code. Never text, button fills or progress.
- **Waiting Amber** (`amber`): the triangle glyph for "espera Pedro", the bookmark in "Você parou aqui". Light: oklch(0.7 0.15 75).
- **Amber Ink** (`amber-ink`) and **Amber Wash** (`amber-wash`): text and fill that belong to the waiting state: the decision count, the away-state strip, a waiting agent line.
- **Removed Red** (`del`): removed lines and failing tests only.

### Chart palette
`chart-1` blue (255), `chart-2` teal (195), `chart-3` violet (305), `chart-4` pink (350), `chart-5` slate. Dark lightness 0.70-0.76 and light 0.55-0.60, so each hue holds contrast against its surface. They avoid the green, amber and red of status. A single-series chart uses `chart-1`; categorical bars take them in order.

### Neutral
- **Sidebar Graphite** (`sidebar`), **Window Graphite** (`window`), **Surface Graphite** (`surface`), **Popover Graphite** (`popover`): the four grounds, darkest to lightest in dark. `window` also fills code blocks and floating controls that must read as frame.
- **Hover / Selected** (`hover`, `selected`): white at 6% and 10% (ink in light). Row hover and neutral selection.
- **Hairline / Strong Hairline** (`line`, `line-strong`): separators, table rules, panel edges, outline-button borders, the empty part of segment bars and chart grids.
- **Ink / Secondary Ink / Tertiary Ink** (`fg`, `fg-2`, `fg-3`): primary text; secondary text and the done check; metadata, column headers and axis labels.
- **Stopped Grey** (`stopped`): the square glyph for a stopped agent or task.
- **Code syntax** (`--sh-*`): keyword violet, string green, class and JSX cyan, property blue, comment grey, defined for both themes.

### Named Rules
**The Blue Means Yours Rule.** Blue marks what Pedro does or owns: act, navigate, select, follow a link, his progress. It is never an agent state.

**The Amber Means Pedro Rule.** Amber appears only where something waits for Pedro or marks where he stopped. It is never used for warnings, emphasis, links or brand.

**The Status Is Shape Rule.** Agent state is a shape plus a word plus a color. Color alone never carries it.

**The Series Only Rule.** Chart-1 to chart-5 appear in chart series and nowhere else.

## Typography

**Body Font:** SF Pro Text (with -apple-system, BlinkMacSystemFont, Inter Variable as the bundled fallback, then system-ui)

**Character:** The platform's own text face, used small and quiet. Hierarchy comes from weight (400 to 600) and ink level (`fg`, `fg-2`, `fg-3`), not from size jumps. There is no display tier.

### Hierarchy
- **Headline** (600, 20px): the task title in the task view, the largest text in the app.
- **Title** (600, 15px): the toolbar window title and the inspector heading.
- **Section** (600, 14px): section headings in the main area and inspector ("Tarefas em andamento", "Desde que você saiu", task names in "Ao vivo").
- **Body** (400-500, 13px, line-height 1.45): rows, table cells, event text, button labels (500).
- **Label** (400-600, 12px): metadata, column headers, the sidebar "Tarefas" heading, axis labels, counts and tooltips.
- **Key** (500, 11px): keyboard caps.

### Named Rules
**The Tabular Rule.** `font-variant-numeric: tabular-nums` is set on the body, so times, counts and "2 de 5" never shift width between scenes.

**The Weight Not Size Rule.** New headings use 600 at 14-15px before reaching for a larger size; 20px is reserved for the one object the view is about.

## Layout

A three-column desktop window. The sidebar is 260px, the inspector 300px, and both collapse by width only (content keeps its width and is clipped), animating over 200ms. The toolbar is 52px tall and holds the title and right-aligned actions ("Onde eu estava?", theme, live panel). Simulated window controls sit fixed at the top left; when the sidebar is closed the toolbar title moves to 116px to clear them.

The main area scrolls on `surface` with 32px side and 24px top padding, and its content is capped at 1000px and centred (720px for chat messages). The review keeps a sticky "next step" bar at its bottom edge, so the PR state and the next action stay visible while the page scrolls. Sections are separated by 32px on the Painel and 24px in the task view; headings sit 8px above their content.

Rows are 32px in navigation, 12px vertical padding in the task table, 10px in event and agent lists, 8px in the inspector. Horizontal row padding is 10px inside a 12px column gutter.

### Named Rules
**The Hairline Rule.** Lists and tables are separated by `line` rules (top and bottom border plus dividers), never wrapped in cards or filled containers.

## Elevation & Depth

The window is flat. Depth inside it comes from tonal steps (sidebar darker than window, surface lighter) and hairlines. Only the two floating layers cast shadows, both with a 1px `line-strong` ring.

### Shadow Vocabulary
Shadows are tokens (`--shadow-pop`, `--shadow-tip`, `--shadow-dialog`) with a lighter set in light theme.
- **Popover** (dark `0 12px 32px -8px oklch(0 0 0 / 0.55)`, light `0 10px 28px -12px oklch(0.2 0.03 255 / 0.22)`): scenes popover, hover cards.
- **Tooltip** (dark `0 6px 20px -6px oklch(0 0 0 / 0.5)`, light `0 4px 14px -6px oklch(0.2 0.03 255 / 0.2)`): tooltips and chart tooltips.
- **Dialog** (dark `0 24px 64px -16px oklch(0 0 0 / 0.6)`, light `0 20px 56px -20px oklch(0.2 0.03 255 / 0.3)`): the resume card.
- **Key cap** (`box-shadow: inset 0 0 0 1px var(--line-strong)`): an inset hairline, not elevation.

### Named Rules
**The Flat Window Rule.** Nothing attached to the window casts a shadow. A shadow means the element floats above the window and will go away.

## Shapes

Soft, small radii. Interactive rows, buttons, the search field and tooltips use 6px; scene items 8px; the resume strip and popovers 12px. Pills and dots (decision count, scenes pill, avatar) are fully round. Data marks are nearly square: segment bars 2px, key caps 5px; code blocks and before and after panels use 8px.

Borders are 1px. Solid hairlines separate structure. A dashed border marks something outside the product or not yet done: the prototype-only scenes pill and the dashed reply arrows in sequence diagrams.

## Components

### Status Glyph (signature)
The core of the system. Four states, each with a shape, a color and a pt-BR word; the shape alone must identify the state.
- **Working:** filled circle in `working`, "trabalhando".
- **Stopped:** filled square (1.5 of 10 corner radius) in `stopped`, "parado".
- **Waits for Pedro:** filled triangle in `amber` with rounded joins, "espera Pedro". Adjacent text switches to `amber-ink`.
- **Done:** a check mark in `fg-2`, stroke 2.75, "pronto". No color.
- **Size:** 10px in rows and tables, 8px in the focus block. Always carries `role="img"` and a label.

### Event Mark
The same vocabulary applied to events, shared by the resume timeline and "Desde que você saiu": a held decision or review is the amber triangle, a finished part is a check in `fg`, a routine "ok" is a minus in `fg-3`.

### Segment Bar
Progress as discrete parts, never a continuous bar. Done parts in `accent`, remaining in `line-strong`, 2px gaps, 2px radius. Large: 20 by 6px; small (sidebar): 8 by 3px. Always shown with "N de M" text unless it sits in a row whose label already says it.

### Buttons
- **Shape:** gently rounded (6px), 28px tall, 13px medium label, 6px icon gap.
- **Primary:** `accent` fill, `on-accent` text, one per view. Key caps inside it turn white-tinted. Used for the recommended option, the next step and the confirm action.
- **Outline:** `line-strong` border, `fg` text. Used for the actions that resume work ("Onde eu estava?", "Retomar", "Encerrar").
- **Ghost (default):** no border, `fg-2` text, `hover` fill and `fg` text on hover; pressed or expanded toggles keep `fg`.
- **Icon:** 28px square ghost.
- **Hover / Press / Focus:** hover only on fine pointers; press scales to 0.97 over 150ms; 2px `ring` outline offset 2px. No color transitions, so the theme switch is instant.

### Navigation (sidebar rows)
32px rows, 10px padding, 6px radius, `fg-2` text and 16px icons. Hover is `hover`; current item is `accent-wash` with `accent-ink` text. Press scales to 0.98. Task rows grow to fit a title in `fg` and a 12px meta line (segment bar and note in `fg-3`), with the status glyph at the left.

### Decision Count
A round `amber-wash` pill with `amber-ink` semibold 12px text and a 1px `amber` ring at 40%, with a screen-reader phrase "N guardadas".

### Resume Strip
A 12px-radius strip with 12 by 16px padding. Away: `amber-wash` with a 35% amber ring, an amber bookmark, "Você parou aqui" in `amber-ink`. Present: no fill, `line-strong` ring, working glyph, "Você está aqui". Ends with an outline "Retomar" button and the Ctrl ⌫ keys.

### Inputs / Fields
The search field rests on `hover`, 32px tall, 6px radius, with a 14px search icon in `fg-3` and `fg-3` placeholder. Focus draws the 2px `ring` outline on the whole field.

### Key Caps
11px medium, 18px tall, minimum 20px wide, 5px radius, `hover` fill with an inset `line-strong` hairline. Shortcuts always appear as caps next to the action they trigger.

### Popover and Tooltip
`popover` ground, `line-strong` ring and the shadows above. They enter and leave by fading with a scale from 0.97 over 150ms on `cubic-bezier(0.23, 1, 0.32, 1)`; tooltips open after 300ms and switch instantly between neighbours.

### Artifacts in chat
Each artifact sits under a hairline with a 12px `fg-3` title, never inside a card.
- **Code block:** `window` ground, 8px radius, `line` ring. Header with the file name in mono, +N and -N counts and a copy button (tooltip "Copiar código", check for 1.6s). Two gutters (old, new line) on diffs, tinted lines at 13% of `working` or `del`, syntax colored by `--sh-*`, horizontal scroll for long lines.
- **Chart:** Recharts, lazy-loaded. Solid `chart-1` (or `chart-1..4` per category), horizontal `line` grid only, labelled axes in `fg-3` 11px, `popover` tooltip. A screen-reader sentence lists the values.
- **Sequence and flow diagrams:** hand-built SVG drawn with tokens. Boxes on `surface` with a `line-strong` stroke, arrows in `fg-3`, replies dashed, the current box in `accent-wash` with an `accent` stroke, finished boxes marked with a check.
- **Before and after:** two panels. "Antes" has a `line-strong` ring; "Depois" has `accent-wash` and `accent` ring with an `accent-ink` label. Changed rows are medium weight.
- **Facts, steps, metrics, compare:** hairline-separated rows; steps tied to a PR comment follow the review state, and a hollow ring marks planned or queued work.

### Scenes Pill (prototype only)
A fixed bottom-right pill (above the dialog layer, so it works while the resume card is open; `?demo=1` hides it) with a dashed `line-strong` border on `window`, 12px medium `fg-2` label and a clapperboard icon. It is the only prototype control and must stay visually outside the product language; Shift S hides it.

## Do's and Don'ts

### Do:
- **Do** pair every status color with its shape and its word (circle working, square stopped, triangle espera Pedro, check pronto).
- **Do** reuse the Event Mark for any new timeline or event list, so the resume timeline and lists keep one vocabulary.
- **Do** separate lists and tables with `line` hairlines and keep them on the surface.
- **Do** show progress as segment bars with "N de M" text.
- **Do** show keyboard shortcuts as key caps beside the action.
- **Do** gate every transition behind `prefers-reduced-motion: no-preference` and hover styles behind fine pointers.
- **Do** define every new color for both themes under the same token name.
- **Do** use blue for what Pedro does or owns, and `accent-wash` for selection.
- **Do** give every agent reply at most one artifact per idea, and a `plain` text for the slide deck.

### Don't:
- **Don't** use amber for anything that does not wait for Pedro.
- **Don't** use blue, or any chart color, for agent state.
- **Don't** add gradients, glow or a second accent hue.
- **Don't** wrap rows or sections in cards or filled boxes.
- **Don't** add shadows to anything attached to the window; floating layers use the shadow tokens.
- **Don't** show progress as a continuous percentage bar.
- **Don't** animate color or background on theme-dependent elements.
- **Don't** let the prototype scenes control borrow product styling.
