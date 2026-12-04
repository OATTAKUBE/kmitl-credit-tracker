# 01: Pearl White & Red Theme Foundation, App Shell, and Landing Upload Screen

**What to build:** Transition the application's global styling, root document, top navigation shell, footer, and landing PDF upload screen to a clean, light-only **Pearl White & Red** theme (ADR-0003). Students landing on the app see a warm pearl background (`#FAF9F7`), pure white cards (`#FFFFFF`) with delicate pearl borders (`#EAE6E1`), rich charcoal ink (`#18181B`), and Crimson Red (`#DC2626`) primary brand accents with tabular numerals for all numeric readouts. The sticky header displays the brand identity, active **Curriculum** badge, curriculum switcher dropdown, and reset button (when audit data is loaded). The landing upload screen presents a clean drag-and-drop / click-to-upload PDF dropzone with loading and high-contrast error states, with zero demo data buttons.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] Root document and global stylesheet switch cleanly to light-only color scheme with Pearl White canvas (`#FAF9F7`), pure white card surface (`#FFFFFF`), pearl hairline borders (`#EAE6E1`), charcoal typography (`#18181B`), Crimson Red accent (`#DC2626`), and tabular numerals support.
- [x] Top navigation bar renders cleanly in light Pearl White styling with brand mark, active **Curriculum** badge, accessible **Curriculum** selector dropdown, and reset button when transcript data is loaded.
- [x] Footer displays the 100% client-side privacy notice in light styling with clear WCAG AA text contrast.
- [x] Landing Upload screen supports drag-and-drop and click PDF selection, displays clear processing and high-contrast error states, and contains no demo/sample transcript loader button.
- [x] Code adheres strictly to MVC separation and all `good-*` standards (`good-typescript`, `good-react`, `good-tailwind`, `good-css`, `good-html`) defined in `AGENTS.md`.
- [x] Existing and updated Upload/Shell tests pass and production build succeeds with zero TypeScript errors.

## Comments

- Implemented Pearl White & Red theme foundation in `projects/credit-tracker/index.html` and `projects/credit-tracker/src/index.css` (`color-scheme: light`, CSS custom properties for Pearl White & Crimson tokens, `.tabular-nums-readout`, and `prefers-reduced-motion` support).
- Updated sticky translucent Pearl White header, responsive 375px-safe curriculum selector (`cs_2564` / `stat_2564`), conditional Reset button, and light client-side privacy footer in `projects/credit-tracker/src/App.tsx` while preserving existing dashboard component imports/renders until Ticket 05.
- Updated `projects/credit-tracker/src/views/UploadView.tsx` to Pearl White & Red styling with `<h2>` heading hierarchy, `aria-busy`/`aria-disabled`, `role="alert"` error box (`#B91C1C` on `#FEF2F2`), direct drop delegation to `onFileUpload`, and zero demo buttons.
- Iteration 2 fix (`UploadView.tsx`, `App.tsx`, `Views.test.tsx`): Removed `opacity-75` from `dropzoneProcessingClasses` (using full-opacity `#FAF9F7` / `#EAE6E1` with `cursor-wait` and `pointer-events-none`, keeping `cursor-pointer` only on non-processing states so WCAG AA contrast stays `>= 7.35:1`), guarded `handleDragLeave` with `e.currentTarget.contains(e.relatedTarget)` plus `pointer-events-none` on the inner wrapper to prevent child `dragleave` flicker, removed redundant `aria-label` on `#curriculum-select`, and added regression tests in `Views.test.tsx`.
- Verified `npm test -- --run` (10 files, 90/90 tests passing) and `npm run build` (`tsc -b && vite build` exit code 0).
