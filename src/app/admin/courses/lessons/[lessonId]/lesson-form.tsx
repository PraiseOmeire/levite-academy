"use client";

import { useActionState } from "react";
import { Button, Field, FormError, Input, type FormState } from "@/components/ui/form";

const textarea =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-base outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10 dark:border-zinc-700 dark:bg-zinc-900 dark:focus:border-zinc-200";

export function LessonForm({
  action,
  initial,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  initial: { title: string; description: string; instructions: string; isPublished: boolean };
}) {
  const [state, formAction, pending] = useActionState(action, {} as FormState);
  const v = state.values;
  const e = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <FormError message={state.message} />

      <Field label="Lesson title" htmlFor="title" error={e.title}>
        <Input id="title" name="title" defaultValue={v?.title ?? initial.title} required />
      </Field>

      <Field label="What this lesson covers" htmlFor="description" hint="Shown to students above the video." error={e.description}>
        <textarea
          id="description"
          name="description"
          rows={4}
          defaultValue={v?.description ?? initial.description}
          className={textarea}
        />
      </Field>

      <Field
        label="Assignment instructions"
        htmlFor="instructions"
        hint="What the student should record and submit. Shown once they've watched more than half the video."
        error={e.instructions}
      >
        <textarea
          id="instructions"
          name="instructions"
          rows={6}
          defaultValue={v?.instructions ?? initial.instructions}
          className={textarea}
        />
      </Field>

      <label className="flex items-start gap-2 text-sm">
        <input
          type="checkbox"
          name="isPublished"
          defaultChecked={v ? v.isPublished === "on" : initial.isPublished}
          className="mt-1"
        />
        <span>
          <span className="font-medium">Published</span>
          <span className="block text-zinc-500">Students can see this lesson. Leave unticked while it&apos;s a draft.</span>
        </span>
      </label>

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save lesson"}
        </Button>
        {state.saved && !pending && <span className="text-sm text-emerald-700 dark:text-emerald-400">Saved ✓</span>}
      </div>
    </form>
  );
}
