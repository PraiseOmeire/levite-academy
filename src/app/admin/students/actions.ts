"use server";

import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import type { FormState } from "@/components/ui/form";
import { isOwnerAdminEmail } from "@/lib/auth/admins";
import { requireRole } from "@/lib/auth/session";
import { db, schema } from "@/lib/db";
import { ROLES, type Role } from "@/lib/domain/constants";

/** Admins change another person's role (student / instructor / admin). */
export async function changeRole(userId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const me = await requireRole("admin");
  const role = String(formData.get("role") ?? "");
  if (!ROLES.includes(role as Role)) return { message: "Choose a valid role." };
  if (userId === me.id) return { message: "You can't change your own role." };

  const [target] = await db
    .select({ email: schema.user.email })
    .from(schema.user)
    .where(eq(schema.user.id, userId))
    .limit(1);
  if (!target) return { message: "This person no longer exists." };
  if (role !== "admin" && isOwnerAdminEmail(target.email)) {
    return { message: "This is an owner admin (set in ADMIN_EMAILS), so it always stays an admin." };
  }

  await db.update(schema.user).set({ role }).where(eq(schema.user.id, userId));
  refresh();
  return { saved: true };
}
