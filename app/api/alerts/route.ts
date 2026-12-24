// POST /api/alerts: draw-alert sign-up, explicit opt-in (spec §6.11, C11).
import { NextResponse } from "next/server";
import { AlertsConfirmEmail } from "@/emails/templates";
import { sendEmail } from "@/lib/email";
import { bad, body, captchaOk, meta, rateLimited } from "@/lib/server/request";
import { cms, recordConsents, upsertContact, withTx } from "@/lib/server/leads";
import { emailProblem } from "@/lib/validation";

export async function POST(req: Request) {
  const m = meta(req);
  if (rateLimited(`alerts:${m.ip}`)) return bad("Too many requests. Please wait a minute and try again.", 429);
  const b = await body(req);
  if (!b) return bad("Invalid request.");
  const problem = emailProblem(b.email) ?? (b.consent === true ? null : "Tick the box to agree to receive draw alerts.");
  if (problem) return bad(problem);
  if (!(await captchaOk(b.captchaToken, m.ip))) return bad("Please complete the security check.");
  const crs = typeof b.crs === "number" && b.crs >= 0 && b.crs <= 1200 ? Math.round(b.crs) : undefined;
  const categories = Array.isArray(b.categories) ? b.categories.filter((c): c is string => typeof c === "string").slice(0, 10).map((c) => c.slice(0, 120)) : [];

  const p = await cms();
  await withTx(p, async (tx) => {
    const c = await upsertContact(p, { email: b.email as string }, "alerts", tx);
    // The alert box is a marketing-email consent (C11).
    await recordConsents(p, c.id, { marketingEmail: true }, ["marketingEmail"], "draw-alerts", m, tx);
    const existing = await p.find({ collection: "alertSubscriptions", where: { and: [{ contact: { equals: c.id } }, { channel: { equals: "email" } }] }, limit: 1, overrideAccess: true, req: tx });
    const data = { contact: c.id, channel: "email" as const, categories, crs, active: true };
    if (existing.docs[0]) await p.update({ collection: "alertSubscriptions", id: existing.docs[0].id, data, overrideAccess: true, req: tx });
    else await p.create({ collection: "alertSubscriptions", data, overrideAccess: true, req: tx });
  });
  await sendEmail(b.email as string, "You're subscribed to draw alerts", AlertsConfirmEmail());
  return NextResponse.json({ ok: true });
}
