"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import clsx from "clsx";
import { useApp } from "./AppContext";
import { LanguageSwitch } from "./LanguageSwitch";
import { UserMenu } from "./UserMenu";

export type RangeKey = "6m" | "12m" | "all";

const RANGES: RangeKey[] = ["6m", "12m", "all"];

export function Header({ range, onRangeChange, lastMonth }: { range: RangeKey; onRangeChange: (r: RangeKey) => void; lastMonth: string }) {
  const { d, t, profile, mode } = useApp();
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {}
  }

  return (
    <header className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <div aria-hidden className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 text-white shadow-lg shadow-brand-500/30">
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round">
            <circle cx="12" cy="12" r="3.2" />
            <ellipse cx="12" cy="12" rx="9" ry="4.2" transform="rotate(-25 12 12)" />
          </svg>
        </div>
        <div>
          <h1 className="text-lg font-semibold leading-tight">
            {profile.company} <span className="font-normal text-slate-500 dark:text-slate-400">· {d.meta.title}</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t(d.header.dataThrough, { month: lastMonth })} ·{" "}
            <span
              className={clsx(
                "rounded-md px-1.5 py-0.5 text-xs font-medium",
                mode === "test" ? "bg-amber-100 text-amber-800 dark:bg-amber-400/10 dark:text-amber-300" : "bg-slate-100 text-slate-600 dark:bg-white/5 dark:text-slate-300",
              )}
            >
              {mode === "test" ? d.header.testData : d.header.demoData}
            </span>
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div role="radiogroup" aria-label={d.header.dateRange} className="flex rounded-xl border border-slate-200 bg-white p-1 dark:border-white/10 dark:bg-[#11151d]">
          {RANGES.map((r) => (
            <button
              key={r}
              type="button"
              role="radio"
              aria-checked={range === r}
              onClick={() => onRangeChange(r)}
              className={clsx(
                "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-brand-500",
                range === r ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900" : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white",
              )}
            >
              {d.header.ranges[r]}
            </button>
          ))}
        </div>
        <button onClick={toggleTheme} type="button" aria-label={dark ? d.header.themeLight : d.header.themeDark} className="grid size-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-slate-900 dark:border-white/10 dark:bg-[#11151d] dark:text-slate-300 dark:hover:text-white">
          {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
        </button>
        <a href="https://github.com/SAMUKANINJA/saas-metrics-dashboard" aria-label={d.header.source} title={d.header.source} className="grid size-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-slate-900 dark:border-white/10 dark:bg-[#11151d] dark:text-slate-300 dark:hover:text-white">
          <svg viewBox="0 0 16 16" className="size-4" fill="currentColor" aria-hidden><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>
        </a>
        <LanguageSwitch />
        <UserMenu />
      </div>
    </header>
  );
}
