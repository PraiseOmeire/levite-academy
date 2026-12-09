import Link from "next/link";
import { Logo } from "@/components/logo";
import { ACADEMY_NAME } from "@/lib/domain/constants";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col items-center bg-brand-50/60 px-4 py-12 dark:bg-transparent">
      <Link href="/" className="mb-8" aria-label={`${ACADEMY_NAME} home`}>
        <Logo />
      </Link>
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-ink-900">
        {children}
      </div>
    </div>
  );
}
