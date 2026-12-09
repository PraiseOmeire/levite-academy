"use client";

import { useActionState } from "react";
import type { FormState } from "@/components/ui/form";
import { addStaff } from "./actions";

const control =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900";

export function AddStaffForm() {
  const [state, action, pending] = useActionState(addStaff, {} as FormState);
  const e = state.fieldErrors ?? {};

  return (
    <form action={action} className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-[1fr_12rem_auto] sm:items-end">
        <label className="flex flex-col gap-1 text-sm font-medium">
          Their email
          <input
            name="email"
            type="email"
            required
            defaultValue={state.saved ? "" : state.values?.email}
            placeholder="name@example.com"
            className={control}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Make them
          <select name="role" defaultValue="admin" className={control}>
            <option value="admin">Admin</option>
            <option value="instructor">Instructor</option>
          </select>
        </label>
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
        >
          {pending ? "Adding…" : "Add"}
        </button>
      </div>
      {(e.email || e.role) && <p className="text-sm text-red-600 dark:text-red-400">{e.email ?? e.role}</p>}
      {state.message && (
        <p className={`text-sm ${state.saved ? "text-emerald-700 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}>
          {state.message}
        </p>
      )}
    </form>
  );
}
