# CanMerge Website — Frontend Tasks

Split from `CanMerge-Website-Dev-Spec.md` (**v1.1**, 18 Dec 2026). Section numbers (§) point back to the spec.
Backend counterpart: `BACKEND-TASKS.md`.

**Boundary rule:** the frontend owns everything rendered in the browser plus pure client-side logic (the eligibility engine and tool calculators). Pages read data only through `lib/data/`, which now queries Payload. Browser calls to the backend all go through `lib/api.ts`.

Legend:
- `[x]` done
- `[~]` done with a noted deviation
- `[ ]` open

---

## F0. Project setup

- [x] Next.js 16 App Router, TypeScript, RSC. Tailwind v4 with CSS-variable tokens (§4.1)
- [~] shadcn/ui: the registry was unreachable, so native HTML is used instead (`<details>`, `<dialog>`, radios, custom ARIA tabs)
- [~] i18n: native Next dictionaries in place of next-intl. `en` only for now; F9 is deferred
- [x] Fonts via `next/font`; type scale and breakpoints (§4.2–4.3)
- [x] Data layer `lib/data/` (Payload-backed; fixtures kept as seed and test data)
- [ ] Storybook (deferred by choice)
- [x] Lint, typecheck, Vitest and Playwright

## F1. Global layout (§5)

- [x] Header + mega-menu, LicenceStrip, StickyMobileBar, WhatsAppButton, Footer (hours in ET, computed ©)
- [x] ConsentBanner: Accept, Reject and Preferences with equal weight; nothing non-essential runs before consent (C12)
- [x] `LastUpdated`, `OfficialSources`, `Disclaimer`, the "under review" banner (C7) and the program status banner
- [x] Skip link, landmarks, visible focus

## F2. Shared components (§4.4)

- [x] Hero, GoalPicker, ScriptCycler, RouteCard, ProofStrip, DrawCards, DrawHistoryChart, GoalTiles, Stepper
- [x] PackageCards/Table (C8), ComparisonTable, ProgramTabs, AtAGlanceCard, Eligibility/DocumentChecklist (print to PDF)
- [x] ConsultantCard/Profile (C6), StoryCard/ReviewsWidget (C3: `consentOnFile` + `consentDate` + `consentRecordRef`), FAQAccordion (FAQPage JSON-LD)
- [x] ToolShell, QuizStep, ProgressBar

## F3. Marketing pages, P1 (§6)

- [x] Home, 7 goal hubs, program template (top 10 with full content), pricing, team + profiles, about, stories, FAQ, contact, legal ×6, 404, careers stub
- [x] v1.1: "Please don't send documents through this website" on contact and booking; no portal or upload promises anywhere

## F4. Eligibility check (§6.2, §7)

- [x] `lib/eligibility/` (CRS, CLB, pathways, improvements, draws): 100% lines, ≥95% branches; 20 hand-computed fixture profiles
- [ ] `VERIFY`: an RCIC cross-checks the 20 profiles in IRCC's own CRS tool and signs off the rule tables
- [~] `/check` quiz: NOC code input with a link to the official NOC search, instead of a job-title search
- [x] Result shows the disclaimer above the score, rule-set version and wording limited to likely/possible/unlikely
- [x] Save & contact calls the live `POST /api/check` (the server recalculates the result)
- [x] Hand-off to `/book?result=`

## F5. Booking UI (§6.6, §8) — rework for Calendly next milestone

- [x] Current stepper: topic → consultant (RCICs only) → time (visitor + Toronto TZ) → details + **short case summary (text only)** + agreement checkbox → price, tax and credit before Pay → confirmation
- [ ] Replace the time step with the Calendly embed; payment uses Calendly's own Stripe step (§8.1 fallback)

## F6. Tools (§9)

- [x] `/tools` plus five tools; `lib/tools` at 100% branch coverage; `noindex` on `?r=` result URLs; WebApplication JSON-LD
- [x] "Email me this result" calls the live `POST /api/email-result`
- [ ] `VERIFY`: an RCIC signs off the funds, residency and citizenship rules (trip-day counting is an assumption)

## F7. Updates & guides

- [x] `/updates` (latest draw, chart, alerts sign-up calling the live `POST /api/alerts`), `/updates/[slug]`, `/guides`, `/guides/[slug]` (Article JSON-LD)

## F8. Client portal — **out of scope (§10)**

- Removed in v1.1. Do not rebuild until CanMerge confirms in writing and the build-vs-buy decision is made.

## F9. Languages (Phase 7) — deferred

- [ ] `pa`, `hi`, `gu` messages, `hreflang`, script fonts

## F10. Cross-cutting quality

- [x] Disclaimers; the banned-phrase check covers code, i18n and **CMS content** (C1)
- [x] SEO: metadata, canonical URLs, sitemap, robots (`/admin` and `/api` disallowed), JSON-LD; 301 redirect map
- [x] Accessibility: axe has 0 serious/critical issues on every page type at 375 and 1280 px
- [x] Analytics events behind a consent gate
- [ ] Lighthouse CI (Perf ≥90, A11y 100, SEO 100) and a full production-build e2e run in CI
- [ ] Manual pass: keyboard only, screen reader, reduced motion

## Waiting on client — `TODO(CanMerge)` (§17)

Logo SVG and brand red, consultant data and photos, packages and prices, consult price, length and credit window, stories with consent, office photos, hours and contact numbers, legal text, the HST answer.
