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

test("header hides on scroll down, returns on scroll up, and never hides from keyboard focus", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const header = page.locator("header").first();
  await page.mouse.wheel(0, 900);
  await expect(header).not.toBeInViewport();
  await page.mouse.wheel(0, -200);
  await expect(header).toBeInViewport();
  await page.mouse.wheel(0, 600);
  await expect(header).not.toBeInViewport();
  await header.getByRole("link", { name: "Pricing" }).first().focus();
  await expect(header).toBeInViewport();
});

test("Goals menu opens on hover, survives a click, fits the screen and closes on leave", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const menu = page.locator("header nav[aria-label=Main] details");
  const label = menu.locator("summary");
  const panel = menu.locator("> div");
  await label.hover();
  await expect(panel).toBeVisible();
  await label.click();
  await expect(panel).toBeVisible();
  expect(await panel.evaluate((el) => el.scrollHeight - el.clientHeight)).toBe(0);
  await panel.getByRole("link", { name: "Express Entry", exact: true }).hover({ force: true });
  await page.waitForTimeout(500);
  await expect(panel).toBeVisible();
  await page.mouse.move(640, 715);
  await expect(panel).toBeHidden();
  await label.press("Enter");
  await expect(panel).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
});

test("hero tabs switch the headline", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  await page.getByRole("button", { name: "Fixed Written Fees" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("One Fixed Fee, Agreed in Writing");
});

test("blocks below the fold reveal on scroll and end fully visible", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const title = page.locator("#insights-title");
  await expect(title).toHaveCSS("opacity", "0");
  await title.scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 300);
  await expect(title).toHaveCSS("opacity", "1");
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
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    const bad = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(bad.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });
}
