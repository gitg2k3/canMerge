import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const ANALYTICS = /plausible|google-analytics|googletagmanager|posthog/;

test.describe("home at 375×812 (§5.2)", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("headline, goal picker and primary CTA are on the first screen", async ({ page }) => {
    await page.goto("/");
    // Choose cookies first so the banner isn't judged as covering the hero.
    await page.getByRole("button", { name: "Reject all" }).click();
    await expect(page.getByRole("region", { name: "Cookies" })).toBeHidden();
    const inView = async (loc: ReturnType<typeof page.locator>) => {
      const box = await loc.boundingBox();
      expect(box, "element rendered").not.toBeNull();
      expect(box!.y + box!.height).toBeLessThanOrEqual(812);
    };
    await inView(page.getByRole("heading", { level: 1 }));
    await inView(page.getByRole("group", { name: "What's your goal?" }));
    await inView(page.locator("#hero-title ~ div a").first());
  });

  test("picking a goal updates the CTA and the route card", async ({ page }) => {
    await page.goto("/");
    await page.locator("label").filter({ hasText: /^PR$/ }).click();
    await expect(page.locator("#hero-title ~ div a").first()).toHaveAttribute("href", "/check?goal=pr");
    await expect(page.getByRole("region", { name: "Your likely route" })).toContainText("Express Entry");
  });
});

test("C12: no analytics requests before consent; Reject as prominent as Accept", async ({ page }) => {
  const hits: string[] = [];
  page.on("request", (r) => ANALYTICS.test(r.url()) && hits.push(r.url()));
  await page.goto("/");
  const accept = await page.getByRole("button", { name: "Accept all" }).boundingBox();
  const reject = await page.getByRole("button", { name: "Reject all" }).boundingBox();
  expect(Math.abs(accept!.height - reject!.height)).toBeLessThan(2);
  expect(Math.abs(accept!.width - reject!.width)).toBeLessThan(2);
  await page.waitForLoadState("networkidle");
  expect(hits).toEqual([]);
});

test("old URLs 301 to new ones", async ({ request }) => {
  const res = await request.get("/permanent-visa", { maxRedirects: 0 });
  expect(res.status()).toBe(301);
  expect(res.headers().location).toBe("/pr");
});

test("unknown URL returns the 404 page", async ({ page }) => {
  const res = await page.goto("/no-such-page");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("We couldn't find that page");
});

for (const width of [375, 1280]) {
  test(`axe: no serious or critical issues on home at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    const bad = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(bad.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });
}
