import "server-only";
import { and, asc, count, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/lib/db";

export const isUuid = (v: string) => z.uuid().safeParse(v).success;

const { courseModule, lesson, assignment, instrument, level } = schema;

/** Module and lesson counts for every instrument × level (admin overview). */
export async function getCourseOverview() {
  const rows = await db
    .select({
      instrumentId: courseModule.instrumentId,
      levelId: courseModule.levelId,
      modules: sql<number>`count(distinct ${courseModule.id})`.mapWith(Number),
      lessons: count(lesson.id),
      published: sql<number>`count(${lesson.id}) filter (where ${lesson.isPublished})`.mapWith(Number),
    })
    .from(courseModule)
    .leftJoin(lesson, eq(lesson.moduleId, courseModule.id))
    .groupBy(courseModule.instrumentId, courseModule.levelId);
  return rows;
}

/** Instrument + level rows for a course, by slug. */
export async function getCourseKey(instrumentSlug: string, levelSlug: string) {
  const [i] = await db.select().from(instrument).where(eq(instrument.slug, instrumentSlug)).limit(1);
  const [l] = await db.select().from(level).where(eq(level.slug, levelSlug)).limit(1);
  return i && l ? { instrument: i, level: l } : null;
}

/** Modules with their lessons, in teaching order. */
export async function getCourseOutline(
  instrumentId: string,
  levelId: string,
  { publishedOnly }: { publishedOnly: boolean },
) {
  const modules = await db
    .select()
    .from(courseModule)
    .where(and(eq(courseModule.instrumentId, instrumentId), eq(courseModule.levelId, levelId)))
    .orderBy(asc(courseModule.sortOrder), asc(courseModule.createdAt));

  const lessons = await db
    .select({
      id: lesson.id,
      moduleId: lesson.moduleId,
      title: lesson.title,
      sortOrder: lesson.sortOrder,
      isPublished: lesson.isPublished,
      hasVideo: sql<boolean>`${lesson.videoRef} is not null`,
    })
    .from(lesson)
    .innerJoin(courseModule, eq(lesson.moduleId, courseModule.id))
    .where(
      and(
        eq(courseModule.instrumentId, instrumentId),
        eq(courseModule.levelId, levelId),
        publishedOnly ? eq(lesson.isPublished, true) : undefined,
      ),
    )
    .orderBy(asc(lesson.sortOrder), asc(lesson.createdAt));

  return modules.map((m) => ({ ...m, lessons: lessons.filter((l) => l.moduleId === m.id) }));
}

export type CourseOutline = Awaited<ReturnType<typeof getCourseOutline>>;

/** Flattened lesson ids in teaching order (module order, then lesson order). */
export function orderedLessonIds(outline: CourseOutline): string[] {
  return outline.flatMap((m) => m.lessons.map((l) => l.id));
}

/** A lesson with its assignment and course context. */
export async function getLessonDetail(lessonId: string) {
  if (!isUuid(lessonId)) return null;
  const [row] = await db
    .select({
      lesson,
      module: { id: courseModule.id, title: courseModule.title },
      instrument: { id: instrument.id, slug: instrument.slug, name: instrument.name },
      level: { id: level.id, slug: level.slug, name: level.name },
      instructions: assignment.instructions,
    })
    .from(lesson)
    .innerJoin(courseModule, eq(lesson.moduleId, courseModule.id))
    .innerJoin(instrument, eq(courseModule.instrumentId, instrument.id))
    .innerJoin(level, eq(courseModule.levelId, level.id))
    .leftJoin(assignment, eq(assignment.lessonId, lesson.id))
    .where(eq(lesson.id, lessonId))
    .limit(1);
  return row ?? null;
}
