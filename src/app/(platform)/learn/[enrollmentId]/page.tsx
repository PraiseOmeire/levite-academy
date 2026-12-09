import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LocalDate } from "@/components/local-date";
import { requireUser } from "@/lib/auth/session";
import { getCourseForStudent } from "@/lib/data/progress";
import { plannedLessonCount } from "@/lib/domain/constants";
import type { LessonState } from "@/lib/domain/progression";

export const metadata = { title: "My course" };

export default function CoursePage(props: PageProps<"/learn/[enrollmentId]">) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading your course…</p>}>
        {props.params.then(({ enrollmentId }) => (
          <Course enrollmentId={enrollmentId} />
        ))}
      </Suspense>
    </main>
  );
}

function StateBadge({ state }: { state: LessonState }) {
  switch (state.kind) {
    case "completed":
      return <span className="text-sm text-emerald-700 dark:text-emerald-400">✓ Done</span>;
    case "unlocked":
      return <span className="text-sm font-medium">Open</span>;
    case "scheduled":
      return (
        <span className="text-sm text-zinc-500">
          Unlocks <LocalDate iso={state.unlocksAt.toISOString()} />
        </span>
      );
    default:
      return <span className="text-sm text-zinc-400">🔒 Locked</span>;
  }
}

async function Course({ enrollmentId }: { enrollmentId: string }) {
  const user = await requireUser();
  const course = await getCourseForStudent(user.id, enrollmentId);
  if (!course) notFound();
  const { enrollment, outline, stateById, completed, isActive } = course;

  const total = plannedLessonCount(enrollment.level.durationMonths);
  const current = Math.min(completed + 1, total);
  const percent = Math.round((completed / total) * 100);
  let lessonNumber = 0;

  return (
    <>
      <Link href="/dashboard" className="text-sm text-zinc-500 hover:underline">
        ← My instruments
      </Link>
      <h1 className="mt-3 text-2xl font-semibold">
        {enrollment.instrument.name} · {enrollment.level.name}
      </h1>

      <div className="mt-4 mb-8">
        <div className="mb-1 flex justify-between text-sm text-zinc-600 dark:text-zinc-400">
          <span>
            Lesson {current} of {total}
          </span>
          <span>{percent}%</span>
        </div>
        <div className="h-2 rounded-full bg-zinc-200 dark:bg-zinc-800">
          <div className="h-2 rounded-full bg-brand-600 dark:bg-brand-400" style={{ width: `${percent}%` }} />
        </div>
      </div>

      {!isActive && (
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm dark:border-amber-800 dark:bg-amber-950">
          <p className="text-amber-900 dark:text-amber-200">
            {enrollment.status === "pending_payment"
              ? "Subscribe to unlock your first lesson."
              : "Your subscription has ended. Renew to continue where you left off."}
          </p>
          <Link
            href={`/subscribe/${enrollment.id}`}
            className="rounded-full bg-brand-600 hover:bg-brand-700 px-4 py-2 font-medium text-white"
          >
            {enrollment.status === "pending_payment" ? "Subscribe" : "Renew"}
          </Link>
        </div>
      )}

      {outline.every((m) => m.lessons.length === 0) ? (
        <p className="rounded-xl border border-dashed border-zinc-300 p-6 text-center text-sm text-zinc-500 dark:border-zinc-700">
          Lessons for this course are being prepared. Check back soon.
        </p>
      ) : (
        <div className="flex flex-col gap-6">
          {outline
            .filter((m) => m.lessons.length > 0)
            .map((m) => (
              <section key={m.id}>
                <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-zinc-500">{m.title}</h2>
                <ol className="divide-y divide-zinc-200 rounded-2xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
                  {m.lessons.map((l) => {
                    lessonNumber++;
                    const state = stateById.get(l.id) ?? { kind: "locked" as const };
                    const open = state.kind === "completed" || state.kind === "unlocked";
                    const row = (
                      <>
                        <span className="w-8 text-sm text-zinc-500">{lessonNumber}.</span>
                        <span className={`flex-1 ${open ? "" : "text-zinc-400"}`}>{l.title}</span>
                        <StateBadge state={state} />
                      </>
                    );
                    return (
                      <li key={l.id}>
                        {open ? (
                          <Link
                            href={`/learn/${enrollment.id}/lessons/${l.id}`}
                            className="flex items-center gap-3 px-4 py-3 hover:bg-zinc-50 dark:hover:bg-zinc-900"
                          >
                            {row}
                          </Link>
                        ) : (
                          <div className="flex items-center gap-3 px-4 py-3" aria-disabled>
                            {row}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </section>
            ))}
        </div>
      )}
    </>
  );
}
