import { describe, expect, it } from "vitest";
import { findBannedPhrases } from "@/lib/compliance/bannedPhrases";
import { disclaimers } from "@/lib/compliance/disclaimers";
import { consentedStoriesWhere, fromPrice, isConsented, type Package, type Story } from "@/lib/data";
import { stories } from "@/lib/data/fixtures/content";

const story = (over: Partial<Story>): Story => ({
  slug: "s", displayName: "A", program: "p", originCountry: "IN", language: "pa", outcomeLine: "", quote: "", timeline: [],
  consultant: "c", consentOnFile: true, consentRecordRef: "file-1", consentDate: "2026-01-01", ...over,
});

describe("C3 story consent filter", () => {
  it("needs both consent flag and document", () => {
    expect(isConsented(story({}))).toBe(true);
    expect(isConsented(story({ consentOnFile: false }))).toBe(false);
    expect(isConsented(story({ consentRecordRef: null }))).toBe(false);
    expect(isConsented(story({ consentDate: null }))).toBe(false);
  });
  it("the unconsented fixture story fails the check", () => {
    expect(stories.filter((s) => !isConsented(s)).map((s) => s.slug)).toEqual(["sample-story-4"]);
  });
  it("the Payload query requires all three consent fields", () => {
    const fields = (consentedStoriesWhere.and ?? []).flatMap((w) => Object.keys(w));
    expect(new Set(fields)).toEqual(new Set(["consentOnFile", "consentDate", "consentRecordRef"]));
  });
});

describe("C8 from-price", () => {
  const pkg = (tier: Package["tier"], priceCad: number): Package => ({
    id: `${tier}-${priceCad}`, program: "x", tier, priceCad, inclusions: [], supportDuration: "", milestones: [],
  });
  it("is the lowest real price of the tier", () => {
    const pkgs = [pkg("guided", 1800), pkg("guided", 1200), pkg("diy_review", 300)];
    expect(fromPrice(pkgs, "guided")).toBe(1200);
    expect(fromPrice(pkgs, "full_service")).toBeNull();
  });
});

describe("C1 banned phrases", () => {
  it("flags banned claims", () => {
    expect(findBannedPhrases("Guaranteed visa in 30 days")).toEqual(["Guaranteed"]);
    expect(findBannedPhrases("100% success rate")).toHaveLength(2);
    expect(findBannedPhrases("You qualify for Express Entry")).toEqual(["You qualify"]);
  });
  it("allows honest negated wording and the standard disclaimers", () => {
    expect(findBannedPhrases("We can't guarantee a decision.")).toEqual([]);
    for (const d of [disclaimers.toolResult, disclaimers.stories, disclaimers.footer]) expect(findBannedPhrases(d)).toEqual([]);
  });
});
