import type { GoalSlug } from "@/lib/data/types";

export const tools = [
  { slug: "crs-calculator", title: "CRS calculator", body: "Estimate your Express Entry score and see what would raise it.", goals: ["pr", "work", "study"] },
  { slug: "draw-checker", title: "Draw checker", body: "Compare a score with recent Express Entry draws.", goals: ["pr"] },
  { slug: "proof-of-funds", title: "Proof-of-funds", body: "See the settlement funds Express Entry needs for your family size.", goals: ["pr"] },
  { slug: "pr-residency-days", title: "PR residency days", body: "Check your days in Canada against the 730-day residency obligation.", goals: ["citizenship"] },
  { slug: "citizenship-days", title: "Citizenship days", body: "Count your physical presence toward the 1,095 days for citizenship.", goals: ["citizenship"] },
] as const satisfies readonly { slug: string; title: string; body: string; goals: readonly GoalSlug[] }[];

export type ToolSlug = (typeof tools)[number]["slug"];
export const getTool = (slug: string) => tools.find((t) => t.slug === slug);
export const toolsFor = (goal: GoalSlug) => tools.filter((t) => (t.goals as readonly string[]).includes(goal));
