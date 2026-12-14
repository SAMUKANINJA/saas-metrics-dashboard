"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { PlanSlice } from "@/lib/metrics";
import { useApp } from "./AppContext";
import { tooltipStyle } from "./chartTheme";

const COLORS: Record<string, string> = { Starter: "#94a3b8", Growth: "#4a6cf0", Scale: "#8b5cf6" };

export function PlanMix({ slices, total }: { slices: PlanSlice[]; total: number }) {
  const { d, t, f } = useApp();
  const { money, percent } = f;
  if (slices.length === 0 || total === 0) {
    return <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">{d.charts.noRevenue}</p>;
  }
  return (
    <div className="mt-2 flex flex-col gap-4">
      <div className="relative h-52">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={slices} dataKey="mrr" nameKey="plan" innerRadius="64%" outerRadius="92%" paddingAngle={2} stroke="none">
              {slices.map((s) => (
                <Cell key={s.plan} fill={COLORS[s.plan]} />
              ))}
            </Pie>
            <Tooltip {...tooltipStyle} formatter={(v, name) => [money(Number(v)), name]} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">{d.charts.totalMrr}</p>
            <p className="tabular text-lg font-semibold">{money(total, { compact: true })}</p>
          </div>
        </div>
      </div>
      <table className="w-full text-sm">
        <thead className="sr-only">
          <tr><th>{d.charts.plan}</th><th>{d.charts.customers}</th><th>MRR</th><th>{d.charts.share}</th></tr>
        </thead>
        <tbody>
          {slices.map((s) => (
            <tr key={s.plan} className="border-t border-slate-100 first:border-0 dark:border-white/5">
              <td className="py-2">
                <span className="mr-2 inline-block size-2.5 rounded-full align-middle" style={{ background: COLORS[s.plan] }} aria-hidden />
                {s.plan}
              </td>
              <td className="tabular py-2 text-right text-slate-500 dark:text-slate-400">{t(d.charts.customersCount, { n: f.integer(s.customers) })}</td>
              <td className="tabular py-2 text-right font-medium">{money(s.mrr)}</td>
              <td className="tabular w-16 py-2 text-right text-slate-500 dark:text-slate-400">{percent(s.mrr / total, 0)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
