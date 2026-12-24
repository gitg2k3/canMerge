// Tool rules (spec §9). Numbers were read from the IRCC pages below on `fetchedAt`.
// VERIFY: an RCIC checks each against the live page and sets verifiedBy/verifiedAt. Never edit from memory.
export const toolRules = {
  fetchedAt: "2026-12-17",
  verifiedBy: null as string | null,
  verifiedAt: null as string | null,

  funds: {
    sourceUrl: "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/documents/proof-funds.html",
    tableUpdated: "2025-07-07", // "Updated July 7, 2025" on the page (page date 2026-11-18)
    /** Index = family size (1–7). */
    byFamilySize: [0, 15263, 19001, 23360, 28362, 32168, 36280, 40392],
    eachAdditional: 4112,
    appliesTo: ["Federal Skilled Worker Program", "Federal Skilled Trades Program"],
    exemptNote: "Not needed if you're applying under the Canadian Experience Class, or you're authorized to work in Canada and have a valid job offer.",
  },

  residency: {
    sourceUrl: "https://www.canada.ca/en/immigration-refugees-citizenship/services/new-immigrants/pr-card/understand-pr-status.html",
    requiredDays: 730,
    windowYears: 5,
    // VERIFY: the page says days "don't need to be continuous" but doesn't define how travel days count.
    travelDaysCountInCanada: true,
  },

  citizenship: {
    sourceUrl: "https://www.canada.ca/en/immigration-refugees-citizenship/services/canadian-citizenship/become-canadian-citizen/eligibility.html",
    presenceUrl: "https://www.canada.ca/en/immigration-refugees-citizenship/services/canadian-citizenship/adult-minor/how/physical-presence.html",
    requiredDays: 1095,
    windowYears: 5,
    preprRate: 0.5, // each day as a temporary resident or protected person counts as half a day
    preprCap: 365,
    // VERIFY: partial-day / trip-day counting isn't stated on the fetched pages.
    travelDaysCountInCanada: true,
  },
};
export type ToolRules = typeof toolRules;
