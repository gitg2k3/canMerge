// Loads lib/data/fixtures into Payload. Idempotent: re-running updates rows by their natural key.
// Run: npm run db:up && npm run seed   (reads .env.local)
import { rmSync } from "node:fs";
import { getPayload, type CollectionSlug, type Where } from "payload";
import config from "../payload/payload.config";
import { goals, govFees, packages, programs } from "../lib/data/fixtures/catalog";
import { agreements, consultants, draws, faqs, guides, home, legalPages, settings, stories, updates } from "../lib/data/fixtures/content";
import { ruleSet } from "../lib/eligibility/rules.config";

const payload = await getPayload({ config });
const texts = (xs: string[] = []) => xs.map((text) => ({ text }));
const published = { _status: "published" as const };

/** Create or update one doc found by `where`; returns its id. */
async function upsert(collection: CollectionSlug, where: Where, data: Record<string, unknown>): Promise<number> {
  const found = await payload.find({ collection, where, limit: 1, depth: 0, overrideAccess: true });
  const doc = found.docs[0]
    ? await payload.update({ collection, id: found.docs[0].id, data, overrideAccess: true, depth: 0 })
    : await payload.create({ collection, data: data as never, overrideAccess: true, depth: 0 });
  return doc.id as number;
}
const bySlug = (slug: string): Where => ({ slug: { equals: slug } });

const ids = { fee: new Map<string, number>(), consultant: new Map<string, number>(), program: new Map<string, number>() };

for (const f of govFees) {
  ids.fee.set(f.id, await upsert("govFees", { key: { equals: f.id } }, { key: f.id, label: f.label, amountCad: f.amountCad, sourceUrl: f.sourceUrl, lastChecked: f.lastChecked, ...published }));
}
for (const c of consultants) {
  ids.consultant.set(c.slug, await upsert("consultants", bySlug(c.slug), {
    ...c, photo: null, languages: texts(c.languages), specialties: texts(c.specialties), credentials: texts(c.credentials), ...published,
  }));
}
for (const g of goals) await upsert("goals", bySlug(g.slug), { ...g, ...published });
for (const p of programs) {
  ids.program.set(p.slug, await upsert("programs", bySlug(p.slug), {
    ...p,
    govFeeRefs: p.govFeeRefs.map((r) => ids.fee.get(r)).filter(Boolean),
    documents: texts(p.documents), mistakes: texts(p.mistakes),
    reviewedBy: p.reviewedBy ? ids.consultant.get(p.reviewedBy) : null,
    reviewedAt: p.reviewedAt ?? null,
    ...published,
  }));
}
for (const k of packages) {
  const program = ids.program.get(k.program)!;
  await upsert("packages", { and: [{ program: { equals: program } }, { tier: { equals: k.tier } }] }, {
    program, tier: k.tier, priceCad: k.priceCad, inclusions: texts(k.inclusions), supportDuration: k.supportDuration,
    extraApplicantFee: k.extraApplicantFee, priorRefusalSurcharge: k.priorRefusalSurcharge, milestones: k.milestones, ...published,
  });
}
for (const s of stories) {
  await upsert("stories", bySlug(s.slug), {
    ...s, program: ids.program.get(s.program), consultant: ids.consultant.get(s.consultant) ?? null, ...published,
  });
}
for (const d of draws) {
  await upsert("draws", { key: { equals: d.id } }, { key: d.id, date: d.date, program: d.program, category: d.category, itas: d.itas, crsCutoff: d.crsCutoff, sourceUrl: d.sourceUrl });
}
for (const u of updates) await upsert("updates", bySlug(u.slug), { ...u, ...published });
for (const g of guides) {
  await upsert("guides", bySlug(g.slug), { ...g, author: ids.consultant.get(g.author), body: texts(g.body), ...published });
}
for (const f of faqs) await upsert("faqs", { question: { equals: f.question } }, { ...f });
for (const l of legalPages) await upsert("legalPages", bySlug(l.slug), { ...l, body: texts(l.body), ...published });
for (const a of agreements) await upsert("agreements", { and: [{ type: { equals: a.type } }, { version: { equals: a.version } }] }, { ...a, ...published });
await upsert("ruleSets", { version: { equals: ruleSet.version } }, {
  version: ruleSet.version, effectiveFrom: ruleSet.effectiveFrom, json: ruleSet, sourceUrl: ruleSet.sourceUrl, ...published,
});

await payload.updateGlobal({ slug: "settings", data: { ...settings, address: texts(settings.address), hoursEt: texts(settings.hoursEt), openingHours: texts(settings.openingHours) }, overrideAccess: true });
await payload.updateGlobal({ slug: "home", data: { ...home, principalNote: { ...home.principalNote, consultant: ids.consultant.get(home.principalNote.consultant) } }, overrideAccess: true });

const email = process.env.SEED_ADMIN_EMAIL, password = process.env.SEED_ADMIN_PASSWORD;
if (email && password) {
  const existing = await payload.find({ collection: "users", where: { email: { equals: email } }, limit: 1, overrideAccess: true });
  if (!existing.docs.length) await payload.create({ collection: "users", data: { email, password, role: "admin", name: "Seed admin" }, overrideAccess: true });
}

// The seed runs outside Next, so its revalidate hooks do nothing: drop Next's local data cache so pages re-read the CMS.
// shortcut: local only; a seed against a deployed DB needs a redeploy (or an admin save) to refresh the site.
for (const dir of [".next/cache/fetch-cache", ".next/dev/cache/fetch-cache"]) rmSync(dir, { recursive: true, force: true });
console.log(`seed OK: ${goals.length} goals, ${programs.length} programs, ${packages.length} packages, ${consultants.length} consultants, ${stories.length} stories, ${draws.length} draws`);
process.exit(0);
