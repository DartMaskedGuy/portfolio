import { skillGroups } from "@/content/site";
import { Reveal, SectionLabel, SpotlightCard, SplitText } from "@/components/ui/motion-primitives";

export function Skills() {
  return (
    <section id="skills" className="relative py-28 md:py-40">
      <div className="container-x">
        <SectionLabel index="02">Skills</SectionLabel>

        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <h2 className="text-balance text-[clamp(1.875rem,4vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.035em]">
            <SplitText
              text="A toolkit built for shipping, not demoing."
              accentWords={["shipping,"]}
            />
          </h2>
          <Reveal delay={0.2}>
            <p className="max-w-md text-base leading-relaxed text-fg-muted md:text-lg lg:ml-auto">
              Depth where it matters: state architecture, real-time infrastructure, payments — and the
              delivery pipeline that gets an app into someone&apos;s pocket.
            </p>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-4 lg:mt-20 lg:grid-cols-3">
          {skillGroups.map((group, gi) => (
            <Reveal key={group.title} delay={gi * 0.1} className="h-full">
              <SpotlightCard className="h-full p-7 md:p-8">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-fg-subtle">0{gi + 1}</span>
                  <span className="h-px flex-1 mx-4 bg-line" />
                  <span className="font-mono text-xs text-fg-subtle">{group.items.length} areas</span>
                </div>
                <h3 className="mt-8 text-2xl font-medium tracking-tight">{group.title}</h3>
                <p className="mt-2 text-sm text-fg-muted">{group.blurb}</p>

                <ul className="mt-8 divide-y divide-line border-t border-line">
                  {group.items.map((item) => (
                    <li key={item.name} className="group/item py-4">
                      <div className="flex items-center gap-3">
                        <span className="size-1.5 rounded-full bg-fg-subtle transition-all duration-300 group-hover/item:scale-150 group-hover/item:bg-accent" />
                        <span className="font-medium transition-transform duration-300 group-hover/item:translate-x-1">
                          {item.name}
                        </span>
                      </div>
                      <p className="mt-1.5 pl-[18px] text-sm leading-relaxed text-fg-subtle">{item.note}</p>
                    </li>
                  ))}
                </ul>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
