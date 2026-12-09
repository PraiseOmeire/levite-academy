import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";
import { adminSlug } from "@/lib/admin-path";

/** Signed-in student areas: visitors without a session cookie are sent to /login. */
const STUDENT_AREAS = ["/dashboard", "/onboarding", "/enroll", "/subscribe", "/learn", "/billing", "/profile"];

const startsWith = (path: string, prefix: string) => path === prefix || path.startsWith(`${prefix}/`);

/** Shows the normal "page not found" screen (404) without revealing that anything exists here. */
const notFound = (request: NextRequest) =>
  NextResponse.rewrite(new URL("/__not_found", request.url), { status: 404 });

/**
 * Optimistic checks only; real authorization happens on the server
 * (src/lib/auth/session.ts and the admin layout).
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasSession = Boolean(getSessionCookie(request));
  const slug = adminSlug();

  // Admin area: only reachable at /backstage (the admin layout shows a staff-only login
  // to signed-out visitors and sends non-staff home). /admin itself looks like any missing page.
  if (slug !== "admin" && startsWith(pathname, "/admin")) return notFound(request);
  if (startsWith(pathname, `/${slug}`)) {
    if (slug === "admin") return NextResponse.next();
    const internal = new URL(`/admin${pathname.slice(slug.length + 1)}${search}`, request.url);
    return NextResponse.rewrite(internal);
  }

  if (STUDENT_AREAS.some((p) => startsWith(pathname, p)) && !hasSession) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  // Everything except Next.js internals, the auth API and files with an extension.
  matcher: ["/((?!_next/|api/|.*\\.[A-Za-z0-9]+$).*)"],
};
