"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * Watches every `.reveal` / `.reveal-line` element and adds `.is-visible` as it
 * scrolls into view (once). Mount once per page layout.
 */
export function RevealObserver() {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>(".reveal, .reveal-line");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}

/**
 * Header that is transparent over the dark hero and turns into a frosted cream bar
 * once you scroll. Children style themselves with `group-data-[scrolled=true]/hdr:`.
 */
export function ScrollHeader({ children }: { children: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header
      data-scrolled={scrolled}
      className="group/hdr fixed inset-x-0 top-0 z-40 transition-all duration-500 data-[scrolled=true]:border-b data-[scrolled=true]:border-cream-200/80 data-[scrolled=true]:bg-cream-50/85 data-[scrolled=true]:shadow-[0_8px_30px_-12px_rgba(10,25,19,0.25)] data-[scrolled=true]:backdrop-blur-xl"
    >
      {children}
    </header>
  );
}
