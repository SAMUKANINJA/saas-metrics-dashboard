import { DICTIONARIES, localeOf, type Lang } from "./i18n";
import type { MonthKey } from "./types";

export interface Formatters {
  /** Formats cents as US dollars. */
  money: (cents: number, opts?: { compact?: boolean }) => string;
  percent: (value: number, digits?: number) => string;
  /** Signed percent, for example +4.2%. */
  signedPercent: (value: number | null, digits?: number) => string;
  /** Signed difference in percentage points, for example +1.3 pts. */
  points: (value: number) => string;
  integer: (value: number) => string;
  /** Short money label for chart axes, for example $120K or $120 mil. */
  axisMoney: (cents: number) => string;
  month: (month: MonthKey, withYear?: boolean) => string;
}

export function createFormatters(lang: Lang): Formatters {
  const locale = localeOf(lang);
  const dict = DICTIONARIES[lang];
  const currency = new Intl.NumberFormat(locale, { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  const compact = new Intl.NumberFormat(locale, { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 });
  const integer = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const compactNumber = new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 });
  const decimals = (digits: number) => new Intl.NumberFormat(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });

  const percent = (value: number, digits = 1) => `${decimals(digits).format(Number.isFinite(value) ? value * 100 : 0)}%`;

  return {
    money: (cents, opts = {}) => (opts.compact ? compact : currency).format(cents / 100),
    percent,
    signedPercent: (value, digits = 1) => {
      if (value === null) return dict.kpi.na;
      return `${value > 0 ? "+" : ""}${percent(value, digits)}`;
    },
    points: (value) => `${value > 0 ? "+" : ""}${decimals(1).format(value * 100)} ${dict.kpi.points}`,
    integer: (value) => integer.format(value),
    axisMoney: (cents) => `${cents < 0 ? "−" : ""}$${compactNumber.format(Math.abs(cents) / 100)}`,
    month: (month, withYear = true) => {
      const [y, m] = month.split("-").map(Number);
      const label = dict.months[m - 1];
      return withYear ? `${label} ${String(y).slice(2)}` : label;
    },
  };
}
