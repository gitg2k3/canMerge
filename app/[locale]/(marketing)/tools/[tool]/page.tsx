import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ToolShell } from "@/components/tools/ToolShell";
import { CitizenshipTool, CrsCalculator, DrawChecker, FundsTool, ResidencyTool } from "@/components/tools/ToolWidgets";
import { decodeR } from "@/lib/tools/share";
import { getDraws } from "@/lib/data";
import { SOURCES, ruleSet } from "@/lib/eligibility";
import { hasLocale, localePath } from "@/lib/i18n";
import { getTool, tools, type ToolSlug } from "@/lib/tools/catalog";
import { toolRules } from "@/lib/tools/rules.config";

export const generateStaticParams = () => tools.map((t) => ({ tool: t.slug }));

const SITE = "https://canmerge.net";
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export async function generateMetadata({ params, searchParams }: PageProps<"/[locale]/tools/[tool]">): Promise<Metadata> {
  const t = getTool((await params).tool);
  if (!t) return {};
  return {
    title: t.title,
    description: t.body,
    alternates: { canonical: `/tools/${t.slug}` },
    // Result URLs carry personal inputs: keep them out of search (§9).
    ...(one((await searchParams).r) ? { robots: { index: false, follow: true } } : {}),
  };
}

const RCIC_NOTE = <p>This is an estimate. A licensed consultant can check your situation before you rely on it.</p>;

const content: Record<ToolSlug, { explanation: ReactNode; sources: { label: string; url: string }[]; related: [string, string][]; checkedOn: string }> = {
  "crs-calculator": {
    explanation: <><p>Your Comprehensive Ranking System (CRS) score uses the point tables on IRCC&apos;s CRS criteria page: core factors, spouse factors, skill transferability and additional points.</p><p>Language results are converted to Canadian Language Benchmark levels using IRCC&apos;s test equivalency charts.</p>{RCIC_NOTE}</>,
    sources: [{ label: "IRCC: CRS criteria", url: SOURCES.crs }, { label: "IRCC: Language test equivalency", url: SOURCES.language }],
    related: [["Express Entry", "/pr/express-entry"], ["Draw checker", "/tools/draw-checker"]],
    checkedOn: ruleSet.fetchedAt,
  },
  "draw-checker": {
    explanation: <><p>We compare your score with the cut-off of recent Express Entry rounds, as published by IRCC. Past cut-offs don&apos;t predict future draws.</p>{RCIC_NOTE}</>,
    sources: [{ label: "IRCC: Express Entry rounds of invitations", url: "https://www.canada.ca/en/immigration-refugees-citizenship/corporate/mandate/policies-operational-instructions-agreements/ministerial-instructions/express-entry-rounds.html" }],
    related: [["CRS calculator", "/tools/crs-calculator"], ["Latest updates", "/updates"]],
    checkedOn: ruleSet.fetchedAt,
  },
  "proof-of-funds": {
    explanation: <><p>Federal Skilled Worker and Federal Skilled Trades applicants must show they have enough money to settle, based on family size. Count your spouse or partner and dependent children even if they won&apos;t come with you.</p><p>{toolRules.funds.exemptNote}</p>{RCIC_NOTE}</>,
    sources: [{ label: "IRCC: Proof of funds", url: toolRules.funds.sourceUrl }],
    related: [["Express Entry", "/pr/express-entry"]],
    checkedOn: toolRules.fetchedAt,
  },
  "pr-residency-days": {
    explanation: <><p>Permanent residents must be physically present in Canada for at least {toolRules.residency.requiredDays} days in the last five years. The days don&apos;t need to be continuous.</p>{RCIC_NOTE}</>,
    sources: [{ label: "IRCC: Understand PR status", url: toolRules.residency.sourceUrl }],
    related: [["PR card renewal", "/citizenship/pr-card-renewal"], ["Citizenship days", "/tools/citizenship-days"]],
    checkedOn: toolRules.fetchedAt,
  },
  "citizenship-days": {
    explanation: <><p>Adults need at least {toolRules.citizenship.requiredDays} days of physical presence in the five years before applying. Each day you spent in Canada as a temporary resident or protected person before becoming a PR counts as half a day, up to {toolRules.citizenship.preprCap} days.</p>{RCIC_NOTE}</>,
    sources: [{ label: "IRCC: Citizenship eligibility", url: toolRules.citizenship.sourceUrl }, { label: "IRCC: Physical presence", url: toolRules.citizenship.presenceUrl }],
    related: [["Citizenship application", "/citizenship/citizenship-application"], ["PR residency days", "/tools/pr-residency-days"]],
    checkedOn: toolRules.fetchedAt,
  },
};

export default async function ToolPage({ params, searchParams }: PageProps<"/[locale]/tools/[tool]">) {
  const { locale, tool } = await params;
  const t = getTool(tool);
  if (!hasLocale(locale) || !t) notFound();
  const r = one((await searchParams).r);
  const p = (path: string) => localePath(locale, path);
  const c = content[t.slug];
  const widget = {
    "crs-calculator": () => <CrsCalculator initial={decodeR(r)} />,
    "draw-checker": async () => <DrawChecker draws={await getDraws()} initial={decodeR(r)} />,
    "proof-of-funds": () => <FundsTool initial={decodeR(r)} />,
    "pr-residency-days": () => <ResidencyTool initial={decodeR(r)} />,
    "citizenship-days": () => <CitizenshipTool initial={decodeR(r)} />,
  }[t.slug];

  return (
    <ToolShell
      title={t.title} intro={t.body} url={`${SITE}/tools/${t.slug}`}
      explanation={c.explanation} sources={c.sources} checkedOn={c.checkedOn}
      related={c.related.map(([label, href]) => ({ label, href: p(href) }))}
      checkHref={p("/check")} bookHref={p("/book")} homeHref={p("/")} toolsHref={p("/tools")}
    >
      {await widget()}
    </ToolShell>
  );
}
