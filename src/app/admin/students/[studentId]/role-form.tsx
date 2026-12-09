"use client";

import { useActionState } from "react";
import type { FormState } from "@/components/ui/form";

const ROLE_HELP = {
  student: "Can study and see their own dashboard.",
  instructor: "Can open the admin area to review assignments.",
  admin: "Full access, including students' details and changing roles.",
} as const;

export function RoleForm({
  action,
  currentRole,
  disabledReason,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  currentRole: string;
  disabledReason?: string;
}) {
  const [state, formAction, pending] = useActionState(action, {} as FormState);

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <fieldset disabled={Boolean(disabledReason) || pending} className="flex flex-col gap-2">
        {(Object.keys(ROLE_HELP) as (keyof typeof ROLE_HELP)[]).map((r) => (
          <label key={r} className="flex items-start gap-2 text-sm">
            <input type="radio" name="role" value={r} defaultChecked={currentRole === r} className="mt-1" />
            <span>
              <span className="font-medium capitalize">{r}</span>
              <span className="block text-zinc-500">{ROLE_HELP[r]}</span>
            </span>
          </label>
        ))}
      </fieldset>
      {disabledReason ? (
        <p className="text-sm text-zinc-500">{disabledReason}</p>
      ) : (
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={pending}
            className="rounded-full bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {pending ? "Saving…" : "Save role"}
          </button>
          {state.saved && !pending && <span className="text-sm text-emerald-700 dark:text-emerald-400">Saved ✓</span>}
        </div>
      )}
      {state.message && <p className="text-sm text-red-600 dark:text-red-400">{state.message}</p>}
    </form>
  );
}
