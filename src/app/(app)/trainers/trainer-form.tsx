"use client";

import Link from "next/link";
import { useActionState, useId } from "react";
import type { TrainerField, TrainerFormState, TrainerFormValues } from "./form-types";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 shadow-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 aria-[invalid=true]:border-red-500";

export function TrainerForm({
  action,
  initial,
  submitLabel,
  cancelHref,
}: {
  action: (state: TrainerFormState, formData: FormData) => Promise<TrainerFormState>;
  initial: TrainerFormValues;
  submitLabel: string;
  cancelHref: string;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const uid = useId();
  const values = state?.values ?? initial;
  const errors = state?.fieldErrors ?? {};

  const field = (name: TrainerField, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => {
    const id = `${uid}-${name}`;
    return (
      <div className="flex flex-col gap-1">
        <label htmlFor={id} className="text-sm font-medium text-slate-700">
          {label}
        </label>
        <input
          id={id}
          name={name}
          defaultValue={values[name]}
          aria-invalid={errors[name] ? true : undefined}
          aria-describedby={errors[name] ? `${id}-error` : undefined}
          className={inputClass}
          {...props}
        />
        {errors[name] && (
          <p id={`${id}-error`} className="text-sm text-red-600">
            {errors[name]}
          </p>
        )}
      </div>
    );
  };

  return (
    <form action={formAction} key={JSON.stringify(values)} className="flex flex-col gap-6">
      {state?.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
      <section className="grid gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 sm:p-6">
        <div className="sm:col-span-2">{field("fullName", "Full name", { required: true, autoComplete: "off" })}</div>
        {field("phone", "Phone", { inputMode: "tel", placeholder: "98765 43210" })}
        {field("email", "Email", { type: "email", placeholder: "name@example.com" })}
        <div className="sm:col-span-2">{field("specialization", "Specialization", { placeholder: "Strength, yoga, weight loss" })}</div>
      </section>
      <div className="flex items-center justify-end gap-3">
        <Link href={cancelHref} className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
          Cancel
        </Link>
        <button disabled={pending} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60">
          {pending ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
