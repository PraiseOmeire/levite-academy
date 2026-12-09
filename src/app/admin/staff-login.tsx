"use client";

import Link from "next/link";
import { useActionState } from "react";
import { staffLogin } from "@/app/(auth)/actions";
import { LogoMark } from "@/components/logo";
import { Button, Field, FormError, Input, type FormState } from "@/components/ui/form";

/** Shown at /backstage to signed-out visitors. Staff accounts only; no sign-up. */
export function StaffLogin() {
  const [state, action, pending] = useActionState(staffLogin, {} as FormState);
  const v = state.values ?? {};
  const e = state.fieldErrors ?? {};

  return (
    <div className="flex flex-1 items-center justify-center bg-ink-950 px-4 py-16">
      <div className="w-full max-w-sm rounded-3xl border border-white/10 bg-cream-50 p-8 shadow-2xl">
        <div className="mb-6 flex items-center gap-3">
          <LogoMark className="h-10 w-10" />
          <div>
            <h1 className="font-display text-xl font-semibold text-ink-900">Staff login</h1>
            <p className="text-sm text-zinc-500">City Levite Music Academy</p>
          </div>
        </div>
        <form action={action} className="flex flex-col gap-4" noValidate>
          <FormError message={state.message} />
          <Field label="Email address" htmlFor="email" error={e.email}>
            <Input id="email" name="email" type="email" autoComplete="email" defaultValue={v.email} required />
          </Field>
          <Field label="Password" htmlFor="password" error={e.password}>
            <Input id="password" name="password" type="password" autoComplete="current-password" required />
          </Field>
          <Button type="submit" disabled={pending} className="mt-2">
            {pending ? "Logging in…" : "Log in"}
          </Button>
        </form>
        <p className="mt-6 text-center text-xs text-zinc-500">
          Access is by invitation only.{" "}
          <Link href="/" className="underline">
            Back to the website
          </Link>
        </p>
      </div>
    </div>
  );
}
