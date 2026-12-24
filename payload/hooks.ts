import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from "payload";
import { revalidateTag } from "next/cache";

/** Content changed: mark every cached CMS read stale (pages refresh on next visit). */
const revalidate = () => {
  // Outside a Next request (seed script, CLI) there is nothing to revalidate.
  // expire: 0, not "max": a paused program, new price or legal change must not be served stale to the next visitor.
  try { revalidateTag("cms", { expire: 0 }); } catch { /* not running inside Next */ }
};
export const revalidateAfterChange: CollectionAfterChangeHook = ({ doc }) => { revalidate(); return doc; };
export const revalidateAfterDelete: CollectionAfterDeleteHook = ({ doc }) => { revalidate(); return doc; };
export const revalidateGlobal: GlobalAfterChangeHook = ({ doc }) => { revalidate(); return doc; };

/** §11.2: log every change to lead collections. API writes have no user and are logged as "api". */
export const auditAfterChange: CollectionAfterChangeHook = async ({ doc, operation, req, collection }) => {
  await req.payload.create({
    collection: "auditLog",
    data: { actor: (req.user as { email?: string } | null)?.email ?? "api", action: operation, entity: collection.slug, entityId: String(doc.id) },
    req, // same transaction
    overrideAccess: true,
  });
  return doc;
};
export const auditAfterDelete: CollectionAfterDeleteHook = async ({ doc, req, collection }) => {
  await req.payload.create({
    collection: "auditLog",
    data: { actor: (req.user as { email?: string } | null)?.email ?? "api", action: "delete", entity: collection.slug, entityId: String(doc.id) },
    req,
    overrideAccess: true,
  });
  return doc;
};
