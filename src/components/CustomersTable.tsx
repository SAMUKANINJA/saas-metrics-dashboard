"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Search } from "lucide-react";
import clsx from "clsx";
import type { Customer, MonthKey, Plan } from "@/lib/types";
import { PLANS } from "@/lib/types";
import { mrrAt } from "@/lib/metrics";
import { formatMonth } from "@/lib/months";
import { money } from "@/lib/format";

type SortKey = "name" | "plan" | "signupMonth" | "mrr";
type Status = "all" | "active" | "churned";

const PAGE_SIZE = 10;

interface Row {
  customer: Customer;
  mrr: number;
  peak: number;
  active: boolean;
}

export function CustomersTable({ customers, lastMonth }: { customers: Customer[]; lastMonth: MonthKey }) {
  const [query, setQuery] = useState("");
  const [plan, setPlan] = useState<Plan | "all">("all");
  const [status, setStatus] = useState<Status>("active");
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({ key: "mrr", dir: "desc" });
  const [page, setPage] = useState(0);

  const rows: Row[] = useMemo(
    () =>
      customers.map((c) => {
        const mrr = mrrAt(c, lastMonth);
        return { customer: c, mrr, peak: Math.max(...c.events.map((e) => e.mrr)), active: mrr > 0 };
      }),
    [customers, lastMonth],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = rows.filter(
      (r) =>
        (plan === "all" || r.customer.plan === plan) &&
        (status === "all" || (status === "active") === r.active) &&
        (q === "" || r.customer.name.toLowerCase().includes(q) || r.customer.country.toLowerCase().includes(q) || r.customer.id.includes(q)),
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
          <h2 className="text-sm font-medium text-slate-500 dark:text-slate-400">Customers</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{filtered.length} of {rows.length} customers</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative">
            <span className="sr-only">Search customers</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(0);
              }}
              placeholder="Search name, country or ID"
              className="w-64 rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none placeholder:text-slate-400 focus:border-brand-500 dark:border-white/10 dark:bg-[#0b0e14]"
            />
          </label>
          <label>
            <span className="sr-only">Plan</span>
            <select value={plan} onChange={(e) => { setPlan(e.target.value as Plan | "all"); setPage(0); }} className={selectClass}>
              <option value="all">All plans</option>
              {PLANS.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </label>
          <label>
            <span className="sr-only">Status</span>
            <select value={status} onChange={(e) => { setStatus(e.target.value as Status); setPage(0); }} className={selectClass}>
              <option value="active">Active</option>
              <option value="churned">Churned</option>
              <option value="all">All statuses</option>
            </select>
          </label>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="tabular w-full min-w-[720px] text-sm">
          <thead className="border-b border-slate-200 text-slate-500 dark:border-white/10 dark:text-slate-400">
            <tr>
              {header("name", "Customer")}
              {header("plan", "Plan")}
              <th scope="col" className="px-3 py-2 text-left font-medium">Country</th>
              {header("signupMonth", "Signed up")}
              <th scope="col" className="px-3 py-2 text-left font-medium">Status</th>
              {header("mrr", "MRR", "right")}
            </tr>
          </thead>
          <tbody>
            {visible.map(({ customer: c, mrr, peak, active }) => (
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
                <td className="px-3 py-2.5 text-slate-600 dark:text-slate-300">{c.country}</td>
                <td className="px-3 py-2.5 text-slate-600 dark:text-slate-300">{formatMonth(c.signupMonth)}</td>
                <td className="px-3 py-2.5">
                  <span className={clsx("inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium", active ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300" : "bg-slate-100 text-slate-600 dark:bg-white/5 dark:text-slate-400")}>
                    <span className={clsx("size-1.5 rounded-full", active ? "bg-emerald-500" : "bg-slate-400")} aria-hidden />
                    {active ? "Active" : "Churned"}
                  </span>
                </td>
                <td className="px-3 py-2.5 text-right font-medium">
                  {active ? money(mrr) : <span className="text-slate-400" title={`Peak MRR ${money(peak)}`}>{money(0)}</span>}
                </td>
              </tr>
            ))}
            {visible.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-10 text-center text-slate-500">No customers match these filters.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <nav aria-label="Pagination" className="mt-4 flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
        <span>Page {current + 1} of {pages}</span>
        <div className="flex gap-2">
          <button onClick={() => setPage(current - 1)} disabled={current === 0} aria-label="Previous page" className="grid size-9 place-items-center rounded-lg border border-slate-200 disabled:opacity-40 dark:border-white/10">
            <ChevronLeft className="size-4" />
          </button>
          <button onClick={() => setPage(current + 1)} disabled={current >= pages - 1} aria-label="Next page" className="grid size-9 place-items-center rounded-lg border border-slate-200 disabled:opacity-40 dark:border-white/10">
            <ChevronRight className="size-4" />
          </button>
        </div>
      </nav>
    </div>
  );
}
