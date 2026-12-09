import { adminHref } from "@/lib/admin-path";
import Link from "next/link";
import { Suspense } from "react";
import { requireRole } from "@/lib/auth/session";
import {
  AGE_BANDS,
  ENROLLMENT_STATUSES,
  PAGE_SIZE,
  STATUS_LABELS,
  listCountries,
  listStudents,
  studentFiltersSchema,
  type StudentFilters,
} from "@/lib/data/admin";
import { getCatalogue } from "@/lib/data/catalogue";
import { ROLE_LABELS, type Role } from "@/lib/domain/constants";
import { formatAdminDate } from "../format";

export const metadata = { title: "Students" };

export default function AdminStudentsPage(props: PageProps<"/admin/students">) {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">
      <h1 className="mb-1 text-2xl font-semibold">Students</h1>
      <p className="mb-6 text-sm text-zinc-600 dark:text-zinc-400">Everyone who has registered, newest first.</p>
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading students…</p>}>
        {props.searchParams.then((sp) => (
          <StudentsTable filters={studentFiltersSchema.parse(flatten(sp))} />
        ))}
      </Suspense>
    </main>
  );
}

/** ?a=1&a=2 arrives as an array; keep the first value. */
function flatten(sp: Record<string, string | string[] | undefined>) {
  return Object.fromEntries(
    Object.entries(sp)
      .map(([k, v]) => [k, Array.isArray(v) ? v[0] : v])
      .filter(([, v]) => v !== undefined && v !== ""),
  );
}

/** URL for the same filters on another page. */
function hrefFor(filters: StudentFilters, page: number) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(filters)) {
    if (k === "page" || v === undefined || v === "") continue;
    if (k === "role" && v === "student") continue;
    params.set(k, String(v));
  }
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return qs ? adminHref(`/students?${qs}`) : adminHref("/students");
}

const control =
  "w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-900";

function Select({
  name,
  label,
  value,
  options,
  allLabel = "All",
}: {
  name: string;
  label: string;
  value?: string;
  options: { value: string; label: string }[];
  allLabel?: string | null;
}) {
  return (
    <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-400">
      {label}
      <select name={name} defaultValue={value ?? ""} className={control}>
        {allLabel !== null && <option value="">{allLabel}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

const statusTone: Record<string, string> = {
  active: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
  pending_payment: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  expired: "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  cancelled: "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
};

async function StudentsTable({ filters }: { filters: StudentFilters }) {
  await requireRole("admin");
  const [{ instruments, levels }, countries, result] = await Promise.all([
    getCatalogue(),
    listCountries(),
    listStudents(filters),
  ]);
  const page = Math.min(filters.page, result.pages);
  const first = result.total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const last = Math.min(page * PAGE_SIZE, result.total);
  const hasFilters = Object.entries(filters).some(
    ([k, v]) => k !== "page" && v !== undefined && !(k === "role" && v === "student"),
  );

  return (
    <>
      {/* Plain GET form: filters live in the URL, so a filtered list can be bookmarked or shared. */}
      <form method="get" className="mb-6 rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 sm:col-span-2 dark:text-zinc-400">
            Search
            <input
              name="q"
              defaultValue={filters.q}
              placeholder="Name, email or WhatsApp number"
              className={control}
            />
          </label>
          <Select
            name="instrument"
            label="Instrument"
            value={filters.instrument}
            options={instruments.map((i) => ({ value: i.slug, label: i.name }))}
          />
          <Select
            name="level"
            label="Level"
            value={filters.level}
            options={levels.map((l) => ({ value: l.slug, label: l.name }))}
          />
          <Select
            name="status"
            label="Subscription"
            value={filters.status}
            options={ENROLLMENT_STATUSES.map((s) => ({ value: s, label: STATUS_LABELS[s] }))}
          />
          <Select
            name="age"
            label="Age"
            value={filters.age}
            options={Object.entries(AGE_BANDS).map(([value, b]) => ({ value, label: b.label }))}
          />
          <Select
            name="country"
            label="Country"
            value={filters.country}
            options={countries.map((c) => ({ value: c, label: c }))}
          />
          <Select
            name="role"
            label="Account type"
            value={filters.role}
            allLabel={null}
            options={[
              { value: "student", label: "Students" },
              { value: "instructor", label: "Instructors" },
              { value: "admin", label: "Admins" },
              { value: "all", label: "Everyone" },
            ]}
          />
          <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Registered from
            <input type="date" name="from" defaultValue={filters.from} className={control} />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Registered to
            <input type="date" name="to" defaultValue={filters.to} className={control} />
          </label>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="rounded-full bg-brand-600 px-5 py-2 text-sm font-medium text-white hover:bg-brand-700"
          >
            Apply filters
          </button>
          {hasFilters && (
            <Link href={adminHref("/students")} className="text-sm underline">
              Clear filters
            </Link>
          )}
        </div>
      </form>

      <p className="mb-3 text-sm text-zinc-600 dark:text-zinc-400">
        {result.total === 0
          ? "No one matches these filters."
          : `Showing ${first}–${last} of ${result.total} ${result.total === 1 ? "person" : "people"}`}
      </p>

      {result.rows.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500 dark:bg-zinc-900">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">WhatsApp</th>
                <th className="px-4 py-3 font-medium">Age</th>
                <th className="px-4 py-3 font-medium">Country</th>
                <th className="px-4 py-3 font-medium">Instruments</th>
                <th className="px-4 py-3 font-medium">Registered</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900">
              {result.rows.map((s) => (
                <tr key={s.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/60">
                  <td className="px-4 py-3">
                    <Link href={adminHref(`/students/${s.id}`)} className="font-medium hover:underline">
                      {s.name}
                    </Link>
                    {s.role !== "student" && (
                      <span className="ml-2 rounded-full bg-brand-100 px-2 py-0.5 text-xs text-brand-800 dark:bg-brand-950 dark:text-brand-200">
                        {ROLE_LABELS[s.role as Role] ?? s.role}
                      </span>
                    )}
                    <div className="text-xs text-zinc-500">{s.email}</div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">{s.whatsappNumber ?? "—"}</td>
                  <td className="px-4 py-3">{s.age ?? "—"}</td>
                  <td className="px-4 py-3">{s.country ?? "—"}</td>
                  <td className="px-4 py-3">
                    {s.enrollments.length === 0 ? (
                      <span className="text-zinc-400">None yet</span>
                    ) : (
                      <div className="flex flex-col gap-1">
                        {s.enrollments.map((e) => (
                          <span key={e.instrument} className="flex flex-wrap items-center gap-1.5">
                            <span>
                              {e.instrument} · {e.level}
                            </span>
                            <span className={`rounded-full px-2 py-0.5 text-xs ${statusTone[e.status]}`}>
                              {STATUS_LABELS[e.status]}
                            </span>
                          </span>
                        ))}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">{formatAdminDate(s.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {result.pages > 1 && (
        <nav className="mt-4 flex items-center justify-between text-sm" aria-label="Pagination">
          {page > 1 ? (
            <Link href={hrefFor(filters, page - 1)} className="rounded-full border border-zinc-300 px-4 py-2 dark:border-zinc-700">
              ← Previous
            </Link>
          ) : (
            <span className="rounded-full border border-zinc-200 px-4 py-2 text-zinc-400 dark:border-zinc-800">← Previous</span>
          )}
          <span className="text-zinc-600 dark:text-zinc-400">
            Page {page} of {result.pages}
          </span>
          {page < result.pages ? (
            <Link href={hrefFor(filters, page + 1)} className="rounded-full border border-zinc-300 px-4 py-2 dark:border-zinc-700">
              Next →
            </Link>
          ) : (
            <span className="rounded-full border border-zinc-200 px-4 py-2 text-zinc-400 dark:border-zinc-800">Next →</span>
          )}
        </nav>
      )}
    </>
  );
}
