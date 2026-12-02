"use client";

import { AnimatePresence, motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { ArrowUpRight, Check, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { featuredProjects, moreProjects, type FeaturedProject } from "@/content/site";
import { EASE, cn } from "@/lib/utils";
import { useMediaQuery } from "@/lib/hooks";
import { useScrollLock } from "@/components/providers/smooth-scroll";
import { Reveal, SectionLabel, SplitText } from "@/components/ui/motion-primitives";

export function Projects() {
  const stackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: stackRef, offset: ["start start", "end end"] });
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const [lightbox, setLightbox] = useState<FeaturedProject | null>(null);
  const total = featuredProjects.length;
  const closeLightbox = useCallback(() => setLightbox(null), []);

  return (
    <section id="work" className="relative py-28 md:py-40">
      <div className="container-x">
        <SectionLabel index="04">Selected work</SectionLabel>
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <h2 className="text-balance text-[clamp(1.875rem,4vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.035em]">
            <SplitText
              text="Shipped products, not side projects."
              accentWords={["products,"]}
            />
          </h2>
          <Reveal delay={0.2}>
            <p className="max-w-md text-base leading-relaxed text-fg-muted md:text-lg lg:ml-auto">
              Production apps in real people&apos;s pockets — each solving a real constraint, not a
              tutorial-sized problem.
            </p>
          </Reveal>
        </div>

        <div ref={stackRef} className="relative mt-16 lg:mt-24">
          {featuredProjects.map((project, i) => (
            <ProjectCard
              key={project.slug}
              project={project}
              index={i}
              total={total}
              progress={scrollYProgress}
              stacked={isDesktop}
              onOpen={() => setLightbox(project)}
            />
          ))}
        </div>

        <MoreWork />
      </div>

      <Lightbox project={lightbox} onClose={closeLightbox} />
    </section>
  );
}

function ProjectCard({
  project,
  index,
  total,
  progress,
  stacked,
  onOpen,
}: {
  project: FeaturedProject;
  index: number;
  total: number;
  progress: MotionValue<number>;
  stacked: boolean;
  onOpen: () => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  // Each card shrinks & dims slightly as later cards stack over it.
  const targetScale = 1 - (total - index - 1) * 0.045;
  const start = index / total;
  const scale = useTransform(progress, [start, 1], [1, targetScale]);
  const dim = useTransform(progress, [start, Math.min(1, start + 1 / total)], [0, index === total - 1 ? 0 : 0.35]);

  // Phone parallax within the card
  const { scrollYProgress: local } = useScroll({ target: cardRef, offset: ["start end", "end start"] });
  const phoneY = useTransform(local, [0, 1], [60, -60]);
  const phoneRotate = useTransform(local, [0, 1], [6, -4]);

  return (
    <div
      ref={cardRef}
      className={cn(stacked ? "sticky min-h-[82svh] pt-[10vh] pb-8" : "mb-6")}
      style={stacked ? { top: `${index * 1.75}rem` } : undefined}
    >
      <motion.div
        initial={{ opacity: 0, y: 60 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 1, ease: EASE }}
      >
      <motion.article
        style={stacked ? { scale, transformOrigin: "top center" } : undefined}
        className="relative overflow-hidden rounded-[2rem] border border-line-strong bg-bg-elevated lg:min-h-[min(68vh,560px)]"
      >
        {/* Accent glow */}
        <div
          aria-hidden
          className="absolute inset-0 opacity-90"
          style={{
            background: `radial-gradient(80% 90% at 85% 15%, ${project.accent}33, transparent 60%), radial-gradient(60% 60% at 0% 100%, ${project.accent}14, transparent 70%)`,
          }}
        />
        <div aria-hidden className="grid-lines absolute inset-0 opacity-40" />

        <div className="relative grid h-full gap-8 p-6 sm:p-10 lg:min-h-[min(68vh,560px)] lg:grid-cols-[1.15fr_0.85fr] lg:gap-8 lg:p-10 xl:p-12">
          <div className="flex flex-col">
            <div className="flex items-center gap-3 font-mono text-xs text-fg-subtle">
              <span className="shrink-0 whitespace-nowrap text-fg">
                {String(index + 1).padStart(2, "0")}
                <span className="text-fg-subtle"> / {String(total).padStart(2, "0")}</span>
              </span>
              <span className="h-px w-8 shrink-0 bg-line-strong" />
              <span className="uppercase tracking-wider">{project.category}</span>
            </div>

            <h3 className="mt-5 text-[clamp(1.625rem,3vw,2.5rem)] font-semibold leading-[1.02] tracking-[-0.035em]">
              {project.title}
            </h3>

            <div className="mt-3.5 inline-flex w-fit items-center gap-2 rounded-full border border-line px-3 py-1 text-xs text-fg-muted">
              <span className="size-1.5 rounded-full" style={{ backgroundColor: project.accent }} />
              {project.status}
            </div>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-fg-muted md:text-[17px]">{project.summary}</p>

            <ul className="mt-5 grid gap-2">
              {project.highlights.map((h) => (
                <li key={h} className="flex items-center gap-3 text-sm">
                  <span
                    className="grid size-5 shrink-0 place-items-center rounded-full"
                    style={{ backgroundColor: `${project.accent}22`, color: project.accent }}
                  >
                    <Check className="size-3" strokeWidth={3} />
                  </span>
                  {h}
                </li>
              ))}
            </ul>

            <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-6">
              <div className="flex flex-wrap gap-2">
                {project.stack.map((t) => (
                  <span key={t} className="rounded-full border border-line bg-[var(--glass)] px-3 py-1 font-mono text-[11px] text-fg-muted">
                    {t}
                  </span>
                ))}
              </div>
              {project.links.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {project.links.map((l) => (
                    <a
                      key={l.href}
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center gap-1.5 rounded-full bg-fg px-4 py-2 text-sm font-medium text-bg transition-colors hover:bg-accent"
                    >
                      {l.label}
                      <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:rotate-45" />
                    </a>
                  ))}
                </div>
              ) : (
                <span className="font-mono text-[11px] uppercase tracking-wider text-fg-subtle">Details on request</span>
              )}
            </div>
          </div>

          {/* Device */}
          <div className="relative flex items-center justify-center lg:h-full">
            <div
              aria-hidden
              className="absolute size-[70%] rounded-full blur-3xl"
              style={{ backgroundColor: `${project.accent}30` }}
            />
            <motion.button
              type="button"
              onClick={onOpen}
              data-cursor="View"
              aria-label={`Enlarge ${project.title} screenshot`}
              style={{ y: phoneY, rotate: phoneRotate }}
              whileHover={{ scale: 1.03 }}
              transition={{ type: "spring", stiffness: 200, damping: 20 }}
              className="relative w-[min(62vw,250px)] lg:w-[min(100%,270px)]"
            >
              <div className="rounded-[2.4rem] border border-white/15 bg-[#0b0d10] p-[6px] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)]">
                <div className="relative aspect-[1100/2392] overflow-hidden rounded-[2.05rem]">
                  <Image
                    src={project.image}
                    alt={project.imageAlt}
                    fill
                    sizes="(min-width: 1024px) 270px, 62vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </motion.button>
          </div>
        </div>

        {/* Dim overlay as the next card stacks on top */}
        {stacked && (
          <motion.div aria-hidden className="pointer-events-none absolute inset-0 bg-bg" style={{ opacity: dim }} />
        )}
      </motion.article>
      </motion.div>
    </div>
  );
}

function MoreWork() {
  return (
    <div className="mt-28 lg:mt-36">
      <Reveal className="flex items-end justify-between gap-6 border-b border-line pb-6">
        <h3 className="text-2xl font-medium tracking-tight md:text-3xl">More work & experiments</h3>
        <span className="font-mono text-xs text-fg-subtle">{String(moreProjects.length).padStart(2, "0")} projects</span>
      </Reveal>
      <ul>
        {moreProjects.map((p, i) => (
          <Reveal as="li" key={p.title} delay={i * 0.06} y={20}>
            <div className="group relative grid gap-3 overflow-hidden border-b border-line py-8 md:grid-cols-[3rem_1.1fr_1.4fr_auto] md:items-center md:gap-8">
              <span
                aria-hidden
                className="absolute inset-0 origin-bottom scale-y-0 bg-[var(--glass)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-y-100"
              />
              <span className="relative font-mono text-xs text-fg-subtle">{String(i + 1).padStart(2, "0")}</span>
              <div className="relative transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-2">
                <p className="text-2xl font-medium tracking-tight md:text-3xl">{p.title}</p>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-accent">{p.category}</p>
              </div>
              <p className="relative text-sm leading-relaxed text-fg-muted md:text-base">{p.summary}</p>
              <div className="relative flex flex-wrap gap-2 md:justify-end">
                {p.stack.map((t) => (
                  <span key={t} className="rounded-full border border-line px-3 py-1 font-mono text-[11px] text-fg-muted">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>
        ))}
      </ul>
    </div>
  );
}

function Lightbox({ project, onClose }: { project: FeaturedProject | null; onClose: () => void }) {
  useScrollLock(project !== null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!project) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previouslyFocused?.focus();
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title} screenshot`}
          className="fixed inset-0 z-[80] grid place-items-center bg-black/80 p-6 backdrop-blur-xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          onClick={onClose}
        >
          <motion.div
            className="relative h-[min(86svh,820px)] aspect-[1100/2392] overflow-hidden rounded-[2.5rem] border border-white/15 bg-[#0b0d10] p-[7px] shadow-2xl"
            initial={{ scale: 0.85, y: 40, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 20, opacity: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-full w-full overflow-hidden rounded-[2.1rem]">
              <Image src={project.image} alt={project.imageAlt} fill sizes="420px" className="object-cover" priority />
            </div>
          </motion.div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="absolute right-5 top-5 grid size-11 place-items-center rounded-full border border-line-strong bg-surface/80 transition-colors hover:bg-fg hover:text-bg"
            aria-label="Close"
          >
            <X className="size-5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
