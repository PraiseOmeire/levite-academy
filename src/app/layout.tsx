import type { Metadata } from "next";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ACADEMY_NAME } from "@/lib/domain/constants";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/** Display serif for headings (with italics for accents): classic and musical. */
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: {
    default: ACADEMY_NAME,
    template: `%s | ${ACADEMY_NAME}`,
  },
  description:
    "Online music lessons in piano, guitar, saxophone, trumpet and violin, with instructor feedback on every assignment.",
};

/**
 * Runs before first paint: marks the page so scroll-reveal elements start hidden.
 * Without JavaScript the class is never added and everything simply shows.
 */
const REVEAL_READY = `document.documentElement.classList.add("reveal-ready")`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // The inline script adds a class before React hydrates.
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: REVEAL_READY }} />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
