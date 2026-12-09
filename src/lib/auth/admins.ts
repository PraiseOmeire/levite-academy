import "server-only";
import { and, eq, ne } from "drizzle-orm";
import { db, schema } from "@/lib/db";

/**
 * Owners come from the ADMIN_EMAILS setting (comma-separated) in .env.local / Vercel.
 * Anyone signing up or logging in with one of these emails becomes a super admin
 * automatically. Nobody else can make themselves staff: a super admin promotes people
 * from the admin panel after they've signed up.
 */
export function isOwnerAdminEmail(email: string): boolean {
  const list = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(email.trim().toLowerCase());
}

/** Makes the account a super admin if its email is an owner email. Returns true if it is one. */
export async function ensureOwnerAdmin(email: string): Promise<boolean> {
  if (!isOwnerAdminEmail(email)) return false;
  await db
    .update(schema.user)
    .set({ role: "super_admin" })
    .where(and(eq(schema.user.email, email.trim().toLowerCase()), ne(schema.user.role, "super_admin")));
  return true;
}
