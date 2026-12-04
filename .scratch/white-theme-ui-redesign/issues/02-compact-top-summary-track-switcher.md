# 02: Compact Top Summary & Alternative Study Track Switcher

**What to build:** Consolidate the top half of the loaded audit dashboard into a single cohesive, low-duplication Pearl White & Red summary zone (ADR-0003). Students see their identity (name, student ID, program, active **Curriculum**), graduation eligibility status (Emerald when eligible, Amber/Crimson when incomplete), overall progress visualization, **Earned Credits**, remaining credits, and cumulative GPA without repeating the same credit ratio three times. Include clickable status shortcut pills (e.g., missing mandatory count and in-progress course count) that invoke callbacks to jump straight to the matching workspace tab, alongside a compact, responsive **Alternative Study Track** selector that handles both 2 tracks (CS 2564) and 3 tracks (Stat 2564) with zero text cramping.

**Blocked by:** 01: Pearl White & Red Theme Foundation, App Shell, and Landing Upload Screen

**Status:** resolved

- [x] Student identity, graduation eligibility state, overall **Earned Credits** progress, remaining credits, and cumulative GPA are presented cleanly in Pearl White & Red styling with zero redundant credit-ratio displays.
- [x] Graduation eligible state uses crisp Emerald semantics distinct from the Crimson Red brand accent; incomplete state shows remaining credits and clickable status shortcut pills for **Missing Mandatory Courses** and **In-Progress Courses**.
- [x] **Alternative Study Track** selector uses accessible `radiogroup`/`radio` semantics with clear Crimson Red active styling and focus rings, rendering both CS 2564 (2 tracks) and Stat 2564 (3 tracks) without vertical word-cramping on desktop or mobile.
- [x] Clicking a status shortcut pill triggers the provided tab-navigation callback cleanly.
- [x] Code adheres strictly to pure presentational MVC View standards and `good-*` skills (`good-typescript`, `good-react`, `good-tailwind`, `good-html`) defined in `AGENTS.md`.
- [x] Component unit tests cover eligible/incomplete summary states, shortcut pill interactions, and 2-track / 3-track switching, with all tests and production build green.

## Comments

- Consolidated `StudentSummaryView.tsx` into the Pearl White & Red design system (`#FFFFFF` card on `#FAF9F7`, `#EAE6E1` border, `#DC2626`/`#B91C1C`/`#FEF2F2`/`#FECACA` Crimson accents, `#047857` on `#ECFDF5` Emerald eligible status, `#B45309` on `#FFFBEB` Amber incomplete/remaining indicators, `tabular-nums` on credits/percentages/GPA/student ID) with single `{totalEarned} / {totalRequired}` Earned Credits readout, backward-compatible optional M5 props (`isEligible`, `missingCount`, `inProgressCount`, `currentPath`, `curriculumId`, `onSelectPath`, `onNavigateTab`), and clickable status shortcut pills.
- Restyled `GraduationBannerView.tsx` to Pearl White & Red light mode with WCAG AA contrast while keeping backward compatibility for M1 `App.tsx` and `Views.test.tsx`.
- Redesigned `PathSelectorView.tsx` with Pearl White & Red `role="radiogroup"`/`role="radio"` controls, keyboard Arrow navigation, responsive `stack` (default) and `grid` (`md:grid-cols-2` / `md:grid-cols-3`) layouts, unwrapped Thai/English labels & course codes, and defensive `effectivePath` fallback.
- Updated `useCreditTrackerController.ts` to normalize invalid tracks (e.g., `overseas_training` -> `'special_problem'` on `stat_2564` -> `cs_2564` switch and cache restoration) without modifying `src/models/**`.
- Added unit tests in `TopSummaryAndPathView.test.tsx` (9 tests) and `useCreditTrackerController.test.ts` (+3 tests, 11 total); `npx tsc -b --noEmit` and targeted Vitest suite passed (10 files, 96 tests).
