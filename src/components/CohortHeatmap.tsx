"use client";

import type { CohortRow } from "@/lib/metrics";
import { useApp } from "./AppContext";

function cellStyle(v: number): React.CSSProperties {
  // Blue scale: stronger color for higher retention.
  const alpha = 0.12 + Math.max(0, v - 0.4) * 1.45;
  return { background: `rgba(74, 108, 240, ${Math.min(alpha, 0.95).toFixed(2)})`, color: v > 0.72 ? "#fff" : undefined };
}

export function CohortHeatmap({ rows }: { rows: CohortRow[] }) {
  const { d, t, f } = useApp();
  const { percent } = f;
  const formatMonth = f.month;
  const ages = rows[0]?.retention.length ?? 0;
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="tabular w-full min-w-[760px] border-separate border-spacing-1 text-xs">
        <caption className="sr-only">{d.charts.cohortsCaption}</caption>
        <thead>
          <tr className="text-slate-500 dark:text-slate-400">
            <th scope="col" className="px-2 py-1 text-left font-medium">{d.charts.cohort}</th>
            <th scope="col" className="px-2 py-1 text-right font-medium">{d.charts.customers}</th>
            {Array.from({ length: ages }, (_, i) => (
              <th key={i} scope="col" className="px-1 py-1 text-center font-medium">
                {d.charts.monthShort}{i}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.cohort}>
              <th scope="row" className="whitespace-nowrap px-2 py-1 text-left font-medium">{formatMonth(row.cohort)}</th>
              <td className="px-2 py-1 text-right text-slate-500 dark:text-slate-400">{row.size}</td>
              {row.retention.map((v, i) =>
                v === null ? (
                  <td key={i} className="rounded-md" />
                ) : (
                  <td key={i} className="rounded-md px-1 py-2 text-center font-medium" style={cellStyle(v)} title={t(d.charts.cohortCell, { cohort: formatMonth(row.cohort), age: i, value: percent(v) })}>
                    {percent(v, 0)}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
