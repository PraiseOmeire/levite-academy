import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import {
  ArrowRightIcon,
  ChartIcon,
  ChatIcon,
  CheckIcon,
  ClockIcon,
  DeviceIcon,
  ShieldIcon,
  UsersIcon,
} from "@/components/icons";
import { LEVELS, LEVEL_SELF_CHECK } from "@/lib/domain/constants";
import { CTA_IMAGE, FAQS, FEATURES, HERO, INSTRUMENTS, STEPS, TESTIMONIALS, WELCOME } from "./_content";

const FEATURE_ICONS = [ChatIcon, ClockIcon, ChartIcon, UsersIcon, DeviceIcon, ShieldIcon];
const ROMAN = ["I", "II", "III", "IV"];

/** Delay helper for staggered animations. */
const d = (seconds: number) => ({ "--d": `${seconds}s` }) as CSSProperties;

function Eyebrow({ children, tone = "dark" }: { children: ReactNode; tone?: "dark" | "light" }) {
  return (
    <p
      className={`flex items-center gap-3 text-xs font-semibold tracking-[0.25em] uppercase ${
        tone === "light" ? "text-accent-300" : "text-brand-700"
      }`}
    >
      <span className={`h-px w-8 ${tone === "light" ? "bg-accent-300" : "bg-brand-600"}`} />
      {children}
    </p>
  );
}

const sectionTitle = "font-display text-4xl leading-tight font-medium tracking-tight sm:text-5xl";

export default function HomePage() {
  const instrumentNames = INSTRUMENTS.map((i) => i.name);

  return (
    <main className="flex-1">
      {/* =============================== HERO =============================== */}
      <section className="grain relative isolate overflow-hidden bg-ink-950 text-cream-50">
        {/* Light: a warm spotlight and a cool glow */}
        <div className="absolute -top-40 right-[-10%] -z-10 h-[38rem] w-[38rem] rounded-full bg-accent-400/15 blur-[120px]" />
        <div className="absolute bottom-[-20%] left-[-10%] -z-10 h-[32rem] w-[32rem] rounded-full bg-brand-500/20 blur-[120px]" />
        {/* Stave lines drawing themselves across */}
        <svg
          className="pointer-events-none absolute inset-x-0 top-1/3 -z-10 h-56 w-full text-cream-50/10"
          viewBox="0 0 100 40"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {[0, 7, 14, 21, 28].map((y, i) => (
            <path
              key={y}
              d={`M0 ${y + 5} C 30 ${y - 2}, 70 ${y + 12}, 100 ${y + 4}`}
              pathLength={1}
              className="draw-line"
              style={d(0.3 + i * 0.15)}
              stroke="currentColor"
              strokeWidth="0.18"
              fill="none"
            />
          ))}
        </svg>

        <div className="mx-auto grid min-h-[100svh] w-full max-w-7xl items-center gap-14 px-5 sm:px-8 lg:px-12 pt-32 pb-20 lg:grid-cols-[1.1fr_0.9fr] lg:pt-28">
          <div>
            <div className="enter" style={d(0.1)}>
              <Eyebrow tone="light">{HERO.eyebrow}</Eyebrow>
            </div>
            <h1
              className="enter mt-7 font-display text-5xl leading-[1.02] font-medium tracking-tight sm:text-6xl lg:text-7xl"
              style={d(0.25)}
            >
              Learn to play music, <em className="font-normal text-accent-300">one lesson at a time.</em>
            </h1>
            <p className="enter mt-7 max-w-xl text-lg leading-relaxed text-cream-100/75" style={d(0.4)}>
              {HERO.body}
            </p>
            <div className="enter mt-10 flex flex-wrap items-center gap-4" style={d(0.55)}>
              <Link
                href="/register"
                className="group inline-flex items-center gap-3 rounded-full bg-accent-300 py-3.5 pr-3.5 pl-7 font-semibold text-ink-950 shadow-[0_12px_40px_-12px_rgba(255,200,74,0.7)] transition hover:-translate-y-0.5 hover:bg-accent-200"
              >
                Begin your journey
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink-950 text-accent-300 transition-transform duration-300 group-hover:translate-x-1">
                  <ArrowRightIcon className="h-4 w-4" />
                </span>
              </Link>
              <Link
                href="#instruments"
                className="rounded-full border border-cream-50/25 px-7 py-3.5 font-semibold text-cream-50 transition hover:border-cream-50/60 hover:bg-white/5"
              >
                Explore instruments
              </Link>
            </div>
            <ul className="enter mt-12 flex flex-wrap gap-x-8 gap-y-3 text-sm text-cream-100/70" style={d(0.7)}>
              {["From first note to encore", "Practise, play, perform", "Every age welcome"].map((t) => (
                <li key={t} className="flex items-center gap-2.5">
                  <span className="h-1.5 w-1.5 rotate-45 bg-accent-300" />
                  {t}
                </li>
              ))}
            </ul>
          </div>

          {/* Arched portrait with a gold outline, floating cards and gentle parallax */}
          <div className="enter relative mx-auto w-full max-w-md lg:max-w-none" style={d(0.35)}>
            <div className="parallax-slow relative">
              <div className="absolute inset-0 translate-x-5 translate-y-5 rounded-t-[999px] rounded-b-[2rem] border border-accent-300/50" />
              <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[2rem] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)]">
                <Image
                  src={HERO.image.src}
                  alt={HERO.image.alt}
                  fill
                  priority
                  sizes="(min-width: 1024px) 40vw, 90vw"
                  className="object-cover object-[60%_center]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950/50 via-transparent to-transparent" />
              </div>
            </div>
            <div className="animate-float absolute bottom-14 left-0 w-64 rounded-2xl border border-white/15 bg-ink-950/60 p-4 shadow-2xl backdrop-blur-xl sm:-left-10">
              <p className="flex items-center gap-2 text-sm font-semibold text-brand-300">
                <CheckIcon className="h-4 w-4" /> Assignment approved
              </p>
              <p className="mt-1.5 font-display text-[0.95rem] text-cream-50 italic">
                &ldquo;Lovely timing in bar 4. On to the next lesson!&rdquo;
              </p>
            </div>
            <div
              className="animate-float absolute top-16 right-0 rounded-2xl border border-white/15 bg-ink-950/60 px-5 py-4 shadow-2xl backdrop-blur-xl sm:-right-6"
              style={{ animationDelay: "-3.5s" }}
            >
              <p className="text-xs tracking-wider text-cream-100/60 uppercase">Your progress</p>
              <p className="mt-1 font-display text-lg text-cream-50">Lesson 14 of 36</p>
              <div className="mt-2.5 h-1 w-36 rounded-full bg-white/10">
                <div className="h-1 w-[39%] rounded-full bg-accent-300" />
              </div>
            </div>
          </div>
        </div>

        {/* Scroll cue */}
        <a
          href="#about"
          className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[0.65rem] tracking-[0.3em] text-cream-100/50 uppercase transition-colors hover:text-cream-50 lg:flex"
        >
          Scroll
          <span className="relative h-10 w-px overflow-hidden bg-cream-50/20">
            <span className="animate-float absolute inset-x-0 top-0 h-4 bg-accent-300" />
          </span>
        </a>
      </section>

      {/* ============================== MARQUEE ============================= */}
      <section className="overflow-hidden border-y border-ink-900 bg-brand-900 py-6 text-cream-50" aria-label="Instruments we teach">
        <div className="group flex w-max">
          {[0, 1].map((copy) => (
            <ul
              key={copy}
              aria-hidden={copy === 1}
              className="animate-marquee flex shrink-0 items-center group-hover:[animation-play-state:paused]"
            >
              {[...instrumentNames, ...instrumentNames].map((name, i) => (
                <li key={`${copy}-${i}`} className="flex items-center">
                  <span className="px-8 font-display text-3xl italic sm:text-4xl">{name}</span>
                  <span className="text-accent-300">✦</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </section>

      {/* =============================== ABOUT ============================== */}
      <section id="about" className="scroll-mt-16 py-28 lg:py-36">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-16 px-5 sm:px-8 lg:px-12 lg:grid-cols-2 lg:gap-24">
          <div className="relative mx-auto w-full max-w-lg pb-10">
            <div className="reveal relative aspect-[4/5] w-[78%] overflow-hidden rounded-t-[999px] rounded-b-3xl" data-reveal="left">
              <Image
                src={WELCOME.images[0].src}
                alt={WELCOME.images[0].alt}
                fill
                sizes="(min-width: 1024px) 30vw, 70vw"
                className="object-cover transition-transform duration-[1.5s] ease-out hover:scale-105"
              />
            </div>
            <div
              className="reveal absolute right-0 bottom-0 aspect-square w-[52%] overflow-hidden rounded-3xl border-8 border-cream-50 shadow-2xl"
              data-reveal="scale"
              style={d(0.25)}
            >
              <Image
                src={WELCOME.images[1].src}
                alt={WELCOME.images[1].alt}
                fill
                sizes="(min-width: 1024px) 20vw, 45vw"
                className="object-cover transition-transform duration-[1.5s] ease-out hover:scale-105"
              />
            </div>
            {/* Rotating seal */}
            <div className="absolute top-6 right-2 h-28 w-28 sm:right-6" aria-hidden="true">
              <svg viewBox="0 0 100 100" className="animate-spin-slow h-full w-full text-brand-800">
                <defs>
                  <path id="seal" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
                </defs>
                <text className="fill-current text-[10.5px] font-semibold tracking-[0.32em] uppercase">
                  <textPath href="#seal">City Levite • Music Academy •</textPath>
                </text>
              </svg>
              <span className="absolute inset-0 m-auto flex h-11 w-11 items-center justify-center rounded-full bg-accent-300 font-display text-xl text-ink-950">
                ♪
              </span>
            </div>
          </div>

          <div>
            <div className="reveal">
              <Eyebrow>Our story</Eyebrow>
            </div>
            <h2 className={`reveal mt-6 ${sectionTitle}`} style={d(0.1)}>
              Welcome to <em className="text-brand-700">City Levite</em> Music Academy
            </h2>
            {WELCOME.body.map((p, i) => (
              <p key={p.slice(0, 16)} className="reveal mt-6 text-lg leading-relaxed text-ink-900/70" style={d(0.2 + i * 0.1)}>
                {p}
              </p>
            ))}
            <ul className="mt-10 divide-y divide-cream-200 border-y border-cream-200">
              {WELCOME.pillars.map((p, i) => (
                <li key={p.title} className="reveal group flex items-baseline gap-6 py-5" style={d(0.3 + i * 0.12)}>
                  <span className="font-display text-2xl text-accent-500 italic">0{i + 1}</span>
                  <div>
                    <h3 className="font-display text-xl font-medium transition-colors group-hover:text-brand-700">{p.title}</h3>
                    <p className="mt-1 text-ink-900/65">{p.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ============================ INSTRUMENTS =========================== */}
      <section id="instruments" className="scroll-mt-16 bg-cream-100 py-28 lg:py-36">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <div className="reveal">
                <Eyebrow>Instruments</Eyebrow>
              </div>
              <h2 className={`reveal mt-6 ${sectionTitle}`} style={d(0.1)}>
                Choose the sound <em className="text-brand-700">you love.</em>
              </h2>
            </div>
            <p className="reveal max-w-sm text-ink-900/65" style={d(0.2)}>
              Five instruments, each with a beginner, intermediate and expert path.
            </p>
          </div>

          {/* Swipeable row on phones, a grid on larger screens */}
          <div className="-mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0 lg:pb-0">
            {INSTRUMENTS.map((inst, i) => (
              <Link
                key={inst.slug}
                href="/register"
                className="reveal group relative aspect-[3/4.4] w-[72%] shrink-0 snap-center overflow-hidden rounded-[1.75rem] bg-ink-950 sm:w-[45%] lg:w-auto"
                style={d(i * 0.1)}
              >
                <Image
                  src={inst.image.src}
                  alt={inst.image.alt}
                  fill
                  sizes="(min-width: 1024px) 20vw, 70vw"
                  className="object-cover transition duration-[1.2s] ease-out group-hover:scale-110 group-hover:opacity-75"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/20 to-transparent" />
                <span className="absolute top-4 right-4 flex h-10 w-10 -rotate-45 items-center justify-center rounded-full bg-accent-300 text-ink-950 opacity-0 transition duration-500 group-hover:rotate-0 group-hover:opacity-100">
                  <ArrowRightIcon className="h-4 w-4" />
                </span>
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <span className="text-xs tracking-[0.25em] text-accent-300 uppercase">0{i + 1}</span>
                  <h3 className="mt-1 font-display text-3xl text-cream-50">{inst.name}</h3>
                  <p className="grid grid-rows-[0fr] text-sm text-cream-100/80 transition-all duration-500 group-hover:mt-2 group-hover:grid-rows-[1fr]">
                    <span className="overflow-hidden">{inst.blurb}</span>
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ============================ HOW IT WORKS ========================== */}
      <section id="how-it-works" className="grain relative scroll-mt-16 overflow-hidden bg-ink-950 py-28 text-cream-50 lg:py-36">
        <div className="absolute top-0 left-1/2 h-96 w-[48rem] -translate-x-1/2 rounded-full bg-brand-600/20 blur-[120px]" />
        <div className="relative mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-2xl text-center">
            <div className="reveal flex justify-center">
              <Eyebrow tone="light">How it works</Eyebrow>
            </div>
            <h2 className={`reveal mt-6 ${sectionTitle}`} style={d(0.1)}>
              A simple path, with a <em className="text-accent-300">teacher beside you.</em>
            </h2>
          </div>

          <div className="relative mt-20">
            <div className="reveal-line absolute top-7 right-[12%] left-[12%] hidden h-px bg-gradient-to-r from-accent-300/0 via-accent-300/60 to-accent-300/0 md:block" />
            <ol className="grid gap-12 md:grid-cols-4 md:gap-8">
              {STEPS.map((s, i) => (
                <li key={s.title} className="reveal group text-center" style={d(0.15 + i * 0.15)}>
                  <span className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-accent-300/50 bg-ink-950 font-display text-xl text-accent-300 italic transition duration-500 group-hover:bg-accent-300 group-hover:text-ink-950">
                    {ROMAN[i]}
                  </span>
                  <h3 className="mt-6 font-display text-2xl">{s.title}</h3>
                  <p className="mx-auto mt-3 max-w-xs text-cream-100/65">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* =============================== LEVELS ============================= */}
      <section className="py-28 lg:py-36">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-2xl text-center">
            <div className="reveal flex justify-center">
              <Eyebrow>Levels</Eyebrow>
            </div>
            <h2 className={`reveal mt-6 ${sectionTitle}`} style={d(0.1)}>
              Start where you are, <em className="text-brand-700">grow from there.</em>
            </h2>
          </div>
          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {LEVELS.map((l, i) => (
              <Link
                key={l.slug}
                href="/register"
                className="reveal group relative flex min-h-80 flex-col overflow-hidden rounded-[1.75rem] border border-cream-200 bg-white p-8 transition-all duration-500 hover:-translate-y-2 hover:border-transparent hover:bg-brand-900 hover:shadow-[0_30px_60px_-25px_rgba(10,25,19,0.6)]"
                style={d(i * 0.12)}
              >
                <span
                  className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-accent-300/0 blur-3xl transition duration-700 group-hover:bg-accent-300/25"
                  aria-hidden="true"
                />
                <span className="flex items-end gap-1.5" aria-hidden="true">
                  {[0, 1, 2].map((bar) => (
                    <span
                      key={bar}
                      className={`w-2 rounded-full transition-colors duration-500 ${
                        bar <= i ? "bg-accent-500 group-hover:bg-accent-300" : "bg-cream-200 group-hover:bg-white/20"
                      }`}
                      style={{ height: `${12 + bar * 8}px` }}
                    />
                  ))}
                </span>
                <h3 className="mt-8 font-display text-3xl transition-colors duration-500 group-hover:text-cream-50">{l.name}</h3>
                <p className="mt-4 flex-1 leading-relaxed text-ink-900/65 transition-colors duration-500 group-hover:text-cream-100/75">
                  {LEVEL_SELF_CHECK[l.slug]}
                </p>
                <span className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 transition-colors duration-500 group-hover:text-accent-300">
                  Start as {l.name.toLowerCase()}
                  <ArrowRightIcon className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ============================== FEATURES ============================ */}
      <section className="bg-cream-100 py-28 lg:py-36">
        <div className="mx-auto grid w-full max-w-7xl gap-16 px-5 sm:px-8 lg:px-12 lg:grid-cols-[0.9fr_1.1fr]">
          {/* Sticky heading while the list scrolls past */}
          <div className="lg:sticky lg:top-32 lg:self-start">
            <div className="reveal">
              <Eyebrow>Why City Levite</Eyebrow>
            </div>
            <h2 className={`reveal mt-6 ${sectionTitle}`} style={d(0.1)}>
              Everything you need to <em className="text-brand-700">keep improving.</em>
            </h2>
            <p className="reveal mt-6 max-w-md text-lg text-ink-900/65" style={d(0.2)}>
              Thoughtful lessons, real feedback and a pace that leaves room to practise, so progress feels natural.
            </p>
            <Link
              href="/register"
              className="reveal group mt-10 inline-flex items-center gap-3 rounded-full bg-brand-800 py-3.5 pr-3.5 pl-7 font-semibold text-cream-50 transition hover:bg-brand-900"
              style={d(0.3)}
            >
              Start learning
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-300 text-ink-950 transition-transform duration-300 group-hover:translate-x-1">
                <ArrowRightIcon className="h-4 w-4" />
              </span>
            </Link>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {FEATURES.map((f, i) => {
              const FeatureIcon = FEATURE_ICONS[i];
              return (
                <li
                  key={f.title}
                  className="reveal group rounded-3xl border border-cream-200 bg-cream-50 p-7 transition-all duration-500 hover:-translate-y-1 hover:border-brand-600/30 hover:bg-white hover:shadow-[0_24px_50px_-28px_rgba(10,25,19,0.45)]"
                  style={d((i % 2) * 0.12)}
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-brand-600/25 text-brand-700 transition duration-500 group-hover:border-transparent group-hover:bg-brand-800 group-hover:text-accent-300">
                    <FeatureIcon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-6 font-display text-xl">{f.title}</h3>
                  <p className="mt-2 leading-relaxed text-ink-900/65">{f.text}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ============================ TESTIMONIALS ========================== */}
      <section className="grain relative overflow-hidden bg-brand-950 py-28 text-cream-50 lg:py-36">
        <div className="absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-accent-400/10 blur-[110px]" />
        <div className="relative mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-2xl text-center">
            <div className="reveal flex justify-center">
              <Eyebrow tone="light">Testimonials</Eyebrow>
            </div>
            <h2 className={`reveal mt-6 ${sectionTitle}`} style={d(0.1)}>
              Words from our <em className="text-accent-300">community.</em>
            </h2>
          </div>
          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t, i) => (
              <figure
                key={t.name}
                className="reveal group flex flex-col rounded-[1.75rem] border border-white/10 bg-white/[0.04] p-8 backdrop-blur transition-all duration-500 hover:-translate-y-1.5 hover:border-accent-300/40 hover:bg-white/[0.07]"
                style={d(i * 0.15)}
              >
                <span className="font-display text-7xl leading-none text-accent-300/80" aria-hidden="true">
                  &ldquo;
                </span>
                <blockquote className="-mt-4 flex-1 font-display text-xl leading-relaxed text-cream-50/90 italic">
                  {t.quote}
                </blockquote>
                <figcaption className="mt-8 flex items-center gap-4 border-t border-white/10 pt-6">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-300 font-display text-lg text-ink-950">
                    {t.name.replace(/^Mr\.?\s*/, "").slice(0, 1)}
                  </span>
                  <span>
                    <span className="block font-semibold">{t.name}</span>
                    <span className="block text-sm text-cream-100/60">{t.detail}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ================================ FAQ =============================== */}
      <section id="faq" className="faq scroll-mt-16 py-28 lg:py-36">
        <div className="mx-auto grid w-full max-w-7xl gap-14 px-5 sm:px-8 lg:px-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <div className="reveal">
              <Eyebrow>FAQ</Eyebrow>
            </div>
            <h2 className={`reveal mt-6 ${sectionTitle}`} style={d(0.1)}>
              Questions, <em className="text-brand-700">answered.</em>
            </h2>
            <p className="reveal mt-6 max-w-sm text-ink-900/65" style={d(0.2)}>
              Can&apos;t find what you&apos;re looking for? Reach us by email or WhatsApp. Details are below.
            </p>
          </div>
          <div className="divide-y divide-cream-200 border-y border-cream-200">
            {FAQS.map((f, i) => (
              <details key={f.q} className="reveal group py-2" style={d(i * 0.08)}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-display text-xl transition-colors hover:text-brand-700">
                  {f.q}
                  <span
                    className="flex h-9 w-9 flex-none items-center justify-center rounded-full border border-cream-200 text-brand-700 transition duration-500 group-open:rotate-45 group-open:border-transparent group-open:bg-brand-800 group-open:text-accent-300"
                    aria-hidden="true"
                  >
                    +
                  </span>
                </summary>
                <p className="max-w-2xl pb-6 leading-relaxed text-ink-900/65">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ================================ CTA =============================== */}
      <section className="px-5 pb-28 sm:px-8 lg:px-12">
        <div className="reveal relative mx-auto max-w-7xl overflow-hidden rounded-[2.5rem]" data-reveal="scale">
          <Image src={CTA_IMAGE.src} alt={CTA_IMAGE.alt} fill sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink-950/95 via-brand-950/85 to-brand-900/60" />
          <div className="relative px-8 py-24 text-cream-50 sm:px-16 lg:py-32">
            <Eyebrow tone="light">Begin today</Eyebrow>
            <h2 className="mt-6 max-w-2xl font-display text-4xl leading-tight font-medium tracking-tight sm:text-6xl">
              Your first note <em className="text-accent-300">is waiting.</em>
            </h2>
            <p className="mt-6 max-w-lg text-lg text-cream-100/75">
              Create your free account in a minute, choose your instrument and start learning.
            </p>
            <Link
              href="/register"
              className="group mt-10 inline-flex items-center gap-3 rounded-full bg-accent-300 py-3.5 pr-3.5 pl-7 font-semibold text-ink-950 transition hover:-translate-y-0.5 hover:bg-accent-200"
            >
              Start learning
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink-950 text-accent-300 transition-transform duration-300 group-hover:translate-x-1">
                <ArrowRightIcon className="h-4 w-4" />
              </span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
