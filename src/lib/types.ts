export type Plan = "Starter" | "Growth" | "Scale";

export const PLANS: Plan[] = ["Starter", "Growth", "Scale"];

/** A month key in the format YYYY-MM. */
export type MonthKey = string;

/** One change in a customer's monthly recurring revenue. */
export interface MrrEvent {
  month: MonthKey;
  /** New MRR in cents after this event (0 means the customer churned). */
  mrr: number;
}

export interface Customer {
  id: string;
  name: string;
  /** ISO 3166-1 alpha-2 country code. */
  country: string;
  plan: Plan;
  signupMonth: MonthKey;
  /** Ordered list of MRR changes. The first event is the signup. */
  events: MrrEvent[];
}

export interface MonthlyPoint {
  month: MonthKey;
  mrr: number;
  newMrr: number;
  expansionMrr: number;
  contractionMrr: number;
  churnedMrr: number;
  netNewMrr: number;
  activeCustomers: number;
  newCustomers: number;
  churnedCustomers: number;
}
