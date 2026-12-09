import "server-only";
import { and, asc, count, desc, eq, exists, gte, ilike, inArray, lt, or, sql, type SQL } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/lib/db";

const { user, profile, enrollment, instrument, level, genre, enrollmentGenre, lessonProgress } = schema;

export const PAGE_SIZE = 20;

export const AGE_BANDS = {
  "under-13": { label: "Under 13", min: 0, max: 12 },
  "13-17": { label: "13–17", min: 13, max: 17 },
  "18-25": { label: "18–25", min: 18, max: 25 },
  "26-40": { label: "26–40", min: 26, max: 40 },
  "41-60": { label: "41–60", min: 41, max: 60 },
  "60-plus": { label: "Over 60", min: 61, max: 200 },
} as const;
export type AgeBand = keyof typeof AGE_BANDS;

export const ENROLLMENT_STATUSES = ["pending_payment", "active", "expired", "cancelled"] as const;
export const STATUS_LABELS: Record<(typeof ENROLLMENT_STATUSES)[number], string> = {
  pending_payment: "Awaiting payment",
  active: "Active",
  expired: "Expired",
  cancelled: "Cancelled",
};

/** Filters come straight from the URL, so every field is validated and optional. */
export const studentFiltersSchema = z.object({
  q: z.string().trim().max(100).optional().catch(undefined),
  instrument: z.string().max(40).optional().catch(undefined),
  level: z.string().max(40).optional().catch(undefined),
  status: z.enum(ENROLLMENT_STATUSES).optional().catch(undefined),
  age: z.enum(Object.keys(AGE_BANDS) as [AgeBand, ...AgeBand[]]).optional().catch(undefined),
  country: z.string().max(80).optional().catch(undefined),
  from: z.iso.date().optional().catch(undefined),
  to: z.iso.date().optional().catch(undefined),
  role: z.enum(["student", "instructor", "admin", "all"]).default("student").catch("student"),
  page: z.coerce.number().int().min(1).max(10_000).default(1).catch(1),
});
export type StudentFilters = z.infer<typeof studentFiltersSchema>;

const ageExpr = sql<number>`date_part('year', age(${profile.dateOfBirth}))`;

function whereFor(f: StudentFilters): SQL | undefined {
  const conditions: (SQL | undefined)[] = [];
  if (f.role === "admin") conditions.push(inArray(user.role, ["admin", "super_admin"]));
  else if (f.role !== "all") conditions.push(eq(user.role, f.role));
  if (f.q) {
    const like = `%${f.q.replace(/[%_]/g, "\\$&")}%`;
    conditions.push(or(ilike(user.name, like), ilike(user.email, like), ilike(user.whatsappNumber, like)));
  }
  if (f.country) conditions.push(ilike(profile.country, f.country));
  if (f.age) {
    const band = AGE_BANDS[f.age];
    conditions.push(sql`${ageExpr} between ${band.min} and ${band.max}`);
  }
  if (f.from) conditions.push(gte(user.createdAt, new Date(`${f.from}T00:00:00Z`)));
  if (f.to) {
    const end = new Date(`${f.to}T00:00:00Z`);
    end.setUTCDate(end.getUTCDate() + 1); // inclusive of the whole "to" day
    conditions.push(lt(user.createdAt, end));
  }
  if (f.instrument || f.level || f.status) {
    conditions.push(
      exists(
        db
          .select({ one: sql`1` })
          .from(enrollment)
          .innerJoin(instrument, eq(enrollment.instrumentId, instrument.id))
          .innerJoin(level, eq(enrollment.levelId, level.id))
          .where(
            and(
              eq(enrollment.userId, user.id),
              f.instrument ? eq(instrument.slug, f.instrument) : undefined,
              f.level ? eq(level.slug, f.level) : undefined,
              f.status ? eq(enrollment.status, f.status) : undefined,
            ),
          ),
      ),
    );
  }
  return and(...conditions);
}

/** One page of users matching the filters, newest first, with their enrollments. */
export async function listStudents(f: StudentFilters) {
  const where = whereFor(f);
  const [{ total }] = await db
    .select({ total: count() })
    .from(user)
    .leftJoin(profile, eq(profile.userId, user.id))
    .where(where);

  const rows = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      whatsappNumber: user.whatsappNumber,
      role: user.role,
      createdAt: user.createdAt,
      country: profile.country,
      dateOfBirth: profile.dateOfBirth,
      age: ageExpr,
    })
    .from(user)
    .leftJoin(profile, eq(profile.userId, user.id))
    .where(where)
    .orderBy(desc(user.createdAt))
    .limit(PAGE_SIZE)
    .offset((f.page - 1) * PAGE_SIZE);

  const ids = rows.map((r) => r.id);
  const enrollments = ids.length
    ? await db
        .select({
          userId: enrollment.userId,
          instrument: instrument.name,
          level: level.name,
          status: enrollment.status,
        })
        .from(enrollment)
        .innerJoin(instrument, eq(enrollment.instrumentId, instrument.id))
        .innerJoin(level, eq(enrollment.levelId, level.id))
        .where(inArray(enrollment.userId, ids))
        .orderBy(asc(enrollment.createdAt))
    : [];

  return {
    total,
    pages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    rows: rows.map((r) => ({
      ...r,
      age: r.age === null ? null : Number(r.age),
      enrollments: enrollments.filter((e) => e.userId === r.id),
    })),
  };
}

/** Everyone with staff access (super admins, admins, instructors). */
export async function listStaff() {
  return db
    .select({ id: user.id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt })
    .from(user)
    .where(inArray(user.role, ["super_admin", "admin", "instructor"]))
    .orderBy(sql`case ${user.role} when 'super_admin' then 0 when 'admin' then 1 else 2 end`, asc(user.name));
}

/** Countries students have entered, for the filter dropdown. */
export async function listCountries() {
  const rows = await db
    .selectDistinct({ country: profile.country })
    .from(profile)
    .orderBy(asc(profile.country));
  return rows.map((r) => r.country);
}

/** Everything about one student for the detail page. */
export async function getStudentDetail(userId: string) {
  const [row] = await db
    .select({ user, profile, age: ageExpr })
    .from(user)
    .leftJoin(profile, eq(profile.userId, user.id))
    .where(eq(user.id, userId))
    .limit(1);
  if (!row) return null;

  const enrollments = await db
    .select({
      id: enrollment.id,
      status: enrollment.status,
      createdAt: enrollment.createdAt,
      bonusDays: enrollment.bonusDays,
      instrument: instrument.name,
      level: level.name,
      durationMonths: level.durationMonths,
      completed: sql<number>`(select count(*) from ${lessonProgress} where ${lessonProgress.enrollmentId} = ${enrollment.id} and ${lessonProgress.completedAt} is not null)`.mapWith(Number),
      genres: sql<string[]>`coalesce((select array_agg(${genre.name} order by ${genre.sortOrder}) from ${enrollmentGenre} join ${genre} on ${genre.id} = ${enrollmentGenre.genreId} where ${enrollmentGenre.enrollmentId} = ${enrollment.id}), '{}')`,
    })
    .from(enrollment)
    .innerJoin(instrument, eq(enrollment.instrumentId, instrument.id))
    .innerJoin(level, eq(enrollment.levelId, level.id))
    .where(eq(enrollment.userId, userId))
    .orderBy(asc(enrollment.createdAt));

  // Passwords live in the separate `account` table, so nothing sensitive is selected here.
  return { user: row.user, profile: row.profile, age: row.age === null ? null : Number(row.age), enrollments };
}

/** Headline numbers and registration trends for the admin overview. */
export async function getAdminStats() {
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 86_400_000);
  const monthAgo = new Date(now.getTime() - 30 * 86_400_000);
  const eightWeeksAgo = new Date(now.getTime() - 56 * 86_400_000);
  const twelveMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 11, 1);

  const [[students], [enrollmentTotals], weekly, monthly, byInstrument] = await Promise.all([
    db
      .select({
        total: count(),
        thisWeek: sql<number>`count(*) filter (where ${user.createdAt} >= ${weekAgo})`.mapWith(Number),
        thisMonth: sql<number>`count(*) filter (where ${user.createdAt} >= ${monthAgo})`.mapWith(Number),
      })
      .from(user)
      .where(eq(user.role, "student")),
    db
      .select({
        active: sql<number>`count(*) filter (where ${enrollment.status} = 'active')`.mapWith(Number),
        pending: sql<number>`count(*) filter (where ${enrollment.status} = 'pending_payment')`.mapWith(Number),
        expired: sql<number>`count(*) filter (where ${enrollment.status} = 'expired')`.mapWith(Number),
      })
      .from(enrollment),
    db
      .select({
        period: sql<string>`to_char(date_trunc('week', ${user.createdAt}), 'YYYY-MM-DD')`,
        count: count(),
      })
      .from(user)
      .where(and(eq(user.role, "student"), gte(user.createdAt, eightWeeksAgo)))
      .groupBy(sql`1`)
      .orderBy(sql`1`),
    db
      .select({
        period: sql<string>`to_char(date_trunc('month', ${user.createdAt}), 'YYYY-MM')`,
        count: count(),
      })
      .from(user)
      .where(and(eq(user.role, "student"), gte(user.createdAt, twelveMonthsAgo)))
      .groupBy(sql`1`)
      .orderBy(sql`1`),
    db
      .select({ instrument: instrument.name, count: count(enrollment.id) })
      .from(instrument)
      .leftJoin(enrollment, eq(enrollment.instrumentId, instrument.id))
      .groupBy(instrument.name, instrument.sortOrder)
      .orderBy(asc(instrument.sortOrder)),
  ]);

  return { students, enrollments: enrollmentTotals, weekly, monthly, byInstrument };
}

/** Fills missing weeks/months with zero so charts have a bar for every period. */
export function fillPeriods(
  rows: { period: string; count: number }[],
  kind: "week" | "month",
  howMany: number,
  now = new Date(),
) {
  const map = new Map(rows.map((r) => [r.period, r.count]));
  const out: { period: string; label: string; count: number }[] = [];
  for (let i = howMany - 1; i >= 0; i--) {
    let key: string;
    let label: string;
    if (kind === "month") {
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
      key = d.toISOString().slice(0, 7);
      label = d.toLocaleString("en-GB", { month: "short", timeZone: "UTC" });
    } else {
      // Postgres weeks start on Monday.
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i * 7));
      const day = (d.getUTCDay() + 6) % 7;
      d.setUTCDate(d.getUTCDate() - day);
      key = d.toISOString().slice(0, 10);
      label = d.toLocaleString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
    }
    out.push({ period: key, label, count: map.get(key) ?? 0 });
  }
  return out;
}
