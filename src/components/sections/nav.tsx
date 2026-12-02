"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";
import { nav, site, socials } from "@/content/site";
import { EASE, cn } from "@/lib/utils";
import { useIntroDone } from "@/components/providers/intro";
import { useScrollLock, useSmoothScroll } from "@/components/providers/smooth-scroll";
import { Magnetic } from "@/components/ui/motion-primitives";
import { ThemeSwitcher } from "@/components/ui/theme-switcher";

export function Nav() {
  const ready = useIntroDone();
  const { scrollTo } = useSmoothScroll();
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  useScrollLock(open);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 24);
    setHidden(y > prev && y > 320 && !open);
  });

  // Track which section is in the middle of the viewport.
  useEffect(() => {
    const ids = nav.map((n) => n.id);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    const top = new IntersectionObserver(([e]) => e.isIntersecting && setActive(null), {
      rootMargin: "0px 0px -60% 0px",
    });
    const hero = document.getElementById("top");
    if (hero) top.observe(hero);
    return () => {
      observer.disconnect();
      top.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    // Let the menu begin closing before the scroll lock releases.
    requestAnimationFrame(() => scrollTo(id === "top" ? 0 : `#${id}`));
    history.replaceState(null, "", id === "top" ? location.pathname : `#${id}`);
  };

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-50"
        initial={{ y: -100, opacity: 0 }}
        animate={ready ? { y: hidden ? -100 : 0, opacity: 1 } : { y: -100, opacity: 0 }}
        transition={{ duration: hidden ? 0.4 : 0.9, ease: EASE, delay: ready && !scrolled ? 0.6 : 0 }}
      >
        <div className="container-x flex items-center justify-between gap-4 py-4">
          <a
            href="#top"
            onClick={go("top")}
            className="group relative z-10 flex items-center gap-2.5"
            aria-label={`${site.name} — back to top`}
          >
            <span className="grid size-9 place-items-center rounded-full border border-line-strong bg-surface/70 font-mono text-[11px] font-semibold backdrop-blur-md transition-colors group-hover:border-accent group-hover:text-accent">
              MO
            </span>
            <span className="hidden text-sm font-medium tracking-tight sm:block">
              {site.handle}
              <span className="text-accent">.</span>
            </span>
          </a>

          <nav
            aria-label="Primary"
            className={cn(
              "hidden items-center rounded-full border p-1 backdrop-blur-xl transition-[background-color,border-color] duration-500 md:flex",
              scrolled ? "border-line-strong bg-bg/75" : "border-line bg-[var(--glass)]",
            )}
          >
            {nav.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={go(item.id)}
                aria-current={active === item.id ? "true" : undefined}
                className={cn(
                  "relative rounded-full px-4 py-2 text-sm transition-colors duration-300",
                  active === item.id ? "text-fg" : "text-fg-muted hover:text-fg",
                )}
              >
                {active === item.id && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 rounded-full bg-[var(--glass-strong)]"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="relative">{item.label}</span>
              </a>
            ))}
          </nav>

          <div className="relative z-10 flex items-center gap-2">
            <ThemeSwitcher />
            <Magnetic strength={0.25} className="hidden sm:inline-block">
              <a
                href={site.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-1.5 rounded-full bg-fg px-4 py-2 text-sm font-medium text-bg transition-colors hover:bg-accent"
              >
                Résumé
                <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </Magnetic>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              className="grid size-10 place-items-center rounded-full border border-line-strong bg-surface/70 backdrop-blur-md md:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
            >
              <span className="relative block h-3 w-4">
                <motion.span
                  className="absolute left-0 top-0 h-[1.5px] w-full rounded bg-fg"
                  animate={open ? { rotate: 45, y: 5 } : { rotate: 0, y: 0 }}
                  transition={{ duration: 0.4, ease: EASE }}
                />
                <motion.span
                  className="absolute bottom-0 left-0 h-[1.5px] w-full rounded bg-fg"
                  animate={open ? { rotate: -45, y: -5.5 } : { rotate: 0, y: 0 }}
                  transition={{ duration: 0.4, ease: EASE }}
                />
              </span>
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="fixed inset-0 z-40 flex flex-col bg-bg/95 backdrop-blur-2xl md:hidden"
            initial={{ clipPath: "circle(0% at calc(100% - 2.5rem) 2.25rem)" }}
            animate={{ clipPath: "circle(150% at calc(100% - 2.5rem) 2.25rem)" }}
            exit={{ clipPath: "circle(0% at calc(100% - 2.5rem) 2.25rem)" }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            <nav aria-label="Mobile" className="container-x flex flex-1 flex-col justify-center gap-1">
              {nav.map((item, i) => (
                <div key={item.id} className="overflow-hidden">
                  <motion.a
                    href={`#${item.id}`}
                    onClick={go(item.id)}
                    className="flex items-baseline gap-4 py-2 text-5xl font-medium tracking-tight"
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "100%" }}
                    transition={{ duration: 0.7, ease: EASE, delay: 0.15 + i * 0.06 }}
                  >
                    <span className="font-mono text-xs text-accent">0{i + 1}</span>
                    {item.label}
                  </motion.a>
                </div>
              ))}
            </nav>
            <motion.div
              className="container-x space-y-5 pb-10 text-sm text-fg-muted"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              <div className="flex items-center justify-between border-t border-line pt-5">
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-fg-subtle">Theme</span>
                <ThemeSwitcher showLabels layoutId="theme-pill-mobile" />
              </div>
              <div className="flex flex-wrap gap-x-6 gap-y-2">
                <a href={site.resume} target="_blank" rel="noopener noreferrer" className="text-fg">
                  Résumé ↗
                </a>
                {socials
                  .filter((s) => s.key !== "email")
                  .map((s) => (
                    <a key={s.key} href={s.href} target="_blank" rel="noopener noreferrer">
                      {s.label}
                    </a>
                  ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
