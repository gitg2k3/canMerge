// C7: list program pages and guides whose RCIC review is missing or older than 90 days.
// Those pages already show an "under review" banner; this report tells the team which ones to review.
// Reads the CMS when DATABASE_URI is set, else the fixtures. Warns only; STRICT_REVIEWS=1 fails the run.
import { isReviewCurrent } from "../lib/data";
import { guides } from "../lib/data/fixtures/content";
import { programs } from "../lib/data/fixtures/catalog";
import { cmsDocs } from "./cms";

const cms = await cmsDocs(["programs", "guides"]);
type Row = { slug: unknown; goal?: unknown; reviewedAt?: unknown };
const progs = (cms?.programs ?? programs) as Row[];
const gds = (cms?.guides ?? guides) as Row[];
const day = (d: unknown) => (typeof d === "string" ? d.slice(0, 10) : undefined);

const stale = [
  ...progs.filter((p) => !isReviewCurrent(day(p.reviewedAt))).map((p) => `program /${p.goal}/${p.slug} (reviewed ${day(p.reviewedAt) ?? "never"})`),
  ...gds.filter((g) => !isReviewCurrent(day(g.reviewedAt))).map((g) => `guide /guides/${g.slug} (reviewed ${day(g.reviewedAt) ?? "never"})`),
];
stale.forEach((s) => console.warn(`needs RCIC review: ${s}`));
console.log(`check:reviews (${cms ? "CMS" : "fixtures"}) ${stale.length} page(s) need review`);
process.exit(stale.length && process.env.STRICT_REVIEWS === "1" ? 1 : 0);
