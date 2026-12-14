import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight, Info } from "lucide-react";
import clsx from "clsx";
import { Sparkline } from "./Sparkline";
import { useApp } from "./AppContext";

interface Props {
  label: string;
  value: string;
  icon: LucideIcon;
  /** Relative change (0.05 = +5%) or, with changeIsPoints, a difference in percentage points. */
  change: number | null;
  changeIsPoints?: boolean;
  /** For metrics where going down is good, like churn. */
  invertColors?: boolean;
  spark?: number[];
  hint: string;
  /** Overrides the formatted change, for example a money difference. */
  changeLabel?: string;
}

export function KpiCard({ label, value, icon: Icon, change, changeIsPoints, invertColors, spark, hint, changeLabel }: Props) {
  const { d, f } = useApp();
  const up = change !== null && change > 0;
  const flat = change === null || Math.abs(change) < 0.0005;
  const good = invertColors ? !up : up;
  const changeText = changeLabel ?? (
    change === null ? d.kpi.na : changeIsPoints ? f.points(change) : f.signedPercent(change));

  return (
    <article className="card relative flex flex-col gap-3 p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400">
          <Icon className="size-4 shrink-0" aria-hidden />
          <h3 className="truncate" title={label}>{label}</h3>
          <span className="group/tip relative">
            <Info className="size-3.5 shrink-0 cursor-help opacity-60" aria-label={hint} tabIndex={0} />
            <span role="tooltip" className="pointer-events-none absolute bottom-6 left-1/2 z-10 w-56 -translate-x-1/2 rounded-lg bg-slate-900 px-3 py-2 text-xs font-normal text-white opacity-0 shadow-lg transition-opacity group-hover/tip:opacity-100 group-focus-within/tip:opacity-100 dark:bg-slate-700">
              {hint}
            </span>
          </span>
        </div>
        <span
          className={clsx(
            "tabular inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium",
            flat
              ? "bg-slate-100 text-slate-600 dark:bg-white/5 dark:text-slate-400"
              : good
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300"
                : "bg-rose-50 text-rose-700 dark:bg-rose-400/10 dark:text-rose-300",
          )}
          title={d.kpi.changeTitle}
        >
          {!flat && (up ? <ArrowUpRight className="size-3" aria-hidden /> : <ArrowDownRight className="size-3" aria-hidden />)}
          {changeText}
        </span>
      </div>
      <div className="flex items-end justify-between gap-4">
        <p className="tabular text-2xl font-semibold tracking-tight">{value}</p>
        {spark && <Sparkline values={spark} positive={good || flat} />}
      </div>
    </article>
  );
}
