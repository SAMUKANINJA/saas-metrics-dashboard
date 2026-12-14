"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Pencil, Plus, Search } from "lucide-react";
import clsx from "clsx";
import type { Customer, MonthKey, Plan } from "@/lib/types";
import { PLANS } from "@/lib/types";
import { mrrAt } from "@/lib/metrics";
import { countryName } from "@/lib/countries";
import { useApp } from "./AppContext";
import { primaryButton } from "./Modal";

type SortKey = "name" | "plan" | "signupMonth" | "mrr";
type Status = "all" | "active" | "churned";

const PAGE_SIZE = 10;

interface Row {
  customer: Customer;
  mrr: number;
  peak: number;
  active: boolean;
  countryLabel: string;
}

interface Props {
  customers: Customer[];
  lastMonth: MonthKey;
  editable: boolean;
  onAdd: () => void;
  onEdit: (customer: Customer) => void;
}

export function CustomersTable({ customers, lastMonth, editable, onAdd, onEdit }: Props) {
  const { d, t, f, locale } = useApp();
  const money = f.money;
  const formatMonth = f.month;
  const [query, setQuery] = useState("");
  const [plan, setPlan] = useState<Plan | "all">("all");
  const [status, setStatus] = useState<Status>("active");
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({ key: "mrr", dir: "desc" });
  const [page, setPage] = useState(0);

  const rows: Row[] = useMemo(
    () =>
      customers.map((c) => {
        const mrr = mrrAt(c, lastMonth);
        return { customer: c, mrr, peak: Math.max(...c.events.map((e) => e.mrr)), active: mrr > 0, countryLabel: countryName(c.country, locale) };
      }),
    [customers, lastMonth, locale],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = rows.filter(
      (r) =>
        (plan === "all" || r.customer.plan === plan) &&
        (status === "all" || (status === "active") === r.active) &&
        (q === "" || r.customer.name.toLowerCase().includes(q) || r.countryLabel.toLowerCase().includes(q) || r.customer.id.includes(q)),
    );
    const dir = sort.dir === "asc" ? 1 : -1;
    return list.sort((a, b) => {
      const va = sort.key === "mrr" ? a.mrr : a.customer[sort.key];
      const vb = sort.key === "mrr" ? b.mrr : b.customer[sort.key];
      return va < vb ? -dir : va > vb ? dir : 0;
    });
  }, [rows, query, plan, status, sort]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages - 1);
  const visible = filtered.slice(current * PAGE_SIZE, current * PAGE_SIZE + PAGE_SIZE);

  function toggleSort(key: SortKey) {
    setPage(0);
    setSort((s) => (s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: key === "name" || key === "plan" ? "asc" : "desc" }));
  }

  function header(key: SortKey, label: string, align: "left" | "right" = "left") {
    const active = sort.key === key;
    return (
      <th scope="col" aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"} className={clsx("px-3 py-2 font-medium", align === "right" ? "text-right" : "text-left")}>
        <button onClick={() => toggleSort(key)} className={clsx("inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white", align === "right" && "flex-row-reverse")}>
          {label}
          {active && (sort.dir === "asc" ? <ArrowUp className="size-3" aria-hidden /> : <ArrowDown className="size-3" aria-hidden />)}
        </button>
      </th>
    );
  }

  const selectClass = "rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-[#0b0e14]";

  return (
    <div>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-sm font-medium text-slate-500 dark:text-slate-400">{d.table.title}</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t(d.table.count, { shown: f.integer(filtered.length), total: f.integer(rows.length) })}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative">
            <span className="sr-only">{d.table.search}</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(0);
              }}
              placeholder={d.table.searchPlaceholder}
              className="w-64 rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none placeholder:text-slate-400 focus:border-brand-500 dark:border-white/10 dark:bg-[#0b0e14]"
            />
          </label>
          <label>
            <span className="sr-only">{d.charts.plan}</span>
            <select value={plan} onChange={(e) => { setPlan(e.target.value as Plan | "all"); setPage(0); }} className={selectClass}>
              <option value="all">{d.table.allPlans}</option>
              {PLANS.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </label>
          <label>
            <span className="sr-only">{d.table.status}</span>
            <select value={status} onChange={(e) => { setStatus(e.target.value as Status); setPage(0); }} className={selectClass}>
              <option value="active">{d.table.active}</option>
              <option value="churned">{d.table.churned}</option>
              <option value="all">{d.table.allStatuses}</option>
            </select>
          </label>
          {editable && (
            <button type="button" className={primaryButton} onClick={onAdd}>
              <Plus className="size-4" aria-hidden />
              {d.test.add}
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="tabular w-full min-w-[720px] text-sm">
          <thead className="border-b border-slate-200 text-slate-500 dark:border-white/10 dark:text-slate-400">
            <tr>
              {header("name", d.table.customer)}
              {header("plan", d.charts.plan)}
              <th scope="col" className="px-3 py-2 text-left font-medium">{d.table.country}</th>
              {header("signupMonth", d.table.signedUp)}
              <th scope="col" className="px-3 py-2 text-left font-medium">{d.table.status}</th>
              {header("mrr", "MRR", "right")}
              {editable && <th scope="col" className="w-12 px-3 py-2 text-right font-medium"><span className="sr-only">{d.table.actions}</span></th>}
            </tr>
          </thead>
          <tbody>
            {visible.map(({ customer: c, mrr, peak, active, countryLabel }) => (
              <tr key={c.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50 dark:border-white/5 dark:hover:bg-white/[0.02]">
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-3">
                    <span aria-hidden className="grid size-8 place-items-center rounded-lg bg-slate-100 text-xs font-semibold text-slate-600 dark:bg-white/5 dark:text-slate-300">
                      {c.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                    </span>
                    <div>
                      <p className="font-medium">{c.name}</p>
                      <p className="text-xs text-slate-500">{c.id}</p>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-2.5">{c.plan}</td>
                <td className="px-3 py-2.5 text-slate-600 dark:text-slate-300">{countryLabel}</td>
                <td className="px-3 py-2.5 text-slate-600 dark:text-slate-300">{formatMonth(c.signupMonth)}</td>
                <td className="px-3 py-2.5">
                  <span className={clsx("inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium", active ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300" : "bg-slate-100 text-slate-600 dark:bg-white/5 dark:text-slate-400")}>
                    <span className={clsx("size-1.5 rounded-full", active ? "bg-emerald-500" : "bg-slate-400")} aria-hidden />
                    {active ? d.table.active : d.table.churned}
                  </span>
                </td>
                <td className="px-3 py-2.5 text-right font-medium">
                  {active ? money(mrr) : <span className="text-slate-400" title={t(d.table.peak, { value: money(peak) })}>{money(0)}</span>}
                </td>
                {editable && (
                  <td className="px-3 py-2.5 text-right">
                    <button type="button" onClick={() => onEdit(c)} aria-label={t(d.table.editCustomer, { name: c.name })} title={d.table.edit} className="grid size-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-white/5 dark:hover:text-white">
                      <Pencil className="size-4" />
                    </button>
                  </td>
                )}
              </tr>
            ))}
            {visible.length === 0 && (
              <tr>
                <td colSpan={editable ? 7 : 6} className="px-3 py-10 text-center text-slate-500">{rows.length === 0 ? d.table.emptyWorkspace : d.table.empty}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <nav aria-label={d.table.pagination} className="mt-4 flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
        <span>{t(d.table.page, { page: current + 1, pages })}</span>
        <div className="flex gap-2">
          <button onClick={() => setPage(current - 1)} disabled={current === 0} type="button" aria-label={d.table.prev} className="grid size-9 place-items-center rounded-lg border border-slate-200 disabled:opacity-40 dark:border-white/10">
            <ChevronLeft className="size-4" />
          </button>
          <button onClick={() => setPage(current + 1)} disabled={current >= pages - 1} type="button" aria-label={d.table.next} className="grid size-9 place-items-center rounded-lg border border-slate-200 disabled:opacity-40 dark:border-white/10">
            <ChevronRight className="size-4" />
          </button>
        </div>
      </nav>
    </div>
  );
}
