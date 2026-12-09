/**
 * Lesson progression rules (pure functions, no I/O). See docs/ARCHITECTURE.md §1.
 *
 * - Lessons are taken in order. The first lesson unlocks straight away; each next lesson
 *   becomes eligible once the previous lesson's assignment is approved.
 * - At most LESSONS_PER_WEEK new lessons unlock per week. A week is UNLOCK_WINDOW_DAYS days
 *   starting at the first unlock in that week; the next unlock after it ends starts a new week.
 * - Unlocked lessons stay open (rewatching is free and doesn't count).
 */
import {
  ASSIGNMENT_WATCH_THRESHOLD,
  LESSONS_PER_WEEK,
  REVIEW_SLA_HOURS,
  UNLOCK_WINDOW_DAYS,
} from "./constants";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const WINDOW_MS = UNLOCK_WINDOW_DAYS * DAY;

export type ProgressRow = {
  lessonId: string;
  unlockedAt: Date;
  completedAt: Date | null;
};

export type LessonState =
  | { kind: "completed" }
  | { kind: "unlocked" }
  /** Eligible, but this week's unlocks are used up. */
  | { kind: "scheduled"; unlocksAt: Date }
  | { kind: "locked" };

/**
 * The current unlock week: how many unlocks it has used and when it ends.
 * Returns used = 0 / endsAt = null when no week is running.
 */
export function currentUnlockWindow(unlockTimes: Date[], now: Date): { used: number; endsAt: Date | null } {
  const times = unlockTimes.map((t) => t.getTime()).sort((a, b) => a - b);
  let start: number | null = null;
  let used = 0;
  for (const t of times) {
    if (start === null || t >= start + WINDOW_MS) {
      start = t;
      used = 0;
    }
    used++;
  }
  if (start === null || now.getTime() >= start + WINDOW_MS) return { used: 0, endsAt: null };
  return { used, endsAt: new Date(start + WINDOW_MS) };
}

/**
 * The next lesson to unlock and when, or null if the student is waiting on an approval
 * (or has unlocked everything). `at <= now` means it should unlock now.
 */
export function nextUnlock(
  orderedLessonIds: string[],
  progress: ProgressRow[],
  now: Date,
): { lessonId: string; at: Date } | null {
  const byLesson = new Map(progress.map((p) => [p.lessonId, p]));
  const index = orderedLessonIds.findIndex((id) => !byLesson.has(id));
  if (index === -1) return null;

  if (index > 0) {
    const previous = byLesson.get(orderedLessonIds[index - 1]);
    if (!previous?.completedAt) return null;
  }

  const window = currentUnlockWindow(
    progress.map((p) => p.unlockedAt),
    now,
  );
  const at = window.used < LESSONS_PER_WEEK || !window.endsAt ? now : window.endsAt;
  return { lessonId: orderedLessonIds[index], at };
}

/** State of every lesson, in the given order. */
export function lessonStates(orderedLessonIds: string[], progress: ProgressRow[], now: Date): LessonState[] {
  const byLesson = new Map(progress.map((p) => [p.lessonId, p]));
  const upcoming = nextUnlock(orderedLessonIds, progress, now);

  return orderedLessonIds.map((id): LessonState => {
    const row = byLesson.get(id);
    if (row?.completedAt) return { kind: "completed" };
    if (row) return { kind: "unlocked" };
    if (upcoming?.lessonId === id) {
      return upcoming.at.getTime() <= now.getTime()
        ? { kind: "unlocked" }
        : { kind: "scheduled", unlocksAt: upcoming.at };
    }
    return { kind: "locked" };
  });
}

/** True once more than half the video has actually been watched. */
export function isAssignmentVisible(maxWatchedSeconds: number, durationSeconds: number | null): boolean {
  if (!durationSeconds || durationSeconds <= 0) return false;
  return maxWatchedSeconds / durationSeconds > ASSIGNMENT_WATCH_THRESHOLD;
}

/** Extra access days earned when a review takes longer than the 48-hour promise. */
export function reviewBonusDays(submittedAt: Date, reviewedAt: Date): number {
  const late = reviewedAt.getTime() - submittedAt.getTime() - REVIEW_SLA_HOURS * HOUR;
  return late > 0 ? Math.ceil(late / DAY) : 0;
}
