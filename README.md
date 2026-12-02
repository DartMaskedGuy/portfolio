# Moyinoluwa Olatona — Portfolio

Personal portfolio built with **Next.js 16 (App Router)**, **Tailwind CSS v4**, **Motion** and **Lenis**.

## Develop

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build (fully static prerender)
npm run start
```

## Editing content

All copy lives in [`src/content/site.ts`](src/content/site.ts): roles, stats, about, skills,
experience, projects, socials. Components render from it, so you rarely need to touch JSX.

- **Project screenshots:** `public/projects/*.webp` (portrait phone captures, ~1100px wide).
- **Résumé:** `public/Moyinoluwa-Olatona-Resume.pdf`.
- **Store links:** add to a project's `links` array. Projects with no links show "Details on request".
- **Site URL** (for canonical/OG/sitemap): set `NEXT_PUBLIC_SITE_URL` at build time.

## Structure

```
src/
  app/                 layout (fonts, metadata, providers), page, OG image, icon, robots, sitemap
  content/site.ts      all portfolio content
  components/
    providers/         smooth scroll (Lenis) + intro/preloader orchestration
    sections/          nav, hero (+ live phone mock), about, skills, experience, projects, contact, footer
    ui/                motion primitives (Reveal, SplitText, ScrollText, Counter, Magnetic, SpotlightCard),
                       velocity marquee, custom cursor, scroll progress, brand icons
```

## Motion & accessibility notes

- `prefers-reduced-motion` disables Lenis, the preloader, marquee drift and the custom cursor;
  Motion is wrapped in `<MotionConfig reducedMotion="user">`.
- The preloader plays once per browser session and has a CSS failsafe if JS is slow.
- Custom cursor only activates on fine pointers; touch devices keep native behaviour.
- The contact form composes an email in the visitor's mail app (no backend needed).

## Deploying

Vercel works out of the box. For GitHub Pages, add `output: "export"` and
`images: { unoptimized: true }` to `next.config.ts` — the site has no server-only features.
