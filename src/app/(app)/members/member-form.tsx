"use client";

import Link from "next/link";
import { useActionState, useId } from "react";
import { GENDERS, STATUSES, type MemberField, type MemberFormState, type MemberFormValues } from "./form-types";

type Props = {
  action: (state: MemberFormState, formData: FormData) => Promise<MemberFormState>;
  initial: MemberFormValues;
  trainers: { id: string; fullName: string }[];
  submitLabel: string;
  cancelHref: string;
  showStatus?: boolean;
};

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 shadow-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 aria-[invalid=true]:border-red-500";

export function MemberForm({ action, initial, trainers, submitLabel, cancelHref, showStatus }: Props) {
  const [state, formAction, pending] = useActionState(action, null);
  // Unique ids: Next.js keeps visited pages in the DOM, so the add and edit forms can coexist.
  const uid = useId();
  const idFor = (name: MemberField) => `${uid}-${name}`;
  const values = state?.values ?? initial;
  const errors = state?.fieldErrors ?? {};

  const field = (name: MemberField, label: string, input: React.ReactNode, hint?: string) => (
    <div className="flex flex-col gap-1">
      <label htmlFor={idFor(name)} className="text-sm font-medium text-slate-700">
        {label}
      </label>
      {input}
      {errors[name] ? (
        <p id={`${idFor(name)}-error`} className="text-sm text-red-600">
          {errors[name]}
        </p>
      ) : hint ? (
        <p className="text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  );

  const common = (name: MemberField) => ({
    id: idFor(name),
    name,
    defaultValue: values[name],
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${idFor(name)}-error` : undefined,
    className: inputClass,
  });

  return (
    <form action={formAction} className="flex flex-col gap-6" key={JSON.stringify(values)}>
      {state?.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <section className="grid gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 sm:p-6">
        <h2 className="text-base font-semibold text-slate-900 sm:col-span-2">Basic details</h2>
        <div className="sm:col-span-2">
          {field("fullName", "Full name", <input {...common("fullName")} autoComplete="off" required />)}
        </div>
        {field("phone", "Phone", <input {...common("phone")} inputMode="tel" placeholder="98765 43210" />, "Used for WhatsApp reminders")}
        {field("email", "Email", <input {...common("email")} type="email" placeholder="name@example.com" />)}
        {field(
          "gender",
          "Gender",
          <select {...common("gender")}>
            <option value="">Not specified</option>
            {GENDERS.map((g) => (
              <option key={g.value} value={g.value}>
                {g.label}
              </option>
            ))}
          </select>,
        )}
        {field("dateOfBirth", "Date of birth", <input {...common("dateOfBirth")} type="date" />)}
        {field("joinedOn", "Joining date", <input {...common("joinedOn")} type="date" required />)}
        {showStatus ? (
          field(
            "status",
            "Status",
            <select {...common("status")}>
              {STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>,
          )
        ) : (
          <input type="hidden" name="status" value={values.status || "ACTIVE"} />
        )}
      </section>

      <section className="grid gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 sm:p-6">
        <h2 className="text-base font-semibold text-slate-900 sm:col-span-2">Body and training</h2>
        {field("heightCm", "Height (cm)", <input {...common("heightCm")} inputMode="decimal" placeholder="170" />)}
        {field("weightKg", "Weight (kg)", <input {...common("weightKg")} inputMode="decimal" placeholder="70" />)}
        <div className="sm:col-span-2">
          {field(
            "trainerId",
            "Assigned trainer",
            <select {...common("trainerId")}>
              <option value="">No trainer</option>
              {trainers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.fullName}
                </option>
              ))}
            </select>,
            trainers.length === 0 ? "No trainers added yet" : undefined,
          )}
        </div>
        <div className="sm:col-span-2">
          {field("bodyNotes", "Goals and notes", <textarea {...common("bodyNotes")} rows={3} placeholder="Goals, injuries, preferences" />)}
        </div>
        <div className="sm:col-span-2">
          {field("dietPlan", "Diet plan", <textarea {...common("dietPlan")} rows={4} placeholder="Meals, timings, restrictions" />)}
        </div>
      </section>

      <div className="flex items-center justify-end gap-3">
        <Link href={cancelHref} className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
          Cancel
        </Link>
        <button
          disabled={pending}
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60"
        >
          {pending ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
