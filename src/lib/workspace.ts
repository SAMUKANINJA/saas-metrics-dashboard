import { FIRST_MONTH, LAST_MONTH } from "./data";
import { PLANS, type Customer, type MonthKey, type Plan } from "./types";

export type DataMode = "demo" | "test";

export const MODE_STORAGE_KEY = "orbitly.mode";
export const WORKSPACE_STORAGE_KEY = "orbitly.workspace.v1";

/** Data the user edits in test mode. Saved as JSON in localStorage. */
export interface Workspace {
  version: 1;
  customers: Customer[];
  updatedAt: string;
}

/** What the customer form edits. Money is in whole dollars, as typed. */
export interface CustomerDraft {
  name: string;
  country: string;
  plan: Plan;
  signupMonth: MonthKey;
  startMrr: number;
  changes: { month: MonthKey; mrr: number }[];
}

export type DraftError =
  | { field: "name" }
  | { field: "signupMonth" }
  | { field: "startMrr" }
  | { field: "changeMonth"; index: number }
  | { field: "changeMrr"; index: number }
  | { field: "duplicate"; index: number };

const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;

function inRange(month: MonthKey): boolean {
  return MONTH_RE.test(month) && month >= FIRST_MONTH && month <= LAST_MONTH;
}

export function validateDraft(draft: CustomerDraft): DraftError[] {
  const errors: DraftError[] = [];
  if (draft.name.trim().length === 0) errors.push({ field: "name" });
  if (!inRange(draft.signupMonth)) errors.push({ field: "signupMonth" });
  if (!Number.isFinite(draft.startMrr) || draft.startMrr <= 0) errors.push({ field: "startMrr" });
  const seen = new Set<string>();
  draft.changes.forEach((change, index) => {
    if (!inRange(change.month) || change.month <= draft.signupMonth) errors.push({ field: "changeMonth", index });
    else if (seen.has(change.month)) errors.push({ field: "duplicate", index });
    seen.add(change.month);
    if (!Number.isFinite(change.mrr) || change.mrr < 0) errors.push({ field: "changeMrr", index });
  });
  return errors;
}

const toCents = (dollars: number) => Math.round(dollars * 100);

/** Turns a valid draft into a customer. Changes are sorted by month. */
export function draftToCustomer(draft: CustomerDraft, id: string): Customer {
  const changes = [...draft.changes].sort((a, b) => (a.month < b.month ? -1 : 1));
  return {
    id,
    name: draft.name.trim(),
    country: draft.country,
    plan: draft.plan,
    signupMonth: draft.signupMonth,
    events: [{ month: draft.signupMonth, mrr: toCents(draft.startMrr) }, ...changes.map((c) => ({ month: c.month, mrr: toCents(c.mrr) }))],
  };
}

export function customerToDraft(customer: Customer): CustomerDraft {
  const [first, ...rest] = customer.events;
  return {
    name: customer.name,
    country: customer.country,
    plan: customer.plan,
    signupMonth: customer.signupMonth,
    startMrr: (first?.mrr ?? 0) / 100,
    changes: rest.map((e) => ({ month: e.month, mrr: e.mrr / 100 })),
  };
}

/** Next free id in the cus_0001 format. */
export function nextCustomerId(customers: Customer[]): string {
  const max = customers.reduce((m, c) => {
    const n = Number(/^cus_(\d+)$/.exec(c.id)?.[1] ?? 0);
    return Math.max(m, n);
  }, 0);
  return `cus_${String(max + 1).padStart(4, "0")}`;
}

function isCustomer(value: unknown): value is Customer {
  if (typeof value !== "object" || value === null) return false;
  const c = value as Record<string, unknown>;
  return (
    typeof c.id === "string" &&
    typeof c.name === "string" &&
    typeof c.country === "string" &&
    PLANS.includes(c.plan as Plan) &&
    typeof c.signupMonth === "string" &&
    Array.isArray(c.events) &&
    c.events.length > 0 &&
    c.events.every((e) => typeof e === "object" && e !== null && typeof (e as { month: unknown }).month === "string" && typeof (e as { mrr: unknown }).mrr === "number")
  );
}

/** Reads a saved workspace. Returns null when nothing valid is saved. */
export function parseWorkspace(raw: string | null): Workspace | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as Partial<Workspace>;
    if (data.version !== 1 || !Array.isArray(data.customers) || !data.customers.every(isCustomer)) return null;
    return { version: 1, customers: data.customers, updatedAt: String(data.updatedAt ?? "") };
  } catch {
    return null;
  }
}

export function makeWorkspace(customers: Customer[]): Workspace {
  return { version: 1, customers, updatedAt: new Date().toISOString() };
}
