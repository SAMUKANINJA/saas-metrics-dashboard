import { addMonths, monthRange } from "./months";
import type { Customer, MrrEvent, MonthKey, Plan } from "./types";

/**
 * Deterministic demo data. Everything on the dashboard is generated here from
 * a fixed seed, so the numbers are fictional but stable between builds.
 */

export const FIRST_MONTH: MonthKey = "2025-01";
export const LAST_MONTH: MonthKey = "2026-11";

export const PLAN_PRICE: Record<Plan, number> = {
  Starter: 4_900,
  Growth: 14_900,
  Scale: 49_900,
};

const PLAN_CHURN: Record<Plan, number> = { Starter: 0.045, Growth: 0.025, Scale: 0.012 };

const PREFIX = ["Nova", "Blue", "Atlas", "Lumen", "Pixel", "Orbit", "Cedar", "Vertex", "Harbor", "Quartz", "Echo", "Solar", "Prism", "Maple", "Delta", "Nimbus", "Aurora", "Granite", "Swift", "Kite", "Ember", "Juniper", "Northstar", "Sable", "Tidal", "Willow", "Copper", "Falcon", "Indigo", "Summit"];
const SUFFIX = ["Labs", "Works", "Health", "Logistics", "Studio", "Analytics", "Foods", "Retail", "Finance", "Systems", "Media", "Cloud", "Learning", "Travel", "Energy", "Robotics", "Legal", "Dental", "Freight", "Security"];
const COUNTRIES = ["Brazil", "United States", "Mexico", "Spain", "Argentina", "Portugal", "Colombia", "Chile", "Germany", "Canada"];

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickPlan(r: number): Plan {
  if (r < 0.55) return "Starter";
  if (r < 0.88) return "Growth";
  return "Scale";
}

export function generateCustomers(seed = 42): Customer[] {
  const rand = mulberry32(seed);
  const months = monthRange(FIRST_MONTH, LAST_MONTH);
  const customers: Customer[] = [];
  const usedNames = new Set<string>();

  months.forEach((signupMonth, monthIndex) => {
    const signups = Math.round(6 + monthIndex * 0.6 + rand() * 4);
    for (let i = 0; i < signups; i++) {
      const plan = pickPlan(rand());
      let name = "";
      do {
        name = `${PREFIX[Math.floor(rand() * PREFIX.length)]} ${SUFFIX[Math.floor(rand() * SUFFIX.length)]}`;
      } while (usedNames.has(name));
      usedNames.add(name);

      const seats = 1 + Math.floor(rand() * 3);
      let mrr = PLAN_PRICE[plan] * seats;
      const events: MrrEvent[] = [{ month: signupMonth, mrr }];

      let month = addMonths(signupMonth, 1);
      while (month <= LAST_MONTH) {
        const r = rand();
        if (r < PLAN_CHURN[plan]) {
          events.push({ month, mrr: 0 });
          break;
        } else if (r < PLAN_CHURN[plan] + 0.035) {
          mrr = Math.round(mrr * (1.2 + rand() * 0.5));
          events.push({ month, mrr });
        } else if (r < PLAN_CHURN[plan] + 0.05) {
          mrr = Math.max(PLAN_PRICE[plan], Math.round(mrr * (0.6 + rand() * 0.3)));
          events.push({ month, mrr });
        }
        month = addMonths(month, 1);
      }

      customers.push({
        id: `cus_${String(customers.length + 1).padStart(4, "0")}`,
        name,
        country: COUNTRIES[Math.floor(rand() * COUNTRIES.length)],
        plan,
        signupMonth,
        events,
      });
    }
  });

  return customers;
}
