/**
 * TESTING ONLY: stands in for payments (phase 4) and instructor reviews (phase 3).
 * Use on a development database, not with real students.
 *
 *   npm run dev:student -- activate <email> [instrument]   subscription → active
 *   npm run dev:student -- approve  <email> [instrument]   approve the open lesson's assignment
 *   npm run dev:student -- age      <email> <days> [instr] pretend progress happened <days> ago
 *   npm run dev:student -- reset    <email> [instrument]   wipe progress, back to awaiting payment
 *
 * [instrument] is a slug (piano, guitar, …); defaults to the student's first enrollment.
 */
import { neon } from "@neondatabase/serverless";
import { and, asc, eq, isNull, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import { enrollment, instrument, lessonProgress, user } from "../src/lib/db/schema";

const db = drizzle({ client: neon(process.env.DATABASE_URL!) });

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

async function findEnrollment(email: string, instrumentSlug?: string) {
  const rows = await db
    .select({ id: enrollment.id, status: enrollment.status, instrument: instrument.slug })
    .from(enrollment)
    .innerJoin(user, eq(enrollment.userId, user.id))
    .innerJoin(instrument, eq(enrollment.instrumentId, instrument.id))
    .where(eq(user.email, email.trim().toLowerCase()))
    .orderBy(asc(enrollment.createdAt));
  if (rows.length === 0) fail("That user has no enrollments (or doesn't exist).");
  const found = instrumentSlug ? rows.find((r) => r.instrument === instrumentSlug) : rows[0];
  if (!found) fail(`No ${instrumentSlug} enrollment. They have: ${rows.map((r) => r.instrument).join(", ")}`);
  return found;
}

async function main() {
  const [command, email, ...rest] = process.argv.slice(2);
  if (!command || !email) fail("Usage: npm run dev:student -- <activate|approve|age|reset> <email> [...]");

  switch (command) {
    case "activate": {
      const e = await findEnrollment(email, rest[0]);
      await db.update(enrollment).set({ status: "active" }).where(eq(enrollment.id, e.id));
      console.log(`${e.instrument}: subscription marked active. Open the course to unlock lesson 1.`);
      break;
    }
    case "approve": {
      const e = await findEnrollment(email, rest[0]);
      const done = await db
        .update(lessonProgress)
        .set({ completedAt: new Date() })
        .where(and(eq(lessonProgress.enrollmentId, e.id), isNull(lessonProgress.completedAt)))
        .returning({ lessonId: lessonProgress.lessonId });
      console.log(
        done.length
          ? `${e.instrument}: approved ${done.length} open lesson(s). Reload the course to unlock the next one.`
          : `${e.instrument}: no open lesson to approve. Visit the course page first.`,
      );
      break;
    }
    case "age": {
      const days = Number(rest[0]);
      if (!Number.isFinite(days) || days <= 0) fail("Give a positive number of days, e.g. age you@x.com 7");
      const e = await findEnrollment(email, rest[1]);
      const shift = sql.raw(`interval '${Math.round(days * 24)} hours'`);
      await db
        .update(lessonProgress)
        .set({
          unlockedAt: sql`${lessonProgress.unlockedAt} - ${shift}`,
          completedAt: sql`${lessonProgress.completedAt} - ${shift}`,
        })
        .where(eq(lessonProgress.enrollmentId, e.id));
      console.log(`${e.instrument}: moved all progress ${days} day(s) into the past.`);
      break;
    }
    case "reset": {
      const e = await findEnrollment(email, rest[0]);
      await db.delete(lessonProgress).where(eq(lessonProgress.enrollmentId, e.id));
      await db.update(enrollment).set({ status: "pending_payment" }).where(eq(enrollment.id, e.id));
      console.log(`${e.instrument}: progress wiped, back to awaiting payment.`);
      break;
    }
    default:
      fail(`Unknown command "${command}".`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
