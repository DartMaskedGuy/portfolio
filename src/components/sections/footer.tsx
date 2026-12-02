"use client";

import { motion } from "motion/react";
import { ArrowUp } from "lucide-react";
import { site } from "@/content/site";
import { useFormattedNow } from "@/lib/hooks";
import { EASE } from "@/lib/utils";
import { useSmoothScroll } from "@/components/providers/smooth-scroll";
import { Magnetic } from "@/components/ui/motion-primitives";

const timeFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: site.timezone,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

export function Footer() {
  const { scrollTo } = useSmoothScroll();

  const lagosTime = useFormattedNow((d) => timeFmt.format(d));
  const year = useFormattedNow((d) => String(d.getFullYear()));

  return (
    <footer className="relative overflow-hidden border-t border-line pt-16">
      <div className="container-x">
        <div className="grid gap-10 text-sm md:grid-cols-3">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-fg-subtle">Local time</p>
            <p className="mt-2 tabular-nums text-fg-muted" suppressHydrationWarning>
              {lagosTime || "--:--:--"} <span className="text-fg-subtle">WAT · Lagos</span>
            </p>
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-fg-subtle">Status</p>
            <p className="mt-2 flex items-center gap-2 text-fg-muted">
              <span className="pulse-dot size-1.5 rounded-full bg-success" />
              Open to new opportunities
            </p>
          </div>
          <div className="flex md:justify-end">
            <Magnetic>
              <button
                type="button"
                onClick={() => scrollTo(0)}
                className="group flex items-center gap-3 rounded-full border border-line-strong py-2 pl-5 pr-2 text-fg-muted transition-colors hover:border-fg/40 hover:text-fg"
              >
                Back to top
                <span className="grid size-8 place-items-center rounded-full bg-fg text-bg transition-transform duration-500 group-hover:-translate-y-0.5">
                  <ArrowUp className="size-4" />
                </span>
              </button>
            </Magnetic>
          </div>
        </div>
      </div>

      <motion.p
        aria-hidden
        initial={{ opacity: 0, y: "35%" }}
        whileInView={{ opacity: 1, y: "0%" }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 1.4, ease: EASE }}
        className="mt-16 select-none whitespace-nowrap text-center text-[clamp(3rem,10.5vw,9rem)] font-semibold leading-[0.85] tracking-[-0.05em] bg-[linear-gradient(180deg,var(--wordmark-from),var(--wordmark-to))] bg-clip-text text-transparent"
      >
        {site.handle}
      </motion.p>

      <div className="container-x flex flex-col items-center justify-between gap-2 border-t border-line py-6 text-xs text-fg-subtle sm:flex-row">
        <p suppressHydrationWarning>
          © {year || "2026"} {site.name}. All rights reserved.
        </p>
        <p>Designed & built with Next.js, Motion & Flutter-grade attention to detail.</p>
      </div>
    </footer>
  );
}
