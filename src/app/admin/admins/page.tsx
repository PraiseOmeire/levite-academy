import Link from "next/link";
import { Suspense } from "react";
import { adminHref } from "@/lib/admin-path";
import { isOwnerAdminEmail } from "@/lib/auth/admins";
import { requireRole } from "@/lib/auth/session";
import { listStaff } from "@/lib/data/admin";
import { ROLE_LABELS, type Role } from "@/lib/domain/constants";
import { ActionButton } from "../courses/course-controls";
import { formatAdminDate } from "../format";
import { AddStaffForm } from "./add-staff-form";
import { removeStaff } from "./actions";

export const metadata = { title: "Admins" };

const ROLE_TONE: Record<string, string> = {
  super_admin: "bg-accent-100 text-accent-700 dark:bg-accent-400/15 dark:text-accent-300",
  admin: "bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-200",
  instructor: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
};

export default function AdminsPage() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">
      <h1 className="mb-1 text-2xl font-semibold">Admins</h1>
      <p className="mb-8 text-sm text-zinc-600 dark:text-zinc-400">Everyone with access to this admin area.</p>
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading…</p>}>
        <Staff />
      </Suspense>
    </main>
  );
}

async function Staff() {
  const me = await requireRole("admin");
  const isSuper = me.role === "super_admin";
  const staff = await listStaff();

  return (
    <>
      {isSuper ? (
        <section className="mb-8 rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800">
          <h2 className="font-semibold">Add an admin or instructor</h2>
          <p className="mt-1 mb-4 text-sm text-zinc-600 dark:text-zinc-400">
            They need to sign up on the site first (as a normal student). Then enter their email here.
          </p>
          <AddStaffForm />
        </section>
      ) : (
        <p className="mb-8 rounded-2xl bg-zinc-50 p-4 text-sm text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
          Only a super admin can add or remove admins.
        </p>
      )}

      <div className="overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-zinc-50 text-xs tracking-wide text-zinc-500 uppercase dark:bg-zinc-900">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Since</th>
              {isSuper && <th className="px-4 py-3 font-medium">Access</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900">
            {staff.map((s) => {
              const owner = isOwnerAdminEmail(s.email);
              const isMe = s.id === me.id;
              const removable = isSuper && !isMe && !owner && s.role !== "super_admin";
              return (
                <tr key={s.id}>
                  <td className="px-4 py-3">
                    <Link href={adminHref(`/students/${s.id}`)} className="font-medium hover:underline">
                      {s.name}
                    </Link>
                    {isMe && <span className="ml-2 text-xs text-zinc-500">(you)</span>}
                    <div className="text-xs text-zinc-500">{s.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${ROLE_TONE[s.role] ?? ""}`}>
                      {ROLE_LABELS[s.role as Role] ?? s.role}
                    </span>
                    {owner && <span className="ml-2 text-xs text-zinc-500">Owner</span>}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">{formatAdminDate(s.createdAt)}</td>
                  {isSuper && (
                    <td className="px-4 py-3">
                      {removable ? (
                        <ActionButton
                          action={removeStaff.bind(null, s.id)}
                          label={`Remove ${s.name}'s staff access`}
                          danger
                          confirmText={`Remove ${s.name}'s admin access? Their account stays, as a student.`}
                        >
                          Remove access
                        </ActionButton>
                      ) : (
                        <span className="text-xs text-zinc-400">{isMe ? "—" : "Can't be removed"}</span>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
