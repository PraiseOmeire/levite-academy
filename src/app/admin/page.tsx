import { adminHref } from "@/lib/admin-path";
import Link from "next/link";
import { Suspense } from "react";
import { requireRole } from "@/lib/auth/session";
import { fillPeriods, getAdminStats } from "@/lib/data/admin";
import { ROLE_LABELS, isAdminRole, type Role } from "@/lib/domain/constants";
import { formatAdminDate } from "./format";

export const metadata = { title: "Admin overview" };

export default function AdminOverviewPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading…</p>}>
        <Overview />
      </Suspense>
    </main>
  );
}

function StatTile({ label, value, hint, href }: { label: string; value: number; hint?: string; href?: string }) {
  const body = (
    <>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">{label}</p>
      <p className="mt-1 font-display text-3xl font-semibold tabular-nums">{value.toLocaleString("en-GB")}</p>
      {hint && <p className="mt-1 text-xs text-zinc-500">{hint}</p>}
    </>
  );
  const cls = "rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800";
  return href ? (
    <Link href={href} className={`${cls} hover:border-brand-500`}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

/** Single-series column chart: one brand hue, hover tooltip per bar, table for screen readers. */
function ColumnChart({ title, data }: { title: string; data: { label: string; count: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  const total = data.reduce((n, d) => n + d.count, 0);
  return (
    <section className="rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800">
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="font-semibold">{title}</h2>
        <span className="text-sm text-zinc-500">{total} in total</span>
      </div>
      <div className="flex h-40 items-end gap-[2px] border-b border-zinc-200 dark:border-zinc-800" aria-hidden="true">
        {data.map((d) => (
          <div key={d.label} className="group relative flex h-full flex-1 items-end justify-center">
            <div
              className="w-full max-w-10 rounded-t bg-brand-600 transition-colors group-hover:bg-brand-800 dark:bg-brand-400 dark:group-hover:bg-brand-300"
              style={{ height: `${d.count === 0 ? 0 : Math.max(4, (d.count / max) * 100)}%` }}
            />
            <span className="pointer-events-none absolute -top-7 hidden rounded-md bg-ink-900 px-2 py-1 text-xs whitespace-nowrap text-white group-hover:block">
              {d.label}: {d.count}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-[2px]" aria-hidden="true">
        {data.map((d) => (
          <span key={d.label} className="flex-1 text-center text-[0.65rem] text-zinc-500">
            {d.label}
          </span>
        ))}
      </div>
      <table className="sr-only">
        <caption>{title}</caption>
        <tbody>
          {data.map((d) => (
            <tr key={d.label}>
              <th>{d.label}</th>
              <td>{d.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

async function Overview() {
  const me = await requireRole("instructor", "admin");
  const isAdmin = isAdminRole(me.role);

  return (
    <>
      <h1 className="text-2xl font-semibold">Admin overview</h1>

      <section className="mt-4 mb-8 flex flex-wrap items-center gap-4 rounded-2xl bg-brand-50 p-5 dark:bg-brand-950/60">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-600 text-lg font-semibold text-white">
          {me.name.slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">Signed in as</p>
          <p className="font-semibold">{me.name}</p>
          <p className="truncate text-sm">{me.email}</p>
        </div>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm">
          <dt className="text-zinc-500">Role</dt>
          <dd className="font-medium">{ROLE_LABELS[me.role as Role] ?? me.role}</dd>
          <dt className="text-zinc-500">WhatsApp</dt>
          <dd>{me.whatsappNumber ?? "—"}</dd>
          <dt className="text-zinc-500">Member since</dt>
          <dd>{formatAdminDate(me.createdAt)}</dd>
        </dl>
      </section>

      {isAdmin ? <AdminStats /> : <p className="text-sm text-zinc-600">Go to the assignment queue to review submissions.</p>}
    </>
  );
}

async function AdminStats() {
  const stats = await getAdminStats();
  const weekly = fillPeriods(stats.weekly, "week", 8);
  const monthly = fillPeriods(stats.monthly, "month", 12);

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile label="Students" value={stats.students.total} hint="All registered students" href={adminHref("/students")} />
        <StatTile label="New this week" value={stats.students.thisWeek} hint="Last 7 days" />
        <StatTile label="New this month" value={stats.students.thisMonth} hint="Last 30 days" />
        <StatTile
          label="Active subscriptions"
          value={stats.enrollments.active}
          hint={`${stats.enrollments.pending} awaiting payment · ${stats.enrollments.expired} expired`}
          href={adminHref("/students?status=active")}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ColumnChart title="Registrations per week" data={weekly} />
        <ColumnChart title="Registrations per month" data={monthly} />
      </div>

      <section className="mt-6 rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800">
        <h2 className="mb-4 font-semibold">Students per instrument</h2>
        <ul className="flex flex-col gap-3">
          {(() => {
            const max = Math.max(1, ...stats.byInstrument.map((r) => r.count));
            return stats.byInstrument.map((r) => (
              <li key={r.instrument} className="grid grid-cols-[6rem_1fr_2rem] items-center gap-3 text-sm">
                <Link href={adminHref(`/students?instrument=${r.instrument.toLowerCase()}`)} className="hover:underline">
                  {r.instrument}
                </Link>
                <div className="h-2.5 rounded-full bg-zinc-100 dark:bg-zinc-900">
                  <div
                    className="h-2.5 rounded-full bg-brand-600 dark:bg-brand-400"
                    style={{ width: `${(r.count / max) * 100}%` }}
                    title={`${r.instrument}: ${r.count}`}
                  />
                </div>
                <span className="text-right tabular-nums">{r.count}</span>
              </li>
            ));
          })()}
        </ul>
      </section>
    </>
  );
}
