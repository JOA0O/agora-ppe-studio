# Design System: Agora (雅典广场) — Socratic PPE Studio
**Project ID:** `projects/6139006349562704397`
**Design System Asset:** `assets/0ad27bd1e0a54519bae6b7550e356026`

## 1. Visual Theme & Atmosphere
**Agora (雅典广场)** embodies a tranquil, fine-press academic aesthetic—an editorial cross between a freshly printed Oxford/Clarendon monograph and modern calm reading tools like Notion and Readwise Reader.

- **Day Mode (Paper & Ink — Default):** Sunlit, tactile, and unhurried. Generous warm ivory margins frame every Socratic inquiry so the eye rests on serif prose rather than interface chrome. Elevation is conveyed through delicate one-pixel warm gray hairlines and quiet tonal shifts between paper, parchment, and pure cream sheets—relying on near-zero drop shadows and zero neon glow.
- **Night Mode (Deep Slate & Amber Gold — Seamless Toggle):** An intimate late-night study lamp atmosphere. Deep charcoal-slate surfaces calm eye strain while warm parchment ink and burnished amber-gold highlights preserve the bookish contrast of a library desk without harsh pure black or cold cyan glare.
- **Spatial Views (Constellation, Timeline, Debate Tree):** Rendered like an 18th-century copperplate cartographic plate printed onto fine archival stock, featuring whisper-faint dot grids, hairline concentric historical orbits, crisp circular medallions, and Roman-numeral thinker folios.

## 2. Color Palette & Roles

### Day Mode — Paper & Ink (Default)
- **Warm Ivory Paper (`#F9F7F2`):** Primary reading canvas, central Socratic column backdrop, and spatial cartographic paper ground.
- **Soft Parchment (`#F3EFE6`):** Collapsible left exploration sidebar, subtle callout fills, mode pill rests, and inactive secondary surfaces.
- **Pure Cream Sheet (`#FFFFFF`):** Philosophical answer cards, docked Thinker Folio, slide-out Concept Card sidebar, and bottom floating rounded composer.
- **Pressed Linen Hover (`#EBE5DA`):** Tactile hover state for list items, secondary chips, and quiet toolbar controls.
- **Deep Charcoal Ink (`#22201E`):** Primary headings, philosophical prose body copy, and active medallion labels.
- **Warm Editorial Slate (`#44403B`):** Secondary reading copy, summaries, and proposition explanations.
- **Warm Graphite (`#66615A`):** Navigation chrome, citations, dates, metadata, and subtle breadcrumbs.
- **Academic Navy Blue (`#2C4A6E`):** Primary intellectual accent—active navigation underlines, Core Intuition callout left-rules, highlighted clickable philosophical terms, active Constellation medallions, and primary action buttons (deepening to `#1E3755` on hover).
- **Terracotta Clay (`#9E4735`):** Dialectical tension & historical critique accent—expandable "反方视角 / 历史批评" accordion left-bars, "隐含前提与边界" alerts, opposing/rebuttal constellation arcs, and critique stances.
- **Botanical Sage (`#3B6B52`):** Synthesis, unlocked thinker mastery, completed daily propositions, and lineage/extension edges.
- **Antique Ochre (`#9A7228`):** Cross-school synthesis bridges, BFS Path Finder highlights, and margin-note premise tags.
- **Warm Hairline Gray (`#E2DDD5`):** Universal `1px` crisp dividers separating header, sidebars, cards, and blockquotes (strengthening to `#CEC7BC` on focus or hover).

### Night Mode — Deep Slate & Amber Gold
- **Deep Slate Canvas (`#17191E`):** Primary late-night reading ground and cartographic canvas.
- **Charcoal Slate Panel (`#1E2128`):** Left sidebar, answer cards, Thinker Folio, and right Concept Card sheet.
- **Elevated Desk Slate (`#252933`):** Hover wells, composer surface, and callout backgrounds.
- **Warm Parchment Ink (`#E8E4DC`):** High-legibility serif reading copy and primary headers.
- **Muted Ash Graphite (`#979CA8`):** Metadata, citations, and quiet navigation items.
- **Burnished Amber Gold (`#D8A24A`):** Night-mode primary accent—replaces Academic Navy for active terms, Core Intuition rules, active medallions, and primary buttons so text maintains comfortable warm contrast.
- **Soft Terracotta (`#D46B58`):** Night-mode dialectical critique, opposing dashed arcs, and boundary callouts.
- **Slate Hairline (`#2E3340`):** Subtle `1px` dark dividers (`#3E4556` strong).

*(Optional secondary studio themes preserved in Settings: Oxford Study `#0D1916` and Architectural Blueprint `#0A192F`.)*

## 3. Typography Rules
- **Editorial Serif (`Newsreader`, `Noto Serif SC`, `Songti SC`, `Georgia`, serif):** Reserved for Socratic questions, main titles (`24px–30px`, medium weight `500–600`, tight `-0.015em` tracking), philosophical answer prose (`17px–18px`, generous `1.8` line-height for effortless deep reading), primary source blockquotes (italicized where appropriate), and constellation thinker names.
- **Crisp UI Sans-serif (`DM Sans`, `Microsoft YaHei`, system sans):** Reserved for the 52px navigation bar, left sidebar tree nodes, 4 quick-mode pills, 3 Socratic follow-up buttons, metadata labels (`12px–14px`), and right-hand Concept Card sections.
- **Technical Monospace (`JetBrains Mono`, `Consolas`, monospace):** Used strictly for historical publication years (`前380`, `1748`, `1962`), week/day codes (`W01-D2`), concept card IDs (`C-001`), and zoom readouts.
- **Reading Measure:** Central philosophical prose is strictly bounded to a `720px` maximum reading width (`~38–42` CJK characters per line) to replicate fine book typography.

## 4. Component Stylings
- **Buttons:**
  - *Primary Academic Actions:* Subtly rounded (`8px–10px`), solid Academic Navy (`#2C4A6E`) in Day / Amber Gold (`#D8A24A`) in Night with crisp inverse text, zero glow, and a subtle active scale feedback.
  - *Socratic Follow-up & Secondary Controls:* Quiet parchment/cream surfaces with `1px` warm hairline borders (`#E2DDD5`), shifting gently to pressed linen on hover.
  - *Quick-Mode & Filter Pills:* Fully pill-shaped (`9999px`) compact chips (`概念辨析`, `思想实验`, `流派交锋`, `原典精读`) directly crowning the floating composer.
- **Cards & Containers:**
  - *Socratic Answer Card:* Pure Cream Sheet (`#FFFFFF` / dark `#1E2128`), gently rounded (`12px`), bounded by a `1px` warm hairline with no heavy drop shadow. Houses four vertical zones: Core Intuition left-rule callout, serif prose with inline clickable terms, left-ruled primary citation blockquote, and a smooth CSS-grid collapsible "反方视角 / 历史批评" accordion with a `4px` Terracotta left accent.
  - *Inline Highlighted Philosophical Terms:* Soft Academic Navy tint fill with a delicate bottom rule; when clicked and active in the right Concept Card sidebar, converts cleanly to a solid Academic Navy pill (`#2C4A6E` with white ink; `#D8A24A` with deep slate ink at night).
  - *Constellation Medallions:* Clean circular discs (`#FFFFFF` fill, `1px` warm border) displaying the thinker's publication year inside and serif name beneath. Selected medallions invert to solid Academic Navy (`#2C4A6E` / Night `#D8A24A`) with a subtle translucent outer halo ring.
- **Inputs & Floating Composer:**
  - Docked at the bottom center of the reading column (`max-w-[720px]`), styled as a pure cream rounded container (`14px`) with a `1px` hairline border that transitions to Academic Navy on focus and carries only a whisper-soft `0 4px 18px rgba(34, 32, 30, 0.05)` lift. The scrolling stream above maintains generous bottom clearance (`176px`) so the composer never occludes citations or follow-up buttons.

## 5. Layout Principles
- **Top Minimalist Bar (`52px` height):** Anchored full-width with a `1px` bottom hairline. Left cluster holds the sidebar collapse toggle, `Agora · 雅典广场` home link, and compact week/panorama scope selector; center cluster shows the current topic title beside 4 uncluttered route links (`广场思辨` / `星图` / `时间轴` / `辩论树`); right cluster provides the `专注模式` pill, instant `日/夜模式` icon toggle, and compact studio utilities (`巡游`, `寻路`, `卡片`, `设置`).
- **Three-Pane Socratic Workspace (`/`):**
  1. *Collapsible Left Sidebar (`272px`, Soft Parchment `#F3EFE6`):* Upper half hosts `探索历史 & 12周学习树` (flagship "自由意志与决定论" thread + 4 Volumes × 12 Weeks curriculum with daily progress pips and view links); lower half hosts `当前对话的逻辑脉络树` with an indented vertical hairline timeline.
  2. *Central Reading Column (`flex-1`, Warm Ivory `#F9F7F2`):* Centers a `720px` editorial flow with generous horizontal margins (`px-6`) and sticky bottom composer.
  3. *Slide-Out Right Concept Card Sidebar (`320px`, Pure Cream `#FFFFFF`):* Collapsed by default to maximize tranquil reading whitespace; smoothly slides open whenever the reader clicks any highlighted term in the prose, displaying concise definition, core philosophers (clickable to fly to the Star Map), hidden premise/boundary alert, and clickable related concept tags.
- **Focus Mode (`专注模式`):** Collapses both sidebars simultaneously in one click, centering the `720px` editorial essay (or full-bleed Constellation canvas) for pure distraction-free contemplation.
