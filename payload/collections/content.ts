// Public site content (spec §11.1). Field names match lib/data/types.ts so lib/data maps them 1:1.
import type { CollectionConfig, Field } from "payload";
import type { FieldAccess, Where } from "payload";
import { canEditContent, publishedOrStaff, anyone } from "../access";
import { revalidateAfterChange, revalidateAfterDelete } from "../hooks";

export const GOALS = ["study", "work", "pr", "family", "citizenship", "refusals", "employers"] as const;

const content = (slug: string, fields: Field[], extra: Partial<CollectionConfig> = {}): CollectionConfig => ({
  slug,
  access: { read: publishedOrStaff, create: canEditContent, update: canEditContent, delete: canEditContent },
  versions: { drafts: true, maxPerDoc: 50 },
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  fields,
  ...extra,
});

const publicStories: Where = {
  and: [{ _status: { equals: "published" } }, { consentOnFile: { equals: true } }, { consentDate: { exists: true } }, { consentRecordRef: { exists: true } }],
};
const staffOnlyField: FieldAccess = ({ req }) => !!req.user;
const slugField: Field = { name: "slug", type: "text", required: true, unique: true, index: true };
const goalField = (name = "goal", unique = false): Field => ({ name, type: "select", required: true, unique, options: [...GOALS] });
const texts = (name: string, label?: string): Field => ({ name, label, type: "array", fields: [{ name: "text", type: "text", required: true }] });
const paragraphs = (name: string): Field => ({ name, type: "array", fields: [{ name: "text", type: "textarea", required: true }] });
const sources: Field = { name: "officialSources", type: "array", fields: [{ name: "label", type: "text", required: true }, { name: "url", type: "text", required: true }] };
const faqItems: Field = { name: "faqs", type: "array", fields: [{ name: "question", type: "text", required: true }, { name: "answer", type: "textarea", required: true }] };

export const Goals = content("goals", [
  goalField("slug", true),
  { name: "title", type: "text", required: true },
  { name: "whoFor", type: "textarea", required: true },
  { name: "order", type: "number", required: true },
  { name: "heroCopy", type: "textarea", required: true },
  { name: "scenarios", type: "array", fields: [{ name: "title", type: "text", required: true }, { name: "body", type: "textarea", required: true }, { name: "program", type: "text", required: true }] },
], { admin: { useAsTitle: "title", defaultColumns: ["title", "slug", "order"] } });

export const Programs = content("programs", [
  slugField,
  goalField(),
  { name: "title", type: "text", required: true },
  { name: "summary", type: "textarea", required: true },
  // enumName avoids a clash with the drafts column `_status` (both would map to enum_programs_status).
  { name: "status", type: "select", required: true, defaultValue: "open", enumName: "enum_programs_program_status", options: ["open", "paused", "closed"] },
  { name: "permanent", type: "checkbox", defaultValue: false },
  { name: "govFeeRefs", type: "relationship", relationTo: "govFees", hasMany: true },
  { name: "processingNote", type: "text", required: true },
  { name: "fundsNote", type: "text" },
  { name: "nextStep", type: "text", required: true },
  { name: "featured", type: "checkbox", defaultValue: false },
  { name: "whoFor", type: "textarea", required: true },
  { name: "eligibility", type: "array", fields: [{ name: "text", type: "textarea", required: true }, { name: "sourceUrl", type: "text", required: true }] },
  { name: "steps", type: "array", fields: [{ name: "title", type: "text", required: true }, { name: "body", type: "textarea", required: true }] },
  texts("documents"),
  texts("mistakes"),
  faqItems,
  sources,
  // C7: RCIC review; pages older than 90 days show "under review".
  { name: "reviewedBy", type: "relationship", relationTo: "consultants", filterOptions: { isLicensed: { equals: true } } },
  { name: "reviewedAt", type: "date" },
], { admin: { useAsTitle: "title", defaultColumns: ["title", "goal", "status", "reviewedAt"] } });

export const Packages = content("packages", [
  { name: "program", type: "relationship", relationTo: "programs", required: true },
  { name: "tier", type: "select", required: true, options: ["diy_review", "guided", "full_service"] },
  { name: "priceCad", type: "number", required: true, min: 0 },
  texts("inclusions"),
  { name: "supportDuration", type: "text", required: true },
  { name: "extraApplicantFee", type: "number", min: 0 },
  { name: "priorRefusalSurcharge", type: "number", min: 0 },
  { name: "milestones", type: "array", fields: [{ name: "label", type: "text", required: true }, { name: "percent", type: "number", required: true, min: 0, max: 100 }] },
], { admin: { useAsTitle: "tier", defaultColumns: ["program", "tier", "priceCad"] } });

export const GovFees = content("govFees", [
  { name: "key", type: "text", required: true, unique: true, admin: { description: "Stable id used by programs (e.g. pr-processing)." } },
  { name: "label", type: "text", required: true },
  { name: "amountCad", type: "number", min: 0, admin: { description: "Leave empty until checked against the source (VERIFY)." } },
  { name: "sourceUrl", type: "text", required: true },
  { name: "lastChecked", type: "date" },
], { admin: { useAsTitle: "label" } });

export const Consultants = content("consultants", [
  slugField,
  { name: "name", type: "text", required: true },
  { name: "photo", type: "upload", relationTo: "media" },
  { name: "title", type: "text", required: true },
  { name: "rcicNumber", type: "text" },
  { name: "licenceClass", type: "text" },
  { name: "registerUrl", type: "text", required: true },
  { name: "bio", type: "textarea", required: true },
  texts("languages"),
  texts("specialties"),
  texts("credentials"),
  { name: "calUserId", type: "text", admin: { description: "Scheduling-tool user/event id." } },
  { name: "featured", type: "checkbox", defaultValue: false },
  { name: "isLicensed", type: "checkbox", defaultValue: false, admin: { description: "Only licensed RCICs can be booked or give advice (C6)." } },
  { name: "user", type: "relationship", relationTo: "users", admin: { description: "Staff login for this consultant (sees own bookings)." } },
], {
  admin: { useAsTitle: "name", defaultColumns: ["name", "rcicNumber", "isLicensed"] },
  hooks: {
    beforeValidate: [({ data }) => {
      // C6: a licensed consultant must show a CICC registration number.
      if (data?.isLicensed && !data.rcicNumber) throw new Error("A licensed consultant needs an RCIC number.");
      return data;
    }],
    afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete],
  },
});

export const Stories = content("stories", [
  slugField,
  { name: "displayName", type: "text", required: true },
  { name: "program", type: "relationship", relationTo: "programs", required: true },
  { name: "originCountry", type: "text", required: true },
  { name: "language", type: "text", required: true },
  { name: "outcomeLine", type: "text", required: true },
  { name: "quote", type: "textarea", required: true },
  { name: "timeline", type: "array", fields: [{ name: "date", type: "text", required: true }, { name: "label", type: "text", required: true }] },
  { name: "consultant", type: "relationship", relationTo: "consultants" },
  // C3: the story is public only when all three are set.
  { name: "consentOnFile", type: "checkbox", defaultValue: false },
  { name: "consentDate", type: "date" },
  { name: "consentRecordRef", type: "text", access: { read: staffOnlyField }, admin: { description: "Where the signed consent form is kept in CanMerge's own records. Do not upload the form." } },
], {
  admin: { useAsTitle: "displayName" },
  // C3: the public (REST, GraphQL and site) only ever sees published stories with full consent.
  access: {
    read: ({ req }) => (req.user ? true : publicStories),
    create: canEditContent, update: canEditContent, delete: canEditContent,
  },
});

export const Draws = content("draws", [
  { name: "key", type: "text", required: true, unique: true },
  { name: "date", type: "date", required: true },
  { name: "program", type: "select", required: true, options: ["EE", "OINP", "Other"] },
  { name: "category", type: "text", required: true },
  { name: "itas", type: "number", required: true, min: 0 },
  { name: "crsCutoff", type: "number" },
  { name: "sourceUrl", type: "text", required: true },
], { versions: false, admin: { useAsTitle: "category", defaultColumns: ["date", "program", "category", "crsCutoff"] }, access: { read: anyone, create: canEditContent, update: canEditContent, delete: canEditContent } });

export const Updates = content("updates", [
  slugField,
  { name: "title", type: "text", required: true },
  { name: "date", type: "date", required: true },
  { name: "goals", type: "select", hasMany: true, options: [...GOALS] },
  { name: "summary", type: "textarea", required: true },
  { name: "whatItMeans", type: "textarea", required: true },
  { name: "sourceUrl", type: "text", required: true },
], { admin: { useAsTitle: "title" } });

export const Guides = content("guides", [
  slugField,
  { name: "title", type: "text", required: true },
  { name: "author", type: "relationship", relationTo: "consultants", required: true },
  { name: "publishedAt", type: "date", required: true },
  { name: "reviewedAt", type: "date", admin: { description: "Set when an RCIC has reviewed this guide. Empty shows the \"under review\" banner (C7)." } },
  { name: "readTime", type: "number", required: true, min: 1 },
  goalField(),
  { name: "summary", type: "textarea", required: true },
  // shortcut: plain paragraphs; switch to Lexical rich text when guides need headings/lists.
  paragraphs("body"),
  sources,
  { name: "relatedTool", type: "text" },
], { admin: { useAsTitle: "title" } });

export const Faqs = content("faqs", [
  { name: "question", type: "text", required: true },
  { name: "answer", type: "textarea", required: true },
  { name: "tags", type: "text", hasMany: true },
], { versions: false, admin: { useAsTitle: "question" }, access: { read: anyone, create: canEditContent, update: canEditContent, delete: canEditContent } });

export const RuleSets = content("ruleSets", [
  { name: "version", type: "text", required: true, unique: true },
  { name: "effectiveFrom", type: "date", required: true },
  { name: "json", type: "json", required: true },
  { name: "sourceUrl", type: "text", required: true },
  { name: "verifiedBy", type: "relationship", relationTo: "consultants" },
  { name: "verifiedAt", type: "date" },
], { admin: { useAsTitle: "version", description: "Reference copy of lib/eligibility rule tables for RCIC sign-off. The calculators use the version in code." } });

export const LegalPages = content("legalPages", [
  { name: "slug", type: "select", required: true, unique: true, options: ["privacy", "terms", "disclaimer", "complaints", "accessibility", "cookies"] },
  { name: "title", type: "text", required: true },
  paragraphs("body"),
  { name: "version", type: "text", required: true },
  { name: "effectiveDate", type: "date", required: true },
], { admin: { useAsTitle: "title" } });

export const Agreements = content("agreements", [
  { name: "type", type: "select", required: true, options: ["consultation", "service"] },
  { name: "version", type: "text", required: true },
  { name: "body", type: "textarea", required: true, admin: { description: "Placeholders like {rcicName} are filled at booking time (C5)." } },
  { name: "effectiveDate", type: "date", required: true },
], { admin: { useAsTitle: "version" } });

export const Media: CollectionConfig = {
  slug: "media",
  access: { read: anyone, create: canEditContent, update: canEditContent, delete: canEditContent },
  // shortcut: files on local disk; switch to an S3-compatible bucket or Vercel Blob adapter before deploying (Vercel disk is ephemeral).
  upload: { mimeTypes: ["image/*", "application/pdf"] },
  fields: [{ name: "alt", type: "text", required: true }],
};

export const contentCollections = [Goals, Programs, Packages, GovFees, Consultants, Stories, Draws, Updates, Guides, Faqs, RuleSets, LegalPages, Agreements, Media];
