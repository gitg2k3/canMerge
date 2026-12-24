import type { MetadataRoute } from "next";
import { getConsentedStories, getConsultants, getGoals, getGuides, getPrograms, getUpdates, legalSlugs } from "@/lib/data";
import { tools } from "@/lib/tools/catalog";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://canmerge.net";
const STATIC = ["", "/goals", "/check", "/book", "/pricing", "/team", "/about", "/stories", "/faq", "/contact", "/careers", "/tools", "/updates", "/guides"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [goals, programs, team, stories, updates, guides] = await Promise.all([
    getGoals(), getPrograms(), getConsultants(), getConsentedStories(1000), getUpdates(), getGuides(),
  ]);
  const paths = [
    ...STATIC,
    ...goals.map((g) => `/${g.slug}`),
    ...programs.map((p) => `/${p.goal}/${p.slug}`),
    ...team.map((c) => `/team/${c.slug}`),
    ...stories.map((s) => `/stories/${s.slug}`), // consented only (C3)
    ...tools.map((t) => `/tools/${t.slug}`),
    ...updates.map((u) => `/updates/${u.slug}`),
    ...guides.map((g) => `/guides/${g.slug}`),
    ...legalSlugs.map((s) => `/${s}`),
  ];
  return paths.map((p) => ({ url: `${SITE}${p}` }));
}
