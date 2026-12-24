// POST /api/contact: contact form (spec §6.14). Stores the message as an inquiry with a consent row.
import { NextResponse } from "next/server";
import { ContactReceiptEmail, StaffNoticeEmail } from "@/emails/templates";
import { sendEmail } from "@/lib/email";
import { bad, body, captchaOk, meta, rateLimited } from "@/lib/server/request";
import { cms, recordConsents, upsertContact, withTx } from "@/lib/server/leads";
import { contactProblem, messageProblem, type ConsentFlags, type ContactDetails } from "@/lib/validation";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export async function POST(req: Request) {
  const m = meta(req);
  if (rateLimited(`contact:${m.ip}`)) return bad("Too many requests. Please wait a minute and try again.", 429);
  const b = await body(req);
  if (!b) return bad("Invalid request.");
  const contact = b.contact as ContactDetails, consent = b.consent as ConsentFlags;
  const problem = contactProblem(contact, consent) ?? messageProblem(b.message);
  if (problem) return bad(problem);
  if (!(await captchaOk(b.captchaToken, m.ip))) return bad("Please complete the security check.");

  const p = await cms();
  const inquiry = await withTx(p, async (tx) => {
    const c = await upsertContact(p, contact, "contact", tx);
    await recordConsents(p, c.id, consent, ["privacy"], "contact-form", m, tx);
    return p.create({
      collection: "inquiries",
      data: { contact: c.id, goal: typeof b.goal === "string" ? b.goal.slice(0, 40) : undefined, message: String(b.message).trim() },
      overrideAccess: true, req: tx,
    });
  });
  await sendEmail(contact.email, "We got your message", ContactReceiptEmail({ name: contact.name }));
  const inbox = process.env.CONTACT_INBOX;
  if (inbox) await sendEmail(inbox, "New website message", StaffNoticeEmail({ kind: "message", adminUrl: `${SITE}/admin/collections/inquiries/${inquiry.id}` }));
  return NextResponse.json({ ok: true });
}
