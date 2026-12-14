"use client";

import { useMemo, useState } from "react";
import { Activity, CircleDollarSign, Repeat, TrendingUp, UserMinus, Users, Wallet, Sparkles } from "lucide-react";
import { FIRST_MONTH, LAST_MONTH } from "@/lib/data";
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
import { addMonths, monthRange } from "@/lib/months";
import type { Customer } from "@/lib/types";
import { AppProvider, useApp } from "./AppContext";
import { Header, type RangeKey } from "./Header";
import { KpiCard } from "./KpiCard";
import { MrrChart } from "./MrrChart";
import { MovementsChart } from "./MovementsChart";
import { PlanMix } from "./PlanMix";
import { CohortHeatmap } from "./CohortHeatmap";
import { CustomersTable } from "./CustomersTable";
import { CustomerDialog } from "./CustomerDialog";
import { TestModeBanner } from "./TestModeBanner";

const RANGE_MONTHS: Record<RangeKey, number | null> = { "6m": 6, "12m": 12, all: null };

export function Dashboard() {
  return (
    <AppProvider>
      <DashboardView />
    </AppProvider>
  );
}

function DashboardView() {
  const { d, t, f, customers, mode } = useApp();
  const [range, setRange] = useState<RangeKey>("12m");
  const [editing, setEditing] = useState<{ open: boolean; customer: Customer | null }>({ open: false, customer: null });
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
  const netDiff = current.netNewMrr - previous.netNewMrr;

  const openAdd = () => setEditing({ open: true, customer: null });

  return (
    <div className="mx-auto max-w-[1400px] px-4 pb-16 sm:px-6 lg:px-8">
      <Header range={range} onRangeChange={setRange} lastMonth={f.month(LAST_MONTH)} />

      <TestModeBanner onAdd={openAdd} />

      <section aria-label={d.kpi.region} className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label={d.kpi.mrr} icon={CircleDollarSign} value={f.money(current.mrr)} change={percentChange(current.mrr, previous.mrr)} spark={spark("mrr")} hint={d.kpi.mrrHint} />
        <KpiCard label={d.kpi.arr} icon={TrendingUp} value={f.money(current.mrr * 12, { compact: true })} change={percentChange(current.mrr, previous.mrr)} spark={spark("mrr")} hint={d.kpi.arrHint} />
        <KpiCard label={d.kpi.active} icon={Users} value={f.integer(current.activeCustomers)} change={percentChange(current.activeCustomers, previous.activeCustomers)} spark={spark("activeCustomers")} hint={d.kpi.activeHint} />
        <KpiCard label={d.kpi.netNew} icon={Activity} value={f.money(current.netNewMrr)} change={netDiff} changeLabel={`${netDiff >= 0 ? "+" : "−"}${f.money(Math.abs(netDiff))}`} spark={spark("netNewMrr")} hint={d.kpi.netNewHint} />
        <KpiCard label={d.kpi.churn} icon={UserMinus} value={f.percent(churnNow)} change={churnPrev === 0 ? null : churnNow - churnPrev} changeIsPoints invertColors hint={t(d.kpi.churnHint, { avg: f.percent(avgChurn) })} />
        <KpiCard label={d.kpi.nrr} icon={Repeat} value={f.percent(nrr, 0)} change={nrr - nrrPrev} changeIsPoints hint={d.kpi.nrrHint} />
        <KpiCard label={d.kpi.arpu} icon={Wallet} value={f.money(arpuNow)} change={percentChange(arpuNow, arpuPrev)} hint={d.kpi.arpuHint} />
        <KpiCard label={d.kpi.ltv} icon={Sparkles} value={f.money(ltv, { compact: true })} change={percentChange(ltv, ltvPrev)} hint={d.kpi.ltvHint} />
      </section>

      <section className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="card p-5 xl:col-span-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-sm font-medium text-slate-500 dark:text-slate-400">{d.charts.growth}</h2>
              <p className="tabular mt-1 text-2xl font-semibold">{f.money(current.mrr)}</p>
            </div>
            {growthInRange !== null && (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                <span className={growthInRange >= 0 ? "font-medium text-emerald-600 dark:text-emerald-400" : "font-medium text-rose-600 dark:text-rose-400"}>
                  {growthInRange >= 10 ? `${f.integer(Math.round(growthInRange + 1))}×` : f.signedPercent(growthInRange)}
                </span>{" "}
                {t(d.charts.since, { month: f.month(rangeStart.month) })}
              </p>
            )}
          </div>
          <MrrChart data={series} />
        </div>
        <div className="card p-5">
          <h2 className="text-sm font-medium text-slate-500 dark:text-slate-400">{d.charts.byPlan}</h2>
          <PlanMix slices={plans} total={current.mrr} />
        </div>
      </section>

      <section className="card mt-4 p-5">
        <h2 className="text-sm font-medium text-slate-500 dark:text-slate-400">{d.charts.movements}</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{d.charts.movementsText}</p>
        <MovementsChart data={series} />
      </section>

      <section className="card mt-4 p-5">
        <h2 className="text-sm font-medium text-slate-500 dark:text-slate-400">{d.charts.cohorts}</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{d.charts.cohortsText}</p>
        <CohortHeatmap rows={cohortRows} />
      </section>

      <section className="card mt-4 p-5">
        <CustomersTable
          customers={customers}
          lastMonth={LAST_MONTH}
          editable={mode === "test"}
          onAdd={openAdd}
          onEdit={(customer) => setEditing({ open: true, customer })}
        />
      </section>

      <CustomerDialog open={editing.open} customer={editing.customer} onClose={() => setEditing((e) => ({ ...e, open: false }))} />

      <footer className="mt-10 text-center text-xs text-slate-500 dark:text-slate-500">
        {d.footer.text}{" "}
        <a className="underline underline-offset-2 hover:text-slate-700 dark:hover:text-slate-300" href="https://github.com/SAMUKANINJA">Samuel Vieira</a>.
      </footer>
    </div>
  );
}
