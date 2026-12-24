import { describe, expect, it } from "vitest";
import { citizenshipCheck } from "@/lib/tools/citizenship";
import { absences, dayNum, daysPresent, isoOf, merge, yearsBefore } from "@/lib/tools/days";
import { fundsCheck, fundsRequired } from "@/lib/tools/funds";
import { residencyCheck } from "@/lib/tools/residency";
import { toolRules } from "@/lib/tools/rules.config";

describe("funds", () => {
  it("reads the IRCC table and adds per extra member", () => {
    expect(fundsRequired(1)).toBe(15263);
    expect(fundsRequired(7)).toBe(40392);
    expect(fundsRequired(9)).toBe(40392 + 2 * 4112);
    expect(fundsRequired(0)).toBe(15263); // clamps to 1
  });
  it("exemptions and shortfall", () => {
    expect(fundsCheck({ familySize: 2, fundsCad: 10000 })).toEqual({ required: 19001, exempt: false, shortBy: 9001 });
    expect(fundsCheck({ familySize: 2, fundsCad: 30000 }).shortBy).toBe(0);
    expect(fundsCheck({ familySize: 2 }).shortBy).toBeNull();
    expect(fundsCheck({ familySize: 2, fundsCad: 1, cec: true })).toMatchObject({ exempt: true, shortBy: null });
    expect(fundsCheck({ familySize: 2, jobOfferAndWorkAuth: true }).exempt).toBe(true);
  });
});

describe("days helpers", () => {
  it("round-trips dates and rejects bad ones", () => {
    expect(isoOf(dayNum("2024-02-29"))).toBe("2024-02-29");
    expect(() => dayNum("nope")).toThrow(RangeError);
    expect(yearsBefore("2024-02-29", 1)).toBe("2023-03-01");
  });
  it("merges overlapping and touching ranges, drops empty ones", () => {
    expect(merge([[5, 9], [1, 3], [4, 4], [8, 12], [20, 19]])).toEqual([[1, 12]]);
  });
  it("counts travel days as in Canada when configured", () => {
    expect(absences([{ out: "2025-01-01", back: "2025-01-05" }], true)).toEqual([[dayNum("2025-01-02"), dayNum("2025-01-04")]]);
    expect(absences([{ out: "2025-01-01", back: "2025-01-05" }], false)).toEqual([[dayNum("2025-01-01"), dayNum("2025-01-05")]]);
    expect(absences([{ out: "2025-01-01", back: "2025-01-02" }], true)).toEqual([]); // overnight trip
    expect(() => absences([{ out: "2025-01-05", back: "2025-01-01" }], true)).toThrow(RangeError);
  });
  it("daysPresent clips absences to the span", () => {
    expect(daysPresent([10, 19], [[0, 11], [18, 30]])).toBe(6);
    expect(daysPresent([10, 9], [])).toBe(0);
  });
});

describe("residency", () => {
  it("full 5-year window with one long trip", () => {
    const r = residencyCheck({ landingDate: "2015-06-01", asOf: "2026-12-17", trips: [{ out: "2022-01-01", back: "2023-12-31" }] });
    expect(r.windowStart).toBe("2021-12-17");
    expect(r.daysInCanada).toBe(1827 - 728); // 1,827-day inclusive window, 728 days strictly between travel dates
    expect(r).toMatchObject({ met: true, shortBy: 0, daysLeft: 0 });
  });
  it("new PR: short today but still possible before the 5th anniversary", () => {
    const r = residencyCheck({ landingDate: "2026-01-01", asOf: "2026-12-31", trips: [] });
    expect(r).toMatchObject({ windowStart: "2026-01-01", daysInCanada: 365, met: false, shortBy: 365, stillPossible: true });
    expect(r.daysLeft).toBe(dayNum("2031-01-01") - dayNum("2026-12-31"));
  });
  it("not possible when too much time is gone", () => {
    const r = residencyCheck({ landingDate: "2020-01-01", asOf: "2024-12-01", trips: [{ out: "2020-01-02", back: "2024-06-01" }] });
    expect(r.stillPossible).toBe(false);
  });
  it("rejects a landing date in the future", () => {
    expect(() => residencyCheck({ landingDate: "2027-01-01", asOf: "2026-01-01", trips: [] })).toThrow(RangeError);
  });
});

describe("citizenship", () => {
  it("PR days only", () => {
    const r = citizenshipCheck({ prDate: "2020-01-01", applicationDate: "2026-12-17", temporaryPeriods: [], trips: [] });
    expect(r).toMatchObject({ prDays: 1827, credit: 0, met: true });
  });
  it("pre-PR credit is half-days, capped at 365, only before PR and inside the window", () => {
    const r = citizenshipCheck({
      prDate: "2024-01-01", applicationDate: "2026-12-17",
      temporaryPeriods: [{ from: "2015-01-01", to: "2025-06-01" }], // overlaps PR: clipped to 2023-12-31
      trips: [],
    });
    expect(r.tempDays).toBe(dayNum("2023-12-31") - dayNum("2021-12-17") + 1);
    expect(r.credit).toBe(toolRules.citizenship.preprCap);
    expect(r.prDays).toBe(dayNum("2026-12-17") - dayNum("2024-01-01") + 1);
  });
  it("uncapped credit, trips subtracted from both kinds of days", () => {
    const r = citizenshipCheck({
      prDate: "2025-01-01", applicationDate: "2026-12-31",
      temporaryPeriods: [{ from: "2024-01-01", to: "2024-12-31" }],
      trips: [{ out: "2024-06-01", back: "2024-06-12" }, { out: "2025-06-01", back: "2025-06-12" }],
    });
    expect(r.tempDays).toBe(366 - 10);
    expect(r.credit).toBe(178);
    expect(r.prDays).toBe(730 - 10);
    expect(r.total).toBe(898);
    expect(r).toMatchObject({ met: false, shortBy: 1095 - 898 });
  });
  it("rejects a PR date after the application date", () => {
    expect(() => citizenshipCheck({ prDate: "2027-01-01", applicationDate: "2026-01-01", temporaryPeriods: [], trips: [] })).toThrow(RangeError);
  });
});

