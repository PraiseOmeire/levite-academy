import "server-only";
import { eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { lessonStates, nextUnlock, type LessonState } from "@/lib/domain/progression";
import { getCourseOutline, orderedLessonIds } from "./courses";
import { getEnrollmentForUser } from "./student";

async function loadProgress(enrollmentId: string) {
  return db
    .select({
      lessonId: schema.lessonProgress.lessonId,
      unlockedAt: schema.lessonProgress.unlockedAt,
      completedAt: schema.lessonProgress.completedAt,
      maxWatchedSeconds: schema.lessonProgress.maxWatchedSeconds,
    })
    .from(schema.lessonProgress)
    .where(eq(schema.lessonProgress.enrollmentId, enrollmentId));
}

/**
 * Loads a student's course and, if their subscription is active, unlocks the next lesson
 * when the rules allow it (lazily, on visit, so "Unlocks on <date>" happens without a cron job).
 * Returns null if the enrollment doesn't belong to this user.
 */
export async function getCourseForStudent(userId: string, enrollmentId: string, now = new Date()) {
  const enrollment = await getEnrollmentForUser(userId, enrollmentId);
  if (!enrollment) return null;

  const outline = await getCourseOutline(enrollment.instrument.id, enrollment.level.id, { publishedOnly: true });
  const ids = orderedLessonIds(outline);
  const isActive = enrollment.status === "active";

  let progress = await loadProgress(enrollment.id);
  if (isActive) {
    const next = nextUnlock(ids, progress, now);
    if (next && next.at.getTime() <= now.getTime()) {
      await db
        .insert(schema.lessonProgress)
        .values({ enrollmentId: enrollment.id, lessonId: next.lessonId, unlockedAt: now })
        .onConflictDoNothing();
      progress = await loadProgress(enrollment.id);
    }
  }

  // Without an active subscription everything is locked (progress is kept for when they return).
  const states: LessonState[] = isActive
    ? lessonStates(ids, progress, now)
    : ids.map(() => ({ kind: "locked" }) as const);
  const stateById = new Map(ids.map((id, i) => [id, states[i]]));
  const completed = progress.filter((p) => p.completedAt && ids.includes(p.lessonId)).length;

  return { enrollment, outline, ids, stateById, progress, completed, isActive };
}

export type StudentCourse = NonNullable<Awaited<ReturnType<typeof getCourseForStudent>>>;
