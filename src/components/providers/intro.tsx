"use client";

import { animate, motion } from "motion/react";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { site } from "@/content/site";
import { EASE } from "@/lib/utils";
import { INTRO_SESSION_KEY as SESSION_KEY } from "@/lib/intro-script";
import { useScrollLock } from "./smooth-scroll";

const IntroContext = createContext(false);

/** True once the preloader has started lifting — hero/nav choreograph off this. */
export function useIntroDone() {
  return useContext(IntroContext);
}

export function IntroProvider({ children }: { children: ReactNode }) {
  const [done, setDone] = useState(false);
  const handleDone = useCallback(() => setDone(true), []);
  return (
    <IntroContext.Provider value={done}>
      <Preloader onDone={handleDone} />
      {children}
    </IntroContext.Provider>
  );
}

type Phase = "loading" | "exit" | "gone";


function Preloader({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = useState<Phase>("loading");
  const countRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useScrollLock(phase !== "gone");

  useEffect(() => {
    const html = document.documentElement;
    // Skip on repeat visits in this session, for reduced motion (set pre-paint by
    // the inline head script), or if hydration was slow enough that the CSS
    // failsafe has already hidden the loader.
    if (html.dataset.intro === "done" || performance.now() > 3500) {
      const id = requestAnimationFrame(() => {
        html.dataset.intro = "done";
        setPhase("gone");
        onDone();
      });
      return () => cancelAnimationFrame(id);
    }

    const controls = animate(0, 100, {
      duration: 1.8,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (v) => {
        if (countRef.current) countRef.current.textContent = String(Math.round(v)).padStart(3, "0");
        if (barRef.current) barRef.current.style.transform = `scaleX(${v / 100})`;
      },
      onComplete: () => {
        setPhase("exit");
        onDone();
      },
    });
    return () => controls.stop();
  }, [onDone]);

  if (phase === "gone") return null;

  const letters = site.name.split("");

  return (
    <motion.div
      className="preloader"
      aria-hidden="true"
      initial={false}
      animate={phase === "exit" ? { clipPath: "inset(0% 0% 100% 0%)" } : { clipPath: "inset(0% 0% 0% 0%)" }}
      transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
      onAnimationComplete={() => {
        if (phase !== "exit") return;
        document.documentElement.dataset.intro = "done";
        try {
          sessionStorage.setItem(SESSION_KEY, "1");
        } catch {}
        setPhase("gone");
      }}
    >
      <motion.div
        className="flex flex-col items-center gap-6 px-6"
        animate={phase === "exit" ? { y: -80, opacity: 0 } : { y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: EASE }}
      >
        <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-fg-subtle">
          {site.role} — Portfolio
        </span>
        <p className="flex flex-wrap justify-center overflow-hidden text-4xl font-medium tracking-tight sm:text-6xl">
          {letters.map((ch, i) => (
            <motion.span
              key={i}
              className="inline-block"
              initial={{ y: "110%" }}
              animate={{ y: "0%" }}
              transition={{ duration: 0.9, ease: EASE, delay: 0.15 + i * 0.03 }}
            >
              {ch === " " ? " " : ch}
            </motion.span>
          ))}
        </p>
      </motion.div>

      <div className="absolute inset-x-0 bottom-0 px-5 pb-6 md:px-10 md:pb-10">
        <div className="flex items-end justify-between font-mono text-xs text-fg-subtle">
          <span>{site.location}</span>
          <span className="text-5xl font-light tabular-nums text-fg md:text-7xl">
            <span ref={countRef}>000</span>
          </span>
        </div>
        <div className="mt-4 h-px w-full bg-line">
          <div ref={barRef} className="h-full origin-left scale-x-0 bg-accent" />
        </div>
      </div>
    </motion.div>
  );
}
