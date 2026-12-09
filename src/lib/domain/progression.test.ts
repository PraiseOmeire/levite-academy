import { describe, expect, it } from "vitest";
import {
  currentUnlockWindow,
  isAssignmentVisible,
  lessonStates,
  nextUnlock,
  reviewBonusDays,
  type ProgressRow,
} from "./progression";

const DAY = 24 * 60 * 60 * 1000;
const T0 = new Date("2026-12-01T10:00:00Z");
const at = (days: number, hours = 0) => new Date(T0.getTime() + days * DAY + hours * 60 * 60 * 1000);
const lessons = ["L1", "L2", "L3", "L4", "L5", "L6"];

/** Lesson unlocked at `u` days and (optionally) approved at `c` days. */
const row = (lessonId: string, u: number, c?: number): ProgressRow => ({
  lessonId,
  unlockedAt: at(u),
  completedAt: c === undefined ? null : at(c),
});

describe("currentUnlockWindow", () => {
  it("has no running week before any unlock", () => {
    expect(currentUnlockWindow([], T0)).toEqual({ used: 0, endsAt: null });
  });

  it("counts unlocks within 7 days of the first one", () => {
    expect(currentUnlockWindow([at(0), at(2), at(5)], at(6))).toEqual({ used: 3, endsAt: at(7) });
  });

  it("ends exactly 7 days after the first unlock", () => {
    expect(currentUnlockWindow([at(0), at(1), at(2)], at(7))).toEqual({ used: 0, endsAt: null });
  });

  it("starts a new week at the first unlock after the old one ends", () => {
    // Week 1: days 0, 1. Week 2 starts at day 9 (not day 7).
    expect(currentUnlockWindow([at(0), at(1), at(9), at(10)], at(12))).toEqual({ used: 2, endsAt: at(16) });
  });

  it("ignores input order", () => {
    expect(currentUnlockWindow([at(5), at(0), at(2)], at(6))).toEqual({ used: 3, endsAt: at(7) });
  });
});

describe("nextUnlock", () => {
  it("unlocks the first lesson immediately", () => {
    expect(nextUnlock(lessons, [], T0)).toEqual({ lessonId: "L1", at: T0 });
  });

  it("waits while the current lesson's assignment isn't approved", () => {
    expect(nextUnlock(lessons, [row("L1", 0)], at(1))).toBeNull();
  });

  it("unlocks the next lesson right after approval when the week has room", () => {
    expect(nextUnlock(lessons, [row("L1", 0, 1)], at(1))).toEqual({ lessonId: "L2", at: at(1) });
  });

  it("schedules the 4th unlock of a week for when the week ends", () => {
    const progress = [row("L1", 0, 0.5), row("L2", 1, 1.5), row("L3", 2, 3)];
    expect(nextUnlock(lessons, progress, at(3))).toEqual({ lessonId: "L4", at: at(7) });
  });

  it("unlocks immediately once the week has passed", () => {
    const progress = [row("L1", 0, 0.5), row("L2", 1, 1.5), row("L3", 2, 3)];
    expect(nextUnlock(lessons, progress, at(8))).toEqual({ lessonId: "L4", at: at(8) });
  });

  it("returns null when every lesson is unlocked", () => {
    const progress = lessons.map((id, i) => row(id, i * 3, i * 3 + 1));
    expect(nextUnlock(lessons, progress, at(30))).toBeNull();
  });

  it("returns null for a course with no lessons", () => {
    expect(nextUnlock([], [], T0)).toBeNull();
  });
});

describe("lessonStates", () => {
  it("shows the first lesson open and the rest locked for a new student", () => {
    expect(lessonStates(["L1", "L2", "L3"], [], T0).map((s) => s.kind)).toEqual(["unlocked", "locked", "locked"]);
  });

  it("marks approved, current, scheduled and locked lessons", () => {
    const progress = [row("L1", 0, 0.5), row("L2", 1, 1.5), row("L3", 2, 3)];
    expect(lessonStates(lessons, progress, at(3))).toEqual([
      { kind: "completed" },
      { kind: "completed" },
      { kind: "completed" },
      { kind: "scheduled", unlocksAt: at(7) },
      { kind: "locked" },
      { kind: "locked" },
    ]);
  });

  it("keeps an unlocked lesson open while its assignment is pending", () => {
    expect(lessonStates(["L1", "L2"], [row("L1", 0)], at(2)).map((s) => s.kind)).toEqual(["unlocked", "locked"]);
  });
});

describe("isAssignmentVisible", () => {
  it("requires more than half the video", () => {
    expect(isAssignmentVisible(360, 720)).toBe(false);
    expect(isAssignmentVisible(361, 720)).toBe(true);
  });

  it("stays hidden when the video length is unknown", () => {
    expect(isAssignmentVisible(500, null)).toBe(false);
    expect(isAssignmentVisible(500, 0)).toBe(false);
  });
});

describe("reviewBonusDays", () => {
  it("gives nothing for reviews within 48 hours", () => {
    expect(reviewBonusDays(at(0), at(2))).toBe(0);
    expect(reviewBonusDays(at(0), at(1))).toBe(0);
  });

  it("gives a day for each day, or part of a day, past 48 hours", () => {
    expect(reviewBonusDays(at(0), at(2, 1))).toBe(1);
    expect(reviewBonusDays(at(0), at(3))).toBe(1);
    expect(reviewBonusDays(at(0), at(3, 1))).toBe(2);
  });
});
