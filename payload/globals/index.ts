import type { GlobalConfig } from "payload";
import { anyone, isAdmin, canEditContent } from "../access";
import { revalidateGlobal } from "../hooks";

const textList = (name: string) => ({ name, type: "array" as const, fields: [{ name: "text", type: "text" as const, required: true }] });

export const Settings: GlobalConfig = {
  slug: "settings",
  access: { read: anyone, update: isAdmin },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    { name: "isPlaceholder", type: "checkbox", defaultValue: true, admin: { description: "Shows the 'preview build' ribbon. Untick at launch." } },
    { name: "companyName", type: "text", required: true },
    { name: "phone", type: "text", required: true },
    { name: "whatsapp", type: "text", required: true, admin: { description: "Digits only, for wa.me links." } },
    { name: "email", type: "email", required: true },
    textList("address"),
    textList("hoursEt"),
    textList("openingHours"),
    { name: "consultPrice", type: "number", required: true, min: 0 },
    { name: "consultLength", type: "number", required: true, min: 15 },
    { name: "feeCreditDays", type: "number", required: true, min: 0 },
    { name: "rescheduleCutoffHours", type: "number", defaultValue: 24, min: 0 },
    { name: "taxRate", type: "number", required: true, min: 0, max: 1, admin: { description: "TODO(CanMerge): confirm HST rules with accountant." } },
    { name: "taxLabel", type: "text", required: true },
    { name: "foundedYear", type: "number", required: true },
    // C2: verifiable stats only; empty hides the item.
    { name: "googleRating", type: "number", min: 0, max: 5 },
    { name: "googleReviewCount", type: "number", min: 0 },
    { name: "googlePlaceId", type: "text" },
    { name: "ciccLogoApproved", type: "checkbox", defaultValue: false },
    { name: "primaryRcicNumber", type: "text" },
    { name: "social", type: "array", fields: [{ name: "label", type: "text", required: true }, { name: "url", type: "text", required: true }] },
  ],
};

export const Home: GlobalConfig = {
  slug: "home",
  access: { read: anyone, update: canEditContent },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    { name: "hero", type: "group", fields: [
      { name: "title", type: "text", required: true },
      { name: "scriptWords", type: "array", fields: [{ name: "text", type: "text", required: true }, { name: "lang", type: "select", required: true, options: ["pa", "hi", "gu"] }] },
      { name: "subtitle", type: "textarea", required: true },
    ] },
    { name: "steps", type: "array", fields: [{ name: "title", type: "text", required: true }, { name: "body", type: "textarea", required: true }] },
    { name: "comparison", type: "array", fields: [{ name: "label", type: "text", required: true }, { name: "withUs", type: "text", required: true }, { name: "alone", type: "text", required: true }] },
    { name: "principalNote", type: "group", fields: [{ name: "quote", type: "textarea", required: true }, { name: "consultant", type: "relationship", relationTo: "consultants", required: true }] },
  ],
};

export const globals = [Settings, Home];
