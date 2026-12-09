"use server";

import { adminHref } from "@/lib/admin-path";
import { and, asc, eq, max } from "drizzle-orm";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormState } from "@/components/ui/form";
import { requireRole } from "@/lib/auth/session";
import { getLessonDetail, isUuid } from "@/lib/data/courses";
import { db, schema } from "@/lib/db";
import { fieldErrorsFrom } from "@/lib/validation";

const { courseModule, lesson, assignment } = schema;

/** Only admins build courses; instructors review assignments. */
const requireAdmin = () => requireRole("admin");

const titleSchema = z.string().trim().min(2, "Enter a title (at least 2 characters).").max(150);

/** Rewrites sortOrder 0..n-1 for the given ids, in that order. */
async function renumber(table: typeof courseModule | typeof lesson, ids: string[]) {
  if (ids.length === 0) return;
  const [first, ...rest] = ids.map((id, i) =>
    db.update(table).set({ sortOrder: i }).where(eq(table.id, id)),
  );
  await db.batch([first, ...rest]);
}

function moveInList(ids: string[], id: string, direction: "up" | "down") {
  const i = ids.indexOf(id);
  const j = direction === "up" ? i - 1 : i + 1;
  if (i === -1 || j < 0 || j >= ids.length) return null;
  const next = [...ids];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

/* --------------------------------- Modules -------------------------------- */

export async function createModule(
  course: { instrumentId: string; levelId: string },
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();
  const title = titleSchema.safeParse(formData.get("title"));
  if (!title.success) return { fieldErrors: { title: title.error.issues[0].message } };
  if (!isUuid(course.instrumentId) || !isUuid(course.levelId)) return { message: "Unknown course." };

  const [{ value }] = await db
    .select({ value: max(courseModule.sortOrder) })
    .from(courseModule)
    .where(and(eq(courseModule.instrumentId, course.instrumentId), eq(courseModule.levelId, course.levelId)));
  await db.insert(courseModule).values({ ...course, title: title.data, sortOrder: (value ?? -1) + 1 });
  refresh();
  return {};
}

export async function renameModule(moduleId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const title = titleSchema.safeParse(formData.get("title"));
  if (!title.success) return { fieldErrors: { title: title.error.issues[0].message } };
  if (!isUuid(moduleId)) return { message: "Unknown module." };
  await db.update(courseModule).set({ title: title.data }).where(eq(courseModule.id, moduleId));
  refresh();
  return {};
}

export async function moveModule(moduleId: string, direction: "up" | "down") {
  await requireAdmin();
  if (!isUuid(moduleId)) return;
  const [current] = await db.select().from(courseModule).where(eq(courseModule.id, moduleId)).limit(1);
  if (!current) return;
  const siblings = await db
    .select({ id: courseModule.id })
    .from(courseModule)
    .where(and(eq(courseModule.instrumentId, current.instrumentId), eq(courseModule.levelId, current.levelId)))
    .orderBy(asc(courseModule.sortOrder), asc(courseModule.createdAt));
  const order = moveInList(siblings.map((s) => s.id), moduleId, direction);
  if (order) await renumber(courseModule, order);
  refresh();
}

/** Deletes a module and all its lessons (and students' progress on them). */
export async function deleteModule(moduleId: string) {
  await requireAdmin();
  if (!isUuid(moduleId)) return;
  await db.delete(courseModule).where(eq(courseModule.id, moduleId));
  refresh();
}

/* --------------------------------- Lessons -------------------------------- */

export async function createLesson(moduleId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const title = titleSchema.safeParse(formData.get("title"));
  if (!title.success) return { fieldErrors: { title: title.error.issues[0].message } };
  if (!isUuid(moduleId)) return { message: "Unknown module." };

  const [{ value }] = await db
    .select({ value: max(lesson.sortOrder) })
    .from(lesson)
    .where(eq(lesson.moduleId, moduleId));
  const id = crypto.randomUUID();
  await db.batch([
    db.insert(lesson).values({ id, moduleId, title: title.data, sortOrder: (value ?? -1) + 1 }),
    db.insert(assignment).values({ lessonId: id }),
  ]);
  redirect(adminHref(`/courses/lessons/${id}`));
}

export async function moveLesson(lessonId: string, direction: "up" | "down") {
  await requireAdmin();
  if (!isUuid(lessonId)) return;
  const [current] = await db.select().from(lesson).where(eq(lesson.id, lessonId)).limit(1);
  if (!current) return;
  const siblings = await db
    .select({ id: lesson.id })
    .from(lesson)
    .where(eq(lesson.moduleId, current.moduleId))
    .orderBy(asc(lesson.sortOrder), asc(lesson.createdAt));
  const order = moveInList(siblings.map((s) => s.id), lessonId, direction);
  if (order) await renumber(lesson, order);
  refresh();
}

const lessonSchema = z.object({
  title: titleSchema,
  description: z.string().trim().max(5000).default(""),
  instructions: z.string().trim().max(10000).default(""),
  isPublished: z.literal("on").optional(),
});

export async function updateLesson(lessonId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const values = Object.fromEntries(
    [...formData.entries()].filter(([k, v]) => typeof v === "string" && !k.startsWith("$")),
  ) as Record<string, string>;
  const parsed = lessonSchema.safeParse(values);
  if (!parsed.success) return { fieldErrors: fieldErrorsFrom(parsed.error), values };

  const existing = await getLessonDetail(lessonId);
  if (!existing) return { message: "This lesson no longer exists." };

  const { title, description, instructions, isPublished } = parsed.data;
  await db.batch([
    db
      .update(lesson)
      .set({ title, description, isPublished: isPublished === "on" })
      .where(eq(lesson.id, lessonId)),
    db
      .insert(assignment)
      .values({ lessonId, instructions })
      .onConflictDoUpdate({ target: assignment.lessonId, set: { instructions } }),
  ]);
  refresh();
  return { values, saved: true };
}

/** Deletes a lesson (and students' progress on it), then returns to the course. */
export async function deleteLesson(lessonId: string) {
  await requireAdmin();
  const existing = await getLessonDetail(lessonId);
  if (!existing) redirect(adminHref("/courses"));
  await db.delete(lesson).where(eq(lesson.id, lessonId));
  redirect(adminHref(`/courses/${existing.instrument.slug}/${existing.level.slug}`));
}
