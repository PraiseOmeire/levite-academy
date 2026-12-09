"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * Formats a date in the viewer's own time zone. The server doesn't know the student's
 * time zone, so it renders a neutral fallback and the browser fills in the exact time.
 */
export function LocalDate({ iso, fallback = "soon" }: { iso: string; fallback?: string }) {
  const text = useSyncExternalStore(
    subscribe,
    () =>
      new Date(iso).toLocaleString(undefined, {
        weekday: "short",
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
      }),
    () => fallback,
  );
  return <time dateTime={iso}>{text}</time>;
}
