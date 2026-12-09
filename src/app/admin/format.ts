/** Admin dates are shown in the academy's time zone (Lagos). */
const ADMIN_TIME_ZONE = "Africa/Lagos";

export function formatAdminDate(d: Date | string, withTime = false) {
  return new Date(d).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    timeZone: ADMIN_TIME_ZONE,
  });
}

/** "15 Mar 2010" from a YYYY-MM-DD date column, without time-zone shifting. */
export function formatBirthDate(isoDate: string) {
  return new Date(`${isoDate}T12:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
