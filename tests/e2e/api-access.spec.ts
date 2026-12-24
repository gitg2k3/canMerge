import { expect, test } from "@playwright/test";

// §14: an unauthenticated request to every lead collection returns 401/403.
const PRIVATE = ["contacts", "consents", "eligibilityResults", "bookings", "alertSubscriptions", "inquiries", "auditLog", "users"];

for (const c of PRIVATE) {
  test(`anonymous GET /api/${c} is refused`, async ({ request }) => {
    expect([401, 403]).toContain((await request.get(`/api/${c}`)).status());
  });
  test(`anonymous POST /api/${c} is refused`, async ({ request }) => {
    expect([401, 403]).toContain((await request.post(`/api/${c}`, { data: { email: "x@example.test", name: "x" } })).status());
  });
}

test("public story API never exposes unconsented stories or consent record refs (C3)", async ({ request }) => {
  const { docs } = await (await request.get("/api/stories?limit=100&depth=0")).json();
  expect(docs.map((d: { slug: string }) => d.slug)).not.toContain("sample-story-4");
  expect(docs.every((d: Record<string, unknown>) => !("consentRecordRef" in d))).toBe(true);
});

test("contact form submits through the real endpoint", async ({ page }) => {
  await page.context().addCookies([{ name: "cm_consent", value: encodeURIComponent('{"analytics":false,"marketing":false}'), url: "http://localhost" }]);
  await page.goto("/contact");
  await page.waitForLoadState("networkidle");
  await page.getByRole("textbox", { name: "Name", exact: true }).fill("E2E Person");
  await page.getByRole("textbox", { name: "Email", exact: true }).fill(`e2e-${Date.now()}@example.test`);
  await page.getByRole("textbox", { name: /Message/ }).fill("Hello from the end-to-end test.");
  await page.getByRole("checkbox").first().check();
  const [res] = await Promise.all([page.waitForResponse("**/api/contact"), page.getByRole("button", { name: /send/i }).click()]);
  expect(res.status()).toBe(200);
});
