# 03: Two-Tier Curriculum Hierarchy (3 Major Groups → Curriculum Categories → Counted Courses)

**What to build:** Replace the flat 8/9-card category grid with the progressive-disclosure curriculum hierarchy defined in ADR-0001, styled in the Pearl White & Red theme. At Level 1, aggregate **Curriculum Categories** into the **3 Major Groups** (`หมวดวิชาศึกษาทั่วไป`, `หมวดวิชาเฉพาะ`, `หมวดวิชาเลือกเสรี`) and display selectable Major Group summary cards showing group-level earned credits, required credits, in-progress credits (when > 0), and completion status. Selecting a Major Group filters Level 2 below to display only the **Curriculum Categories** belonging to that group (with an option to view all categories at once), adapting dynamically between CS 2564 (8 categories) and Stat 2564 (9 categories). At Level 3, each Pearl White category card expands to list all counted courses (code, title, semester, Emerald grade badge, credits), including **Elective Overflow** courses in `หมวดวิชาเลือกเสรี`.

**Blocked by:** 01: Pearl White & Red Theme Foundation, App Shell, and Landing Upload Screen

**Status:** resolved

- [x] **Curriculum Categories** are aggregated accurately by `groupTH` into the **3 Major Groups** (`หมวดวิชาศึกษาทั่วไป`, `หมวดวิชาเฉพาะ`, `หมวดวิชาเลือกเสรี`) with exact group earned, required, and in-progress credit totals without modifying underlying graduation calculation rules.
- [x] Clicking any of the **3 Major Group** summary cards filters the visible **Curriculum Categories** below to that group; an "All" option displays every category across all 3 groups.
- [x] Works dynamically for both **CS 2564** (8 categories: 3 GE, 4 Major, 1 Free Elective) and **Stat 2564** (9 categories: 4 GE, 4 Major, 1 Free Elective).
- [x] Each Pearl White **Curriculum Category** card displays progress bars (Emerald when met, Crimson Red while in progress, Amber for pending in-progress credits), completion badge, and an accessible expand/collapse toggle showing counted courses, grades, semesters, and credits (including **Elective Overflow**).
- [x] Code adheres strictly to MVC separation and `good-*` standards (`good-typescript`, `good-react`, `good-tailwind`, `good-html`) defined in `AGENTS.md`.
- [x] Unit and behavior tests verify Major Group aggregation, group filtering for CS 2564 and Stat 2564, and category course expansion/collapse, with all tests and build passing.

## Comments

- **2026-12-04T10:31:00Z (M3 Implementation):**
  - Added pure view-model helper `projects/credit-tracker/src/views/curriculumHierarchy.ts` (`aggregateMajorGroups`, `filterCategoriesByGroup`, `isElectiveOverflowCourse`, `CATEGORY_GROUP_FALLBACK`, `CANONICAL_CATEGORY_ORDER`) with zero React/DOM imports and zero changes to `models/`.
  - Updated `CategoryGridView.tsx` with Level 1 selectable 3 Major Group summary cards (`1. หมวดวิชาศึกษาทั่วไป`, `2. หมวดวิชาเฉพาะ`, `3. หมวดวิชาเลือกเสรี`), `"ดูทั้งหมด"` filter (`aria-pressed`), and dynamic filtering for CS 2564 (8 categories) and Stat 2564 (9 categories).
  - Updated `CategoryCardView.tsx` to Pearl White & Red + WCAG AA 700-weight tints, capped progress bars (`0..100%`), separated completed vs in-progress course badges (`กำลังเรียน`, eliminating blank Emerald pills), and `โอนส่วนเกิน` tags on Elective Overflow courses inside `free_elective`.
  - Updated `CategoryCardView.test.tsx` (10 tests) and added `CategoryGridView.test.tsx` (10 tests). Verified `npx tsc -b --noEmit` (exit 0), targeted Vitest suites + model/E2E baseline (8 files / 75 tests passed), frozen `Views.test.tsx` (17 tests passed), and `impeccable detect` (0 findings).
