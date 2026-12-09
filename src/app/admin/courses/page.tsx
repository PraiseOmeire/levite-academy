import { adminHref } from "@/lib/admin-path";
import Link from "next/link";
import { Suspense } from "react";
import { requireRole } from "@/lib/auth/session";
import { getCatalogue } from "@/lib/data/catalogue";
import { getCourseOverview } from "@/lib/data/courses";
import { plannedLessonCount } from "@/lib/domain/constants";

export const metadata = { title: "Courses" };

export default function AdminCoursesPage() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">
      <h1 className="mb-1 text-2xl font-semibold">Courses</h1>
      <p className="mb-8 text-sm text-zinc-600 dark:text-zinc-400">
        Each instrument has a course per level. Open one to add modules and lessons.
      </p>
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading…</p>}>
        <Overview />
      </Suspense>
    </main>
  );
}

async function Overview() {
  await requireRole("admin");
  const [{ instruments, levels }, counts] = await Promise.all([getCatalogue(), getCourseOverview()]);

  return (
    <div className="flex flex-col gap-8">
      {instruments.map((i) => (
        <section key={i.id}>
          <h2 className="mb-3 text-lg font-semibold">{i.name}</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {levels.map((l) => {
              const c = counts.find((x) => x.instrumentId === i.id && x.levelId === l.id);
              const planned = plannedLessonCount(l.durationMonths);
              return (
                <Link
                  key={l.id}
                  href={adminHref(`/courses/${i.slug}/${l.slug}`)}
                  className="rounded-xl border border-zinc-200 p-4 hover:border-brand-500 dark:border-zinc-800"
                >
                  <p className="font-medium">{l.name}</p>
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                    {c?.published ?? 0} of {planned} lessons published
                  </p>
                  <p className="text-xs text-zinc-500">
                    {c?.modules ?? 0} modules · {c?.lessons ?? 0} lessons in total
                  </p>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
