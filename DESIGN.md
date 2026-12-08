---
name: KMITL Credit Tracker
description: Light-only Soft Oat Paper & Botanical Sage graduation credit audit workspace for KMITL Faculty of Science students.
colors:
  primary: "#2D6A4F"
  primary-hover: "#21513C"
  primary-text: "#1E563F"
  primary-tint: "#EAF2ED"
  primary-tint-hover: "#DCECE2"
  primary-border: "#B8D4C3"
  oat-canvas: "#F5F2EB"
  cream-surface: "#FCFBF7"
  oat-inset: "#EFECE3"
  sand-border: "#E2DDD0"
  sand-border-strong: "#CFC8B8"
  ink-primary: "#23211C"
  ink-secondary: "#575248"
  ink-muted: "#6C665A"
  moss: "#257A5E"
  moss-text: "#1E6B52"
  moss-tint: "#E8F3EC"
  moss-tint-hover: "#D7EBDF"
  moss-border: "#B4D6C2"
  ochre: "#C47F17"
  ochre-text: "#8F5407"
  ochre-tint: "#FBF3DF"
  ochre-tint-hover: "#F5E7C4"
  ochre-border: "#E8D19A"
  terracotta: "#B44237"
  terracotta-text: "#9E382E"
  terracotta-tint: "#FAEDEB"
  terracotta-tint-hover: "#F5DFDC"
  terracotta-border: "#E5BEB9"
typography:
  display:
    fontFamily: "'Noto Sans Thai', 'Sarabun', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "'Noto Sans Thai', 'Sarabun', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.35
    letterSpacing: "-0.015em"
  title:
    fontFamily: "'Noto Sans Thai', 'Sarabun', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.4
  body:
    fontFamily: "'Noto Sans Thai', 'Sarabun', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "'Noto Sans Thai', 'Sarabun', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "0.01em"
rounded:
  md: "10px"
  lg: "12px"
  xl: "16px"
  2xl: "24px"
  full: "9999px"
spacing:
  xs: "6px"
  sm: "10px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.cream-surface}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "10px 14px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.cream-surface}"
  button-secondary:
    backgroundColor: "{colors.cream-surface}"
    textColor: "{colors.ink-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "8px 14px"
  card-shell:
    backgroundColor: "{colors.cream-surface}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.2xl}"
    padding: "24px"
  metric-inset:
    backgroundColor: "{colors.oat-inset}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.xl}"
    padding: "12px"
  tab-active:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.cream-surface}"
    typography: "{typography.title}"
    rounded: "{rounded.lg}"
    padding: "10px 14px"
  chip-passed:
    backgroundColor: "{colors.moss-tint}"
    textColor: "{colors.moss-text}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "2px 10px"
  chip-in-progress:
    backgroundColor: "{colors.ochre-tint}"
    textColor: "{colors.ochre-text}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "2px 10px"
  chip-missing:
    backgroundColor: "{colors.terracotta-tint}"
    textColor: "{colors.terracotta-text}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "2px 10px"
---

# Design System: KMITL Credit Tracker

## Overview

**Creative North Star: "The Calm Academic Field Notebook"**

KMITL Credit Tracker adopts an unbleached, glare-free light visual system inspired by study notebooks and botanical reference sheets designed for sustained reading. Rather than sterile stark-white SaaS surfaces and jarring crimson highlights, the interface rests on Warm Oat Paper backgrounds paired with Soft Cream cards, warm charcoal ink, and calm Botanical Sage controls.

Information hierarchy favors immediate scanability under academic stakes: a two-column Notebook Summary compresses student identity, dual-arc progress gauge, a unified Credit Horizon strip, four tabular metric tiles, and the Alternative Study Track selector into the upper viewport, bringing the 3-tab audit workspace cleanly above the fold.

**Key Characteristics:**
- Glare-free Warm Oat Paper canvas (`oat-canvas`) with Soft Cream elevated containers (`cream-surface`) and recessed Oat Inset panels (`oat-inset`).
- Clear chromatic separation between primary Botanical Sage actions (`primary`), Deep Moss graduation completion (`moss-text`), Honey Ochre in-progress status (`ochre-text`), and Muted Terracotta missing courses/errors (`terracotta-text`).
- Tabular numerals (`tabular-nums`) across all credit counts, ratios, course codes, and percentages for steady vertical alignment.
- Hairline-divided reading lists (`divide-y`) inside Mandatory Missing, In-Progress, and expanded Category Card course lists to prevent nested-card clutter.

## Colors

The palette is strictly light-only, tuned for low eye strain during prolonged course-auditing sessions while passing WCAG AA contrast across every surface and badge.

### Primary
- **Botanical Sage (`primary`):** Primary interactive accent used exclusively for brand identity marks, active workspace tabs, selected track cards, active filter buttons, and progress bar fills.
- **Sage Hover (`primary-hover`):** Deepened forest sage for pointer hover and focus emphasis on primary controls.
- **Sage Tint & Text (`primary-tint`, `primary-tint-hover`, `primary-text`, `primary-border`):** Soft botanical wash for selected track radios, active curriculum pills, and major-group tags.

### Neutral
- **Oat Canvas (`oat-canvas`):** Document ground chosen intentionally by user preference to eliminate pure-white glare (intentional exception documented in `ADR-0005` against automated `cream-palette` warnings).
- **Cream Surface (`cream-surface`):** Primary card, sticky header bar, tab panel sheet, and reading-list sheet background.
- **Oat Inset (`oat-inset`):** Recessed container fill for top summary metric tiles, segmented tablist tracks, and dropdown controls.
- **Sand Borders (`sand-border`, `sand-border-strong`):** Subtle 1px hairline borders defining containers, rows, and focus transitions.
- **Charcoal & Warm Stone Inks (`ink-primary`, `ink-secondary`, `ink-muted`):** High-readability warm neutral inks without pure-black halation.

### Named Rules
**The Unmistakable State Separation Rule.** Never borrow Botanical Sage (`primary`) for missing-course alerts or Honey Ochre for primary navigation. Passed uses Deep Moss (`moss-text` on `moss-tint`), active semester work uses Honey Ochre (`ochre-text` on `ochre-tint`), and unpassed/error items use Muted Terracotta (`terracotta-text` on `terracotta-tint`), always paired with explicit `lucide-react` icons and Thai labels.

## Typography

**Display & UI Font:** `'Noto Sans Thai'`, `'Sarabun'`, falling back to local `system-ui` sans fonts (zero external font CDN requests to preserve 100% offline/client-side privacy).
**Mono / Code Accent:** Platform monospace stack with `font-variant-numeric: tabular-nums` exclusively on KMITL course codes (`05506232`), student IDs, and numerical credit columns.

**Character:** Calm, legible academic Thai-English typography with modest scale ratios suitable for an Operate-mode workspace rather than oversized marketing display headings.

### Hierarchy
- **Display** (`700`, `1.5rem`, `line-height: 1.25`, `letter-spacing: -0.02em`): Student full name inside the Notebook Summary hero.
- **Headline** (`700`, `1.125rem`, `line-height: 1.35`, `letter-spacing: -0.015em`): Workspace section headers and upload dropzone primary instruction.
- **Title** (`600`, `1rem`, `line-height: 1.4`): Category card Thai headings and segmented workspace tab labels.
- **Body** (`400`, `0.875rem`, `line-height: 1.6`): Descriptive explanations, English course titles, and upload guide steps, kept under `65–75ch` on prose blocks.
- **Label** (`600`, `0.75rem`, `line-height: 1.35`): Status badges, credit units (`นก.`), and tabular metric headers.

### Named Rules
**The Tabular Alignment Rule.** Every credit count, GPA readout, percentage, and 8-digit KMITL course code applies `tabular-nums` so numbers align vertically when switching tracks or curricula live.

## Layout

Desktop uses a centered `1280px` (`max-w-7xl`) container with `16px–32px` horizontal gutters and compact `24px` vertical section spacing (`space-y-6`). The top summary splits into a `12`-column asymmetric Notebook Hero (`8` columns for student identity, dual-arc progress gauge, Credit Horizon strip, 4-up metric tiles, and quick-jump pills; `4` columns separated by a vertical hairline border for the Alternative Study Track selector). Below it, the 3-tab audit workspace switches cleanly between a 3-column Major Group strip + 3-column sub-category card grid and single-column hairline-divided course lists.

## Elevation & Depth

Depth is achieved primarily through **warm tonal layering** (`oat-canvas` -> `cream-surface` -> `oat-inset`) anchored by 1px hairline borders (`sand-border`), paired only with ambient low shadows (`shadow-xs` / `shadow-sm`). Dropzone drag-over uses `shadow-md` and `scale-[1.01]` as tactile drop acknowledgment.

### Named Rules
**The Quiet Layering Rule.** Containers rest cleanly with `1px` warm sand borders and minimal shadow; never add decorative colored glow halos or hard offset drop shadows.

## Shapes

Consistent soft rounded corners balance warm approachability with tabular structure: `24px` (`rounded-3xl`) on primary top-level workspace sheets and dropzone shells, `16px` (`rounded-2xl`) on metric tiles, Major Group cards, and sub-category cards, `10px–12px` (`rounded-xl`) on buttons and tab controls, and `9999px` (`rounded-full`) on status chips and progress tracks.

## Components

Controls share unified focus rings (`2px` Botanical Sage with `2px` offset) and crisp `150ms` tactile feedback (`active:scale-[0.98–0.99]`).

### Buttons
- **Shape:** `12px` rounded rectangular pills (`rounded-xl`).
- **Primary (`tab-active`, filter active):** Botanical Sage fill with Soft Cream text (`10px 14px` padding).
- **Hover / Focus:** Transitions border/background over `150ms` to `primary-hover`; keyboard focus displays `2px` Botanical Sage outline ring.
- **Secondary / Ghost:** Soft Cream background with `1px` Sand Border, shifting to `primary-tint` wash on hover.

### Chips
- **Style:** `9999px` pill radius with `1px` matching semantic border (`moss-border`, `ochre-border`, `terracotta-border`, or `primary-border`).
- **State:** Paired strictly with status icons (`CheckCircle2`, `Clock`, `AlertTriangle`, `AlertCircle`, `ArrowRightLeft`) so color is never the sole indicator.

### Cards & Reading Sheets
- **Corner Style:** `24px` on section containers, `16px` on category grid cards and recessed metric tiles.
- **Background:** `cream-surface` cards on `oat-canvas`; `oat-inset` for nested metric cells and tab tracks.
- **Reading Lists:** Single hairline-divided lists (`divide-y`) between course rows in Missing Mandatory, In-Progress, and expanded Category Card drawers.

### Navigation
- **Segmented 3-Tab Rail:** WAI-ARIA `tablist` inside a recessed `oat-inset` container; supports click and `ArrowLeft`/`ArrowRight`/`Home`/`End` navigation, activating `tab-active` Botanical Sage fill.

### Signature Component: Credit Horizon & Dual-Arc Progress Gauge
- Combines a proportional horizontal bar (Earned + In-Progress segments on `oat-inset` track) with a synchronized two-segment SVG progress ring and explicit 4-tile numeric breakdown (`เรียนผ่านแล้ว`, `กำลังเรียนเทอมนี้` with `รวมลงเรียน ... จาก ... นก.`, `หน่วยกิตที่ยังขาด` with post-semester projection, and `GPA`).

## Do's and Don'ts

### Do:
- **Do** keep all text-on-surface combinations at WCAG AA contrast (`>= 4.5:1`) using `ink-primary`, `ink-secondary`, and semantic foreground tokens (`moss-text`, `ochre-text`, `terracotta-text`).
- **Do** preserve `prefers-reduced-motion: reduce` alternatives that remove spatial `transform` movement while retaining `120ms` color/opacity feedback and disabling spinning loaders.
- **Do** pair every status chip and warning with `lucide-react` icons and explicit Thai copy.

### Don't:
- **Don't** reintroduce pure `#FFFFFF` page/card glare, harsh `#DC2626` crimson accents, KMITL institutional orange, or dark-mode `slate-900`/`indigo-` classes (`ADR-0005`).
- **Don't** stack rounded cards inside rounded cards inside course lists (`CategoryCardView`, `MissingCoursesView`, `InProgressView`); use hairline row dividers instead.
- **Don't** load external font stylesheets or transmit student transcript data over the network.
