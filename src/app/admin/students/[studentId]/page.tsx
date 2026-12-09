import { adminHref } from "@/lib/admin-path";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { isOwnerAdminEmail } from "@/lib/auth/admins";
import { requireRole } from "@/lib/auth/session";
import { STATUS_LABELS, getStudentDetail } from "@/lib/data/admin";
import { ROLE_LABELS, assignableRoles, isAdminRole, plannedLessonCount, type Role } from "@/lib/domain/constants";
import { ActionButton } from "../../courses/course-controls";
import { formatAdminDate, formatBirthDate } from "../../format";
import { changeRole, deleteStudent } from "../actions";
import { RoleForm } from "./role-form";

export const metadata = { title: "Student details" };

export default function StudentPage(props: PageProps<"/admin/students/[studentId]">) {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10">
      <Link href={adminHref("/students")} className="text-sm text-zinc-500 hover:underline">
        ← All students
      </Link>
      <Suspense fallback={<p className="mt-6 text-sm text-zinc-500">Loading…</p>}>
        {props.params.then(({ studentId }) => (
          <StudentDetail studentId={studentId} />
        ))}
      </Suspense>
    </main>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-zinc-500">{title}</h2>
      {children}
    </section>
  );
}

function Detail({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="grid grid-cols-[9rem_1fr] gap-3 py-1.5 text-sm">
      <dt className="text-zinc-500">{label}</dt>
      <dd className="break-words">{value || <span className="text-zinc-400">Not provided</span>}</dd>
    </div>
  );
}

async function StudentDetail({ studentId }: { studentId: string }) {
  const me = await requireRole("admin");
  // Better Auth user ids are short random strings; reject anything else outright.
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(studentId)) notFound();
  const detail = await getStudentDetail(studentId);
  if (!detail) notFound();
  const { user, profile, age, enrollments } = detail;

  const isMe = user.id === me.id;
  const iAmSuper = me.role === "super_admin";
  const roleLocked = isMe
    ? "This is your own account, so you can't change its role."
    : user.role === "super_admin" || isOwnerAdminEmail(user.email)
      ? "Super admins can't be changed here (owners are set in ADMIN_EMAILS)."
      : isAdminRole(user.role) && !iAmSuper
        ? "Only a super admin can change an admin's role."
        : undefined;
  const canDelete = iAmSuper && !isMe && user.role === "student";

  return (
    <>
      <div className="mt-3 mb-8 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold">{user.name}</h1>
        <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-medium text-brand-800 dark:bg-brand-950 dark:text-brand-200">
          {ROLE_LABELS[user.role as Role] ?? user.role}
        </span>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Card title="Personal details">
          <dl>
            <Detail label="Full name" value={user.name} />
            <Detail label="Email" value={<a href={`mailto:${user.email}`} className="underline">{user.email}</a>} />
            <Detail label="WhatsApp" value={user.whatsappNumber} />
            <Detail
              label="Date of birth"
              value={profile ? `${formatBirthDate(profile.dateOfBirth)} (${age} years)` : null}
            />
            <Detail label="Country" value={profile?.country} />
            <Detail label="Registered" value={formatAdminDate(user.createdAt, true)} />
          </dl>
          {!profile && (
            <p className="mt-3 text-sm text-amber-700 dark:text-amber-400">
              Hasn&apos;t finished onboarding yet (no profile details).
            </p>
          )}
        </Card>

        <Card title="Next of kin & guardian">
          <dl>
            <Detail label="Next of kin" value={profile?.nextOfKinName} />
            <Detail label="Relationship" value={profile?.nextOfKinRelationship} />
            <Detail label="Phone" value={profile?.nextOfKinPhone} />
            {age !== null && age < 18 && (
              <>
                <Detail label="Guardian email" value={profile?.guardianEmail} />
                <Detail
                  label="Guardian consent"
                  value={profile?.guardianConsentAt ? `Given ${formatAdminDate(profile.guardianConsentAt)}` : "Not given"}
                />
              </>
            )}
          </dl>
        </Card>

        <div className="md:col-span-2">
          <Card title="Courses">
            {enrollments.length === 0 ? (
              <p className="text-sm text-zinc-500">Hasn&apos;t chosen an instrument yet.</p>
            ) : (
              <div className="flex flex-col divide-y divide-zinc-100 dark:divide-zinc-900">
                {enrollments.map((e) => {
                  const total = plannedLessonCount(e.durationMonths);
                  return (
                    <div key={e.id} className="flex flex-wrap items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
                      <div>
                        <p className="font-medium">
                          {e.instrument} · {e.level}
                        </p>
                        <p className="text-sm text-zinc-500">
                          Chosen {formatAdminDate(e.createdAt)}
                          {e.genres.length > 0 && <> · Familiar with: {e.genres.join(", ")}</>}
                        </p>
                        {e.bonusDays > 0 && (
                          <p className="text-sm text-zinc-500">{e.bonusDays} bonus day(s) for late reviews</p>
                        )}
                      </div>
                      <div className="text-right text-sm">
                        <p className="font-medium">{STATUS_LABELS[e.status]}</p>
                        <p className="text-zinc-500">
                          {e.completed} of {total} lessons completed
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>

        <div className="md:col-span-2">
          <Card title="Account type">
            <RoleForm
              action={changeRole.bind(null, user.id)}
              currentRole={user.role}
              options={assignableRoles(me.role)}
              disabledReason={roleLocked}
            />
          </Card>
        </div>

        {canDelete && (
          <div className="md:col-span-2">
            <section className="rounded-2xl border border-red-200 p-5 dark:border-red-900">
              <h2 className="mb-1 text-sm font-semibold tracking-wide text-red-700 uppercase dark:text-red-400">
                Danger zone
              </h2>
              <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">
                Permanently deletes this student&apos;s account, profile, courses and progress. This can&apos;t be undone.
              </p>
              <ActionButton
                action={deleteStudent.bind(null, user.id)}
                label={`Delete ${user.name}`}
                danger
                confirmText={`Permanently delete ${user.name} (${user.email}) and all their data? This can't be undone.`}
              >
                Delete student
              </ActionButton>
            </section>
          </div>
        )}
      </div>
    </>
  );
}
