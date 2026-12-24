import { expect, test } from "@playwright/test";

test.beforeEach(async ({ context }) => {
  // Pre-set a consent choice so the banner doesn't sit over the quiz buttons.
  await context.addCookies([{ name: "cm_consent", value: encodeURIComponent('{"analytics":false,"marketing":false}'), url: "http://localhost" }]);
});

test("full PR check: disclaimer sits above the score; result saves and links to booking", async ({ page }) => {
  await page.goto("/check?goal=pr");
  await expect(page.getByRole("radio", { name: "Permanent residence" })).toBeChecked();
  await page.getByRole("button", { name: "Next", exact: true }).click();

  // Validation is announced, then the profile step.
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByText("Enter your age.")).toBeVisible();
  await page.getByLabel("Your age").fill("29");
  await page.getByLabel("Marital status").selectOption("single");
  await page.getByRole("button", { name: "Next", exact: true }).click();

  await page.getByLabel("Your highest education").selectOption("bachelors");
  await page.getByRole("button", { name: "Next", exact: true }).click();

  await page.getByLabel("Years of skilled work outside Canada").fill("3");
  await page.getByRole("button", { name: "Next", exact: true }).click();

  await page.getByLabel("Your first official language test").selectOption("IELTS");
  for (const [label, v] of [["Speaking", "7"], ["Listening", "8"], ["Reading", "7"], ["Writing", "7"]]) {
    await page.locator("#l1-" + label[0].toLowerCase()).fill(v);
  }
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("button", { name: "See my result" }).click();

  const disclaimer = page.getByTestId("result-disclaimer");
  const total = page.getByTestId("crs-total");
  await expect(total).toHaveText("429"); // fixture p01
  const [d, t] = [await disclaimer.boundingBox(), await total.boundingBox()];
  expect(d!.y).toBeLessThan(t!.y);
  await expect(page.getByText(/rule set/)).toBeVisible();
  await expect(page.locator("main")).not.toContainText(/you qualify|you are eligible/i);

  await page.getByRole("button", { name: "Save my result" }).click();
  // Marketing boxes start unticked (C11); privacy consent is required.
  await expect(page.getByLabel(/draw alerts/)).not.toBeChecked();
  await page.getByRole("textbox", { name: "Name", exact: true }).fill("Test Person");
  await page.getByRole("textbox", { name: "Email", exact: true }).fill("test@example.test");
  await page.getByRole("button", { name: "Save and email me" }).click();
  await expect(page.getByText("Please agree to how we'll use your details.")).toBeVisible();
  await page.getByLabel(/may store my answers/).check();
  await page.getByRole("button", { name: "Save and email me" }).click();
  await expect(page.getByRole("link", { name: "Book a consultation" })).toHaveAttribute("href", /\/book\?result=/);
});

test("non-PR goal shows routes without a CRS number", async ({ page }) => {
  await page.goto("/check?goal=family");
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByLabel("Your age").fill("40");
  await page.getByLabel("Marital status").selectOption("married");
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("button", { name: "See my result" }).click();
  await expect(page.getByTestId("result-disclaimer")).toBeVisible();
  await expect(page.getByTestId("crs-total")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Spousal sponsorship" })).toBeVisible();
});

test("quiz is keyboard operable and answers survive a reload", async ({ page }) => {
  await page.goto("/check?goal=pr");
  await page.waitForLoadState("networkidle"); // wait for hydration
  await page.getByRole("button", { name: "Next", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "About you" })).toBeFocused();
  await page.getByLabel("Your age").fill("33");
  await page.reload();
  await expect(page.getByLabel("Your age")).toHaveValue("33");
});
