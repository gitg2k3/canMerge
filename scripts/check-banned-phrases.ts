// C1: fail if any content or i18n file contains a banned phrase. Run: npm run check:phrases
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { findBannedPhrases } from "../lib/compliance/bannedPhrases";
import { CONTENT, cmsDocs } from "./cms";

// UI copy lives in components and pages too, so scan them as well.
const roots = ["content/messages", "lib/data/fixtures", "components", "app"];
// shortcut: scans files line by line; when CMS content exists, also scan the Payload export in CI.
const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
const files = roots.flatMap(walk).filter((f) => /\.(tsx?|json|md)$/.test(f));

let failures = 0;
for (const file of files) {
  readFileSync(file, "utf8")
    .split("\n")
    .forEach((line, i) => {
      if (line.trim().startsWith("//")) return;
      // Tailwind classes ("w-[calc(100%-2rem)]") are styling, not copy.
      const copy = line.replace(/className=("[^"]*"|\{`[^`]*`\})/g, "");
      for (const hit of findBannedPhrases(copy)) {
        failures++;
        console.error(`${file}:${i + 1}  banned phrase "${hit}"`);
      }
    });
}
// §13 C1: CMS content too, when a database is configured.
const cms = await cmsDocs(CONTENT);
let docs = 0;
const strings = (v: unknown): string[] =>
  typeof v === "string" ? [v] : Array.isArray(v) ? v.flatMap(strings) : v && typeof v === "object" ? Object.values(v).flatMap(strings) : [];
for (const [collection, list] of Object.entries(cms ?? {})) {
  for (const doc of list) {
    docs++;
    for (const s of strings(doc)) for (const hit of findBannedPhrases(s)) {
      failures++;
      console.error(`CMS ${collection} #${doc.id ?? ""}  banned phrase "${hit}"`);
    }
  }
}
if (failures) process.exit(1);
console.log(`check:phrases OK (${files.length} files${cms ? `, ${docs} CMS docs` : ""})`);
process.exit(0);
