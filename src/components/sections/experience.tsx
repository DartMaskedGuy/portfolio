"use client";

import { motion, useScroll, useSpring } from "motion/react";
import { useRef } from "react";
import { experience } from "@/content/site";
import { EASE, cn } from "@/lib/utils";
import { Reveal, SectionLabel, SplitText } from "@/components/ui/motion-primitives";

export function Experience() {
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 0.7", "end 0.6"] });
  const lineScale = useSpring(scrollYProgress, { stiffness: 90, damping: 24, restDelta: 0.001 });

  return (
    <section id="experience" className="relative py-28 md:py-40">
      <div className="container-x grid gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionLabel index="03">Experience</SectionLabel>
          <h2 className="text-balance text-[clamp(1.875rem,4vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.035em]">
            <SplitText
              text="Four years. Three industries. One discipline."
              accentWords={["discipline."]}
            />
          </h2>
          <Reveal delay={0.2}>
            <p className="mt-6 max-w-sm text-base leading-relaxed text-fg-muted">
              From leading a seven-person student team to owning two production fintech apps end-to-end.
            </p>
          </Reveal>
        </div>

        <ol ref={listRef} className="relative">
          {/* Track + drawn progress */}
          <span aria-hidden className="absolute bottom-2 left-[7px] top-2 w-px bg-line" />
          <motion.span
            aria-hidden
            className="absolute bottom-2 left-[7px] top-2 w-px origin-top bg-gradient-to-b from-accent via-accent to-accent-deep"
            style={{ scaleY: lineScale }}
          />

          {experience.map((job, i) => (
            <li key={job.company} className={cn("relative pl-10 md:pl-14", i > 0 && "mt-16 md:mt-20")}>
              <motion.span
                aria-hidden
                className={cn(
                  "absolute left-0 top-1.5 grid size-[15px] place-items-center rounded-full border bg-bg",
                  job.current ? "border-accent" : "border-line-strong",
                )}
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true, amount: 1 }}
                transition={{ duration: 0.6, ease: EASE }}
              >
                <span className={cn("size-[5px] rounded-full", job.current ? "pulse-dot bg-accent" : "bg-fg-subtle")} />
              </motion.span>

              <Reveal>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-xs text-fg-subtle">
                  <span>{job.period}</span>
                  <span className="text-line-strong">/</span>
                  <span className="uppercase tracking-wider">{job.sector}</span>
                  {job.current && (
                    <span className="rounded-full border border-accent/40 bg-accent/10 px-2 py-0.5 text-[10px] uppercase tracking-wider text-accent">
                      Now
                    </span>
                  )}
                </div>
                <h3 className="mt-4 text-2xl font-medium tracking-tight md:text-3xl">{job.role}</h3>
                <p className="mt-1 text-lg text-fg-muted">
                  at <span className="text-fg">{job.company}</span>
                </p>
                <p className="mt-5 max-w-2xl leading-relaxed text-fg-muted">{job.summary}</p>
              </Reveal>

              <ul className="mt-6 space-y-3">
                {job.highlights.map((h, hi) => (
                  <Reveal as="li" key={hi} delay={0.05 * hi} y={16} className="flex gap-3 text-[15px] leading-relaxed text-fg-muted">
                    <span aria-hidden className="mt-[0.6em] h-px w-3 shrink-0 bg-accent" />
                    <span>{h}</span>
                  </Reveal>
                ))}
              </ul>

              <Reveal delay={0.1} className="mt-6 flex flex-wrap gap-2">
                {job.stack.map((t) => (
                  <span key={t} className="rounded-full border border-line px-3 py-1 font-mono text-[11px] text-fg-muted">
                    {t}
                  </span>
                ))}
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
