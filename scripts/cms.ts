// Shared by the content checks: published CMS docs when DATABASE_URI is set and reachable, otherwise null.
import { getPayload } from "payload";
import { isDevDbReachable } from "../lib/data/dbReachable";

export async function cmsDocs(collections: string[]): Promise<Record<string, Record<string, unknown>[]> | null> {
  if (!process.env.DATABASE_URI) return null;
  if (!(await isDevDbReachable())) return null;
  const { default: config } = await import("../payload/payload.config");
  const payload = await getPayload({ config });
  const out: Record<string, Record<string, unknown>[]> = {};
  for (const c of collections) {
    out[c] = (await payload.find({ collection: c as never, pagination: false, depth: 0, overrideAccess: true })).docs as Record<string, unknown>[];
  }
  for (const g of ["settings", "home"]) out[`global:${g}`] = [(await payload.findGlobal({ slug: g as never, depth: 0 })) as Record<string, unknown>];
  return out;
}
export const CONTENT = ["goals", "programs", "packages", "govFees", "consultants", "stories", "updates", "guides", "faqs", "legalPages", "agreements"];
