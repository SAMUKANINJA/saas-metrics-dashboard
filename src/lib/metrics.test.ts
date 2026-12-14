import { describe, expect, it } from "vitest";
import { generateCustomers, FIRST_MONTH, LAST_MONTH } from "./data";
import {
  cohortRetention,
  customerChurnRate,
  monthlySeries,
  mrrAt,
  netRevenueRetention,
  percentChange,
  planBreakdown,
} from "./metrics";
import type { Customer } from "./types";

const fixture: Customer[] = [
  { id: "a", name: "A", country: "Brazil", plan: "Starter", signupMonth: "2026-01", events: [{ month: "2026-01", mrr: 100 }, { month: "2026-03", mrr: 150 }] },
  { id: "b", name: "B", country: "Brazil", plan: "Growth", signupMonth: "2026-01", events: [{ month: "2026-01", mrr: 200 }, { month: "2026-02", mrr: 0 }] },
  { id: "c", name: "C", country: "Spain", plan: "Scale", signupMonth: "2026-02", events: [{ month: "2026-02", mrr: 500 }, { month: "2026-03", mrr: 400 }] },
];

describe("mrrAt", () => {
  it("returns the latest MRR up to the month", () => {
    expect(mrrAt(fixture[0], "2025-12")).toBe(0);
    expect(mrrAt(fixture[0], "2026-02")).toBe(100);
    expect(mrrAt(fixture[0], "2026-03")).toBe(150);
  });
});

describe("monthlySeries", () => {
  const series = monthlySeries(fixture, "2026-01", "2026-03");

  it("classifies every MRR movement", () => {
    expect(series[0]).toMatchObject({ mrr: 300, newMrr: 300, newCustomers: 2, activeCustomers: 2 });
    expect(series[1]).toMatchObject({ mrr: 600, newMrr: 500, churnedMrr: 200, churnedCustomers: 1 });
    expect(series[2]).toMatchObject({ mrr: 550, expansionMrr: 50, contractionMrr: 100 });
  });

  it("keeps the MRR bridge balanced", () => {
    for (let i = 1; i < series.length; i++) {
      expect(series[i].mrr).toBe(series[i - 1].mrr + series[i].netNewMrr);
    }
  });

  it("computes customer churn against the start-of-month base", () => {
    expect(customerChurnRate(series, 1)).toBe(0.5);
    expect(customerChurnRate(series, 0)).toBe(0);
  });
});

describe("netRevenueRetention", () => {
  it("only counts customers paying at the start of the window", () => {
    // A: 100 -> 150, B: 200 -> 0, C joins later and is ignored.
    expect(netRevenueRetention(fixture, "2026-01", "2026-03")).toBeCloseTo(150 / 300);
  });
});

describe("planBreakdown", () => {
  it("groups active MRR by plan, largest first", () => {
    expect(planBreakdown(fixture, "2026-03").map((s) => s.plan)).toEqual(["Scale", "Starter"]);
  });
});

describe("cohortRetention", () => {
  it("returns null for months that have not happened yet", () => {
    const [row] = cohortRetention(fixture, ["2026-01"], "2026-02", 3);
    expect(row.size).toBe(2);
    expect(row.retention).toEqual([1, 0.5, null, null]);
  });
});

describe("percentChange", () => {
  it("handles a zero base", () => {
    expect(percentChange(10, 0)).toBeNull();
    expect(percentChange(110, 100)).toBeCloseTo(0.1);
  });
});

describe("generated demo data", () => {
  const customers = generateCustomers();
  const series = monthlySeries(customers, FIRST_MONTH, LAST_MONTH);

  it("is deterministic", () => {
    expect(generateCustomers()).toEqual(customers);
  });

  it("balances the MRR bridge for every month", () => {
    for (let i = 1; i < series.length; i++) {
      expect(series[i].mrr).toBe(series[i - 1].mrr + series[i].netNewMrr);
    }
  });
});
