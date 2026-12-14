"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { generateCustomers } from "@/lib/data";
import { createFormatters, type Formatters } from "@/lib/format";
import { DICTIONARIES, LANG_STORAGE_KEY, interpolate, isLang, langFromTag, localeOf, type Dictionary, type Lang } from "@/lib/i18n";
import { DEFAULT_PROFILE, PROFILE_STORAGE_KEY, parseProfile, type Profile } from "@/lib/profile";
import { MODE_STORAGE_KEY, WORKSPACE_STORAGE_KEY, makeWorkspace, parseWorkspace, type DataMode } from "@/lib/workspace";
import type { Customer } from "@/lib/types";

interface AppState {
  lang: Lang;
  locale: string;
  setLang: (lang: Lang) => void;
  d: Dictionary;
  t: (template: string, vars?: Record<string, string | number>) => string;
  f: Formatters;

  profile: Profile;
  saveProfile: (p: Profile) => void;
  resetProfile: () => void;

  mode: DataMode;
  setMode: (mode: DataMode) => void;
  customers: Customer[];
  saveCustomer: (c: Customer) => void;
  deleteCustomer: (id: string) => void;
  resetTestData: () => void;
  clearTestData: () => void;
}

const AppContext = createContext<AppState | null>(null);

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Storage can be full or blocked. The app keeps working in memory.
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const demoCustomers = useMemo(() => generateCustomers(), []);
  const [lang, setLangState] = useState<Lang>("en");
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [mode, setModeState] = useState<DataMode>("demo");
  const [testCustomers, setTestCustomers] = useState<Customer[] | null>(null);

  // Read saved settings after the first render, so the static HTML stays the same for everyone.
  useEffect(() => {
    const saved = read(LANG_STORAGE_KEY);
    setLangState(isLang(saved) ? saved : langFromTag(navigator.language));
    setProfile(parseProfile(read(PROFILE_STORAGE_KEY)) ?? DEFAULT_PROFILE);
    const workspace = parseWorkspace(read(WORKSPACE_STORAGE_KEY));
    if (workspace) setTestCustomers(workspace.customers);
    if (read(MODE_STORAGE_KEY) === "test") setModeState("test");
    document.documentElement.removeAttribute("data-pending");
  }, []);

  useEffect(() => {
    document.documentElement.lang = localeOf(lang);
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    write(LANG_STORAGE_KEY, next);
  }, []);

  const saveProfile = useCallback((p: Profile) => {
    setProfile(p);
    write(PROFILE_STORAGE_KEY, JSON.stringify(p));
  }, []);

  const resetProfile = useCallback(() => {
    setProfile(DEFAULT_PROFILE);
    write(PROFILE_STORAGE_KEY, null);
  }, []);

  const persist = useCallback((customers: Customer[]) => {
    setTestCustomers(customers);
    write(WORKSPACE_STORAGE_KEY, JSON.stringify(makeWorkspace(customers)));
  }, []);

  const setMode = useCallback(
    (next: DataMode) => {
      setModeState(next);
      write(MODE_STORAGE_KEY, next);
      // The first time test mode is turned on, it starts from a copy of the demo data.
      if (next === "test" && testCustomers === null) persist(structuredClone(demoCustomers));
    },
    [testCustomers, demoCustomers, persist],
  );

  const current = testCustomers ?? demoCustomers;

  const saveCustomer = useCallback(
    (c: Customer) => {
      const exists = current.some((x) => x.id === c.id);
      persist(exists ? current.map((x) => (x.id === c.id ? c : x)) : [c, ...current]);
    },
    [current, persist],
  );

  const deleteCustomer = useCallback((id: string) => persist(current.filter((c) => c.id !== id)), [current, persist]);
  const resetTestData = useCallback(() => persist(structuredClone(demoCustomers)), [demoCustomers, persist]);
  const clearTestData = useCallback(() => persist([]), [persist]);

  const value = useMemo<AppState>(() => {
    const d = DICTIONARIES[lang];
    return {
      lang,
      locale: localeOf(lang),
      setLang,
      d,
      t: interpolate,
      f: createFormatters(lang),
      profile,
      saveProfile,
      resetProfile,
      mode,
      setMode,
      customers: mode === "test" ? current : demoCustomers,
      saveCustomer,
      deleteCustomer,
      resetTestData,
      clearTestData,
    };
  }, [lang, setLang, profile, saveProfile, resetProfile, mode, setMode, current, demoCustomers, saveCustomer, deleteCustomer, resetTestData, clearTestData]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
