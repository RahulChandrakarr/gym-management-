"use client";

import { useActionState } from "react";

export function DeleteButton({
  label,
  confirmText,
  action,
  text,
}: {
  label: string;
  /** Short visible text when the label is long; the label then names the button for screen readers. */
  text?: string;
  confirmText: string;
  action: (state: { error?: string } | null, formData: FormData) => Promise<{ error?: string } | null>;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  return (
    <form
      action={formAction}
      onSubmit={(e) => {
        if (!window.confirm(confirmText)) e.preventDefault();
      }}
      className="flex flex-col items-end gap-1"
    >
      <button disabled={pending} aria-label={text ? label : undefined} className="rounded-lg px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-60">
        {pending ? "Removing..." : (text ?? label)}
      </button>
      {state?.error && (
        <p role="alert" className="max-w-xs text-right text-sm text-red-700">
          {state.error}
        </p>
      )}
    </form>
  );
}
