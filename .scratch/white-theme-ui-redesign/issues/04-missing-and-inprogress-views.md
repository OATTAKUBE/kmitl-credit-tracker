# 04: Pearl White Missing Mandatory & In-Progress Course Views

**What to build:** Redesign the **Missing Mandatory Courses** view and the **In-Progress Courses** view for the Pearl White & Red theme (ADR-0003) so students can effortlessly scan what required courses remain and what credits are pending in the current semester. Missing mandatory items display dynamic curriculum-specific category labels (never hardcoded to Computer Science), course code, Thai/English titles, credits, recommended year/semester, and a distinct Amber `กำลังศึกษาเทอมนี้` badge when currently enrolled, plus an encouraging Emerald empty state when all mandatory courses are passed. In-progress items display total pending course count and credits, semester tags, and a clean empty state when no courses are currently enrolled.

**Blocked by:** 01: Pearl White & Red Theme Foundation, App Shell, and Landing Upload Screen

**Status:** resolved

- [x] **Missing Mandatory Courses** view renders in Pearl White & Red styling with crisp borders, readable Thai/English hierarchy, accurate dynamic category labels for both CS 2564 and Stat 2564, and an Amber `กำลังศึกษาเทอมนี้` indicator for courses currently in progress.
- [x] **Missing Mandatory Courses** displays a clean Emerald completion empty state when zero mandatory courses remain.
- [x] **In-Progress Courses** view renders in Pearl White & Red styling with Amber pending-credit summary badge, semester metadata, credit weights, and a clean light empty state when no courses are in progress.
- [x] Both views are clean, responsive, scannable on mobile and desktop viewports, and meet WCAG AA contrast requirements on white surfaces.
- [x] Code adheres strictly to pure presentational MVC View rules and `good-*` standards (`good-typescript`, `good-react`, `good-tailwind`, `good-html`) defined in `AGENTS.md`.
- [x] View component tests verify dynamic category labels, in-progress badges, empty states, and credit totals, with all tests and production build green.

## Comments

- **Redesigned `MissingCoursesView.tsx`:** Applied Pearl White & Red theme (`#FFFFFF` card, `#EAE6E1` borders, `#18181B`/`#52525B`/`#71717A` ink, `#B91C1C` on `#FEF2F2` crimson course code badges, `#B45309` on `#FFFBEB` Amber `ขาดอีก N วิชา` and `กำลังศึกษาเทอมนี้` badges, `#047857` on `#ECFDF5` Emerald completion badge & empty state). Replaced incomplete switch fallback with complete `DEFAULT_CATEGORY_LABELS` covering all 12 `CategoryId`s across `cs_2564` and `stat_2564` (including `stat_core`, `stat_mandatory`, `ge_science`, and legacy `stat_track`), added normalized `inProgressCourseCodes` matching (`trim().toUpperCase()`), removed `font-mono` from `titleEN` for clean wrapping, added `tabular-nums`, semantic `<section aria-labelledby>` / `<h2>` / `<h3>` / `<ul>` / `<li>`, `aria-hidden="true"` on decorative icons, and responsive `min-w-0` / `break-words` / `shrink-0` guards.
- **Redesigned `InProgressView.tsx`:** Applied Pearl White & Red + WCAG AA Amber styling (`#B45309` on `#FFFBEB` summary count/credit badge, course code chip, and `กำลังศึกษา` pill), conditional `semester` pill, clean light `#FAF9F7` empty state, unique `${course.code}-${course.semester}-${idx}` keys, semantic `<section aria-labelledby>` / `<h2>` / `<ul>` / `<li>`, `tabular-nums`, and mobile/desktop responsive wrapping.
- **Added `MissingAndInProgressView.test.tsx`:** 9 unit tests covering populated CS 2564 & Stat 2564 rendering, dynamic & fallback `categoryLabels` for all 12 `CategoryId`s, omitted `yearSem` & `semester`, normalized `inProgressCourseCodes` matching, duplicate course codes across semesters, total credits calculation, empty states, semantic landmarks/headings/ARIA, WCAG AA tokens, and absence of legacy dark/orange classes.
- **Verification:** `npx tsc -b --noEmit` exited 0; `npx vitest run src/views/MissingAndInProgressView.test.tsx src/models/ src/test/e2e-transcript.test.ts` passed 7 test files (64/64 tests, 0 failures).
