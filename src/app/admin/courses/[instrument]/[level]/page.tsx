import { adminHref } from "@/lib/admin-path";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireRole } from "@/lib/auth/session";
import { getCourseKey, getCourseOutline } from "@/lib/data/courses";
import { plannedLessonCount } from "@/lib/domain/constants";
import {
  createLesson,
  createModule,
  deleteModule,
  moveLesson,
  moveModule,
  renameModule,
} from "../../actions";
import { ActionButton, RenameableTitle, TitleForm } from "../../course-controls";

export const metadata = { title: "Course outline" };

export default function CourseOutlinePage(props: PageProps<"/admin/courses/[instrument]/[level]">) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">
      <Link href={adminHref("/courses")} className="text-sm text-zinc-500 hover:underline">
        ← All courses
      </Link>
      <Suspense fallback={<p className="mt-6 text-sm text-zinc-500">Loading…</p>}>
        {props.params.then(({ instrument, level }) => (
          <Outline instrumentSlug={instrument} levelSlug={level} />
        ))}
      </Suspense>
    </main>
  );
}

async function Outline({ instrumentSlug, levelSlug }: { instrumentSlug: string; levelSlug: string }) {
  await requireRole("admin");
  const key = await getCourseKey(instrumentSlug, levelSlug);
  if (!key) notFound();
  const outline = await getCourseOutline(key.instrument.id, key.level.id, { publishedOnly: false });

  const total = outline.reduce((n, m) => n + m.lessons.length, 0);
  const published = outline.reduce((n, m) => n + m.lessons.filter((l) => l.isPublished).length, 0);
  let lessonNumber = 0;

  return (
    <>
      <h1 className="mt-3 text-2xl font-semibold">
        {key.instrument.name} · {key.level.name}
      </h1>
      <p className="mb-8 text-sm text-zinc-600 dark:text-zinc-400">
        {published} published of {total} lessons · plan is {plannedLessonCount(key.level.durationMonths)} lessons.
        Students see published lessons in this order.
      </p>

      <div className="flex flex-col gap-5">
        {outline.length === 0 && (
          <p className="rounded-xl border border-dashed border-zinc-300 p-6 text-center text-sm text-zinc-500 dark:border-zinc-700">
            No modules yet. Add the first one below, e.g. &ldquo;Getting started&rdquo;.
          </p>
        )}

        {outline.map((m, mi) => (
          <section key={m.id} className="rounded-2xl border border-zinc-200 dark:border-zinc-800">
            <header className="flex items-center gap-2 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
              <span className="text-xs font-medium text-zinc-500">Module {mi + 1}</span>
              <div className="flex flex-1 items-center">
                <RenameableTitle title={m.title} action={renameModule.bind(null, m.id)} />
              </div>
              <ActionButton action={moveModule.bind(null, m.id, "up")} label="Move module up" disabled={mi === 0}>
                ↑
              </ActionButton>
              <ActionButton
                action={moveModule.bind(null, m.id, "down")}
                label="Move module down"
                disabled={mi === outline.length - 1}
              >
                ↓
              </ActionButton>
              <ActionButton
                action={deleteModule.bind(null, m.id)}
                label="Delete module"
                danger
                confirmText={`Delete "${m.title}" and all ${m.lessons.length} of its lessons? Students lose their progress on them. This can't be undone.`}
              >
                Delete
              </ActionButton>
            </header>

            <ol className="divide-y divide-zinc-100 dark:divide-zinc-900">
              {m.lessons.map((l, li) => {
                lessonNumber++;
                return (
                  <li key={l.id} className="flex items-center gap-2 px-4 py-2.5">
                    <span className="w-8 text-xs text-zinc-500">{lessonNumber}.</span>
                    <Link href={adminHref(`/courses/lessons/${l.id}`)} className="flex-1 text-sm hover:underline">
                      {l.title}
                    </Link>
                    {!l.hasVideo && <span className="text-xs text-zinc-500">No video</span>}
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs ${
                        l.isPublished
                          ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200"
                          : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                      }`}
                    >
                      {l.isPublished ? "Published" : "Draft"}
                    </span>
                    <ActionButton action={moveLesson.bind(null, l.id, "up")} label="Move lesson up" disabled={li === 0}>
                      ↑
                    </ActionButton>
                    <ActionButton
                      action={moveLesson.bind(null, l.id, "down")}
                      label="Move lesson down"
                      disabled={li === m.lessons.length - 1}
                    >
                      ↓
                    </ActionButton>
                  </li>
                );
              })}
            </ol>

            <div className="border-t border-zinc-200 px-4 py-3 dark:border-zinc-800">
              <TitleForm action={createLesson.bind(null, m.id)} placeholder="New lesson title" button="Add lesson" />
            </div>
          </section>
        ))}

        <div className="rounded-2xl border border-dashed border-zinc-300 p-4 dark:border-zinc-700">
          <p className="mb-2 text-sm font-medium">Add a module</p>
          <TitleForm
            action={createModule.bind(null, { instrumentId: key.instrument.id, levelId: key.level.id })}
            placeholder="Module title"
            button="Add module"
          />
        </div>
      </div>
    </>
  );
}
