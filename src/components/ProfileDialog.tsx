"use client";

import { useState } from "react";
import { LANGS, type Lang } from "@/lib/i18n";
import { DEFAULT_PROFILE, ROLE_KEYS, initials, validateProfile, type Profile, type RoleKey } from "@/lib/profile";
import { useApp } from "./AppContext";
import { Modal, errorClass, inputClass, labelClass, primaryButton, secondaryButton } from "./Modal";

export function ProfileDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { d } = useApp();
  return (
    <Modal open={open} onClose={onClose} title={d.profile.title} closeLabel={d.header.close}>
      {open && <ProfileForm onDone={onClose} />}
    </Modal>
  );
}

function ProfileForm({ onDone }: { onDone: () => void }) {
  const { d, profile, saveProfile, lang, setLang } = useApp();
  const [draft, setDraft] = useState<Profile>(profile);
  const [draftLang, setDraftLang] = useState<Lang>(lang);
  const [submitted, setSubmitted] = useState(false);
  const errors = validateProfile(draft);
  const show = (f: "name" | "email" | "company") => submitted && errors.includes(f);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    if (errors.length > 0) return;
    saveProfile({ ...draft, name: draft.name.trim(), email: draft.email.trim(), company: draft.company.trim() });
    setLang(draftLang);
    onDone();
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="flex items-center gap-3">
        <Avatar name={draft.name} size="lg" />
        <p className="text-sm text-slate-500 dark:text-slate-400">{d.profile.intro}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="p-name" className={labelClass}>{d.profile.name}</label>
          <input id="p-name" className={inputClass} value={draft.name} autoComplete="off" aria-invalid={show("name")} aria-describedby="p-name-err" onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
          {show("name") && <p id="p-name-err" className={errorClass}>{d.profile.errors.name}</p>}
        </div>
        <div>
          <label htmlFor="p-email" className={labelClass}>{d.profile.email}</label>
          <input id="p-email" type="email" className={inputClass} value={draft.email} autoComplete="off" aria-invalid={show("email")} aria-describedby="p-email-err" onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
          {show("email") && <p id="p-email-err" className={errorClass}>{d.profile.errors.email}</p>}
        </div>
        <div>
          <label htmlFor="p-role" className={labelClass}>{d.profile.role}</label>
          <select id="p-role" className={inputClass} value={draft.role} onChange={(e) => setDraft({ ...draft, role: e.target.value as RoleKey })}>
            {ROLE_KEYS.map((r) => <option key={r} value={r}>{d.roles[r]}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="p-company" className={labelClass}>{d.profile.company}</label>
          <input id="p-company" className={inputClass} value={draft.company} autoComplete="off" aria-invalid={show("company")} aria-describedby="p-company-err" onChange={(e) => setDraft({ ...draft, company: e.target.value })} />
          {show("company") && <p id="p-company-err" className={errorClass}>{d.profile.errors.company}</p>}
        </div>
        <div>
          <label htmlFor="p-lang" className={labelClass}>{d.profile.language}</label>
          <select id="p-lang" className={inputClass} value={draftLang} onChange={(e) => setDraftLang(e.target.value as Lang)}>
            {LANGS.map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}
          </select>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 dark:border-white/10">
        <button type="button" className="text-sm text-slate-500 underline-offset-2 hover:underline" onClick={() => setDraft(DEFAULT_PROFILE)}>
          {d.profile.restore}
        </button>
        <div className="flex gap-2">
          <button type="button" className={secondaryButton} onClick={onDone}>{d.profile.cancel}</button>
          <button type="submit" className={primaryButton}>{d.profile.save}</button>
        </div>
      </div>
    </form>
  );
}

export function Avatar({ name, size = "md" }: { name: string; size?: "md" | "lg" }) {
  return (
    <span
      aria-hidden
      className={
        "grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-brand-500 font-semibold text-white " +
        (size === "lg" ? "size-12 text-base" : "size-8 text-xs")
      }
    >
      {initials(name)}
    </span>
  );
}
