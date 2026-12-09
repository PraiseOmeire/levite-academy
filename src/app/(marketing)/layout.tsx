import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/app/(auth)/actions";
import { MenuIcon } from "@/components/icons";
import { Logo } from "@/components/logo";
import { RevealObserver, ScrollHeader } from "@/components/motion";
import { getSession } from "@/lib/auth/session";
import { ACADEMY_NAME, isStaffRole } from "@/lib/domain/constants";
import { adminHref } from "@/lib/admin-path";
import { CONTACT } from "./_content";

const NAV = [
  { href: "/#about", label: "About" },
  { href: "/#instruments", label: "Instruments" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#faq", label: "FAQ" },
];

type Variant = "bar" | "panel";

/** Light text over the hero, dark once scrolled (bar); always dark in the mobile panel. */
const linkTone = {
  bar: "text-cream-50/90 hover:text-white group-data-[scrolled=true]/hdr:text-ink-900 group-data-[scrolled=true]/hdr:hover:text-brand-700",
  panel: "text-ink-900 hover:text-brand-700",
};

const primaryButton =
  "rounded-full bg-accent-300 px-5 py-2.5 text-sm font-semibold text-ink-950 shadow-[0_8px_24px_-10px_rgba(255,200,74,0.8)] transition hover:-translate-y-0.5 hover:bg-accent-200";

/** "Log in / Start learning", or "Log out / dashboard" when signed in. Reads cookies: render in <Suspense>. */
async function HeaderActions({ variant }: { variant: Variant }) {
  const session = await getSession();
  if (!session) return <GuestActions variant={variant} />;
  const staff = isStaffRole(session.user.role);
  return (
    <>
      <form action={logout}>
        <button type="submit" className={`text-sm font-medium transition-colors ${linkTone[variant]}`}>
          Log out
        </button>
      </form>
      <Link href={staff ? adminHref() : "/dashboard"} className={primaryButton}>
        {staff ? "Admin" : "My dashboard"}
      </Link>
    </>
  );
}

function GuestActions({ variant }: { variant: Variant }) {
  return (
    <>
      <Link href="/login" className={`text-sm font-medium transition-colors ${linkTone[variant]}`}>
        Log in
      </Link>
      <Link href="/register" className={primaryButton}>
        Start learning
      </Link>
    </>
  );
}

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col bg-cream-50 text-ink-900">
      <ScrollHeader>
        <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-12 transition-all duration-500 group-data-[scrolled=true]/hdr:h-16">
          <Link href="/" aria-label={`${ACADEMY_NAME} home`}>
            <Logo tone="auto" />
          </Link>
          <nav className="hidden items-center gap-9 text-sm font-medium lg:flex">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className={`group/link relative py-1 transition-colors ${linkTone.bar}`}>
                {n.label}
                <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-accent-300 transition-transform duration-300 group-hover/link:scale-x-100" />
              </Link>
            ))}
          </nav>
          <div className="hidden items-center gap-6 lg:flex">
            <Suspense fallback={<GuestActions variant="bar" />}>
              <HeaderActions variant="bar" />
            </Suspense>
          </div>

          {/* Mobile menu: a native disclosure, works without JavaScript. */}
          <details className="relative lg:hidden">
            <summary className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-full border border-white/25 text-white transition-colors group-data-[scrolled=true]/hdr:border-cream-200 group-data-[scrolled=true]/hdr:text-ink-900">
              <MenuIcon className="h-5 w-5" />
              <span className="sr-only">Menu</span>
            </summary>
            <div className="absolute right-0 mt-3 flex w-64 flex-col gap-1 rounded-3xl border border-cream-200 bg-cream-50 p-4 shadow-2xl">
              {NAV.map((n) => (
                <Link key={n.href} href={n.href} className="rounded-xl px-3 py-2.5 font-medium text-ink-900 hover:bg-cream-100">
                  {n.label}
                </Link>
              ))}
              <div className="mt-3 flex items-center justify-between gap-2 border-t border-cream-200 pt-4">
                <Suspense fallback={<GuestActions variant="panel" />}>
                  <HeaderActions variant="panel" />
                </Suspense>
              </div>
            </div>
          </details>
        </div>
      </ScrollHeader>

      {children}

      <footer className="grain relative overflow-hidden bg-ink-950 text-cream-100/80">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12 pt-20 pb-10">
          <div className="grid gap-12 md:grid-cols-[1.6fr_1fr_1fr]">
            <div>
              <Logo tone="light" />
              <p className="mt-6 max-w-sm font-display text-2xl leading-snug text-cream-50">
                Music lessons for every age, <em className="text-accent-300">guided by real teachers.</em>
              </p>
            </div>
            <div>
              <h3 className="text-xs font-semibold tracking-[0.2em] text-accent-300 uppercase">Explore</h3>
              <ul className="mt-5 flex flex-col gap-3 text-sm">
                {NAV.map((n) => (
                  <li key={n.href}>
                    <Link href={n.href} className="transition-colors hover:text-white">
                      {n.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/login" className="transition-colors hover:text-white">
                    Log in
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-semibold tracking-[0.2em] text-accent-300 uppercase">Contact</h3>
              <ul className="mt-5 flex flex-col gap-3 text-sm">
                <li>
                  <a href={`mailto:${CONTACT.email}`} className="transition-colors hover:text-white">
                    {CONTACT.email}
                  </a>
                </li>
                <li>
                  <a
                    href={`https://wa.me/${CONTACT.whatsapp.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-white"
                  >
                    WhatsApp: {CONTACT.whatsapp}
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-16 h-px bg-gradient-to-r from-transparent via-accent-300/40 to-transparent" />
          <p className="mt-6 text-xs text-cream-100/50">© {ACADEMY_NAME}. All rights reserved.</p>
        </div>
      </footer>

      <RevealObserver />
    </div>
  );
}
