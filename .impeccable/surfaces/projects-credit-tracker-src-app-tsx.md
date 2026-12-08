---
version: 1
slug: "projects-credit-tracker-src-app-tsx"
primary_target: "projects/credit-tracker/src/App.tsx"
related_targets: []
---

# Surface Brief — KMITL Credit Tracker Workspace

- **Scope:** `projects/credit-tracker/src/App.tsx` and all workspace views (`UploadView`, `StudentSummaryView`, `PathSelectorView`, `AuditWorkspaceTabsView`, `CategoryGridView`, `CategoryCardView`, `MissingCoursesView`, `InProgressView`, `PrerequisiteBannerView`, `GraduationBannerView`)
- **Visitor Mode:** Operate (graduation credit audit workspace for KMITL Faculty of Science students)
- **User Preferences:** Low-glare, comfortable light theme for prolonged reading; move away from stark white + harsh bright crimson red; preserve all CS 2564 and STAT 2565 calculation logic, local browser-only privacy, and clear status semantics.

## Direction contract

- **THESIS:** Replace glare-heavy sterile white and bright alarm-red cards with calm unbleached oat-paper surfaces and botanical sage highlights, compressing the top summary into a balanced two-column academic notebook so credit breakdowns and course auditing sit immediately inside the first viewport. Refuses high-glare white SaaS card stacks and dark slate dashboards.
- **OWN-WORLD:** Soft Oat Paper (`#F5F2EB`) ground, recessed oat inset (`#EFECE3`), warm cream cards (`#FCFBF7`), warm sand hairline borders (`#E2DDD0`), warm charcoal ink (`#23211C`), Botanical Sage primary actions (`#2D6A4F` / tint `#EAF2ED`), Deep Moss passed state (`#1E6B52` on `#E8F3EC`), Honey Ochre in-progress (`#8F5407` on `#FBF3DF`), and muted Terracotta missing/error (`#9E382E` on `#FAEDEB`).
- **STORY:** A KMITL student reads earned, in-progress, total studied, and remaining credits at a glance without eye fatigue, toggles tracks cleanly beside their summary, and audits major groups, missing courses, and active-semester courses like a calm academic field ledger.
- **FIRST VIEWPORT:** Compact 60px warm cream header (`curriculum selector`, `reset`) above a two-column Notebook Hero (`StudentSummaryView` left: student badge, graduation status, proportional Credit Horizon Bar pairing Earned Sage + In-Progress Ochre, 4 tabular credit/GPA tiles, quick-jump pills + circular gauge; right: integrated Alternative Study Track selector), immediately followed by the 3-tab audit workspace (`โครงสร้างหมวดวิชา`, `วิชาบังคับที่ยังขาด`, `กำลังเรียนเทอมนี้`).
- **FORM:** Candidate 1 (`Soft Oat Paper & Botanical Sage` — IMPECCABLE'S PICK), seed:3e77432b5af0fb2f.
- **FINISH:** unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
