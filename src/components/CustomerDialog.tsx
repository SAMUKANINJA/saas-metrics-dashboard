"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import clsx from "clsx";
import { COUNTRY_CODES, countryName } from "@/lib/countries";
import { FIRST_MONTH, LAST_MONTH, PLAN_PRICE } from "@/lib/data";
import { addMonths } from "@/lib/months";
import { PLANS, type Customer, type Plan } from "@/lib/types";
import { customerToDraft, draftToCustomer, nextCustomerId, validateDraft, type CustomerDraft } from "@/lib/workspace";
import { useApp } from "./AppContext";
import { Modal, dangerButton, errorClass, inputClass, labelClass, primaryButton, secondaryButton } from "./Modal";

/** customer null = add a new one. */
export function CustomerDialog({ open, customer, onClose }: { open: boolean; customer: Customer | null; onClose: () => void }) {
  const { d } = useApp();
  return (
    <Modal open={open} onClose={onClose} title={customer ? d.customer.editTitle : d.customer.addTitle} closeLabel={d.header.close}>
      {open && <CustomerForm key={customer?.id ?? "new"} customer={customer} onDone={onClose} />}
    </Modal>
  );
}

function emptyDraft(): CustomerDraft {
  return { name: "", country: "BR", plan: "Starter", signupMonth: LAST_MONTH, startMrr: PLAN_PRICE.Starter / 100, changes: [] };
}

function CustomerForm({ customer, onDone }: { customer: Customer | null; onDone: () => void }) {
  const { d, t, f, locale, customers, saveCustomer, deleteCustomer } = useApp();
  const [draft, setDraft] = useState<CustomerDraft>(() => (customer ? customerToDraft(customer) : emptyDraft()));
  const [priceTouched, setPriceTouched] = useState(customer !== null);
  const [submitted, setSubmitted] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const errors = validateDraft(draft);
  const has = (field: string, index?: number) => submitted && errors.some((e) => e.field === field && (index === undefined || ("index" in e && e.index === index)));

  const countries = useMemo(
    () => COUNTRY_CODES.map((code) => ({ code, name: countryName(code, locale) })).sort((a, b) => a.name.localeCompare(b.name, locale)),
    [locale],
  );

  const range = { first: f.month(FIRST_MONTH), last: f.month(LAST_MONTH) };

  function update(patch: Partial<CustomerDraft>) {
    setDraft((prev) => ({ ...prev, ...patch }));
  }

  function setPlan(plan: Plan) {
    update(priceTouched ? { plan } : { plan, startMrr: PLAN_PRICE[plan] / 100 });
  }

  function setChange(index: number, patch: Partial<CustomerDraft["changes"][number]>) {
    update({ changes: draft.changes.map((c, i) => (i === index ? { ...c, ...patch } : c)) });
  }

  function lastMonthUsed() {
    return [draft.signupMonth, ...draft.changes.map((c) => c.month)].sort().at(-1) ?? draft.signupMonth;
  }

  function addChange(mrr: number) {
    const month = addMonths(lastMonthUsed(), 1);
    update({ changes: [...draft.changes, { month: month > LAST_MONTH ? LAST_MONTH : month, mrr }] });
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    if (errors.length > 0) return;
    saveCustomer(draftToCustomer(draft, customer?.id ?? nextCustomerId(customers)));
    onDone();
  }

  const currentMrr = draft.changes.length ? [...draft.changes].sort((a, b) => (a.month < b.month ? -1 : 1)).at(-1)!.mrr : draft.startMrr;

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="c-name" className={labelClass}>{d.customer.name}</label>
          <input id="c-name" className={inputClass} value={draft.name} autoComplete="off" aria-invalid={has("name")} onChange={(e) => update({ name: e.target.value })} />
          {has("name") && <p className={errorClass}>{d.customer.errors.name}</p>}
        </div>
        <div>
          <label htmlFor="c-country" className={labelClass}>{d.customer.country}</label>
          <select id="c-country" className={inputClass} value={draft.country} onChange={(e) => update({ country: e.target.value })}>
            {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="c-plan" className={labelClass}>{d.customer.plan}</label>
          <select id="c-plan" className={inputClass} value={draft.plan} onChange={(e) => setPlan(e.target.value as Plan)}>
            {PLANS.map((p) => <option key={p} value={p}>{p} · {f.money(PLAN_PRICE[p])}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="c-signup" className={labelClass}>{d.customer.signup}</label>
          <input id="c-signup" type="month" min={FIRST_MONTH} max={LAST_MONTH} className={inputClass} value={draft.signupMonth} aria-invalid={has("signupMonth")} onChange={(e) => update({ signupMonth: e.target.value })} />
          {has("signupMonth") && <p className={errorClass}>{t(d.customer.errors.signup, range)}</p>}
        </div>
        <div>
          <label htmlFor="c-mrr" className={labelClass}>{d.customer.startMrr}</label>
          <input
            id="c-mrr"
            type="number"
            min={0}
            step="1"
            inputMode="decimal"
            className={inputClass}
            value={Number.isFinite(draft.startMrr) ? draft.startMrr : ""}
            aria-invalid={has("startMrr")}
            onChange={(e) => {
              setPriceTouched(true);
              update({ startMrr: e.target.value === "" ? NaN : Number(e.target.value) });
            }}
          />
          {has("startMrr") && <p className={errorClass}>{d.customer.errors.startMrr}</p>}
        </div>
      </div>

      <fieldset className="rounded-xl border border-slate-200 p-4 dark:border-white/10">
        <legend className="px-1 text-sm font-medium">{d.customer.changes}</legend>
        <p className="text-xs text-slate-500 dark:text-slate-400">{d.customer.changesHint}</p>
        <ul className="mt-3 space-y-3">
          {draft.changes.map((change, i) => (
            <li key={i} className="grid grid-cols-[1fr_1fr_auto] items-start gap-2">
              <div>
                <label htmlFor={`ch-m-${i}`} className="sr-only">{d.customer.changeMonth}</label>
                <input id={`ch-m-${i}`} type="month" min={FIRST_MONTH} max={LAST_MONTH} className={inputClass} value={change.month} aria-invalid={has("changeMonth", i) || has("duplicate", i)} onChange={(e) => setChange(i, { month: e.target.value })} />
                {has("changeMonth", i) && <p className={errorClass}>{t(d.customer.errors.changeMonth, range)}</p>}
                {has("duplicate", i) && <p className={errorClass}>{d.customer.errors.duplicate}</p>}
              </div>
              <div>
                <label htmlFor={`ch-v-${i}`} className="sr-only">{d.customer.changeMrr}</label>
                <input id={`ch-v-${i}`} type="number" min={0} step="1" placeholder={d.customer.changeMrr} className={clsx(inputClass, change.mrr === 0 && "text-rose-600 dark:text-rose-400")} value={Number.isFinite(change.mrr) ? change.mrr : ""} aria-invalid={has("changeMrr", i)} onChange={(e) => setChange(i, { mrr: e.target.value === "" ? NaN : Number(e.target.value) })} />
                {has("changeMrr", i) && <p className={errorClass}>{d.customer.errors.changeMrr}</p>}
              </div>
              <button type="button" aria-label={d.customer.removeChange} onClick={() => update({ changes: draft.changes.filter((_, j) => j !== i) })} className="grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-white/5 dark:hover:text-white">
                <X className="size-4" />
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className={secondaryButton} onClick={() => addChange(Number.isFinite(currentMrr) ? currentMrr : 0)}>
            <Plus className="size-4" aria-hidden />
            {d.customer.addChange}
          </button>
          {currentMrr !== 0 && lastMonthUsed() < LAST_MONTH && (
            <button type="button" className={secondaryButton} onClick={() => addChange(0)}>{d.customer.cancelFrom}</button>
          )}
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 dark:border-white/10">
        {customer ? (
          <button
            type="button"
            className={dangerButton}
            onClick={() => {
              if (!confirmDelete) return setConfirmDelete(true);
              deleteCustomer(customer.id);
              onDone();
            }}
          >
            <Trash2 className="size-4" aria-hidden />
            {confirmDelete ? d.customer.deleteConfirm : d.customer.delete}
          </button>
        ) : (
          <span />
        )}
        <div className="flex gap-2">
          <button type="button" className={secondaryButton} onClick={onDone}>{d.customer.cancel}</button>
          <button type="submit" className={primaryButton}>{d.customer.save}</button>
        </div>
      </div>
    </form>
  );
}
