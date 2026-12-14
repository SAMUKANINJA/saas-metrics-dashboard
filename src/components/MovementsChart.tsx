"use client";

import { Bar, CartesianGrid, ComposedChart, Legend, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { MonthlyPoint } from "@/lib/types";
import { formatMonth } from "@/lib/months";
import { money } from "@/lib/format";
import { axisProps, tooltipStyle } from "./chartTheme";

const SERIES = [
  { key: "newMrr", name: "New", color: "#4a6cf0" },
  { key: "expansionMrr", name: "Expansion", color: "#10b981" },
  { key: "contractionMrr", name: "Contraction", color: "#f59e0b" },
  { key: "churnedMrr", name: "Churn", color: "#f43f5e" },
] as const;

export function MovementsChart({ data }: { data: MonthlyPoint[] }) {
  // Losses are drawn below the axis.
  const rows = data.map((p) => ({ ...p, contractionMrr: -p.contractionMrr, churnedMrr: -p.churnedMrr }));
  return (
    <div className="mt-4 h-80" role="img" aria-label="Monthly new, expansion, contraction and churned MRR">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={rows} stackOffset="sign" margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
          <XAxis dataKey="month" tickFormatter={(m: string) => formatMonth(m)} {...axisProps} minTickGap={24} />
          <YAxis tickFormatter={(v: number) => money(v, { compact: true })} {...axisProps} width={56} />
          <ReferenceLine y={0} stroke="var(--chart-text)" strokeOpacity={0.4} />
          <Tooltip {...tooltipStyle} labelFormatter={(m) => formatMonth(String(m))} formatter={(v, name) => [money(Math.abs(Number(v))), name]} />
          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 12 }} />
          {SERIES.map((s) => (
            <Bar key={s.key} dataKey={s.key} name={s.name} stackId="m" fill={s.color} radius={[3, 3, 3, 3]} maxBarSize={28} />
          ))}
          <Line type="monotone" dataKey="netNewMrr" name="Net new" stroke="var(--chart-text)" strokeWidth={2} strokeDasharray="4 4" dot={false} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
