"use client";

import { useActionState, useState, type ReactNode } from "react";
import type { FormState } from "@/components/ui/form";

type Action = (prev: FormState, formData: FormData) => Promise<FormState>;

/** One-line "title + button" form used for adding and renaming modules/lessons. */
export function TitleForm({
  action,
  placeholder,
  button,
  defaultValue = "",
  onDone,
}: {
  action: Action;
  placeholder: string;
  button: string;
  defaultValue?: string;
  onDone?: () => void;
}) {
  const [state, formAction, pending] = useActionState(async (prev: FormState, fd: FormData) => {
    const result = await action(prev, fd);
    if (!result.fieldErrors && !result.message) onDone?.();
    return result;
  }, {} as FormState);
  const error = state.fieldErrors?.title ?? state.message;

  return (
    <form action={formAction} className="flex flex-col gap-1">
      <div className="flex gap-2">
        <input
          name="title"
          defaultValue={defaultValue}
          placeholder={placeholder}
          aria-label={placeholder}
          className="min-w-0 flex-1 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        />
        <button
          type="submit"
          disabled={pending}
          className="shrink-0 rounded-lg bg-brand-600 hover:bg-brand-700 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-60"
        >
          {pending ? "Saving…" : button}
        </button>
      </div>
      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
    </form>
  );
}

/** Small icon-ish button that runs a server action (move up/down, delete). */
export function ActionButton({
  action,
  label,
  children,
  confirmText,
  danger,
  disabled,
}: {
  action: () => Promise<void>;
  label: string;
  children: ReactNode;
  confirmText?: string;
  danger?: boolean;
  disabled?: boolean;
}) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (confirmText && !window.confirm(confirmText)) e.preventDefault();
      }}
    >
      <button
        type="submit"
        aria-label={label}
        title={label}
        disabled={disabled}
        className={`rounded-md px-2 py-1 text-sm disabled:opacity-30 ${
          danger
            ? "text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950"
            : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
        }`}
      >
        {children}
      </button>
    </form>
  );
}

/** Module title that turns into a rename form when clicked. */
export function RenameableTitle({ title, action }: { title: string; action: Action }) {
  const [editing, setEditing] = useState(false);
  if (editing) {
    return (
      <div className="flex-1">
        <TitleForm action={action} placeholder="Module title" button="Save" defaultValue={title} onDone={() => setEditing(false)} />
      </div>
    );
  }
  return (
    <button type="button" onClick={() => setEditing(true)} className="text-left font-semibold hover:underline" title="Rename">
      {title}
    </button>
  );
}
