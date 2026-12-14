"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { MonthlyPoint } from "@/lib/types";
import { useApp } from "./AppContext";
import { axisProps, tooltipStyle } from "./chartTheme";

export function MrrChart({ data }: { data: MonthlyPoint[] }) {
  const { d, t, f } = useApp();
  const money = f.money;
  const formatMonth = f.month;
  return (
    <div className="mt-4 h-72" role="img" aria-label={t(d.charts.growthAria, { from: money(data[0].mrr), to: money(data[data.length - 1].mrr) })}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="mrrFill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#4a6cf0" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#4a6cf0" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
          <XAxis dataKey="month" tickFormatter={(m: string) => formatMonth(m)} {...axisProps} minTickGap={24} />
          <YAxis tickFormatter={(v: number) => money(v, { compact: true })} {...axisProps} width={56} />
          <Tooltip
            {...tooltipStyle}
            cursor={{ stroke: "#4a6cf0", strokeOpacity: 0.4 }}
            labelFormatter={(m) => formatMonth(String(m))}
            formatter={(v) => [money(Number(v)), "MRR"]}
          />
          <Area type="monotone" dataKey="mrr" stroke="#4a6cf0" strokeWidth={2.5} fill="url(#mrrFill)" activeDot={{ r: 5, strokeWidth: 0 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
