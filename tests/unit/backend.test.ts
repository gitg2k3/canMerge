import { describe, expect, it } from "vitest";
import { canEditContent, isAdmin, isStaff, publishedOrStaff, type Role } from "@/payload/access";
import { Consultants } from "@/payload/collections/content";
import { AuditLog, Consents, Contacts, EligibilityResults, Inquiries, leadCollections } from "@/payload/collections/leads";
import { contactProblem, emailProblem, messageProblem } from "@/lib/validation";

const as = (role?: Role) => ({ req: { user: role ? { id: 1, role } : null } }) as never;
const call = (fn: unknown, role?: Role) => (fn as (a: unknown) => unknown)(as(role));

describe("validation (shared by browser and API)", () => {
  it("contact + consent", () => {
    expect(contactProblem({ name: "A", email: "a@b.co" }, { privacy: true })).toBeNull();
    expect(contactProblem({ name: " ", email: "a@b.co" }, { privacy: true })).toMatch(/name/);
    expect(contactProblem({ name: "A", email: "nope" }, { privacy: true })).toMatch(/email/);
    expect(contactProblem({ name: "A", email: "a@b.co" }, { privacy: false })).toMatch(/agree/);
    expect(contactProblem(undefined, undefined)).toMatch(/name/);
    expect(contactProblem({ name: "x".repeat(201), email: "a@b.co" }, { privacy: true })).toMatch(/too long/);
  });
  it("email and message", () => {
    expect(emailProblem("a@b.co")).toBeNull();
    expect(emailProblem(42)).toMatch(/email/);
    expect(messageProblem("short")).toMatch(/more/);
    expect(messageProblem("long enough message")).toBeNull();
    expect(messageProblem("x".repeat(5001))).toMatch(/5,000/);
  });
});

describe("roles (§11.2)", () => {
  it("only staff who handle leads can read them; editors and the public can't", () => {
    for (const r of ["admin", "rcic", "case_support"] as Role[]) expect(call(isStaff, r)).toBe(true);
    expect(call(isStaff, "editor")).toBe(false);
    expect(call(isStaff)).toBe(false);
  });
  it("content editing and admin-only", () => {
    expect(call(canEditContent, "editor")).toBe(true);
    expect(call(canEditContent, "case_support")).toBe(false);
    expect(call(isAdmin, "rcic")).toBe(false);
    expect(call(isAdmin, "admin")).toBe(true);
  });
  it("the public sees published content only", () => {
    expect(call(publishedOrStaff)).toEqual({ _status: { equals: "published" } });
    expect(call(publishedOrStaff, "editor")).toBe(true);
  });
  it("no lead collection is publicly readable or creatable", () => {
    for (const c of leadCollections) {
      expect(call(c.access?.read)).toBeFalsy();
      if (c.slug !== "users") expect(call(c.access?.create)).toBe(false);
    }
  });
  it("consents and the audit log can't be edited or deleted, even by admins", () => {
    for (const c of [Consents, AuditLog]) {
      expect(call(c.access?.update, "admin")).toBe(false);
      expect(call(c.access?.delete, "admin")).toBe(false);
    }
  });
  it("editors never see leads; case support doesn't see eligibility answers", () => {
    for (const c of [Contacts, Inquiries, EligibilityResults]) expect(call(c.access?.read, "editor")).toBeFalsy();
    expect(call(EligibilityResults.access?.read, "case_support")).toBe(false);
    expect(call(EligibilityResults.access?.read, "rcic")).toBe(true);
  });
});

describe("C6: licensed consultants need an RCIC number", () => {
  const hook = Consultants.hooks!.beforeValidate![0] as (a: { data: Record<string, unknown> }) => unknown;
  it("blocks isLicensed without a number, allows the rest", () => {
    expect(() => hook({ data: { isLicensed: true, rcicNumber: "" } })).toThrow(/RCIC number/);
    expect(hook({ data: { isLicensed: true, rcicNumber: "R1" } })).toBeTruthy();
    expect(hook({ data: { isLicensed: false } })).toBeTruthy();
  });
});
