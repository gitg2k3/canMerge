import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { getPayload, type Payload } from "payload";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const BASE = process.env.INTEGRATION_BASE ?? "http://localhost:3000";
const ANSWERS = {
  goal: "pr", age: 29, citizenship: "IN", residence: "IN", maritalStatus: "single",
  education: { level: "bachelors", inCanada: false, ecaDone: true }, canadianWorkYears: 0, foreignWorkYears: 3,
  language: { test: "IELTS", scores: { s: 7, l: 8, r: 7, w: 7 } },
};

let payload: Payload;
const email = `it-${randomUUID().slice(0, 8)}@example.test`;
const post = (path: string, body: unknown) =>
  fetch(BASE + path, { method: "POST", headers: { "content-type": "application/json", "user-agent": "integration-test", "x-forwarded-for": `10.0.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}` }, body: JSON.stringify(body) });
const contactOf = async (e: string) => (await payload.find({ collection: "contacts", where: { email: { equals: e } }, overrideAccess: true })).docs;
const rowsFor = async <C extends "consents" | "eligibilityResults" | "inquiries" | "alertSubscriptions">(collection: C, contact: number) =>
  (await payload.find({ collection, where: { contact: { equals: contact } }, overrideAccess: true, depth: 0, pagination: false })).docs;

beforeAll(async () => {
  const { default: config } = await import("../../payload/payload.config");
  payload = await getPayload({ config });
});
afterAll(async () => {
  // Remove this run's contact and everything linked to it.
  for (const c of await contactOf(email)) {
    for (const coll of ["consents", "eligibilityResults", "inquiries", "alertSubscriptions"] as const) {
      await payload.delete({ collection: coll, where: { contact: { equals: c.id } }, overrideAccess: true });
    }
    await payload.delete({ collection: "contacts", id: c.id, overrideAccess: true });
  }
});

describe("POST /api/check", () => {
  it("saves contact, consent rows and a server-computed result", async () => {
    const res = await post("/api/check", { contact: { name: "Int Test", email: email.toUpperCase() }, consent: { privacy: true, marketingEmail: true }, answers: ANSWERS, result: { crsEstimate: { total: 9999 } } });
    expect(res.status).toBe(200);
    const { resultId } = await res.json();
    const [c] = await contactOf(email);
    expect(c).toMatchObject({ email, name: "Int Test", source: "check" });
    const consents = await rowsFor("consents", c.id);
    expect(consents.map((x) => [x.type, x.granted]).sort()).toEqual([["marketing_email", true], ["marketing_whatsapp", false], ["privacy", true]]);
    expect(consents.every((x) => x.ip && x.userAgent === "integration-test" && x.textVersion)).toBe(true);
    const [r] = await rowsFor("eligibilityResults", c.id);
    expect(String(r.id)).toBe(resultId);
    expect(r.ruleSetVersion).toBeTruthy();
    // The browser's claimed score is ignored; the server's own calculation is stored.
    expect((r.result as { crsEstimate: { total: number } }).crsEstimate.total).toBe(429);
  });

  it("reuses the contact for the same email", async () => {
    expect((await post("/api/check", { contact: { name: "Int Test", email }, consent: { privacy: true }, answers: ANSWERS })).status).toBe(200);
    const contacts = await contactOf(email);
    expect(contacts).toHaveLength(1);
    expect(await rowsFor("eligibilityResults", contacts[0].id)).toHaveLength(2);
  });

  it("writes nothing for a bad email or missing privacy consent", async () => {
    const other = `nope-${randomUUID().slice(0, 8)}@example.test`;
    expect((await post("/api/check", { contact: { name: "X", email: "not-an-email" }, consent: { privacy: true }, answers: ANSWERS })).status).toBe(400);
    expect((await post("/api/check", { contact: { name: "X", email: other }, consent: { privacy: false }, answers: ANSWERS })).status).toBe(400);
    expect(await contactOf(other)).toHaveLength(0);
  });

  it("rejects malformed answers without saving", async () => {
    const other = `bad-${randomUUID().slice(0, 8)}@example.test`;
    expect((await post("/api/check", { contact: { name: "X", email: other }, consent: { privacy: true }, answers: { goal: "pr" } })).status).toBe(400);
    expect(await contactOf(other)).toHaveLength(0);
  });
});

describe("contact, alerts, email-result", () => {
  it("stores the contact message as an inquiry", async () => {
    expect((await post("/api/contact", { contact: { name: "Int Test", email }, consent: { privacy: true }, goal: "pr", message: "Integration test message." })).status).toBe(200);
    const [c] = await contactOf(email);
    expect((await rowsFor("inquiries", c.id))[0]).toMatchObject({ goal: "pr", message: "Integration test message." });
  });
  it("alerts need explicit consent and upsert one subscription", async () => {
    expect((await post("/api/alerts", { email, consent: false, categories: [] })).status).toBe(400);
    for (const crs of [450, 470]) expect((await post("/api/alerts", { email, consent: true, crs, categories: ["CEC"] })).status).toBe(200);
    const [c] = await contactOf(email);
    const subs = await rowsFor("alertSubscriptions", c.id);
    expect(subs).toHaveLength(1);
    expect(subs[0]).toMatchObject({ crs: 470, active: true });
  });
  it("email-result rejects unknown tools", async () => {
    expect((await post("/api/email-result", { email, consent: true, tool: "nope", result: {} })).status).toBe(400);
    expect((await post("/api/email-result", { email, consent: true, tool: "proof-of-funds", result: { required: 15263 } })).status).toBe(200);
  });
});

describe("audit log", () => {
  it("records every lead write", async () => {
    const [c] = await contactOf(email);
    const logs = await payload.find({ collection: "auditLog", where: { and: [{ entity: { equals: "contacts" } }, { entityId: { equals: String(c.id) } }] }, overrideAccess: true, pagination: false });
    expect(logs.docs.map((l) => l.action)).toContain("create");
    const results = await rowsFor("eligibilityResults", c.id);
    const resultLogs = await payload.find({ collection: "auditLog", where: { and: [{ entity: { equals: "eligibilityResults" } }, { entityId: { in: results.map((r) => String(r.id)) } }] }, overrideAccess: true });
    expect(resultLogs.totalDocs).toBe(results.length);
  });
});
