import "server-only";
import { render } from "@react-email/components";
import type { ReactElement } from "react";
import { Resend } from "resend";

const FROM = process.env.EMAIL_FROM ?? "CanMerge Immigration <info@canmerge.net>";

/** Sends with Resend when RESEND_API_KEY is set; otherwise logs (local dev, tests). Never throws: a lead is saved even if email fails. */
export async function sendEmail(to: string, subject: string, body: ReactElement): Promise<{ sent: boolean }> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (process.env.NODE_ENV !== "test") console.info(`[email:fake] to=${to.replace(/(.).*@/, "$1***@")} subject="${subject}"`);
    return { sent: false };
  }
  try {
    const html = await render(body);
    const { error } = await new Resend(key).emails.send({ from: FROM, to, subject, html });
    if (error) console.error("[email] resend error", error.name);
    return { sent: !error };
  } catch (e) {
    console.error("[email] failed", (e as Error).message);
    return { sent: false };
  }
}
