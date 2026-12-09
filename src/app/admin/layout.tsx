import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { LogoMark } from "@/components/logo";
import { UserMenu } from "@/components/user-menu";
import { adminHref } from "@/lib/admin-path";
import { ensureOwnerAdmin } from "@/lib/auth/admins";
import { getSession } from "@/lib/auth/session";
import { isStaffRole } from "@/lib/domain/constants";
import { StaffLogin } from "./staff-login";

const NAV = [
  { path: "", label: "Overview" },
  { path: "/submissions", label: "Assignment queue" },
  { path: "/courses", label: "Courses" },
  { path: "/students", label: "Students" },
  { path: "/subscriptions", label: "Subscriptions" },
  { path: "/admins", label: "Admins" },
] as const;

/**
 * Staff only, checked before anything (even the menu) renders:
 * - signed out → the staff-only login form (no sign-up)
 * - signed in but not staff → back to the homepage
 */
async function StaffGate({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session) return <StaffLogin />;
  // Owner emails are upgraded to super admin even on an existing session.
  if (session.user.role !== "super_admin" && (await ensureOwnerAdmin(session.user.email))) {
    session.user.role = "super_admin";
  }
  if (!isStaffRole(session.user.role)) redirect("/");

  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-zinc-200 dark:border-zinc-800">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <Link href={adminHref()} className="flex items-center gap-2" aria-label="Admin home">
              <LogoMark className="h-8 w-8" />
              <span className="font-semibold">Admin</span>
            </Link>
            {NAV.map((item) => (
              <Link
                key={item.path}
                href={adminHref(item.path)}
                className="text-zinc-600 hover:text-brand-700 dark:text-zinc-400 dark:hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <Suspense>
            <UserMenu />
          </Suspense>
        </div>
      </header>
      {children}
    </div>
  );
}

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<p className="px-4 py-10 text-center text-sm text-zinc-500">Loading…</p>}>
      <StaffGate>{children}</StaffGate>
    </Suspense>
  );
}
