"use server";

import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import type { FormState } from "@/components/ui/form";
import { adminHref } from "@/lib/admin-path";
import { isOwnerAdminEmail } from "@/lib/auth/admins";
import { requireRole } from "@/lib/auth/session";
import { db, schema } from "@/lib/db";
import { assignableRoles, isAdminRole, type Role } from "@/lib/domain/constants";

async function getTarget(userId: string) {
  const [target] = await db
    .select({ id: schema.user.id, email: schema.user.email, role: schema.user.role })
    .from(schema.user)
    .where(eq(schema.user.id, userId))
    .limit(1);
  return target ?? null;
}

/**
 * Change someone's role.
 * - Admins can switch people between student and instructor.
 * - Only super admins can make or unmake admins.
 * - Nobody changes their own role; owner super admins (ADMIN_EMAILS) can't be changed here.
 */
export async function changeRole(userId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const me = await requireRole("admin");
  const role = String(formData.get("role") ?? "") as Role;
  if (!assignableRoles(me.role).includes(role)) {
    return { message: "Only a super admin can make someone an admin." };
  }
  if (userId === me.id) return { message: "You can't change your own role." };

  const target = await getTarget(userId);
  if (!target) return { message: "This person no longer exists." };
  if (target.role === "super_admin" || isOwnerAdminEmail(target.email)) {
    return { message: "Super admins can't be changed here." };
  }
  if (isAdminRole(target.role) && me.role !== "super_admin") {
    return { message: "Only a super admin can change an admin's role." };
  }

  await db.update(schema.user).set({ role }).where(eq(schema.user.id, userId));
  refresh();
  return { saved: true };
}

/** Super admins permanently delete a student account and everything linked to it. */
export async function deleteStudent(userId: string) {
  const me = await requireRole("super_admin");
  const target = await getTarget(userId);
  // Staff must have their access removed first; you can't delete yourself.
  if (!target || userId === me.id || target.role !== "student") return;
  await db.delete(schema.user).where(eq(schema.user.id, userId));
  redirect(adminHref("/students"));
}
