import { adminHref } from "@/lib/admin-path";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireRole } from "@/lib/auth/session";
import { getLessonDetail } from "@/lib/data/courses";
import { deleteLesson, updateLesson } from "../../actions";
import { ActionButton } from "../../course-controls";
import { LessonForm } from "./lesson-form";

export const metadata = { title: "Edit lesson" };

export default function EditLessonPage(props: PageProps<"/admin/courses/lessons/[lessonId]">) {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10">
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading…</p>}>
        {props.params.then(({ lessonId }) => (
          <Editor lessonId={lessonId} />
        ))}
      </Suspense>
    </main>
  );
}

async function Editor({ lessonId }: { lessonId: string }) {
  await requireRole("admin");
  const detail = await getLessonDetail(lessonId);
  if (!detail) notFound();
  const { lesson, module, instrument, level } = detail;
  const courseHref = adminHref(`/courses/${instrument.slug}/${level.slug}`);

  return (
    <>
      <Link href={courseHref} className="text-sm text-zinc-500 hover:underline">
        ← {instrument.name} · {level.name}
      </Link>
      <p className="mt-4 text-xs font-medium uppercase tracking-wide text-zinc-500">{module.title}</p>
      <h1 className="mb-6 text-2xl font-semibold">{lesson.title}</h1>

      <section className="mb-8 rounded-xl border border-dashed border-zinc-300 p-5 text-sm dark:border-zinc-700">
        <p className="font-medium">Lesson video</p>
        <p className="mt-1 text-zinc-600 dark:text-zinc-400">
          {lesson.videoRef
            ? "A video is attached."
            : "Video uploads will be available once video storage is set up. You can write the lesson and assignment now."}
        </p>
      </section>

      <LessonForm
        action={updateLesson.bind(null, lesson.id)}
        initial={{
          title: lesson.title,
          description: lesson.description,
          instructions: detail.instructions ?? "",
          isPublished: lesson.isPublished,
        }}
      />

      <div className="mt-12 border-t border-zinc-200 pt-6 dark:border-zinc-800">
        <ActionButton
          action={deleteLesson.bind(null, lesson.id)}
          label="Delete lesson"
          danger
          confirmText={`Delete "${lesson.title}"? Students lose their progress on it. This can't be undone.`}
        >
          Delete this lesson
        </ActionButton>
      </div>
    </>
  );
}
