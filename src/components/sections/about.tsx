import { about, education } from "@/content/site";
import { Counter, Reveal, ScrollText, SectionLabel, SpotlightCard } from "@/components/ui/motion-primitives";

const strengthIcons = ["⇄", "₦", "▶", "◐"];

export function About() {
  return (
    <section id="about" className="relative py-28 md:py-40">
      <div className="container-x">
        <SectionLabel index="01">About</SectionLabel>

        <ScrollText
          text={about.statement}
          className="max-w-5xl text-balance text-[clamp(1.375rem,2.6vw,2.25rem)] font-medium leading-[1.2] tracking-[-0.025em]"
        />

        <div className="mt-20 grid gap-14 lg:mt-28 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
          <div className="space-y-6 text-base leading-relaxed text-fg-muted md:text-lg">
            {about.paragraphs.map((p, i) => (
              <Reveal key={i} delay={i * 0.08}>
                <p>{p}</p>
              </Reveal>
            ))}
          </div>

          <div>
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line">
              {about.stats.map((s, i) => (
                <Reveal key={s.label} delay={i * 0.08} className="flex flex-col-reverse bg-bg p-6 md:p-8">
                  <dt className="mt-2 text-sm text-fg-subtle">{s.label}</dt>
                  <dd className="text-4xl font-semibold tracking-tight md:text-5xl">
                    <Counter value={s.value} suffix={s.suffix} />
                  </dd>
                </Reveal>
              ))}
            </dl>

            <Reveal delay={0.2} className="mt-4 rounded-3xl border border-line bg-surface/40 p-6 md:p-8">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-fg-subtle">Education</p>
              <p className="mt-3 text-lg font-medium">{education.degree}</p>
              <p className="mt-1 text-sm text-fg-muted">
                {education.school} · {education.period}
              </p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs">
                <span className="rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-accent">
                  {education.detail}
                </span>
                <span className="rounded-full border border-line px-3 py-1 text-fg-muted">{education.extra}</span>
              </div>
            </Reveal>
          </div>
        </div>

        <div className="mt-24 grid gap-4 sm:grid-cols-2 lg:mt-32 lg:grid-cols-4">
          {about.strengths.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.08} className="h-full">
              <SpotlightCard className="h-full p-7">
                <span className="grid size-11 place-items-center rounded-2xl border border-line-strong bg-[var(--glass)] text-lg text-accent transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110">
                  {strengthIcons[i]}
                </span>
                <h3 className="mt-8 text-lg font-medium tracking-tight">{s.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-fg-muted">{s.body}</p>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
