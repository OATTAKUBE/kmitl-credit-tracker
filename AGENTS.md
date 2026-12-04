## Agent skills

### Issue tracker

Issues and specs live as local markdown files under `.scratch/<feature>/`. See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context layout (`CONTEXT.md` + `docs/adr/` at the repo root). See `docs/agents/domain.md`.

## Coding standards

When writing, refactoring, or reviewing code in this repository, always read and apply the relevant `good-*` skills before editing:

- `good-typescript` — strict typing, discriminated unions, zero `any`, clean domain contracts
- `good-react` — pure presentational Views, clean props, proper hooks/memoization, no business logic in Views (strict MVC)
- `good-tailwind` & `good-css` — consistent design tokens, responsive layout, clean utility composition without hacks
- `good-html` — semantic HTML landmarks, accessible forms/tabs/radiogroups, ARIA attributes, keyboard focus visibility
- `good-git` — clean atomic commits, conventional commit messages, never commit personal PDF/transcript data

