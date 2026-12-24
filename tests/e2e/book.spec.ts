import { expect, test } from "@playwright/test";

test.beforeEach(async ({ context }) => {
  await context.addCookies([{ name: "cm_consent", value: encodeURIComponent('{"analytics":false,"marketing":false}'), url: "http://localhost" }]);
});

const next = (page: import("@playwright/test").Page) => page.getByRole("button", { name: "Continue", exact: true }).click();

test("booking needs the agreement, and shows price, tax and credit before Pay", async ({ page }) => {
  await page.goto("/book?topic=express-entry");
  await page.waitForLoadState("networkidle");
  // Topic pre-filled, so we start at the consultant step. Unlicensed staff are never offered (C6).
  await expect(page.getByRole("heading", { name: "Choose a consultant" })).toBeVisible();
  await expect(page.getByText("maria-lawrence")).toHaveCount(0);
  await page.getByRole("radio", { name: "First available" }).check();
  await next(page);

  await expect(page.getByText(/Toronto:/).first()).toBeVisible();
  await page.getByRole("radio").first().check();
  await next(page);

  await page.getByRole("textbox", { name: "Name", exact: true }).fill("Test Person");
  await page.getByRole("textbox", { name: "Email", exact: true }).fill("test@example.test");
  await page.getByLabel(/may store my details/).check();
  // C5: agreement names the RCIC with their CICC number, and the client.
  const agreement = page.getByTestId("agreement");
  await expect(agreement).toContainText(/CICC registration number \S+/);
  await expect(agreement).toContainText("Test Person");
  await next(page);
  await expect(page.getByText("Please read and accept the consultation agreement.")).toBeVisible();
  await page.getByLabel(/accept the consultation agreement/).check();
  await next(page);

  const summary = page.getByTestId("pay-summary");
  await expect(summary).toContainText("Price");
  await expect(summary).toContainText(/HST/);
  await expect(summary).toContainText("Total");
  await expect(page.getByText(/credited toward it/)).toBeVisible();
  await page.getByRole("button", { name: /^Pay / }).click();
  await expect(page.getByRole("heading", { name: "You're booked" })).toBeVisible();
});

test("an unlicensed team member's profile has no booking button (C6)", async ({ page }) => {
  await page.goto("/team/maria-lawrence");
  await expect(page.getByRole("link", { name: /^Book with/ })).toHaveCount(0);
  await page.goto("/team/rekha-samuel");
  await expect(page.getByRole("link", { name: /^Book with/ })).toBeVisible();
});
