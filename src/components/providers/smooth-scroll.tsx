"use client";

import Lenis from "lenis";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, type ReactNode } from "react";

type ScrollApi = {
  scrollTo: (target: string | number | HTMLElement, opts?: { offset?: number; immediate?: boolean }) => void;
  stop: () => void;
  start: () => void;
};

const ScrollContext = createContext<ScrollApi | null>(null);

const NAV_OFFSET = -72;

/**
 * Inertial smooth scrolling via Lenis. Lenis drives the native scroll position,
 * so Motion's useScroll and IntersectionObservers keep working unchanged.
 * Disabled entirely for users who prefer reduced motion.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const stopCount = useRef(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.095,
      wheelMultiplier: 1,
      touchMultiplier: 1.2,
    });
    lenisRef.current = lenis;
    if (stopCount.current > 0) lenis.stop();

    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollTo = useCallback<ScrollApi["scrollTo"]>((target, opts) => {
    const offset = opts?.offset ?? NAV_OFFSET;
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(target, {
        offset,
        immediate: opts?.immediate,
        duration: 1.5,
        easing: (t) => 1 - Math.pow(1 - t, 4),
      });
      return;
    }
    // Native fallback (reduced motion / before init)
    let top = 0;
    if (typeof target === "number") top = target;
    else {
      const el = typeof target === "string" ? document.querySelector(target) : target;
      if (!el) return;
      top = el.getBoundingClientRect().top + window.scrollY + offset;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top, behavior: reduce || opts?.immediate ? "auto" : "smooth" });
  }, []);

  // stop/start are ref-counted so overlapping locks (menu + lightbox) can't fight.
  const stop = useCallback(() => {
    stopCount.current += 1;
    lenisRef.current?.stop();
    document.documentElement.style.overflow = "hidden";
  }, []);

  const start = useCallback(() => {
    stopCount.current = Math.max(0, stopCount.current - 1);
    if (stopCount.current === 0) {
      lenisRef.current?.start();
      document.documentElement.style.overflow = "";
    }
  }, []);

  const api = useMemo(() => ({ scrollTo, stop, start }), [scrollTo, stop, start]);
  return <ScrollContext.Provider value={api}>{children}</ScrollContext.Provider>;
}

export function useSmoothScroll() {
  const ctx = useContext(ScrollContext);
  if (!ctx) throw new Error("useSmoothScroll must be used inside <SmoothScroll>");
  return ctx;
}

/** Lock page scroll while `active` is true (modals, menus, preloader). */
export function useScrollLock(active: boolean) {
  const { stop, start } = useSmoothScroll();
  useEffect(() => {
    if (!active) return;
    stop();
    return () => start();
  }, [active, stop, start]);
}
