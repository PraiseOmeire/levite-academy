import "server-only";
import { and, eq, ne } from "drizzle-orm";
import { db, schema } from "@/lib/db";

/**
 * Owner admins come from the ADMIN_EMAILS setting (comma-separated) in .env.local / Vercel.
 * Anyone signing up or logging in with one of these emails becomes an admin automatically.
 * Everyone else signs up as a student; admins can then change roles from the admin panel.
 */
export function isOwnerAdminEmail(email: string): boolean {
  const list = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(email.trim().toLowerCase());
}

/** Promotes the account to admin if its email is an owner admin email. Returns true if it's an admin email. */
export async function ensureOwnerAdmin(email: string): Promise<boolean> {
  if (!isOwnerAdminEmail(email)) return false;
  await db
    .update(schema.user)
    .set({ role: "admin" })
    .where(and(eq(schema.user.email, email.trim().toLowerCase()), ne(schema.user.role, "admin")));
  return true;
}
