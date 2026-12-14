"use client";

import clsx from "clsx";
import { LANGS } from "@/lib/i18n";
import { useApp } from "./AppContext";

export function LanguageSwitch() {
  const { lang, setLang, d } = useApp();
  return (
    <div role="radiogroup" aria-label={d.header.language} className="flex h-10 items-center rounded-xl border border-slate-200 bg-white p-1 dark:border-white/10 dark:bg-[#11151d]">
      {LANGS.map((l) => (
        <button
          key={l.code}
          type="button"
          role="radio"
          aria-checked={lang === l.code}
          aria-label={l.name}
          title={l.name}
          lang={l.locale}
          onClick={() => setLang(l.code)}
          className={clsx(
            "rounded-lg px-2 py-1 text-xs font-semibold transition-colors",
            lang === l.code ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900" : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white",
          )}
        >
          {l.short}
        </button>
      ))}
    </div>
  );
}
