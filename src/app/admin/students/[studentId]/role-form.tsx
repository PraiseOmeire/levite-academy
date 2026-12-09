"use client";

import { useActionState } from "react";
import type { FormState } from "@/components/ui/form";
import { ROLE_LABELS, type Role } from "@/lib/domain/constants";

const ROLE_HELP: Record<Role, string> = {
  student: "Can study and see their own dashboard.",
  instructor: "Can open the admin area to review assignments.",
  admin: "The whole admin dashboard, but can't add or remove admins.",
  super_admin: "Everything, including managing admins and deleting students.",
};

export function RoleForm({
  action,
  currentRole,
  options,
  disabledReason,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  currentRole: string;
  /** The roles this admin is allowed to give. */
  options: Role[];
  disabledReason?: string;
}) {
  const [state, formAction, pending] = useActionState(action, {} as FormState);
  // Always show the person's current role, even if this admin can't assign it.
  const shown = options.includes(currentRole as Role) ? options : [...options, currentRole as Role];

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <fieldset disabled={Boolean(disabledReason) || pending} className="flex flex-col gap-2">
        {shown.map((r) => (
          <label key={r} className="flex items-start gap-2 text-sm">
            <input
              type="radio"
              name="role"
              value={r}
              defaultChecked={currentRole === r}
              disabled={!options.includes(r)}
              className="mt-1"
            />
            <span>
              <span className="font-medium">{ROLE_LABELS[r] ?? r}</span>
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
