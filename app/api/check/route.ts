// POST /api/check: save eligibility answers + result + lead + consent rows (spec §6.2, Phase 3).
import { NextResponse } from "next/server";
import { CheckResultEmail } from "@/emails/templates";
import { getDraws, getPackages } from "@/lib/data";
import { sendEmail } from "@/lib/email";
import { runCheck, type CheckAnswers } from "@/lib/eligibility";
import { bad, body, captchaOk, meta, rateLimited } from "@/lib/server/request";
import { cms, recordConsents, upsertContact, withTx } from "@/lib/server/leads";
import { contactProblem, type ConsentFlags, type ContactDetails } from "@/lib/validation";

export async function POST(req: Request) {
  const m = meta(req);
  if (rateLimited(`check:${m.ip}`)) return bad("Too many requests. Please wait a minute and try again.", 429);
  const b = await body(req);
  if (!b) return bad("Invalid request.");
  const contact = b.contact as ContactDetails, consent = b.consent as ConsentFlags;
  const problem = contactProblem(contact, consent);
  if (problem) return bad(problem);
  if (!(await captchaOk(b.captchaToken, m.ip))) return bad("Please complete the security check.");
  if (!b.answers || typeof b.answers !== "object" || JSON.stringify(b.answers).length > 20_000) return bad("Invalid answers.");

  // Recompute on the server: the stored result must come from our rules, not from the browser.
  let result;
  try {
    const [draws, packages] = await Promise.all([getDraws(), getPackages()]);
    result = runCheck(b.answers as CheckAnswers, draws, packages.map((p) => p.id));
  } catch {
    return bad("Some answers are missing or invalid. Please go back and check them.");
  }

  const p = await cms();
  const saved = await withTx(p, async (tx) => {
    const c = await upsertContact(p, contact, "check", tx);
    await recordConsents(p, c.id, consent, ["privacy", "marketingEmail", "marketingWhatsapp"], "eligibility-check", m, tx);
    return p.create({
      collection: "eligibilityResults",
      data: { contact: c.id, answers: b.answers as Record<string, unknown>, result: result as unknown as Record<string, unknown>, ruleSetVersion: result.ruleSetVersion },
      overrideAccess: true, req: tx,
    });
  });
  const resultId = String(saved.id);
  await sendEmail(contact.email, "Your eligibility check result", CheckResultEmail({ name: contact.name, result, resultId }));
  return NextResponse.json({ resultId });
}
