import { expect, test } from "@playwright/test";

test.beforeEach(async ({ context }) => {
  await context.addCookies([{ name: "cm_consent", value: encodeURIComponent('{"analytics":false,"marketing":false}'), url: "http://localhost" }]);
});

test("tools index lists all five tools", async ({ page }) => {
  await page.goto("/tools");
  await expect(page.getByRole("main").locator("li.card").getByRole("link")).toHaveCount(5);
});

test("proof of funds: result, shareable URL is noindex, page itself is indexable", async ({ page }) => {
  await page.goto("/tools/proof-of-funds");
  await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(ld.some((t) => t.includes('"WebApplication"'))).toBe(true);
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Family size").fill("3");
  await page.getByRole("button", { name: "Show amount" }).click();
  await expect(page.getByTestId("funds-required")).toHaveText("$23,360");
  await expect(page).toHaveURL(/\?r=/);
  await page.reload();
  await expect(page.getByTestId("funds-required")).toHaveText("$23,360");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});

test("CRS calculator matches the engine (fixture p01 = 429)", async ({ page }) => {
  await page.goto("/tools/crs-calculator");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Age", { exact: true }).fill("29");
  await page.getByLabel("Years of skilled work outside Canada").fill("3");
  await page.getByLabel("First official language test").selectOption("IELTS");
  for (const [k, v] of [["s", "7"], ["l", "8"], ["r", "7"], ["w", "7"]]) await page.locator(`#c-l1-${k}`).fill(v);
  await page.getByRole("button", { name: "Calculate my score" }).click();
  await expect(page.getByTestId("crs-total")).toHaveText("429");
});

test("citizenship days and bad dates", async ({ page }) => {
  await page.goto("/tools/citizenship-days");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Date you became a PR").fill("2020-01-01");
  await page.getByLabel("Date you plan to apply").fill("2026-12-17");
  await page.getByRole("button", { name: "Count my days" }).click();
  await expect(page.getByTestId("days-total")).toContainText("1827");
  await page.getByLabel("Date you became a PR").fill("2027-01-01");
  await page.getByRole("button", { name: "Count my days" }).click();
  await expect(page.getByText("PR date is after the application date.")).toBeVisible();
});

test("unknown tool is a 404", async ({ page }) => {
  const res = await page.goto("/tools/nope");
  expect(res?.status()).toBe(404);
});
