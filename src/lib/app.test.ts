import { describe, expect, it } from "vitest";
import { DICTIONARIES, interpolate, langFromTag } from "./i18n";
import { createFormatters } from "./format";
import { customerToDraft, draftToCustomer, makeWorkspace, nextCustomerId, parseWorkspace, validateDraft, type CustomerDraft } from "./workspace";
import { DEFAULT_PROFILE, initials, parseProfile, validateProfile } from "./profile";
import { generateCustomers } from "./data";
import { monthlySeries } from "./metrics";

function shape(value: unknown): unknown {
  if (Array.isArray(value)) return value.length;
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)]));
  return typeof value;
}

describe("i18n", () => {
  it("has the same keys in English, Portuguese and Spanish", () => {
    expect(shape(DICTIONARIES.pt)).toEqual(shape(DICTIONARIES.en));
    expect(shape(DICTIONARIES.es)).toEqual(shape(DICTIONARIES.en));
  });

  it("keeps the same placeholders in every translation", () => {
    const placeholders = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
    const walk = (en: unknown, other: unknown, path: string) => {
      if (typeof en === "string") return expect(placeholders(other as string), path).toBe(placeholders(en));
      if (en && typeof en === "object") for (const k of Object.keys(en)) walk((en as never)[k], (other as never)[k], `${path}.${k}`);
    };
    walk(DICTIONARIES.en, DICTIONARIES.pt, "pt");
    walk(DICTIONARIES.en, DICTIONARIES.es, "es");
  });

  it("picks a language from the browser", () => {
    expect(langFromTag("pt-BR")).toBe("pt");
    expect(langFromTag("es-419")).toBe("es");
    expect(langFromTag("fr-FR")).toBe("en");
    expect(langFromTag(undefined)).toBe("en");
  });

  it("fills placeholders", () => {
    expect(interpolate("{shown} of {total}", { shown: 3, total: 10 })).toBe("3 of 10");
  });

  it("formats numbers and months for each language", () => {
    expect(createFormatters("en").money(123456)).toBe("$1,235");
    expect(createFormatters("pt").month("2026-02")).toBe("fev 26");
    expect(createFormatters("es").percent(0.125)).toBe("12,5%");
    expect(createFormatters("en").points(-0.013)).toBe("-1.3 pts");
  });
});

const draft: CustomerDraft = {
  name: "  Acme  ",
  country: "BR",
  plan: "Growth",
  signupMonth: "2026-01",
  startMrr: 149,
  changes: [
    { month: "2026-06", mrr: 0 },
    { month: "2026-03", mrr: 298 },
  ],
};

describe("test mode workspace", () => {
  it("accepts a valid customer and stores money in cents with changes in order", () => {
    expect(validateDraft(draft)).toEqual([]);
    const c = draftToCustomer(draft, "cus_0001");
    expect(c.name).toBe("Acme");
    expect(c.events).toEqual([
      { month: "2026-01", mrr: 14900 },
      { month: "2026-03", mrr: 29800 },
      { month: "2026-06", mrr: 0 },
    ]);
    expect(customerToDraft(c).changes[0]).toEqual({ month: "2026-03", mrr: 298 });
  });

  it("rejects bad input", () => {
    const errors = validateDraft({
      ...draft,
      name: " ",
      startMrr: 0,
      changes: [
        { month: "2025-12", mrr: 10 },
        { month: "2026-04", mrr: -1 },
        { month: "2026-04", mrr: 5 },
      ],
    });
    expect(errors.map((e) => e.field)).toEqual(["name", "startMrr", "changeMonth", "changeMrr", "duplicate"]);
    expect(validateDraft({ ...draft, signupMonth: "2030-01" }).map((e) => e.field)).toContain("signupMonth");
  });

  it("gives new customers the next free id", () => {
    expect(nextCustomerId([])).toBe("cus_0001");
    expect(nextCustomerId(generateCustomers())).toMatch(/^cus_\d{4}$/);
  });

  it("reads back what it saved and ignores broken data", () => {
    const customers = generateCustomers().slice(0, 5);
    const saved = JSON.stringify(makeWorkspace(customers));
    expect(parseWorkspace(saved)?.customers).toEqual(customers);
    expect(parseWorkspace("not json")).toBeNull();
    expect(parseWorkspace(JSON.stringify({ version: 1, customers: [{ id: 1 }] }))).toBeNull();
  });

  it("still computes metrics when every customer was removed", () => {
    const series = monthlySeries([], "2026-01", "2026-03");
    expect(series.every((p) => p.mrr === 0 && p.activeCustomers === 0)).toBe(true);
  });
});

describe("profile", () => {
  it("starts from a valid default account", () => {
    expect(validateProfile(DEFAULT_PROFILE)).toEqual([]);
    expect(initials(DEFAULT_PROFILE.name)).toBe("AM");
  });

  it("validates and parses saved profiles", () => {
    expect(validateProfile({ ...DEFAULT_PROFILE, email: "nope" })).toEqual(["email"]);
    expect(parseProfile(JSON.stringify({ ...DEFAULT_PROFILE, name: "Ana Souza" }))?.name).toBe("Ana Souza");
    expect(parseProfile(JSON.stringify({ ...DEFAULT_PROFILE, role: "ceo" }))).toBeNull();
  });
});
