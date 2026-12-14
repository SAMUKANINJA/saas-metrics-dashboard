import { monthRange, monthsBetween } from "./months";
import type { Customer, MonthKey, MonthlyPoint, Plan } from "./types";

/** MRR of a customer at the end of a given month, in cents. */
export function mrrAt(customer: Customer, month: MonthKey): number {
  let value = 0;
  for (const e of customer.events) {
    if (e.month > month) break;
    value = e.mrr;
  }
  return value;
}

/**
 * Builds the monthly MRR movement series.
 * Every change in MRR is classified as new, expansion, contraction or churn,
 * so that mrr[n] = mrr[n-1] + new + expansion - contraction - churned.
 */
export function monthlySeries(customers: Customer[], start: MonthKey, end: MonthKey): MonthlyPoint[] {
  const months = monthRange(start, end);
  return months.map((month, i) => {
    const prevMonth = i === 0 ? null : months[i - 1];
    const point: MonthlyPoint = {
      month,
      mrr: 0,
      newMrr: 0,
      expansionMrr: 0,
      contractionMrr: 0,
      churnedMrr: 0,
      netNewMrr: 0,
      activeCustomers: 0,
      newCustomers: 0,
      churnedCustomers: 0,
    };
    for (const c of customers) {
      const now = mrrAt(c, month);
      const before = prevMonth ? mrrAt(c, prevMonth) : mrrBefore(c, month);
      point.mrr += now;
      if (now > 0) point.activeCustomers += 1;
      if (before === 0 && now > 0) {
        point.newMrr += now;
        point.newCustomers += 1;
      } else if (before > 0 && now === 0) {
        point.churnedMrr += before;
        point.churnedCustomers += 1;
      } else if (now > before) {
        point.expansionMrr += now - before;
      } else if (now < before) {
        point.contractionMrr += before - now;
      }
    }
    point.netNewMrr = point.newMrr + point.expansionMrr - point.contractionMrr - point.churnedMrr;
    return point;
  });
}

function mrrBefore(customer: Customer, month: MonthKey): number {
  let value = 0;
  for (const e of customer.events) {
    if (e.month >= month) break;
    value = e.mrr;
  }
  return value;
}

/** Share of customers active at the start of the month who churned during it. */
export function customerChurnRate(series: MonthlyPoint[], index: number): number {
  if (index <= 0) return 0;
  const startCount = series[index - 1].activeCustomers;
  return startCount === 0 ? 0 : series[index].churnedCustomers / startCount;
}

/** Revenue lost to churn and contraction over the MRR at the start of the month. */
export function grossMrrChurnRate(series: MonthlyPoint[], index: number): number {
  if (index <= 0) return 0;
  const startMrr = series[index - 1].mrr;
  if (startMrr === 0) return 0;
  return (series[index].churnedMrr + series[index].contractionMrr) / startMrr;
}

/**
 * Net revenue retention over a window: MRR today from customers who were
 * already paying at the start of the window, divided by their MRR back then.
 */
export function netRevenueRetention(customers: Customer[], from: MonthKey, to: MonthKey): number {
  let startMrr = 0;
  let endMrr = 0;
  for (const c of customers) {
    const s = mrrAt(c, from);
    if (s > 0) {
      startMrr += s;
      endMrr += mrrAt(c, to);
    }
  }
  return startMrr === 0 ? 0 : endMrr / startMrr;
}

export function arpu(point: MonthlyPoint): number {
  return point.activeCustomers === 0 ? 0 : point.mrr / point.activeCustomers;
}

/** Simple LTV estimate: ARPU divided by monthly customer churn. */
export function lifetimeValue(arpuCents: number, monthlyChurn: number): number {
  return monthlyChurn <= 0 ? 0 : arpuCents / monthlyChurn;
}

export function averageChurn(series: MonthlyPoint[], lastN: number): number {
  const start = Math.max(1, series.length - lastN);
  let total = 0;
  let count = 0;
  for (let i = start; i < series.length; i++) {
    total += customerChurnRate(series, i);
    count += 1;
  }
  return count === 0 ? 0 : total / count;
}

export interface PlanSlice {
  plan: Plan;
  mrr: number;
  customers: number;
}

export function planBreakdown(customers: Customer[], month: MonthKey): PlanSlice[] {
  const map = new Map<Plan, PlanSlice>();
  for (const c of customers) {
    const v = mrrAt(c, month);
    if (v === 0) continue;
    const slice = map.get(c.plan) ?? { plan: c.plan, mrr: 0, customers: 0 };
    slice.mrr += v;
    slice.customers += 1;
    map.set(c.plan, slice);
  }
  return [...map.values()].sort((a, b) => b.mrr - a.mrr);
}

export interface CohortRow {
  cohort: MonthKey;
  size: number;
  /** Share of the cohort still paying N months after signup (index = N). */
  retention: (number | null)[];
}

export function cohortRetention(customers: Customer[], cohorts: MonthKey[], lastMonth: MonthKey, maxAge: number): CohortRow[] {
  return cohorts.map((cohort) => {
    const members = customers.filter((c) => c.signupMonth === cohort);
    const retention: (number | null)[] = [];
    for (let age = 0; age <= maxAge; age++) {
      const monthsAvailable = monthsBetween(cohort, lastMonth);
      if (age > monthsAvailable || members.length === 0) {
        retention.push(null);
        continue;
      }
      const target = addMonthsSafe(cohort, age);
      const alive = members.filter((c) => mrrAt(c, target) > 0).length;
      retention.push(alive / members.length);
    }
    return { cohort, size: members.length, retention };
  });
}

function addMonthsSafe(month: MonthKey, n: number): MonthKey {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

/** Relative change between two values, or null when the base is zero. */
export function percentChange(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return (current - previous) / previous;
}
