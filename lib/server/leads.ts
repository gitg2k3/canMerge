import "server-only";
import config from "@payload-config";
import { getPayload, type PayloadRequest } from "payload";
import { CONSENT_TEXT_VERSION } from "@/lib/compliance/consentText";
import type { ConsentFlags, ContactDetails } from "@/lib/validation";

export const cms = () => getPayload({ config });
type Payload = Awaited<ReturnType<typeof cms>>;
type Source = "check" | "contact" | "alerts" | "tool" | "booking";

/** Finds the contact by email (case-insensitive) or creates it; fills in blanks, never overwrites with empties. */
export async function upsertContact(p: Payload, c: Partial<ContactDetails> & { email: string }, source: Source, req?: Partial<PayloadRequest>) {
  const email = c.email.trim().toLowerCase();
  const found = await p.find({ collection: "contacts", where: { email: { equals: email } }, limit: 1, overrideAccess: true, req });
  const data = {
    email,
    ...(c.name?.trim() ? { name: c.name.trim() } : {}),
    ...(c.phone?.trim() ? { phone: c.phone.trim() } : {}),
    ...(c.language?.trim() ? { locale: c.language.trim().slice(0, 20) } : {}),
  };
  if (found.docs[0]) return p.update({ collection: "contacts", id: found.docs[0].id, data, overrideAccess: true, req });
  return p.create({ collection: "contacts", data: { name: data.name ?? email, source, ...data }, overrideAccess: true, req });
}

/** One row per checkbox shown, granted or not, so we can prove what was (and wasn't) agreed to. */
export async function recordConsents(
  p: Payload, contact: number, consent: Partial<ConsentFlags>, shown: (keyof ConsentFlags)[], purpose: string,
  meta: { ip: string; userAgent: string }, req?: Partial<PayloadRequest>,
) {
  const type = { privacy: "privacy", marketingEmail: "marketing_email", marketingWhatsapp: "marketing_whatsapp" } as const;
  for (const k of shown) {
    await p.create({
      collection: "consents",
      data: { contact, type: type[k], granted: !!consent[k], purpose, textVersion: CONSENT_TEXT_VERSION, ip: meta.ip, userAgent: meta.userAgent },
      overrideAccess: true, req,
    });
  }
}

/** Runs `fn` in one DB transaction: a lead and its consent rows are saved together or not at all. */
export async function withTx<T>(p: Payload, fn: (req: Partial<PayloadRequest>) => Promise<T>): Promise<T> {
  const transactionID = (await p.db.beginTransaction?.()) ?? undefined;
  const req = { transactionID } as Partial<PayloadRequest>;
  try {
    const out = await fn(req);
    if (transactionID) await p.db.commitTransaction(transactionID);
    return out;
  } catch (e) {
    if (transactionID) await p.db.rollbackTransaction(transactionID);
    throw e;
  }
}
