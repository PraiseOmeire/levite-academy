"use server";

import { isAPIError } from "better-auth/api";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormState } from "@/components/ui/form";
import { auth } from "@/lib/auth";
import { adminHref } from "@/lib/admin-path";
import { ensureOwnerAdmin } from "@/lib/auth/admins";
import { db, schema } from "@/lib/db";
import { isStaffRole } from "@/lib/domain/constants";
import { fieldErrorsFrom, formValues, phoneSchema } from "@/lib/validation";

const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your full name."),
    email: z.email("Enter a valid email address.").trim().toLowerCase(),
    whatsappNumber: phoneSchema,
    password: z.string().min(8, "Use at least 8 characters."),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords don't match.",
  });

export async function register(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData, ["password", "confirmPassword"]);
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fieldErrorsFrom(parsed.error), values };

  const { name, email, whatsappNumber, password } = parsed.data;
  try {
    await auth.api.signUpEmail({
      body: { name, email, password, whatsappNumber },
      headers: await headers(),
    });
  } catch (error) {
    if (isAPIError(error) && String(error.body?.code ?? "").startsWith("USER_ALREADY_EXISTS")) {
      return { fieldErrors: { email: "An account with this email already exists. Log in instead." }, values };
    }
    console.error("register failed", error);
    return { message: "We couldn't create your account. Please try again.", values };
  }
  // Owner admins (ADMIN_EMAILS) skip student onboarding.
  if (await ensureOwnerAdmin(email)) redirect(adminHref());
  redirect("/onboarding");
}

const loginSchema = z.object({
  email: z.email("Enter a valid email address.").trim().toLowerCase(),
  password: z.string().min(1, "Enter your password."),
  next: z.string().optional(),
});

/** Only allow redirects back into this site; otherwise staff go to /admin, students to /dashboard. */
function safeNext(next: string | undefined, isStaff: boolean) {
  if (next && next.startsWith("/") && !next.startsWith("//")) return next;
  return isStaff ? adminHref() : "/dashboard";
}

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData, ["password"]);
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fieldErrorsFrom(parsed.error), values };

  const { email, password, next } = parsed.data;
  let role = "student";
  try {
    const result = await auth.api.signInEmail({ body: { email, password }, headers: await headers() });
    role = String((result.user as { role?: string }).role ?? "student");
  } catch (error) {
    if (isAPIError(error)) {
      return { message: "Incorrect email or password.", values };
    }
    console.error("login failed", error);
    return { message: "We couldn't log you in. Please try again.", values };
  }
  const ownerAdmin = await ensureOwnerAdmin(email);
  redirect(safeNext(next, ownerAdmin || isStaffRole(role)));
}

/**
 * Login at /backstage: staff only. The role is checked BEFORE signing in, so a student
 * account never gets a session here. The error is deliberately the same as a wrong
 * password, so the form doesn't reveal which emails exist or who is staff.
 */
export async function staffLogin(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData, ["password"]);
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fieldErrorsFrom(parsed.error), values };
  const { email, password } = parsed.data;
  const denied = { message: "Incorrect email or password.", values };

  await ensureOwnerAdmin(email);
  const [account] = await db
    .select({ role: schema.user.role })
    .from(schema.user)
    .where(eq(schema.user.email, email))
    .limit(1);
  if (!account || !isStaffRole(account.role)) return denied;

  try {
    await auth.api.signInEmail({ body: { email, password }, headers: await headers() });
  } catch (error) {
    if (isAPIError(error)) return denied;
    console.error("staff login failed", error);
    return { message: "We couldn't log you in. Please try again.", values };
  }
  redirect(adminHref());
}

export async function logout() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/");
}
