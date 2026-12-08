# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary users:** Undergraduate students in the Faculty of Science, KMITL (King Mongkut's Institute of Technology Ladkrabang) enrolled in:
  - **B.Sc. Computer Science (Curriculum 2564 / `cs_2564`, 135 credits)**
  - **B.Sc. Applied Statistics and Data Analytics (Curriculum 2565 / `stat_2565`, 127 credits, entry cohort 2567+)**
- **Secondary audience:** Technical reviewers and recruiters evaluating this repository as a personal software engineering portfolio piece.
- **Situation & job:** Checking accumulated earned credits, category/major-group progress, missing mandatory courses, elective overflow, and graduation eligibility from an unofficial KMITL PDF transcript before course registration or advisor check-ins.

## Product Purpose

KMITL Credit Tracker enables students to audit their own academic progress accurately in seconds directly in the browser from an official KMITL Registrar Unofficial Transcript PDF, eliminating manual credit tallying mistakes and surfacing remaining mandatory courses, track options, and prerequisite advisories clearly.

## Positioning

A student-built, zero-backend graduation audit tool tailored specifically to KMITL Faculty of Science curricula (`CS 2564` and `STAT 2565`), running **100% client-side in the browser** with no file uploads, accounts, or server storage—explicitly positioned as an unofficial preliminary checking aid rather than an official KMITL Registrar system.

## Operating Context

- **Input artifact:** KMITL Unofficial Transcript PDF downloaded from the university registration portal (both single-column and two-column layouts, multi-line wrapped course titles, `S/U/F/W` and letter grades, and in-progress courses without grades).
- **Workflow:** Upload PDF → auto-detect curriculum (`cs_2564` vs `stat_2565`) and alternative study track → inspect 3 Major Groups / sub-categories / counted courses, Missing Mandatory Courses, and In-Progress Courses → toggle Alternative Study Tracks to compare remaining requirements.
- **Devices & persistence:** Used on desktop and mobile web browsers; latest parsed session is cached locally in browser `localStorage` (`kmitl_credit_tracker_v1`) with a one-click reset.

## Capabilities and Constraints

- **100% Client-Side Privacy Constraint:** All PDF text extraction (`pdfjs-dist`), parsing, and credit auditing run locally in the browser; student transcript data and PII must never leave the device or be committed to the repository.
- **Strict Curriculum Scope (Current):** Focuses exclusively on `CS 2564` (135 credits, 8 categories, 2 tracks) and `STAT 2565` (127 credits, 9 categories, 3 tracks) for maximum accuracy rather than loosely supporting unverified curricula.
- **Domain Rules Preserved:**
  - Strict 3-tier curriculum hierarchy (`Major Groups` → `Curriculum Categories` → `Enrolled Courses` per `ADR-0001`).
  - Segmented 3-tab audit workspace (`ADR-0002`).
  - Course code alias resolution (`90642999`, `90641007`, `96641007`, `05406174`, `05506009`, `05506018`, etc.).
  - `Elective Overflow` into Free Electives, `GE Cascading Overflow` (`1.3 → 1.2 → 1.4 → free_elective`) for `stat_2565`, `Core Choice Group` (1-of-3 science courses in `stat_core`), and non-blocking `Advisory Prerequisite Check` (Academic Council Resolution 2/2567).
- **Language:** Thai primary UI copy paired with official English/Thai course titles matching KMITL transcripts.

## Brand Commitments

- **Product name:** KMITL Credit Tracker
- **Binding visual constraint (`ADR-0005`, superseding `ADR-0003` palette):** Personal project identity using a glare-free, light-only **Soft Oat Paper & Botanical Sage** aesthetic (`#F5F2EB` warm oat canvas, `#FCFBF7` warm cream cards, `#23211C` charcoal ink, `#2D6A4F` botanical sage primary accent, `#1E6B52` deep moss passed, `#8F5407` honey ochre in-progress, `#9E382E` muted terracotta missing/error); explicitly avoids KMITL's institutional orange palette, harsh bright white/crimson glare, and dark-mode slate/indigo defaults.

## Evidence on Hand

- Working React + TypeScript + Vite production codebase under `projects/credit-tracker/` with 14 passing test suites (151 automated tests) covering parser, two-column PDF extraction, curriculum rules, storage migration, views, and full app integration.
- Domain glossary (`CONTEXT.md`) and Architecture Decision Records (`docs/adr/0001`–`0004`).
- No fabricated student testimonials, institutional endorsements, or registrar API integrations exist and none may be invented.

## Product Principles

1. **Privacy by Architecture:** Transcript parsing and auditing stay 100% local in the browser—zero network transmission, zero server persistence.
2. **Curriculum Fidelity Over Breadth:** Model exact KMITL Faculty of Science rules (aliases, cascading GE overflow, core choice groups, tracks) accurately for supported programs rather than guessing across unsupported ones.
3. **Calm Clarity Under Academic Stakes:** Present dense credit structures through progressive disclosure and unmistakable semantic separation (pass, in-progress, missing, advisory warning) without punitive miscounts.
4. **Portfolio-Grade Engineering Discipline:** Maintain strict MVC separation, strict TypeScript domain contracts, and high-seam automated verification without storing real student PII in the repo.

## Accessibility & Inclusion

- Semantic HTML landmarks, WAI-ARIA tabs and radiogroup keyboard navigation, visible keyboard focus rings, WCAG AA text/badge contrast on light surfaces, `tabular-nums` alignment for course codes/credits, and `prefers-reduced-motion` support.
