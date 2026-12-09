"use server";

import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";
import type { FormState } from "@/components/ui/form";
import { isOwnerAdminEmail } from "@/lib/auth/admins";
import { requireRole } from "@/lib/auth/session";
import { db, schema } from "@/lib/db";
import { isStaffRole } from "@/lib/domain/constants";

/**
 * Super admins add staff by email. The person must already have an account
 * (they sign up as a student first); there is no public way to become staff.
 */
export async function addStaff(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireRole("super_admin");
  const parsed = z
    .object({
      email: z.email("Enter a valid email address.").trim().toLowerCase(),
      role: z.enum(["admin", "instructor"], { error: "Choose admin or instructor." }),
    })
    .safeParse({ email: formData.get("email"), role: formData.get("role") });
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { fieldErrors: { [String(issue.path[0])]: issue.message }, values: { email: String(formData.get("email") ?? "") } };
  }
  const { email, role } = parsed.data;

  const [target] = await db
    .select({ id: schema.user.id, role: schema.user.role, name: schema.user.name })
    .from(schema.user)
    .where(eq(schema.user.email, email))
    .limit(1);
  if (!target) {
    return {
      fieldErrors: { email: "No account uses this email yet. Ask them to sign up on the site first, then add them here." },
      values: { email },
    };
  }
  if (target.role === "super_admin") return { message: `${target.name} is already a super admin.`, values: { email } };

  await db.update(schema.user).set({ role }).where(eq(schema.user.id, target.id));
  refresh();
  return { saved: true, message: `${target.name} is now ${role === "admin" ? "an admin" : "an instructor"}.` };
}

/** Super admins remove someone's staff access (they become a student again). */
export async function removeStaff(userId: string) {
  const me = await requireRole("super_admin");
  if (userId === me.id) return;
  const [target] = await db
    .select({ email: schema.user.email, role: schema.user.role })
    .from(schema.user)
    .where(eq(schema.user.id, userId))
    .limit(1);
  // Owner super admins are controlled only by ADMIN_EMAILS.
  if (!target || !isStaffRole(target.role) || target.role === "super_admin" || isOwnerAdminEmail(target.email)) return;
  await db.update(schema.user).set({ role: "student" }).where(eq(schema.user.id, userId));
  refresh();
}
