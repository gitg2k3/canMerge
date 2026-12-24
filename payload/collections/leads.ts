// Lead and booking data (spec §11.2): staff-only, never readable through the public REST/GraphQL API.
// Route handlers write with overrideAccess; nobody can create these through the public API.
import type { Access, CollectionConfig, Field } from "payload";
import { adminField, isAdmin, isStaff, nobody, roleOf } from "../access";
import { auditAfterChange, auditAfterDelete } from "../hooks";

const lead = (slug: string, fields: Field[], extra: Partial<CollectionConfig> = {}): CollectionConfig => ({
  slug,
  access: { read: isStaff, create: nobody, update: isStaff, delete: isAdmin },
  hooks: { afterChange: [auditAfterChange], afterDelete: [auditAfterDelete] },
  admin: { group: "Leads" },
  fields,
  ...extra,
});

export const Contacts = lead("contacts", [
  { name: "name", type: "text", required: true },
  { name: "email", type: "email", required: true, unique: true, index: true },
  { name: "phone", type: "text" },
  { name: "whatsapp", type: "text" },
  { name: "locale", type: "text", defaultValue: "en" },
  { name: "source", type: "select", options: ["check", "contact", "alerts", "tool", "booking"] },
], { admin: { group: "Leads", useAsTitle: "email", defaultColumns: ["name", "email", "source", "createdAt"] } });

// Not in spec §11.2: contact-form messages need somewhere staff can read them.
export const Inquiries = lead("inquiries", [
  { name: "contact", type: "relationship", relationTo: "contacts", required: true },
  { name: "goal", type: "text" },
  { name: "message", type: "textarea", required: true, maxLength: 5000 },
  { name: "handled", type: "checkbox", defaultValue: false },
], { admin: { group: "Leads", defaultColumns: ["contact", "goal", "handled", "createdAt"] } });

export const CONSENT_TYPES = ["privacy", "marketing_email", "marketing_whatsapp"] as const;
export const Consents = lead("consents", [
  { name: "contact", type: "relationship", relationTo: "contacts", required: true },
  { name: "type", type: "select", required: true, options: [...CONSENT_TYPES] },
  { name: "granted", type: "checkbox", required: true },
  { name: "purpose", type: "text", required: true, admin: { description: "Which form the consent came from." } },
  { name: "textVersion", type: "text", required: true },
  { name: "ip", type: "text" },
  { name: "userAgent", type: "text" },
], {
  // A consent record is evidence: never edited or deleted, only superseded by a new row.
  access: { read: isAdmin, create: nobody, update: nobody, delete: nobody },
  admin: { group: "Leads", defaultColumns: ["contact", "type", "granted", "createdAt"] },
});

export const EligibilityResults = lead("eligibilityResults", [
  { name: "contact", type: "relationship", relationTo: "contacts" },
  { name: "answers", type: "json", required: true },
  { name: "result", type: "json", required: true },
  { name: "ruleSetVersion", type: "text", required: true },
], { access: { read: ({ req }) => ["admin", "rcic"].includes(roleOf(req.user) ?? ""), create: nobody, update: isAdmin, delete: isAdmin } });

/** RCICs see their own bookings; admin and case support see all. */
const bookingRead: Access = ({ req }) => {
  const role = roleOf(req.user);
  if (role === "admin" || role === "case_support") return true;
  if (role === "rcic") return { "consultant.user": { equals: (req.user as { id: number | string }).id } };
  return false;
};
// Schema only in this milestone; /api/booking (Calendly + Stripe) arrives with the booking milestone.
export const Bookings = lead("bookings", [
  { name: "contact", type: "relationship", relationTo: "contacts", required: true },
  { name: "consultant", type: "relationship", relationTo: "consultants" },
  { name: "topic", type: "text", required: true },
  { name: "program", type: "relationship", relationTo: "programs" },
  { name: "startsAt", type: "date", admin: { date: { pickerAppearance: "dayAndTime" } } },
  { name: "timezone", type: "text" },
  { name: "status", type: "select", required: true, defaultValue: "pending_payment", options: ["pending_payment", "confirmed", "cancelled", "expired", "completed"] },
  { name: "stripeSessionId", type: "text", index: true },
  { name: "schedulingBookingId", type: "text", index: true },
  { name: "agreementVersion", type: "text" },
  { name: "agreementHash", type: "text" },
  { name: "agreementAcceptedAt", type: "date" },
  { name: "ip", type: "text" },
  { name: "userAgent", type: "text" },
  { name: "amountCad", type: "number" },
  { name: "taxCad", type: "number" },
  { name: "caseSummary", type: "textarea", maxLength: 2000 },
  { name: "eligibilityResult", type: "relationship", relationTo: "eligibilityResults" },
], { access: { read: bookingRead, create: nobody, update: isStaff, delete: isAdmin } });

export const AlertSubscriptions = lead("alertSubscriptions", [
  { name: "contact", type: "relationship", relationTo: "contacts", required: true },
  { name: "channel", type: "select", required: true, defaultValue: "email", options: ["email", "whatsapp"] },
  { name: "categories", type: "text", hasMany: true },
  { name: "crs", type: "number" },
  { name: "active", type: "checkbox", defaultValue: true },
], { access: { read: isAdmin, create: nobody, update: isAdmin, delete: isAdmin } });

export const AuditLog: CollectionConfig = {
  slug: "auditLog",
  admin: { group: "Admin", defaultColumns: ["createdAt", "actor", "action", "entity", "entityId"] },
  access: { read: isAdmin, create: nobody, update: nobody, delete: nobody },
  fields: [
    { name: "actor", type: "text", required: true },
    { name: "action", type: "text", required: true },
    { name: "entity", type: "text", required: true },
    { name: "entityId", type: "text", required: true },
  ],
};

export const Users: CollectionConfig = {
  slug: "users",
  auth: { tokenExpiration: 60 * 60 * 8, maxLoginAttempts: 5, lockTime: 15 * 60 * 1000 },
  admin: { group: "Admin", useAsTitle: "email" },
  access: {
    read: ({ req }) => (roleOf(req.user) === "admin" ? true : req.user ? { id: { equals: (req.user as { id: number }).id } } : false),
    create: isAdmin, update: ({ req }) => (roleOf(req.user) === "admin" ? true : req.user ? { id: { equals: (req.user as { id: number }).id } } : false),
    delete: isAdmin,
    admin: ({ req }) => !!roleOf(req.user),
  },
  fields: [
    { name: "name", type: "text" },
    // Only admins can grant roles; a user can't promote themself.
    { name: "role", type: "select", required: true, defaultValue: "editor", saveToJWT: true, options: ["admin", "rcic", "editor", "case_support"], access: { create: adminField, update: adminField } },
  ],
};

export const leadCollections = [Contacts, Inquiries, Consents, EligibilityResults, Bookings, AlertSubscriptions, AuditLog, Users];
