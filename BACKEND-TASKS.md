# CanMerge Website — Backend Tasks

Split from `CanMerge-Website-Dev-Spec.md` (**v1.1**, 18 Dec 2026). Section numbers (§) point back to the spec.
Frontend counterpart: `FRONTEND-TASKS.md`.

**Stack (v1.1, §2):**
- Payload CMS 3 inside the Next.js app is the **only backend**: content, leads, results, consents and bookings are Payload collections.
- Postgres through Payload's adapter: a managed host in a Canada region (`VERIFY` region); Docker locally.
- Hosting on Vercel.
- Scheduling with **Calendly** (decided), payments with Stripe Checkout, email with Resend, plus the WhatsApp Cloud API.
- No Drizzle layer, no AWS, no portal.

Legend:
- `[x]` done
- `[~]` done with a noted shortcut
- `[ ]` open

---

## Local setup

```powershell
npm run db:up          # Postgres 16 in Docker on port 5433
npm run seed           # loads lib/data/fixtures into Payload + creates the seed admin from .env.local
npm run dev            # site on :3000, admin on /admin
```

`.env.example` lists every variable. Email and captcha are skipped when their keys are empty: emails are only logged, and captcha checks don't run.

## B1. Payload CMS (Phase 1, §11.1) — milestone 1

- [x] Payload 3.97 inside the app: `app/(payload)/admin`, REST at `/api/*`, config `payload/payload.config.ts`
- [x] Content collections: goals, programs, packages, govFees, consultants, stories, draws, updates, guides, faqs, ruleSets, legalPages, agreements, media (alt text required)
- [x] Globals: `settings`, `home`
- [~] `navigation` and `footer` globals not added: the header and footer are built from goals and programs. Add them if editors need to change menus
- [x] Versions and drafts on content; the public reads published content only
- [x] Revalidation: content hooks call `revalidateTag("cms", "max")`. No separate `/api/revalidate` is needed because Payload runs in the app
- [x] Seed script from fixtures (idempotent)
- [x] C3: the public API only returns published stories with `consentOnFile` + `consentDate` + `consentRecordRef`; `consentRecordRef` is hidden from the public
- [x] C6: a licensed consultant must have an RCIC number (hook); only licensed consultants are bookable
- [x] C7 review report and C1 banned-phrase scan read live CMS content (`npm run check:content`)
- [~] Rich text: guides and legal pages store plain paragraphs. Switch to Lexical when headings and lists are needed
- [~] Media on local disk. Choose an S3-compatible bucket or Vercel Blob before deploying, because Vercel's disk is ephemeral

## B2. Lead collections and access (§11.2) — milestone 1

- [x] `contacts`, `consents`, `eligibilityResults`, `bookings` (schema only), `alertSubscriptions`, `auditLog`, `users`
- [x] Added `inquiries` (contact-form messages). The spec had no place for them
- [x] Roles admin / rcic / editor / case_support. Editors never see leads. RCICs see only their own bookings. Consents and the audit log can't be edited or deleted
- [x] Public REST returns 403 for every lead collection and for users; the public can't create them
- [x] An `auditLog` row for every create, update and delete on lead collections
- [ ] Retention job: delete leads with no engagement after 24 months (`TODO(CanMerge)`, confirm with the lawyer)
- [ ] Staff process for access and deletion requests (C10), documented on the Privacy page

## B3. Lead endpoints (Phase 3) — milestone 1

- [x] `POST /api/check`: recalculates the result on the server; contact upsert, one consent row per box shown, an eligibility result with `ruleSetVersion`; one transaction
- [x] `POST /api/contact` (stores an inquiry), `POST /api/alerts` (explicit opt-in, one subscription per contact), `POST /api/email-result`
- [x] Shared validation (`lib/validation.ts`) in the browser and the API
- [x] Emails through `lib/email`: Resend when the key is set, otherwise logged. React Email templates in `emails/` with sender ID and the disclaimer
- [~] Rate limiting is in-memory per instance. Move it to Upstash or Vercel KV before launch
- [~] Turnstile is verified only when `TURNSTILE_SECRET_KEY` is set. The widget still has to be added to forms when keys exist
- [ ] Draw-alert sender plus a one-click unsubscribe link (C11). For now the confirmation email says "reply unsubscribe"
- [ ] Payload's own email adapter for admin password resets (currently logged to the console)

## B4. Booking & payments (Phase 4, §8) — **next milestone, Calendly**

- [ ] Calendly embed in `/book`, using Calendly's Stripe payment step (§8.1 fallback, since Calendly can't hold a slot during our own checkout)
- [ ] `POST /api/scheduling/webhook` (Calendly `invitee.created` / `invitee.canceled`, signature verified), then `bookings` doc, contact upsert, link to the eligibility result
- [ ] Agreement acceptance stored before handing off to Calendly: version, text hash, timestamp, IP, user agent (C5)
- [ ] Map Calendly event types to licensed RCICs only (C6)
- [ ] Confirmation by email and WhatsApp `booking_confirmed`; reminders at 24 h and 1 h; reschedule cutoff from `settings`
- [ ] HST rules (`TODO(CanMerge)`, accountant)

## B5. Integrations (§12)

- [ ] WhatsApp Cloud API templates `booking_confirmed`, `booking_reminder`, `draw_alert`; opt-out keyword in `POST /api/whatsapp/webhook`; marketing only with `marketing_whatsapp` consent
- [ ] Google Places rating and count, cached daily
- [ ] Analytics (Plausible/GA4 + PostHog) after consent; funnel dashboard (§15)

## B6. Deploy & operations (Phase 1/5)

- [ ] Managed Postgres in a Canada region (Neon or Supabase; `VERIFY`), encrypted at rest, TLS, daily backups kept 30 days, quarterly restore test
- [ ] Payload migrations (`payload migrate:create`) in place of dev schema push before the first deploy
- [ ] Vercel project with environment variables as secrets; Sentry; Better Stack uptime
- [ ] GitHub Actions: lint, typecheck, unit, integration (with a Postgres service), e2e, Lighthouse CI, axe; Dependabot

## B7. Security & compliance (§13, §14)

- [ ] OWASP ASVS L2; CSP with nonces; TLS 1.2+
- [ ] 2FA for Payload admin users (plugin), strong password policy
- [ ] PIPEDA: privacy officer named, breach runbook (C10)
- [ ] Security review before launch

## Out of scope until confirmed in writing (§10)

Client portal, document uploads or storage of any kind, case management, retainers and milestone invoices, employer portal. Keep `contacts` and `bookings` ids stable and roles extensible so these can connect later (build vs buy first).
