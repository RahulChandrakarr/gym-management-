"use client";

// Animated building blocks for the public site, built on Motion (motion.dev). Every one of them
// respects the device's reduce-motion setting through MotionRoot (MotionConfig reducedMotion="user").
import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  MotionConfig,
  animate,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { ArrowUpRight, CircleCheck } from "lucide-react";
import { PHOTOS, type PhotoKey } from "./site-data";

export function MotionRoot({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

/** Fades and lifts its content into place the first time it scrolls into view. */
export function Reveal({
  children,
  delay = 0,
  y = 28,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** A heading whose words rise in one after another. Screen readers get the plain sentence. */
export function WordReveal({
  id,
  lines,
  className = "",
  accentClass = "",
}: {
  id?: string;
  lines: { text: string; accent?: boolean }[];
  className?: string;
  accentClass?: string;
}) {
  let i = 0;
  return (
    <h1
      id={id}
      className={className}
      aria-label={lines.map((l) => l.text).join(" ")}
    >
      {lines.map((l) => (
        <span
          key={l.text}
          aria-hidden
          className={`block ${l.accent ? accentClass : ""}`}
        >
          {l.text.split(" ").map((w) => {
            const d = i++ * 0.06;
            return (
              <span
                key={w + d}
                className="inline-block overflow-hidden pb-[0.12em] align-bottom"
              >
                <motion.span
                  className="inline-block"
                  initial={{ y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{
                    duration: 0.8,
                    delay: 0.15 + d,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  {w}&nbsp;
                </motion.span>
              </span>
            );
          })}
        </span>
      ))}
    </h1>
  );
}

/** A number that counts up from zero when it first comes into view. Shows the final value without JavaScript. */
export function CountUp({
  to,
  prefix = "",
  suffix = "",
}: {
  to: number;
  prefix?: string;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!inView || reduce || !ref.current) return;
    const el = ref.current;
    const controls = animate(0, to, {
      duration: 1.6,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) =>
        (el.textContent =
          prefix + Math.round(v).toLocaleString("en-IN") + suffix),
    });
    return () => controls.stop();
  }, [inView, reduce, to, prefix, suffix]);
  return (
    <span ref={ref} className="tabular-nums">
      {prefix + to.toLocaleString("en-IN") + suffix}
    </span>
  );
}

/** Full-bleed background photos that cross-fade with a slow zoom. */
export function HeroSlideshow({
  photos,
  interval = 5500,
}: {
  photos: PhotoKey[];
  interval?: number;
}) {
  const [index, setIndex] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(
      () => setIndex((i) => (i + 1) % photos.length),
      interval,
    );
    return () => clearInterval(t);
  }, [photos.length, interval, reduce]);
  const p = PHOTOS[photos[index]];
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden bg-[#0b0d10]">
      <AnimatePresence initial={false}>
        <motion.div
          key={p.src}
          className="absolute inset-0"
          initial={{ opacity: 0, scale: 1.12 }}
          animate={{ opacity: 1, scale: 1.02 }}
          exit={{ opacity: 0 }}
          transition={{
            opacity: { duration: 1.4 },
            scale: { duration: interval / 1000 + 1.4, ease: "linear" },
          }}
        >
          <Image
            src={p.src}
            alt=""
            fill
            sizes="100vw"
            loading="eager"
            className="object-cover"
          />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/** Moves its content slower than the page as it scrolls past, for depth. */
export function Parallax({
  children,
  offset = 80,
  className = "",
}: {
  children: ReactNode;
  offset?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset]);
  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }} className="h-full">
        {children}
      </motion.div>
    </div>
  );
}

/** A photo that zooms gently as it scrolls through the screen. Fills its parent. */
export function ZoomPhoto({
  name,
  sizes = "100vw",
  className = "",
}: {
  name: PhotoKey;
  sizes?: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [1.18, 1]);
  const p = PHOTOS[name];
  return (
    <div
      ref={ref}
      className={`${className.includes("absolute") ? "" : "relative"} overflow-hidden bg-[var(--surface-2)] ${className}`}
    >
      <motion.div style={{ scale }} className="absolute inset-0">
        <Image
          src={p.src}
          alt={p.alt}
          fill
          sizes={sizes}
          className="object-cover"
        />
      </motion.div>
    </div>
  );
}

export type StoryStep = {
  tab: string;
  title: string;
  text: string;
  points: string[];
  art: ReactNode;
};

/**
 * Scroll storytelling: on wide screens the picture stays pinned while the steps scroll past and the
 * picture changes to match the step in the middle of the screen. On phones each step shows its own picture.
 */
export function StickyStory({
  steps,
  heading,
}: {
  steps: StoryStep[];
  heading: ReactNode;
}) {
  const [active, setActive] = useState(0);
  return (
    <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16 xl:gap-24">
      <div className="hidden lg:block">
        <div className="sticky top-24 flex h-[calc(100svh-8rem)] flex-col justify-center">
          <div className="relative overflow-hidden rounded-[2.5rem] border border-[var(--line)] bg-gradient-to-br from-[var(--warm)] to-[var(--surface)] flex min-h-[560px] flex-col p-10 shadow-2xl shadow-black/5 xl:min-h-[640px] xl:p-16">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#f26b1d]/25 blur-3xl"
            />
            <div className="mb-6 flex items-center gap-2">
              {steps.map((s, i) => (
                <span
                  key={s.tab}
                  className={`h-1.5 rounded-full transition-all duration-500 ${i === active ? "w-10 bg-[#f26b1d]" : "w-4 bg-[var(--tint-2)]"}`}
                />
              ))}
              <span className="ml-auto text-sm font-medium tabular-nums text-[var(--muted)]">
                {String(active + 1).padStart(2, "0")} /{" "}
                {String(steps.length).padStart(2, "0")}
              </span>
            </div>
            <div className="flex flex-1 items-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active}
                  initial={{ opacity: 0, y: 24, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -24, scale: 0.97 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="relative mx-auto w-full max-w-xl lg:[zoom:1.15] xl:[zoom:1.3]"
                >
                  {steps[active].art}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
      <div className="flex flex-col">
        <div className="pb-10 lg:pb-0 lg:pt-6">{heading}</div>
        <ol className="mt-0 flex flex-col gap-6 lg:mt-12 lg:gap-0 lg:border-l lg:border-[var(--line-2)]">
          {steps.map((s, i) => (
            <motion.li
              key={s.tab}
              onViewportEnter={() => setActive(i)}
              viewport={{ amount: 0.55, margin: "-20% 0px -20% 0px" }}
              className="relative flex flex-col justify-center rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 lg:min-h-[50svh] lg:rounded-none lg:border-0 lg:bg-transparent lg:py-10 lg:pl-10 lg:pr-0"
            >
              <span
                aria-hidden
                className={`absolute -left-px top-10 bottom-10 hidden w-0.5 rounded-full transition-colors duration-500 lg:block ${i === active ? "bg-[#f26b1d]" : "bg-transparent"}`}
              />
              <p className="text-sm font-semibold text-[var(--accent-ink)]">
                {String(i + 1).padStart(2, "0")} · {s.tab}
              </p>
              <h3
                className={`mt-3 text-3xl font-semibold tracking-tight transition-opacity duration-500 sm:text-4xl xl:text-5xl ${i === active ? "lg:opacity-100" : "lg:opacity-35"}`}
              >
                {s.title}
              </h3>
              <p className="mt-4 max-w-xl text-lg text-[var(--muted)]">
                {s.text}
              </p>
              <ul className="mt-6 flex flex-col gap-3">
                {s.points.map((p) => (
                  <li
                    key={p}
                    className="flex items-start gap-2 text-[var(--ink-2)]"
                  >
                    <CircleCheck
                      aria-hidden
                      className="mt-0.5 h-5 w-5 shrink-0 text-[var(--good)]"
                    />
                    {p}
                  </li>
                ))}
              </ul>
              <div className="mt-8 lg:hidden">{s.art}</div>
            </motion.li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export type GalleryItem = {
  photo: PhotoKey;
  title: string;
  text: string;
  href: string;
};

function GalleryCard({
  item,
  className = "",
}: {
  item: GalleryItem;
  className?: string;
}) {
  const p = PHOTOS[item.photo];
  return (
    <Link
      href={item.href}
      className={`group relative block shrink-0 overflow-hidden rounded-[2rem] bg-[#0b0d10] ${className}`}
    >
      <Image
        src={p.src}
        alt={p.alt}
        fill
        sizes="(min-width: 1024px) 34vw, 80vw"
        className="object-cover opacity-90 transition-transform duration-700 group-hover:scale-105"
      />
      <span
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent"
      />
      <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 sm:p-8">
        <span>
          <span className="block text-2xl font-semibold text-[#fff] sm:text-3xl">
            {item.title}
          </span>
          <span className="mt-1 block max-w-sm text-sm text-[#fff]/80 sm:text-base">
            {item.text}
          </span>
        </span>
        <span
          aria-hidden
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#fff] text-[#121418] transition-transform group-hover:rotate-45"
        >
          <ArrowUpRight className="h-5 w-5" />
        </span>
      </span>
    </Link>
  );
}

/**
 * On wide screens, scrolling down moves a row of large photo cards sideways while the section stays pinned.
 * On phones (and with reduced motion) it is a row you swipe.
 */
export function HorizontalGallery({
  items,
  heading,
}: {
  items: GalleryItem[];
  heading: ReactNode;
}) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () =>
      setDistance(Math.max(0, el.scrollWidth - window.innerWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);
  const { scrollYProgress } = useScroll({
    target: section,
    offset: ["start start", "end end"],
  });
  const x = useTransform(scrollYProgress, (v) => -v * distance);
  return (
    <>
      <section
        ref={section}
        aria-label="Made for every kind of gym"
        className={`relative hidden lg:block ${reduce ? "!hidden" : ""}`}
        style={{ height: `calc(100svh + ${distance}px)` }}
      >
        <div className="sticky top-16 flex h-[calc(100svh-4rem)] flex-col justify-center gap-10 overflow-hidden">
          <div className="px-12 2xl:px-16">{heading}</div>
          <motion.div
            ref={track}
            style={{ x }}
            className="flex w-max gap-6 px-12 2xl:px-16"
          >
            {items.map((it) => (
              <GalleryCard
                key={it.title}
                item={it}
                className="h-[56svh] w-[34vw] min-w-[420px]"
              />
            ))}
          </motion.div>
        </div>
      </section>
      <section
        aria-label="Made for every kind of gym"
        className={`py-20 lg:hidden ${reduce ? "lg:!block" : ""}`}
      >
        <div className="px-4 sm:px-8">{heading}</div>
        <div
          className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:px-8 [scrollbar-width:none]"
          tabIndex={0}
          role="region"
          aria-label="Gym types"
        >
          {items.map((it) => (
            <GalleryCard
              key={it.title}
              item={it}
              className="aspect-[3/4] w-[80vw] snap-start sm:w-[50vw] lg:w-[30vw]"
            />
          ))}
        </div>
      </section>
    </>
  );
}

/** A card with a soft orange light that follows the pointer. */
export function SpotlightCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
  };
  return (
    <div
      onMouseMove={onMove}
      style={{ "--x": "50%", "--y": "0%" } as CSSProperties}
      className={`group relative overflow-hidden rounded-[2rem] border border-[var(--line)] bg-[var(--surface)] transition-colors hover:border-[#f26b1d]/40 ${className}`}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 [background:radial-gradient(420px_circle_at_var(--x)_var(--y),rgb(242_107_29/0.14),transparent_60%)]"
      />
      <div className="relative h-full">{children}</div>
    </div>
  );
}
