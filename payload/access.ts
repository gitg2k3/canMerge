// Who can do what in Payload (spec §11, roles: admin / rcic / editor / case_support).
import type { Access, FieldAccess } from "payload";

export type Role = "admin" | "rcic" | "editor" | "case_support";
type U = { role?: Role | null } | null | undefined;

export const roleOf = (user: unknown): Role | undefined => (user as U)?.role ?? undefined;
const has = (...roles: Role[]) => ({ req }: { req: { user?: unknown } }) => roles.includes(roleOf(req.user) as Role);

export const anyone: Access = () => true;
export const nobody: Access = () => false;
export const isAdmin: Access = has("admin");
/** Staff who handle leads. Editors write content only and never see leads. */
export const isStaff: Access = has("admin", "rcic", "case_support");
export const canEditContent: Access = has("admin", "editor", "rcic");
export const isLoggedIn: Access = ({ req }) => !!req.user;
/** Public sees published content only; signed-in staff also see drafts. */
export const publishedOrStaff: Access = ({ req }) => (req.user ? true : { _status: { equals: "published" } });
export const adminField: FieldAccess = ({ req }) => roleOf(req.user) === "admin";
