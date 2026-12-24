// POST /api/email-result: "Email me this result" from a tool (spec §9), with consent. Stores no tool inputs.
import { NextResponse } from "next/server";
import { ToolResultEmail } from "@/emails/templates";
import { sendEmail } from "@/lib/email";
import { bad, body, captchaOk, meta, rateLimited } from "@/lib/server/request";
import { cms, recordConsents, upsertContact, withTx } from "@/lib/server/leads";
import { getTool } from "@/lib/tools/catalog";
import { emailProblem } from "@/lib/validation";

/** A few plain lines from the result object; numbers and short strings only. */
function summarize(result: unknown): string[] {
  if (!result || typeof result !== "object") return [];
  return Object.entries(result as Record<string, unknown>)
    .filter(([, v]) => typeof v === "number" || typeof v === "boolean" || (typeof v === "string" && v.length < 80))
    .slice(0, 12)
    .map(([k, v]) => `${k.replace(/([A-Z])/g, " $1").toLowerCase()}: ${v === true ? "yes" : v === false ? "no" : v}`);
}

export async function POST(req: Request) {
  const m = meta(req);
  if (rateLimited(`email-result:${m.ip}`)) return bad("Too many requests. Please wait a minute and try again.", 429);
  const b = await body(req);
  if (!b) return bad("Invalid request.");
  const problem = emailProblem(b.email) ?? (b.consent === true ? null : "Tick the box so we can email you this result.");
  if (problem) return bad(problem);
  const tool = typeof b.tool === "string" ? getTool(b.tool) : undefined;
  if (!tool) return bad("Unknown tool.");
  if (!(await captchaOk(b.captchaToken, m.ip))) return bad("Please complete the security check.");

  const p = await cms();
  await withTx(p, async (tx) => {
    const c = await upsertContact(p, { email: b.email as string }, "tool", tx);
    await recordConsents(p, c.id, { privacy: true }, ["privacy"], `tool-result:${tool.slug}`, m, tx);
  });
  await sendEmail(b.email as string, `Your ${tool.title} result`, ToolResultEmail({ tool: tool.title, summary: summarize(b.result) }));
  return NextResponse.json({ ok: true });
}
