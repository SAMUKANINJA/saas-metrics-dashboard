"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, FlaskConical, UserRound } from "lucide-react";
import clsx from "clsx";
import { useApp } from "./AppContext";
import { Avatar, ProfileDialog } from "./ProfileDialog";

export function UserMenu() {
  const { d, profile, mode, setMode } = useApp();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const testOn = mode === "test";

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={d.user.menu}
        onClick={() => setOpen((v) => !v)}
        className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white pl-1 pr-2 text-left hover:bg-slate-50 dark:border-white/10 dark:bg-[#11151d] dark:hover:bg-white/5"
      >
        <Avatar name={profile.name} />
        <span className="hidden max-w-36 leading-tight md:block">
          <span className="block truncate text-sm font-medium">{profile.name}</span>
          <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{d.roles[profile.role]}</span>
        </span>
        <ChevronDown className="size-4 text-slate-400" aria-hidden />
      </button>

      {open && (
        <div className="absolute right-0 z-20 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl dark:border-white/10 dark:bg-[#151a24]">
          <div className="flex items-center gap-3 px-2 py-2">
            <Avatar name={profile.name} size="lg" />
            <div className="min-w-0">
              <p className="text-xs text-slate-500 dark:text-slate-400">{d.user.signedInAs}</p>
              <p className="truncate text-sm font-semibold">{profile.name}</p>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">{profile.email}</p>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">{d.roles[profile.role]} · {profile.company}</p>
            </div>
          </div>
          <div className="my-1 h-px bg-slate-100 dark:bg-white/5" />
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              setEditing(true);
            }}
            className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-slate-100 dark:hover:bg-white/5"
          >
            <UserRound className="size-4 text-slate-500" aria-hidden />
            {d.user.editProfile}
          </button>
          <button
            type="button"
            role="switch"
            aria-checked={testOn}
            onClick={() => setMode(testOn ? "demo" : "test")}
            className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-white/5"
          >
            <FlaskConical className="size-4 shrink-0 text-slate-500" aria-hidden />
            <span className="flex-1">
              <span className="block">{d.user.testMode}</span>
              <span className="block text-xs text-slate-500 dark:text-slate-400">{d.user.testModeHint}</span>
            </span>
            <span aria-hidden className={clsx("relative h-5 w-9 shrink-0 rounded-full transition-colors", testOn ? "bg-brand-500" : "bg-slate-300 dark:bg-white/15")}>
              <span className={clsx("absolute top-0.5 size-4 rounded-full bg-white shadow transition-all", testOn ? "left-[18px]" : "left-0.5")} />
            </span>
          </button>
        </div>
      )}

      <ProfileDialog open={editing} onClose={() => setEditing(false)} />
    </div>
  );
}
