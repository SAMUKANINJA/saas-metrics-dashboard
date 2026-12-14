"use client";

import { useState } from "react";
import { FlaskConical, Plus, RotateCcw, Trash2 } from "lucide-react";
import { useApp } from "./AppContext";
import { primaryButton, secondaryButton, dangerButton } from "./Modal";

export function TestModeBanner({ onAdd }: { onAdd: () => void }) {
  const { d, mode, setMode, resetTestData, clearTestData, customers } = useApp();
  const [confirmClear, setConfirmClear] = useState(false);

  if (mode === "demo") {
    return (
      <section className="card mb-4 flex flex-col gap-3 border-dashed p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400" aria-hidden>
            <FlaskConical className="size-4" />
          </span>
          <div>
            <h2 className="text-sm font-semibold">{d.test.tryTitle}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">{d.test.tryText}</p>
          </div>
        </div>
        <button type="button" className={primaryButton} onClick={() => setMode("test")}>{d.test.tryButton}</button>
      </section>
    );
  }

  return (
    <section aria-label={d.test.bannerTitle} className="mb-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-400/30 dark:bg-amber-400/5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300" aria-hidden>
            <FlaskConical className="size-4" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-amber-900 dark:text-amber-200">{d.test.bannerTitle}</h2>
            <p className="text-sm text-amber-800/80 dark:text-amber-200/70">{d.test.bannerText}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={primaryButton} onClick={onAdd}>
            <Plus className="size-4" aria-hidden />
            {d.test.add}
          </button>
          <button type="button" className={secondaryButton} onClick={() => { setConfirmClear(false); resetTestData(); }}>
            <RotateCcw className="size-4" aria-hidden />
            {d.test.resetDemo}
          </button>
          {customers.length > 0 && (
            <button
              type="button"
              className={dangerButton}
              onClick={() => {
                if (!confirmClear) return setConfirmClear(true);
                clearTestData();
                setConfirmClear(false);
              }}
            >
              <Trash2 className="size-4" aria-hidden />
              {confirmClear ? d.test.clearConfirm : d.test.clear}
            </button>
          )}
          <button type="button" className={secondaryButton} onClick={() => setMode("demo")}>{d.test.leave}</button>
        </div>
      </div>
    </section>
  );
}
