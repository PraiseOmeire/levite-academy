import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth/session";
import { getLessonDetail } from "@/lib/data/courses";
import { getCourseForStudent } from "@/lib/data/progress";

export const metadata = { title: "Lesson" };

export default function LessonPage(props: PageProps<"/learn/[enrollmentId]/lessons/[lessonId]">) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading lesson…</p>}>
        {props.params.then(({ enrollmentId, lessonId }) => (
          <Lesson enrollmentId={enrollmentId} lessonId={lessonId} />
        ))}
      </Suspense>
    </main>
  );
}

async function Lesson({ enrollmentId, lessonId }: { enrollmentId: string; lessonId: string }) {
  const user = await requireUser();
  const course = await getCourseForStudent(user.id, enrollmentId);
  if (!course) notFound();

  const courseHref = `/learn/${course.enrollment.id}`;
  const index = course.ids.indexOf(lessonId);
  // Not part of this course (or not published): not found. Locked: back to the course page.
  if (index === -1) notFound();
  const state = course.stateById.get(lessonId);
  if (!state || (state.kind !== "unlocked" && state.kind !== "completed")) redirect(courseHref);

  const detail = await getLessonDetail(lessonId);
  if (!detail) notFound();
  const { lesson } = detail;

  const prevId = course.ids[index - 1];
  const nextId = course.ids[index + 1];
  const nextOpen = nextId && ["unlocked", "completed"].includes(course.stateById.get(nextId)?.kind ?? "");

  return (
    <>
      <Link href={courseHref} className="text-sm text-zinc-500 hover:underline">
        ← {course.enrollment.instrument.name} · {course.enrollment.level.name}
      </Link>
      <p className="mt-4 text-xs font-medium uppercase tracking-wide text-zinc-500">
        Lesson {index + 1} · {detail.module.title}
      </p>
      <h1 className="text-2xl font-semibold">{lesson.title}</h1>

      {/* TODO(phase 2, once storage is set up): protected video player with watch tracking. */}
      <div className="mt-6 flex aspect-video items-center justify-center rounded-2xl bg-zinc-100 text-sm text-zinc-500 dark:bg-zinc-900">
        Video coming soon
      </div>

      {lesson.description && (
        <p className="mt-6 whitespace-pre-line text-zinc-700 dark:text-zinc-300">{lesson.description}</p>
      )}

      <section className="mt-8 rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800">
        <h2 className="font-semibold">Assignment</h2>
        {state.kind === "completed" ? (
          <p className="mt-1 text-sm text-emerald-700 dark:text-emerald-400">✓ Approved by your instructor.</p>
        ) : (
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Your assignment appears once you&apos;ve watched more than half of the video.
          </p>
        )}
      </section>

      <nav className="mt-8 flex justify-between text-sm">
        {prevId ? (
          <Link href={`/learn/${course.enrollment.id}/lessons/${prevId}`} className="underline">
            ← Previous lesson
          </Link>
        ) : (
          <span />
        )}
        {nextOpen ? (
          <Link href={`/learn/${course.enrollment.id}/lessons/${nextId}`} className="underline">
            Next lesson →
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </>
  );
}
