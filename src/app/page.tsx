import { marquee } from "@/content/site";
import { Nav } from "@/components/sections/nav";
import { Hero } from "@/components/sections/hero";
import { About } from "@/components/sections/about";
import { Skills } from "@/components/sections/skills";
import { Experience } from "@/components/sections/experience";
import { Projects } from "@/components/sections/projects";
import { Contact } from "@/components/sections/contact";
import { Footer } from "@/components/sections/footer";
import { VelocityMarquee } from "@/components/ui/marquee";

export default function Home() {
  return (
    <>
      <Nav />
      <main id="main">
        <Hero />
        <VelocityMarquee
          items={marquee}
          className="border-y border-line py-6 text-2xl font-medium tracking-tight text-fg-muted md:py-8 md:text-4xl"
        />
        <About />
        <Skills />
        <Experience />
        <Projects />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
