/**
 * The admin area lives at /backstage (pages are in src/app/admin; src/proxy.ts rewrites
 * /backstage to them and makes /admin itself a 404). The optional ADMIN_PATH setting can
 * move it somewhere else later without code changes.
 */
const DEFAULT_SLUG = "backstage";

export function adminSlug(): string {
  const raw = (process.env.ADMIN_PATH ?? "").trim().replace(/^\/+|\/+$/g, "");
  return /^[A-Za-z0-9_-]{3,64}$/.test(raw) ? raw : DEFAULT_SLUG;
}

/** Public URL for an admin page: adminHref("/students") -> "/backstage/students". */
export function adminHref(path = ""): string {
  return `/${adminSlug()}${path}`;
}
