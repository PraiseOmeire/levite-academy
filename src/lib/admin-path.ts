/**
 * The admin area lives at a secret address set by ADMIN_PATH (e.g. "backstage-x7k2"),
 * so it can't be found by guessing /admin. Internally the pages live in src/app/admin;
 * src/proxy.ts rewrites the secret address to them and makes /admin itself a 404.
 *
 * Without ADMIN_PATH, the area stays at /admin (still a 404 for non-staff).
 */
export function adminSlug(): string {
  const raw = (process.env.ADMIN_PATH ?? "").trim().replace(/^\/+|\/+$/g, "");
  return /^[A-Za-z0-9_-]{3,64}$/.test(raw) ? raw : "admin";
}

/** Public URL for an admin page: adminHref("/students") -> "/<secret>/students". */
export function adminHref(path = ""): string {
  return `/${adminSlug()}${path}`;
}
