# CanMerge Website — Development Specification

**Version:** 1.1 · **Date:** 18 Dec 2026 · **Owner:** CanMerge Immigration Inc.

> **Scope note (v1.1):** The client portal, client document uploads and any storage of identity documents (passports, police certificates, marriage records) are **out of scope** until the client confirms them. Payload CMS is the only backend: it holds site content, leads, eligibility results and bookings. See Section 10.
**Source documents:** *CanMerge website blueprint* and *CanMerge vs Ask Kubeir competitor analysis*.
**UI references:** yourmargam.com (layout, tools, tone) and askkubeir.com (trust signals, service depth).

---

## 0. How to use this document

- Sections 1–4 set up the project: goals, stack, repo, design system.
- Sections 5–9 specify every page and feature. Build in the order given in **Section 16 (Phases)**.
- Section 13 (Compliance) is **acceptance criteria**, not advice. A page that breaks it is not done.
- Anything marked `TODO(CanMerge)` is content the client must supply (see Section 17).
- Anything marked `VERIFY` must be checked against the linked official source before release. Never hard-code immigration rules, fees or points from memory.

---

## 1. Product goals

| Goal | Metric | Target (90 days after launch) |
| --- | --- | --- |
| Visitors start the eligibility check | Check starts / sessions | ≥ 12% |
| Check results become leads | Completed checks with contact details / starts | ≥ 35% |
| Leads book a paid consultation | Bookings / completed checks | ≥ 8% |
| Mobile visitors act on first screen | Click on primary CTA without scrolling (mobile) | ≥ 6% |
| Speed | Core Web Vitals: LCP, INP, CLS | All "Good" on mobile at p75 |
| Accessibility | Automated axe violations (serious/critical) | 0 |

Positioning line: **"Your path to Canada, planned and priced."** Transparent fixed fees, named licensed consultants, free tools.

---

## 2. Tech stack

| Layer | Choice | Why |
| --- | --- | --- |
| Framework | **Next.js 15+ (App Router), TypeScript, React Server Components** | SSR/SSG for SEO; numbers and content render in HTML (current site's counters show "0" without JS) |
| Styling | **Tailwind CSS** + CSS variables for tokens; **shadcn/ui** (Radix) for accessible primitives | Fast, accessible components |
| CMS + backend | **Payload CMS 3**, installed inside the Next.js app | The only backend. Content (programs, draws, guides, stories), plus leads, eligibility results, bookings and consents as Payload collections. Staff log in to Payload admin |
| Database | **PostgreSQL** (Payload's Postgres adapter), managed host with a **Canada region** (e.g. Neon, Supabase or similar; `VERIFY` region before signing up) | One database for everything; no separate ORM layer |
| Staff auth | **Payload's built-in auth**, roles `admin` / `rcic` / `editor` / `case_support`; 2FA if the plugin is adopted | No public sign-in at launch |
| Media storage | Payload storage adapter to an S3-compatible bucket or Vercel Blob | **Public site images only** (photos, logos, PDFs of checklists). No client documents |
| Payments | **Stripe** Checkout, CAD | Consultation fees only at launch |
| Scheduling | **Cal.com** (hosted) *or* **Calendly** — decide with the client | Consultant calendars, "first available", time zones, reminders. Either works; Cal.com is easier to restyle |
| Email | **Resend** (transactional) + React Email templates | Confirmations, results, reminders |
| WhatsApp | **WhatsApp Business Cloud API** (Meta) via approved templates | Booking confirmations, document reminders, opted-in draw alerts |
| i18n | **next-intl**; locales `en` (default), `pa`, `hi`, `gu` at P2 | Route-based locales (`/pa/...`) |
| Search | Postgres full-text (P1); Algolia/Meilisearch optional later | FAQ and guide search |
| Analytics | **Plausible** or GA4 **only after consent**; PostHog (self-host, EU/CA) for funnels | Measure the funnel in Section 1 |
| Errors/monitoring | Sentry, uptime monitor (Better Stack) | |
| Hosting | **Vercel** for the Next.js + Payload app; database in a Canada region | Simplest hosting for Next.js; no AWS account to manage at launch |
| CI/CD | GitHub Actions: lint, typecheck, unit, e2e, Lighthouse CI, axe | |

---

## 3. Repository structure

```
canmerge/
├─ app/
│  ├─ [locale]/
│  │  ├─ (marketing)/
│  │  │  ├─ page.tsx                       # Home
│  │  │  ├─ check/page.tsx                 # Eligibility check
│  │  │  ├─ [goal]/page.tsx                # Goal hubs: study|work|pr|family|citizenship|refusals|employers
│  │  │  ├─ [goal]/[program]/page.tsx      # Program page template
│  │  │  ├─ pricing/page.tsx
│  │  │  ├─ book/page.tsx
│  │  │  ├─ team/page.tsx
│  │  │  ├─ team/[slug]/page.tsx
│  │  │  ├─ about/page.tsx
│  │  │  ├─ stories/page.tsx
│  │  │  ├─ stories/[slug]/page.tsx
│  │  │  ├─ tools/page.tsx
│  │  │  ├─ tools/[tool]/page.tsx
│  │  │  ├─ updates/page.tsx
│  │  │  ├─ updates/[slug]/page.tsx
│  │  │  ├─ guides/page.tsx
│  │  │  ├─ guides/[slug]/page.tsx
│  │  │  ├─ faq/page.tsx
│  │  │  ├─ contact/page.tsx
│  │  │  └─ (legal)/privacy|terms|disclaimer|complaints|accessibility|cookies/page.tsx
│  │  ├─ not-found.tsx
│  │  └─ layout.tsx                         # Header, footer, sticky mobile bar, consent
│  ├─ (payload)/admin/...                   # Payload CMS admin (staff only)
│  └─ api/
│     ├─ check/route.ts                     # Save eligibility result + lead (Payload Local API)
│     ├─ booking/route.ts                   # Create booking intent
│     ├─ stripe/webhook/route.ts
│     ├─ scheduling/webhook/route.ts        # Cal.com or Calendly
│     ├─ whatsapp/webhook/route.ts
│     └─ revalidate/route.ts
├─ components/
│  ├─ ui/                                   # shadcn primitives
│  ├─ marketing/                            # Hero, RouteCard, GoalPicker, ProofStrip, ...
│  └─ tools/                                # CrsCalculator, DrawChecker, ...
├─ payload/
│  ├─ collections/                          # One file per collection (Section 11)
│  ├─ globals/                              # settings, home, navigation, footer
│  └─ payload.config.ts
├─ lib/
│  ├─ eligibility/                          # Pure functions: crs.ts, pathways.ts, rules.config.ts
│  ├─ tools/                                # funds.ts, residency.ts, citizenship.ts
│  ├─ i18n/
│  └─ compliance/ (disclaimers.ts, bannedPhrases.ts)
├─ content/messages/{en,pa,hi,gu}.json
├─ tests/ (unit, e2e)
└─ public/
```

---

## 4. Design system

### 4.1 Tokens (`app/globals.css`)

```css
:root {
  --bg: #ffffff;
  --bg-muted: #f5f5f7;
  --text: #1d1d1f;
  --text-muted: #6e6e73;
  --border: #e5e5ea;
  --accent: #d52b1e;          /* TODO(CanMerge): exact logo red; must reach 4.5:1 on white for text */
  --accent-hover: #b3241a;
  --accent-contrast: #ffffff;
  --success: #1a7f37;
  --warning: #9a6700;
  --danger: #cf222e;
  --radius-sm: 8px;
  --radius: 12px;             /* buttons, inputs */
  --radius-lg: 24px;          /* cards */
  --shadow-card: 0 1px 2px rgba(0,0,0,.04), 0 8px 24px rgba(0,0,0,.06);
}
```

### 4.2 Typography

- Latin: **Plus Jakarta Sans** (400/500/600/700) via `next/font`.
- Scripts: **Noto Sans Gurmukhi**, **Noto Sans Devanagari**, **Noto Sans Gujarati** (loaded only on those locales and for the hero script word).
- Scale: H1 64/56 desktop, 40/44 mobile · H2 40 / 30 · H3 24 / 20 · body 18 (17 mobile), line-height 1.6 · max line length 70ch.

### 4.3 Rules

- One accent colour, used only for primary buttons, links and active states.
- Real photos only (office, team). No stock "handshake" images. No text on busy photos; use solid or blurred panels.
- Motion: 150–250 ms fades/slides; everything visible and usable with `prefers-reduced-motion: reduce`. **The hero must not fade in**: content is visible on first paint.
- Breakpoints: 375, 768, 1024, 1280, 1440.

### 4.4 Component inventory

| Component | Used on | Notes |
| --- | --- | --- |
| `Header`, `MegaMenu`, `LanguageSwitcher` | Global | Goals menu lists programs + "Not sure? Check eligibility" |
| `LicenceStrip` | Global | "Regulated Canadian Immigration Consultants · RCIC #… · Verify" |
| `StickyMobileBar` | Global (<768px) | "Check eligibility" + WhatsApp; hide on scroll down |
| `WhatsAppButton` | Global | Pre-filled text includes page title |
| `Footer` | Global | Official resources block, address/hours (ET), legal links, disclaimer |
| `ConsentBanner` | Global | Accept / Reject / Preferences, equal weight |
| `Hero` + `GoalPicker` + `ScriptCycler` | Home, hubs | Picker = segmented buttons on mobile, select on desktop |
| `RouteCard` | Home | Updates with goal; figures labelled "indicative" with IRCC link |
| `ProofStrip` | Home, About | Google rating, years, # RCICs, register link |
| `DrawCards`, `DrawHistoryChart` | Home, Updates | From CMS `draws` |
| `GoalTiles` | Home | 7 tiles |
| `Stepper` | Home, programs | "How it works" |
| `PackageCards`, `PackageTable` | Home, Pricing, programs | DIY review / Guided / Full service |
| `ComparisonTable` | Home, programs | "With CanMerge vs on your own" |
| `ProgramTabs` | Goal hubs | Same fields per tab (Margam country-tab pattern) |
| `AtAGlanceCard` | Program pages | Fee, processing, PR/temporary, funds |
| `EligibilityChecklist`, `DocumentChecklist` | Program pages | Downloadable PDF |
| `ConsultantCard`, `ConsultantProfile` | Team, booking | Photo, name, RCIC #, languages, next slot |
| `StoryCard`, `ReviewsWidget` | Stories, home | Consent flag required to render |
| `FAQAccordion` | Many | Emits FAQPage JSON-LD |
| `ToolShell` | Tools | Tool above the fold, result, disclaimer, source link, CTA |
| `QuizStep`, `ProgressBar` | Eligibility check | One question per screen |
| `LastUpdated`, `OfficialSources`, `Disclaimer` | Program, tool, guide pages | Required (Section 13) |

Portal components (`StatusTimeline`, `DocChecklist`, `MessageThread`, `InvoiceList`) are **not built** in this scope.

---

## 5. Global layout requirements

1. **Header:** Logo · Goals (mega-menu) · Tools · Pricing · Team · Stories · Updates · Language · `Book a call` button.
2. **First screen on a 375×812 viewport must show:** headline, goal picker, primary CTA. Test in Playwright (Section 14).
3. **Footer:** goals and programs; tools; company (About, Team, Stories, Careers, Contact); office address, phone, email, hours in **Eastern Time**; official links (IRCC, CICC public register, Ontario Immigrant Nominee Program); social; legal links; one-line disclaimer; `© {currentYear}` computed at build/request time.
4. **Consent:** no analytics/ads scripts load before consent. Store consent in a first-party cookie + DB row for signed-in users.
5. **Last updated:** program, tool and guide pages show `updatedAt` and `reviewedBy` (consultant).

---

## 6. Page specifications

Each table lists sections **in render order**. "Data" names the CMS collection or source.

### 6.1 Home `/`

| # | Section | Content | Data |
| --- | --- | --- | --- |
| 1 | Hero | H1 promise; cycling script word (pa/hi/gu); `GoalPicker` (Study, Work, PR, Family, Citizenship, Fix a refusal); primary `Check my eligibility` → `/check?goal=`; secondary "or book a call" | `home` global |
| 2 | Route card | Per goal: likely program, gov fee, typical processing, next step; "indicative" + IRCC link | `programs` (featured per goal) |
| 3 | Proof strip | Google rating + count, "Since 2018", # licensed consultants, CICC register link | `settings`, Google Places API (cached daily) |
| 4 | Latest draws | 3 cards (latest EE, latest OINP, latest policy update), dated; "Would I have qualified?" → `/tools/draw-checker` | `draws`, `updates` |
| 5 | Goal tiles | 7 tiles: title, who it's for, top 3 programs | `goals` |
| 6 | How it works | 6 steps: Free check → Consultation → Plan + fixed quote → Documents (shared securely with your consultant) → Filing → Decision & landing | `home` global |
| 7 | Ways to work with us | DIY review / Guided / Full service with "from" prices | `packages` |
| 8 | With CanMerge vs on your own | 5 rows | `home` global |
| 9 | Meet the team | 3–4 `ConsultantCard` | `consultants` (featured) |
| 10 | Client stories | 3 `StoryCard` + `ReviewsWidget` | `stories` (consent = true) |
| 11 | Free tools | 4 tool cards | static |
| 12 | Principal consultant note | Quote, photo, credentials | `home` global |
| 13 | FAQ | 5 Qs (fees, what the call covers, guarantees, timelines, languages) | `faqs` (tag: home) |
| 14 | Final CTA | Eligibility button, WhatsApp, phone; consult price + credit stated | `settings` |

### 6.2 Eligibility check `/check`

See Section 7 for logic. UI: one question per screen, progress bar, Back, answers kept in `sessionStorage` (wrapped in try/catch) until submit. Steps:

1. Goal · 2. Profile (age, citizenship, country of residence, status in Canada, marital status, accompanying spouse/children) · 3. Education (level, where, ECA status) · 4. Work (years Canada/foreign, NOC/TEER via job-title search) · 5. Language (test, four scores; second official language optional) · 6. Extras (job offer, nomination, sibling in Canada, funds, prior refusals) · 7. **Result** · 8. Save & contact (name, email, phone/WhatsApp, language, consent boxes) · 9. Book (pre-attached result).

Result screen must show the disclaimer in Section 13.3 above the score.

### 6.3 Goal hub `/[goal]`

| # | Section | Content |
| --- | --- | --- |
| 1 | Hero | Goal H1, who it's for, eligibility CTA |
| 2 | Compare options | `ProgramTabs`: who it's for · key requirement · gov fee · typical processing · PR or temporary · link |
| 3 | Which fits me? | 3–4 scenario cards → program pages |
| 4 | Packages | Starting prices for this goal |
| 5 | Stories | Filtered by goal |
| 6 | FAQ + CTA | |

Goals and programs (seed data; program list editable in CMS):

| Goal slug | Programs |
| --- | --- |
| `study` | study-permit, study-permit-extension, pgwp, refused-study-permit |
| `work` | lmia-work-permit, spousal-open-work-permit, bridging-open-work-permit, pgwp, iec, work-permit-extension |
| `pr` | express-entry (CEC/FSW/FST/category draws), ontario-pnp, other-pnps, atlantic-immigration-program, rural-francophone-pilots, caregivers |
| `family` | spousal-sponsorship, dependent-child, parents-grandparents, super-visa, visitor-visa |
| `citizenship` | citizenship-application, citizenship-test-prep, pr-card-renewal, prtd |
| `refusals` | refusal-review, gcms-notes, procedural-fairness-letter, trp, humanitarian-compassionate, inadmissibility, reconsideration |
| `employers` | lmia, employer-compliance, hiring-from-abroad |

`VERIFY` each program is currently open with IRCC/the province before publishing; set `status: open | paused | closed` in CMS and show a banner when not open.

### 6.4 Program page `/[goal]/[program]`

| # | Section | Content |
| --- | --- | --- |
| 1 | Hero | Name, summary, `LastUpdated`, CTAs |
| 2 | At a glance | Who it's for · PR/temporary · gov fee · processing (link to IRCC processing-times tool) · funds |
| 3 | Is this for me? | Eligibility checklist with official links |
| 4 | How it works | Stepper/timeline |
| 5 | Documents | Checklist + PDF download |
| 6 | Common mistakes & refusal reasons | 4–6 items |
| 7 | Ways we can help | Packages for this program |
| 8 | With us vs on your own | Short comparison |
| 9 | Related tools | |
| 10 | Story | 1 consented story |
| 11 | FAQ | 5–8, FAQPage JSON-LD |
| 12 | Official sources | Required list of links |
| 13 | Disclaimer + CTA | |

### 6.5 Pricing `/pricing`

Sections: How pricing works (professional fee fixed; gov fees separate; HST note) · Consultation (price, 30/60 min, written summary, credit if retained within `settings.feeCreditDays`) · Package tables by goal (tabs) · Government fees table (from `govFees`, with `lastChecked`) · Payment plans (milestones) · Not included (medicals, biometrics, police certificates, translations, ECA, tests) · Refund & cancellation summary · CTA.

### 6.6 Book `/book`

Steps: Topic → Consultant (or "first available") → Time (visitor TZ + Toronto TZ shown) → Details + short case summary (text only) + **consultation agreement** (full text, checkbox, stored with version hash) → Pay (price, tax, credit shown before card entry; Stripe Checkout) → Confirmation (email + WhatsApp, video link, "what to have ready for the call"). **No file uploads.** See Section 8.

### 6.7 Team `/team` and profile `/team/[slug]`

- Team: intro + register-verification how-to · RCIC grid · case support staff ("does not provide immigration advice") · careers link.
- Profile: photo, name, title, **RCIC number + link to CICC register search**, licence class, bio (first person), languages, specialties, credentials (IRB, CAPIC if held), stories mentioning them (consented), next slot + "Book with {name}".

### 6.8 About `/about`

Story (since 2018, Brampton) · How we work (3 principles) · Office (real photos, map, hours) · Licence & accountability (numbers, register link, complaints, E&O insurance) · By the numbers (**verifiable only**: years, # consultants, # languages, reviews count) · CTA.

### 6.9 Stories `/stories`, `/stories/[slug]`

Filters (goal, program, origin country, language) · cards (first name/initials, program, outcome line, quote) · detail page with timeline · `ReviewsWidget` · consent note. **A story renders only if `consentOnFile === true` and `consentDate` and `consentRecordRef` are filled in.**

### 6.10 Tools `/tools`, `/tools/[tool]`

See Section 9. Layout via `ToolShell`: tool above the fold → result → plain explanation → disclaimer → official source link → related program → optional "email me this result" (with consent).

### 6.11 Updates `/updates`

Latest draw panel · `DrawHistoryChart` (CRS cut-off over time, by category) · alerts sign-up (explicit opt-in) · policy feed (dated, tagged by goal, "what this means for you").

### 6.12 Guides `/guides`, `/guides/[slug]`

Index with goal filter, read time, date. Article: title, author (consultant + RCIC #), published + last reviewed dates, summary box, body, official links, related tool, CTA, disclaimer. `Article` JSON-LD.

### 6.13 FAQ `/faq`

Groups: Fees & payment · Working with us · per goal · Guarantees & timelines · Privacy. Search box, accordion, FAQPage JSON-LD.

### 6.14 Contact `/contact`

Phone/WhatsApp/email with reply-time promise · office (address, hours ET, map, transit/parking, photo) · short form (name, email, phone, goal, message, consent) with clear confirmation · note: "Sending a message doesn't create a client relationship. Don't send documents until we ask."

### 6.15 Legal pages

Privacy · Terms · Disclaimer · Complaints (internal process + how to complain to CICC) · Accessibility · Cookies. Content `TODO(CanMerge)` + lawyer review. All editable in CMS with version history.

### 6.16 404

Friendly message, search, 7 goal links, eligibility CTA.

---

## 7. Eligibility engine (`lib/eligibility/`)

### 7.1 Principles

- **Pure, deterministic TypeScript functions**, no network calls, fully unit-tested.
- **All points tables, thresholds and fees live in a versioned config** (`rules.config.ts` or CMS collection `ruleSets`) with `effectiveFrom`, `sourceUrl`, `verifiedBy`, `verifiedAt`.
- Every result stores the `ruleSetVersion` used.
- `VERIFY` the CRS tables against IRCC's official criteria page before each release:
  https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/check-score/crs-criteria.html
- Test cases: at least 20 profiles whose scores are cross-checked against IRCC's official CRS tool, stored in `tests/eligibility/fixtures.json`.

### 7.2 Types

```ts
type Goal = 'study'|'work'|'pr'|'family'|'citizenship'|'refusals'|'employers';

interface CheckAnswers {
  goal: Goal;
  age: number;
  citizenship: string;            // ISO-3166 alpha-2
  residence: string;              // ISO-3166 alpha-2
  statusInCanada?: 'none'|'visitor'|'student'|'worker'|'pr'|'other';
  maritalStatus: 'single'|'married'|'common_law'|'separated'|'divorced'|'widowed';
  spouseAccompanying?: boolean;
  spouse?: Partial<Pick<CheckAnswers,'education'|'language'|'canadianWorkYears'>>;
  education: { level: EducationLevel; inCanada: boolean; ecaDone: boolean };
  canadianWorkYears: number;      // skilled (TEER 0–3)
  foreignWorkYears: number;
  noc?: { code: string; teer: 0|1|2|3|4|5 };
  language: { test?: 'IELTS'|'CELPIP'|'PTE'|'TEF'|'TCF'; scores?: {r:number;w:number;l:number;s:number} };
  secondLanguage?: CheckAnswers['language'];
  jobOffer?: { teer: number; lmia: boolean };
  provincialNomination?: boolean;
  siblingInCanada?: boolean;
  settlementFundsCad?: number;
  priorRefusal?: boolean;
}

interface Pathway {
  id: string;                     // matches program slug
  fit: 'likely'|'possible'|'unlikely';
  reasons: string[];              // plain language, translatable keys
  gaps: string[];                 // what's missing
}

interface CheckResult {
  ruleSetVersion: string;
  crsEstimate?: { total: number; breakdown: Record<string, number> };
  pathways: Pathway[];            // max 4, sorted by fit
  improvements: { action: string; estimatedGain?: number }[];
  latestDrawComparison?: { drawId: string; cutoff: number; wouldHaveCleared: boolean }[];
  recommendedPackageId?: string;
}
```

### 7.3 Functions

- `toCLB(test, scores)` → CLB per ability (conversion tables in config).
- `calculateCRS(answers, ruleSet)` → total + breakdown (core/human capital, spouse factors, skill transferability, additional points). Respect caps defined in config.
- `matchPathways(answers, ruleSet)` → evaluates rule predicates per program (e.g. CEC requires ≥1 yr Canadian skilled work + CLB threshold by TEER; FSW 67-point grid; spousal sponsorship requires sponsor status, etc.). Predicates are data-driven (`{ field, op, value }`) so consultants can adjust in CMS.
- `suggestImprovements(answers, ruleSet)` → re-runs CRS with one change at a time (next CLB level, ECA for spouse, second language, extra work year) and returns gains.
- `compareToDraws(crs, draws, category?)` → last 5 relevant draws.

### 7.4 Output rules

- Never output "you qualify" / "eligible". Use "likely", "possible", "unlikely" and "estimate".
- Always render disclaimer (13.3) and the `ruleSetVersion` date.
- Goals other than PR show pathways + gaps without a CRS number.

---

## 8. Booking & payments

### 8.1 Flow

```
/book → POST /api/booking (topic, consultantId?, slot, contact, agreementVersion)
      → create Payload `bookings` doc {status: 'pending_payment'} + scheduling-tool reservation (hold 15 min)
      → Stripe Checkout Session (metadata: bookingId)
stripe webhook checkout.session.completed
      → bookings.status='confirmed', confirm scheduling-tool booking
      → Resend email + WhatsApp template "booking_confirmed"
      → create/update Payload `contacts` doc; link eligibility result if present
stripe webhook expired / scheduling cancel → release slot, bookings.status='expired'
```

If Calendly is chosen and slot-holding during payment isn't supported, use Calendly's own Stripe payment step instead and store the result via its webhook.

### 8.2 Rules

- Price, taxes (`TODO(CanMerge)`: HST rules for in-Canada vs outside-Canada clients, confirm with accountant) and fee-credit window shown **before** payment.
- Consultation agreement: render the current CMS version; store `agreementVersionId`, full-text hash, timestamp, IP, user agent. Agreement must contain the RCIC's name, registration number, address, phone, email, client contact details and the consultation fee (CICC Code).
- Reminders: email + WhatsApp at 24 h and 1 h. Rescheduling allowed up to `settings.rescheduleCutoffHours`.
- Retainers and milestone payments after the consultation stay in CanMerge's existing process (out of scope).

---

## 9. Tools (`lib/tools/`)

| Tool | Route | Inputs | Output | Source of rules (`VERIFY`) |
| --- | --- | --- | --- | --- |
| CRS calculator | `/tools/crs-calculator` | Same as check steps 2–6 (single page form) | Total, breakdown, improvements | IRCC CRS criteria page |
| Draw checker | `/tools/draw-checker` | CRS (or saved result), category | Cleared/not for last N draws; alert opt-in | `draws` collection, entered from IRCC rounds page |
| Proof-of-funds | `/tools/proof-of-funds` | Family size | Required CAD amount; current table; `lastChecked` | IRCC proof-of-funds page |
| PR residency-days | `/tools/pr-residency-days` | PR landing date, trips (out/in dates) | Days in Canada in last 5 yrs vs 730 | IRCC PR card / residency obligation page |
| Citizenship days | `/tools/citizenship-days` | PR date, pre-PR temporary status dates, trips | Physical presence vs 1,095 days incl. pre-PR credit | IRCC citizenship physical presence page |

All tools: client-side calculation, no login, results can be emailed with consent, `noindex` on result URLs, page itself indexable with `SoftwareApplication` / `WebApplication` JSON-LD.

---

## 10. Out of scope (pending client confirmation)

Do **not** build these until CanMerge confirms them in writing:

- Client portal (sign-in, dashboard, case status timeline, messages, invoices)
- Upload or storage of client documents of any kind (passports, police certificates, marriage records, refusal letters, test results)
- Case management, retainers and milestone invoicing
- Employer portal

**Leave room for it:** keep `contacts` and `bookings` IDs stable and keep Payload roles extensible, so a portal or a third-party practice-management tool can be connected later. When the client is ready, decide **build vs buy** first: ready-made immigration practice-management software with a client portal may be cheaper than a custom build. A custom portal would need encrypted document storage in Canada, virus scanning, an audit log and a security review.

Until then, the site tells visitors: "Please don't send documents through this website. Your consultant will tell you how to share them securely."

---

## 11. Data model

### 11.1 CMS collections (Payload)

| Collection | Key fields |
| --- | --- |
| `goals` | slug, title, whoFor, order, heroCopy, scenarios[], faqs[] |
| `programs` | slug, goal, title, summary, status(open/paused/closed), permanent:boolean, govFeeRefs[], processingNote, fundsNote, eligibility[] (richText + sourceUrl), steps[], documents[], mistakes[], packages[], faqs[], officialSources[]{label,url}, reviewedBy(consultant), reviewedAt |
| `packages` | program, tier(diy_review/guided/full_service), priceCad, inclusions[], supportDuration, extraApplicantFee, priorRefusalSurcharge, milestones[]{label, percent} |
| `govFees` | label, amountCad, sourceUrl, lastChecked |
| `consultants` | slug, name, photo, title, rcicNumber, licenceClass, registerUrl, bio, languages[], specialties[], credentials[], calUserId, featured, isLicensed:boolean |
| `stories` | slug, displayName, program, originCountry, language, outcomeLine, quote, body, timeline[], consultant, **consentOnFile (checkbox), consentDate, consentRecordRef** (where the signed form is kept in CanMerge's own records; the form itself is not uploaded to the CMS) |
| `draws` | date, program(EE/OINP/…), category, itas, crsCutoff, sourceUrl |
| `updates` | slug, title, date, goals[], summary, body, whatItMeans, sourceUrl |
| `guides` | slug, title, author(consultant), publishedAt, reviewedAt, readTime, goal, summary, body, relatedTool |
| `faqs` | question, answer, tags[] |
| `ruleSets` | version, effectiveFrom, json, sourceUrl, verifiedBy, verifiedAt |
| `legalPages` | slug, body, version, effectiveDate |
| `agreements` | type(consultation/service), version, body, effectiveDate |
| Globals: `settings`, `home`, `navigation`, `footer` | contact info, hours, feeCreditDays, consultPrice, consultLength, googlePlaceId, social links |

### 11.2 Lead and booking collections (also Payload)

No separate database layer. These are Payload collections with **staff-only read access** (never exposed to the public API):

| Collection | Fields | Access |
| --- | --- | --- |
| `contacts` | name, email, phone, whatsapp, locale, source, createdAt | admin, rcic, case_support |
| `consents` | contact, type (privacy / marketing_email / marketing_whatsapp), granted, textVersion, ip, userAgent, createdAt | admin; create-only from API |
| `eligibilityResults` | contact (optional), answers (json), result (json), ruleSetVersion, createdAt | admin, rcic |
| `bookings` | contact, consultant, topic, program, startsAt, timezone, status, stripeSessionId, schedulingBookingId, agreementVersion, agreementHash, amountCad, taxCad, caseSummary (text), createdAt | admin, rcic (own bookings), case_support |
| `alertSubscriptions` | contact, channel, categories, crs, active | admin |
| `users` (Payload auth) | email, name, role (admin / rcic / editor / case_support) | admin |

Enable Payload's versions/drafts on content collections, and log who changed leads or bookings with a simple `afterChange` hook into an `auditLog` collection.

Retention (`TODO(CanMerge)` confirm with lawyer): leads without engagement deleted after 24 months; deletion requests honoured except where retention is legally required.

---

## 12. Integrations

| Integration | Use | Notes |
| --- | --- | --- |
| Stripe | Consultation payments | CAD; Stripe Tax optional; webhooks idempotent |
| Cal.com or Calendly | Availability, round-robin, reschedule | Decide with client; consultant calendars synced (Google/Outlook) |
| Resend | Transactional email | Templates in `emails/`; locale-aware |
| WhatsApp Cloud API | Templates: `booking_confirmed`, `booking_reminder`, `draw_alert` | Send marketing templates only with `marketing_whatsapp` consent |
| Google Places API | Rating + review count | Cache daily; show "Google reviews" attribution |
| CICC register | Link out per consultant | Do not scrape |
| Analytics | Plausible/GA4 + PostHog | Only after consent; events in Section 15 |

---

## 13. Compliance (acceptance criteria)

### 13.1 Regulatory rules → build requirements

| # | Rule | Build requirement | Test |
| --- | --- | --- | --- |
| C1 | CICC Code: no guarantee of success | `bannedPhrases.ts` (e.g. "guarantee", "100%", "approval in", "assured visa") checked in CI against CMS content and i18n files | CI fails on match |
| C2 | CICC Code: marketing in public interest, professional | No countdown timers, fake scarcity, unverifiable stats; "By the numbers" only from `settings` fields marked verifiable | Review checklist |
| C3 | CICC Code s.45: testimonials genuine, accurate, written approval | Story/review renders only with `consentOnFile`, `consentDate` and `consentRecordRef` set | Unit test on query filter |
| C4 | CICC Code s.46: College marks only as permitted | No CICC logo unless `settings.ciccLogoApproved`; text link to register by default | Visual review |
| C5 | CICC Code: consultation agreement contents | Booking stores agreement version + hash; agreement template includes RCIC name, registration #, address, phone, email, client contact, fee | E2E asserts agreement shown and stored |
| C6 | IRPA s.91: only authorized reps advise for a fee | Staff without licence flagged `isLicensed=false` and labelled "does not provide immigration advice"; only RCICs bookable | Unit test |
| C7 | Accuracy of public info | Program/tool/guide pages require `reviewedBy` + `reviewedAt` ≤ 90 days or show "under review" banner; each has ≥1 official source | Build-time check |
| C8 | Competition Act: no misleading prices | Prices pulled only from `packages`; "from" price = lowest real tier | Unit test |
| C9 | No implied government affiliation | No Government of Canada/IRCC logos or wordmarks | Visual review |
| C10 | PIPEDA | Consent at collection, purpose text by every form, database encrypted at rest (managed Postgres) and TLS 1.2+ in transit, lead collections staff-only, access/deletion handled by staff on request, named privacy officer on Privacy page, breach runbook; no file uploads on any public form | Security review |
| C11 | CASL | Marketing consent boxes unticked by default; sender ID + unsubscribe in every marketing email; WhatsApp opt-out keyword handled | E2E |
| C12 | Cookies | No non-essential scripts before consent; Reject as prominent as Accept | Playwright network assertion |
| C13 | Accessibility | WCAG 2.2 AA target (AODA applies to Ontario orgs with 50+ employees; adopt now) | axe + manual keyboard/screen-reader pass |

### 13.2 Words to avoid / use

| Avoid | Use |
| --- | --- |
| Guaranteed visa, 100% success, approval in X hours | We'll tell you honestly where you stand |
| Government-approved, official IRCC partner | Licensed by the College of Immigration and Citizenship Consultants |
| You qualify | You may be eligible; a licensed consultant will confirm |
| Lowest price, best in Canada | Fixed fee, no surprises |
| Immigration/visa agent (unlicensed staff) | Case manager (does not give immigration advice) |

### 13.3 Standard disclaimers (`lib/compliance/disclaimers.ts`)

- **Tool/eligibility result:** "This is an estimate based on your answers, not legal advice or a guarantee. Immigration rules change. A licensed consultant will confirm your options."
- **Program/guide pages:** "General information only, not legal advice. Last reviewed {date} by {consultant}, RCIC #{n}."
- **Stories:** "Shared with the client's written permission. Every case is different; past results don't guarantee future outcomes."
- **Footer:** "CanMerge Immigration Inc. is not affiliated with the Government of Canada."

All legal text: `TODO(CanMerge)` lawyer + RCIC sign-off before launch.

---

## 14. Quality, accessibility, performance, security

**Performance budgets (mobile, p75):** LCP ≤ 2.5 s · INP ≤ 200 ms · CLS ≤ 0.1 · JS ≤ 170 KB gzipped on marketing pages · hero image ≤ 120 KB AVIF/WebP with `priority`.

**Accessibility:** semantic landmarks; skip link; visible focus; colour contrast ≥ 4.5:1; form errors announced (`aria-live`); quiz fully keyboard operable; zoom never disabled (no `maximum-scale` / `user-scalable=no`); `lang` attribute per locale; alt text required in CMS.

**SEO:** per-page metadata from CMS; canonical URLs; `hreflang` for locales; XML sitemap; JSON-LD (`Organization`/`LegalService`, `LocalBusiness` with address & hours, `FAQPage`, `Article`, `BreadcrumbList`, `Person` for consultants); clean slugs (no typos such as "bussiness"); 301 redirects from every old canmerge.net URL (`/home → /`, `/permanent-visa → /pr`, `/temporary-visa → /work`, `/family-visa → /family`, `/student-visa → /study`, `/bussiness-visa → /employers`, `/citizenship → /citizenship`, `/applicationform → /check`, `/team → /team`, `/faq → /faq`, `/contact → /contact`, `/about → /about`).

**Security:** OWASP ASVS L2 target; CSP with nonces; rate limiting on forms and APIs; Turnstile/hCaptcha on public forms (invisible); Payload access control so lead, booking and consent collections are never readable via the public REST/GraphQL API (test it); strong passwords + 2FA for Payload admin users; staff changes logged to `auditLog`; dependency scanning (Dependabot); secrets in Vercel environment variables; daily DB backups by the host, 30-day retention; quarterly restore test.

**Testing:** Vitest unit tests (eligibility ≥ 95% coverage; tools 100% of branches) · Playwright e2e for: home first-screen CTA at 375×812, full eligibility flow, booking with Stripe test mode, consent gating, and an unauthenticated request to every lead collection returning 401/403 · Lighthouse CI thresholds (Perf ≥ 90, A11y = 100, SEO = 100) · axe in CI.

---

## 15. Analytics events (only after consent)

`goal_picked`, `check_started`, `check_step_completed{step}`, `check_completed`, `lead_saved`, `booking_started`, `booking_slot_selected`, `booking_paid`, `tool_used{tool}`, `tool_result_emailed`, `whatsapp_clicked{page}`, `alert_subscribed`, `language_switched{locale}`, `package_viewed{tier}`.

Funnel dashboard: sessions → check_started → check_completed → lead_saved → booking_paid.

---

## 16. Phases and acceptance criteria

| Phase | Weeks | Scope | Done when |
| --- | --- | --- | --- |
| **0 – Hotfix current site** | 1 | Remove lorem ipsum, success-rate counters and "42 hrs" claim; add consultants with RCIC numbers; fix broken links (logo → `https://home`, `#` menus, WhatsApp link); enable zoom; fix typos; show consult price | No placeholder text; every claim verifiable; C1 passes on old site |
| **1 – Foundations** | 2–3 | Repo, CI, design tokens, components (Section 4.4), Payload config + all collections and access rules (Section 11), Postgres in a Canada region, Vercel project, consent banner, layout, 301 map | Storybook of components; Lighthouse CI green on a skeleton page; lead collections not publicly readable |
| **2 – Marketing site (P1)** | 3–7 | Home, 7 hubs, top 10 program pages, pricing, team + profiles, about, stories, contact, FAQ, legal, 404 | All P1 pages content-complete; C1–C9, C12, C13 pass; mobile first-screen test passes |
| **3 – Eligibility check + CRS calculator** | 5–10 | `lib/eligibility`, `/check`, `/tools/crs-calculator`, lead save, result email | 20 fixture profiles match IRCC's tool; disclaimer shown; leads in DB with consent rows |
| **4 – Booking & payments** | 8–11 | `/book`, Cal.com or Calendly, Stripe, agreements, reminders (no uploads) | E2E booking in Stripe test mode; C5 passes; slot released on expiry |
| **5 – Launch** | 11–12 | Content QA, RCIC + legal sign-off, redirects live, monitoring, analytics | Sign-offs recorded; 0 critical a11y issues; CWV good on staging |
| **6 – Tools + Updates + Guides (P2)** | 12–16 | 4 remaining tools, draws admin + chart, alerts, first 10 guides | Each tool has unit tests and `VERIFY` sign-off |
| **7 – Languages (P2)** | 16–22 | `pa`, `hi` then `gu`: all P1 pages + check | Native-speaker review; hreflang valid |
| *Not scheduled* | — | Client portal, document handling, employer portal (Section 10) | Only after written client confirmation and a build-vs-buy decision |

Timings assume 1 designer + 2 full-stack developers; phases overlap.

---

## 17. Content dependencies — `TODO(CanMerge)`

- [ ] Every consultant: name, photo, RCIC #, licence class, languages, specialties, first-person bio, calendar for the scheduling tool
- [ ] Founder/principal story and quote
- [ ] Package list: fixed CAD fees, inclusions, surcharges, milestones
- [ ] Consultation price, length, fee-credit window, reschedule/refund policy
- [ ] Consultation + service agreement templates (RCIC-approved)
- [ ] 6–10 client stories with signed consent; permission for review quotes
- [ ] Real photos: office, team, headshots
- [ ] Top 10 program pages drafted and RCIC-reviewed; common refusal reasons per program
- [ ] Office hours, phone, WhatsApp Business number, emails, reply-time promise
- [ ] Complaints process, E&O insurance details, privacy officer
- [ ] Launch languages and reviewers
- [ ] Logo files (SVG), exact brand red
- [ ] Google Business Profile access (Place ID)
- [ ] Accountant's answer on HST for clients inside vs outside Canada
- [ ] Lawyer review of legal pages; CICC guidance on logo use

---

## 18. Reference links

- CICC Code of Professional Conduct (SOR/2022-128): https://laws-lois.justice.gc.ca/eng/regulations/SOR-2022-128/FullText.html
- IRCC CRS criteria: https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/check-score/crs-criteria.html
- UI references: https://yourmargam.com/ · https://www.askkubeir.com/
- Current site (for redirects/content audit): https://canmerge.net/home
