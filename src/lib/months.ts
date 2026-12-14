import type { MonthKey } from "./types";

export function toMonthKey(year: number, monthIndex: number): MonthKey {
  const d = new Date(Date.UTC(year, monthIndex, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function addMonths(month: MonthKey, n: number): MonthKey {
  const [y, m] = month.split("-").map(Number);
  return toMonthKey(y, m - 1 + n);
}

/** Inclusive list of months from `start` to `end`. */
export function monthRange(start: MonthKey, end: MonthKey): MonthKey[] {
  const out: MonthKey[] = [];
  let cur = start;
  while (cur <= end) {
    out.push(cur);
    cur = addMonths(cur, 1);
  }
  return out;
}

export function monthsBetween(a: MonthKey, b: MonthKey): number {
  const [ya, ma] = a.split("-").map(Number);
  const [yb, mb] = b.split("-").map(Number);
  return (yb - ya) * 12 + (mb - ma);
}

const LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatMonth(month: MonthKey, withYear = true): string {
  const [y, m] = month.split("-").map(Number);
  return withYear ? `${LABELS[m - 1]} ${String(y).slice(2)}` : LABELS[m - 1];
}
