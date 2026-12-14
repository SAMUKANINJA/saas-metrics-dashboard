"use client";

import { useMemo, useState } from "react";
import { Activity, CircleDollarSign, Repeat, TrendingUp, UserMinus, Users, Wallet, Sparkles } from "lucide-react";
import { FIRST_MONTH, LAST_MONTH, generateCustomers } from "@/lib/data";
import {
  arpu,
  averageChurn,
  cohortRetention,
  customerChurnRate,
  lifetimeValue,
  monthlySeries,
  netRevenueRetention,
  percentChange,
  planBreakdown,
} from "@/lib/metrics";
import { addMonths, formatMonth, monthRange } from "@/lib/months";
import { money, percent } from "@/lib/format";
import { Header, type RangeKey } from "./Header";
import { KpiCard } from "./KpiCard";
import { MrrChart } from "./MrrChart";
import { MovementsChart } from "./MovementsChart";
import { PlanMix } from "./PlanMix";
import { CohortHeatmap } from "./CohortHeatmap";
import { CustomersTable } from "./CustomersTable";

const RANGE_MONTHS: Record<RangeKey, number | null> = { "6m": 6, "12m": 12, all: null };

export function Dashboard() {
  const [range, setRange] = useState<RangeKey>("12m");
  const customers = useMemo(() => generateCustomers(), []);
  const fullSeries = useMemo(() => monthlySeries(customers, FIRST_MONTH, LAST_MONTH), [customers]);

  const months = RANGE_MONTHS[range];
  const series = months ? fullSeries.slice(-months) : fullSeries;
  const last = fullSeries.length - 1;
  const current = fullSeries[last];
  const previous = fullSeries[last - 1];
  const rangeStart = series[0];

  const churnNow = customerChurnRate(fullSeries, last);
  const churnPrev = customerChurnRate(fullSeries, last - 1);
  const avgChurn = averageChurn(fullSeries, 6);
  const nrr = netRevenueRetention(customers, addMonths(LAST_MONTH, -12), LAST_MONTH);
  const nrrPrev = netRevenueRetention(customers, addMonths(LAST_MONTH, -13), addMonths(LAST_MONTH, -1));
  const arpuNow = arpu(current);
  const arpuPrev = arpu(previous);
  const ltv = lifetimeValue(arpuNow, avgChurn);
  const ltvPrev = lifetimeValue(arpuPrev, averageChurn(fullSeries.slice(0, -1), 6));

  const spark = (key: "mrr" | "activeCustomers" | "netNewMrr") => series.map((p) => p[key]);

  const cohorts = useMemo(() => monthRange(addMonths(LAST_MONTH, -11), LAST_MONTH), []);
  const cohortRows = useMemo(() => cohortRetention(customers, cohorts, LAST_MONTH, 11), [customers, cohorts]);
  const plans = useMemo(() => planBreakdown(customers, LAST_MONTH), [customers]);

  const growthInRange = percentChange(current.mrr, rangeStart.mrr);

  return (
    <div className="mx-auto max-w-[1400px] px-4 pb-16 sm:px-6 lg:px-8">
      <Header range={range} onRangeChange={setRange} lastMonth={formatMonth(LAST_MONTH)} />

      <section aria-label="Key metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="MRR" icon={CircleDollarSign} value={money(current.mrr)} change={percentChange(current.mrr, previous.mrr)} spark={spark("mrr")} hint="Monthly recurring revenue at the end of the month." />
        <KpiCard label="ARR" icon={TrendingUp} value={money(current.mrr * 12, { compact: true })} change={percentChange(current.mrr, previous.mrr)} spark={spark("mrr")} hint="Annual run rate: MRR × 12." />
        <KpiCard label="Active customers" icon={Users} value={current.activeCustomers.toLocaleString("en-US")} change={percentChange(current.activeCustomers, previous.activeCustomers)} spark={spark("activeCustomers")} hint="Customers with MRR above zero." />
        <KpiCard label="Net new MRR" icon={Activity} value={money(current.netNewMrr)} change={current.netNewMrr - previous.netNewMrr} changeLabel={`${current.netNewMrr >= previous.netNewMrr ? "+" : "−"}${money(Math.abs(current.netNewMrr - previous.netNewMrr))}`} spark={spark("netNewMrr")} hint="New + expansion − contraction − churn." />
        <KpiCard label="Customer churn" icon={UserMinus} value={percent(churnNow)} change={churnPrev === 0 ? null : churnNow - churnPrev} changeIsPoints invertColors hint={`Last month. Six-month average: ${percent(avgChurn)}.`} />
        <KpiCard label="Net revenue retention" icon={Repeat} value={percent(nrr, 0)} change={nrr - nrrPrev} changeIsPoints hint="Revenue kept from customers paying 12 months ago, including expansion." />
        <KpiCard label="ARPU" icon={Wallet} value={money(arpuNow)} change={percentChange(arpuNow, arpuPrev)} hint="Average revenue per active customer." />
        <KpiCard label="Customer LTV" icon={Sparkles} value={money(ltv, { compact: true })} change={percentChange(ltv, ltvPrev)} hint="ARPU ÷ six-month average churn." />
      </section>

      <section className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="card p-5 xl:col-span-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-sm font-medium text-slate-500 dark:text-slate-400">MRR growth</h2>
              <p className="tabular mt-1 text-2xl font-semibold">{money(current.mrr)}</p>
            </div>
            {growthInRange !== null && (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                <span className="font-medium text-emerald-600 dark:text-emerald-400">
                  {growthInRange >= 10 ? `${Math.round(growthInRange + 1)}×` : `${growthInRange >= 0 ? "+" : ""}${percent(growthInRange)}`}
                </span>{" "}
                since {formatMonth(rangeStart.month)}
              </p>
            )}
          </div>
          <MrrChart data={series} />
        </div>
        <div className="card p-5">
          <h2 className="text-sm font-medium text-slate-500 dark:text-slate-400">Revenue by plan</h2>
          <PlanMix slices={plans} total={current.mrr} />
        </div>
      </section>

      <section className="card mt-4 p-5">
        <h2 className="text-sm font-medium text-slate-500 dark:text-slate-400">MRR movements</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Where each month&apos;s change in revenue came from.</p>
        <MovementsChart data={series} />
      </section>

      <section className="card mt-4 p-5">
        <h2 className="text-sm font-medium text-slate-500 dark:text-slate-400">Customer retention by signup month</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Share of each cohort still paying N months after signing up.</p>
        <CohortHeatmap rows={cohortRows} />
      </section>

      <section className="card mt-4 p-5">
        <CustomersTable customers={customers} lastMonth={LAST_MONTH} />
      </section>

      <footer className="mt-10 text-center text-xs text-slate-500 dark:text-slate-500">
        Orbitly is a fictional company. All data is generated in the browser from a fixed seed. Built by{" "}
        <a className="underline underline-offset-2 hover:text-slate-700 dark:hover:text-slate-300" href="https://github.com/SAMUKANINJA">Samuel Vieira</a>.
      </footer>
    </div>
  );
}
