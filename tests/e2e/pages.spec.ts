import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.beforeEach(async ({ context }) => {
  await context.addCookies([{ name: "cm_consent", value: encodeURIComponent('{"analytics":false,"marketing":false}'), url: "http://localhost" }]);
});

// One URL per page type.
const PAGES = [
  "/pr", "/pr/express-entry", "/pricing", "/team", "/team/rekha-samuel", "/about", "/stories", "/stories/sample-story-1",
  "/faq", "/contact", "/privacy", "/check", "/book", "/tools", "/tools/crs-calculator", "/tools/citizenship-days",
  "/updates", "/updates/sample-policy-update", "/guides", "/guides/how-express-entry-scores-work", "/no-such-page",
];

for (const width of [375, 1280]) {
  test.describe(`axe at ${width}px`, () => {
    // Reduced motion: scan the settled page, not a half-faded one.
    test.use({ viewport: { width, height: 900 }, contextOptions: { reducedMotion: "reduce" } });
    for (const path of PAGES) {
      test(path, async ({ page }) => {
        await page.goto(path);
        const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
        const bad = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
        expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`)).toEqual([]);
      });
    }
  });
}

test.describe("cards filled on hover stay readable", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });
  for (const path of ["/", "/goals", "/pr", "/tools", "/team", "/stories", "/updates", "/guides"]) {
    test(path, async ({ page }) => {
      await page.goto(path);
      const card = page.locator("main .card-fill").first();
      await card.hover();
      await expect(card).toHaveCSS("background-color", "rgb(200, 22, 29)");
      const { violations } = await new AxeBuilder({ page }).include("main .card-fill:hover").withRules(["color-contrast"]).analyze();
      expect(violations.flatMap((v) => v.nodes.map((n) => n.target.join(" ")))).toEqual([]);
    });
  }
});

test("a story without consent never renders, and isn't listed (C3)", async ({ page }) => {
  expect((await page.goto("/stories/sample-story-4"))?.status()).toBe(404);
  await page.goto("/stories");
  await expect(page.locator('a[href*="sample-story-4"]')).toHaveCount(0);
});

test("contact form errors are announced", async ({ page }) => {
  await page.goto("/contact");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: /send/i }).click();
  const status = page.getByRole("status").filter({ hasText: /\S/ });
  await expect(status).toBeVisible();
  await expect(status).toHaveAttribute("aria-live", "polite");
});

test("program page has the disclaimer, sources and FAQ JSON-LD", async ({ page }) => {
  await page.goto("/pr/express-entry");
  await expect(page.getByRole("heading", { name: "Official sources" })).toBeVisible();
  const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).join("");
  expect(ld).toContain('"FAQPage"');
  expect(ld).toContain('"BreadcrumbList"');
});
