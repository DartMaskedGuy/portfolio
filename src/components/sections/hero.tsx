"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { ArrowDown, ArrowUpRight, Download } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { heroStats, roles, site } from "@/content/site";
import { EASE } from "@/lib/utils";
import { useIntroDone } from "@/components/providers/intro";
import { useSmoothScroll } from "@/components/providers/smooth-scroll";
import { Counter, Magnetic } from "@/components/ui/motion-primitives";
import { LivePhoneMockup } from "@/components/phone/live-phone-mockup";
import { games } from "@/components/phone/games";
import type { GameMeta } from "@/components/phone/types";

export function Hero() {
  const ready = useIntroDone();
  const { scrollTo } = useSmoothScroll();
  const sectionRef = useRef<HTMLElement>(null);

  // Scroll-out parallax
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "24%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const stageY = useTransform(scrollYProgress, [0, 1], ["0%", "-14%"]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.2]);

  // Gentle 3D tilt — flattens while the pointer is over the phone so taps land precisely.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-9, 9]), { stiffness: 110, damping: 18 });
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [7, -7]), { stiffness: 110, damping: 18 });

  // The stage glow follows the active demo app.
  const [accent, setAccent] = useState(games[0].accent);
  const onGameChange = useCallback((g: GameMeta) => setAccent(g.accent), []);

  // Rotating role
  const [roleIndex, setRoleIndex] = useState(0);
  useEffect(() => {
    if (!ready) return;
    const id = window.setInterval(() => setRoleIndex((i) => (i + 1) % roles.length), 2600);
    return () => window.clearInterval(id);
  }, [ready]);

  const nameLines = [site.firstName, site.lastName];
  const show = (delay: number) => ({
    initial: { opacity: 0, y: 24 },
    animate: ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 },
    transition: { duration: 1, ease: EASE, delay },
  });

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative isolate flex min-h-svh items-center overflow-hidden pb-20 pt-28 md:pt-32"
      onPointerMove={(e) => {
        if ((e.target as Element).closest("[data-phone]")) {
          px.set(0);
          py.set(0);
          return;
        }
        const r = e.currentTarget.getBoundingClientRect();
        px.set((e.clientX - r.left) / r.width - 0.5);
        py.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => {
        px.set(0);
        py.set(0);
      }}
    >
      {/* Backdrop */}
      <motion.div aria-hidden className="absolute inset-0 -z-10" style={{ scale: bgScale }}>
        <div className="grid-lines absolute inset-0" />
        <div className="aurora aurora-a left-[-10%] top-[-10%] h-[55vmax] w-[55vmax] bg-[radial-gradient(circle,rgba(15,122,214,0.45),transparent_60%)]" />
        <div className="aurora aurora-b bottom-[-25%] right-[-15%] h-[50vmax] w-[50vmax] bg-[radial-gradient(circle,rgba(84,197,248,0.28),transparent_60%)]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-bg" />
      </motion.div>

      <div className="container-x grid w-full items-center gap-20 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
        {/* ── Copy ── */}
        <motion.div style={{ y: contentY, opacity: contentOpacity }}>
          <motion.div
            {...show(0.1)}
            className="mb-8 inline-flex items-center gap-2.5 rounded-full border border-line-strong bg-[var(--glass)] py-1.5 pl-2.5 pr-4 text-xs text-fg-muted backdrop-blur-md"
          >
            <span className="pulse-dot size-2 rounded-full bg-success" />
            Available for new opportunities
            <span className="text-fg-subtle">·</span>
            <span>{site.location}</span>
          </motion.div>

          <h1 className="text-[clamp(2.5rem,6vw,5.25rem)] font-semibold leading-[0.94] tracking-[-0.04em]">
            <span className="sr-only">
              {site.name} — {site.role}
            </span>
            {nameLines.map((line, li) => (
              <span key={line} aria-hidden className="block overflow-hidden pb-[0.06em]">
                <span className="flex">
                  {line.split("").map((ch, i) => (
                    <motion.span
                      key={i}
                      className={li === 1 ? "inline-block text-gradient" : "inline-block"}
                      initial={{ y: "105%" }}
                      animate={ready ? { y: "0%" } : { y: "105%" }}
                      transition={{ duration: 1.1, ease: EASE, delay: 0.05 + li * 0.12 + i * 0.035 }}
                    >
                      {ch}
                    </motion.span>
                  ))}
                </span>
              </span>
            ))}
          </h1>

          {/* Rotating role */}
          <motion.div {...show(0.5)} className="mt-5 flex items-center gap-3 text-xl md:text-2xl">
            <span className="h-px w-8 bg-fg-subtle md:w-12" />
            <span className="relative inline-flex h-[1.3em] flex-1 overflow-x-visible overflow-y-clip font-serif text-[1.15em] italic text-accent">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={roleIndex}
                  className="absolute left-0 whitespace-nowrap"
                  initial={{ y: "100%", opacity: 0, filter: "blur(6px)" }}
                  animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
                  exit={{ y: "-100%", opacity: 0, filter: "blur(6px)" }}
                  transition={{ duration: 0.7, ease: EASE }}
                >
                  {roles[roleIndex]}
                </motion.span>
              </AnimatePresence>
            </span>
          </motion.div>

          <motion.p
            {...show(0.65)}
            className="mt-8 max-w-xl text-balance text-2xl font-medium leading-snug tracking-tight md:text-[1.75rem]"
          >
            I build mobile apps where <span className="font-serif text-[1.08em] font-normal italic text-accent">timing</span>{" "}
            is the product.
          </motion.p>

          <motion.p {...show(0.75)} className="mt-4 max-w-xl text-pretty text-base leading-relaxed text-fg-muted md:text-lg">
            Four years shipping production Flutter apps across fintech, logistics, e-commerce and live
            entertainment — live game shows, payment rails and courier dispatch that stay in sync on every device.
          </motion.p>

          {/* CTAs */}
          <motion.div {...show(0.85)} className="mt-10 flex flex-wrap items-center gap-3">
            <Magnetic>
              <a
                href="#work"
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo("#work");
                }}
                className="group relative flex items-center gap-2 overflow-hidden rounded-full bg-accent px-6 py-3.5 text-sm font-semibold text-accent-ink"
              >
                <span className="absolute inset-0 -translate-x-full bg-fg transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0" />
                <span className="relative transition-colors duration-500 group-hover:text-bg">View selected work</span>
                <ArrowUpRight className="relative size-4 transition-all duration-500 group-hover:rotate-45 group-hover:text-bg" />
              </a>
            </Magnetic>
            <Magnetic>
              <a
                href={site.resume}
                download
                className="group flex items-center gap-2 rounded-full border border-line-strong bg-[var(--glass)] px-6 py-3.5 text-sm font-medium backdrop-blur-md transition-colors hover:border-fg/40 hover:bg-[var(--glass-strong)]"
              >
                <Download className="size-4 transition-transform duration-300 group-hover:translate-y-0.5" />
                Download résumé
              </a>
            </Magnetic>
          </motion.div>

          {/* Stats */}
          <motion.dl {...show(1)} className="mt-14 grid max-w-lg grid-cols-3 divide-x divide-line border-t border-line pt-6">
            {heroStats.map((s) => (
              <div key={s.label} className="flex flex-col-reverse px-4 first:pl-0">
                <dt className="mt-1 text-xs leading-snug text-fg-subtle">{s.label}</dt>
                <dd className="text-3xl font-semibold tracking-tight md:text-4xl">
                  <Counter value={s.value} suffix={s.suffix} />
                </dd>
              </div>
            ))}
          </motion.dl>
        </motion.div>

        {/* ── Device stage ── */}
        <motion.div
          className="relative mx-auto w-full max-w-[420px]"
          style={{ y: stageY }}
          initial={{ opacity: 0, y: 80, scale: 0.94 }}
          animate={ready ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 80, scale: 0.94 }}
          transition={{ duration: 1.4, ease: EASE, delay: 0.35 }}
        >
          {/* Stage label */}
          <div className="mb-8 flex items-center justify-center gap-3 font-mono text-[10px] uppercase tracking-[0.25em] text-fg-subtle">
            <span className="h-px w-8 bg-line-strong" />
            <span className="flex items-center gap-2">
              <span className="pulse-dot size-1.5 rounded-full" style={{ backgroundColor: accent }} />
              Live demo · {games.length} apps
            </span>
            <span className="h-px w-8 bg-line-strong" />
          </div>

          {/* Glow + orbit rings behind the device, tinted by the active app */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-10 -z-10 flex justify-center">
            <motion.div
              className="aspect-square w-[115%] rounded-full blur-[90px]"
              animate={{ backgroundColor: accent, opacity: 0.28 }}
              transition={{ duration: 1.2, ease: EASE }}
            />
          </div>
          <div aria-hidden className="pointer-events-none absolute left-1/2 top-[44%] -z-10 -translate-x-1/2 -translate-y-1/2">
            <motion.div
              className="size-[min(92vw,460px)] rounded-full border border-dashed border-line-strong"
              animate={{ rotate: 360 }}
              transition={{ duration: 90, repeat: Infinity, ease: "linear" }}
            />
            <div className="absolute inset-[14%] rounded-full border border-line" />
          </div>

          <div style={{ perspective: 1400 }}>
            <motion.div style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}>
              <LivePhoneMockup className="mx-auto w-[min(74vw,292px)]" onGameChange={onGameChange} />
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Scroll cue */}
      <motion.button
        type="button"
        onClick={() => scrollTo("#about")}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.3em] text-fg-subtle transition-colors hover:text-fg lg:flex"
        initial={{ opacity: 0 }}
        animate={{ opacity: ready ? 1 : 0 }}
        transition={{ delay: 1.6, duration: 1 }}
        aria-label="Scroll to About"
      >
        Scroll
        <span className="relative h-10 w-px overflow-hidden bg-line">
          <motion.span
            className="absolute inset-x-0 top-0 h-1/2 bg-accent"
            animate={{ y: ["-100%", "200%"] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: [0.65, 0, 0.35, 1] }}
          />
        </span>
        <ArrowDown className="sr-only" />
      </motion.button>
    </section>
  );
}
