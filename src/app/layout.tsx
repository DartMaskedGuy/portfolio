import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { MotionConfig } from "motion/react";
import { site } from "@/content/site";
import { introBootScript } from "@/lib/intro-script";
import { SmoothScroll } from "@/components/providers/smooth-scroll";
import { IntroProvider } from "@/components/providers/intro";
import { ThemeProvider } from "@/components/providers/theme";
import { Cursor } from "@/components/ui/cursor";
import { ScrollProgress } from "@/components/ui/scroll-progress";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const title = `${site.name} — ${site.role}`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  keywords: [
    "Flutter developer",
    "Flutter engineer",
    "Mobile app developer",
    "Dart",
    "BLoC",
    "Fintech",
    "Real-time apps",
    "Nigeria",
    "Lagos",
    site.handle,
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: site.name,
    title,
    description: site.description,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: site.description,
    creator: `@${site.handle}`,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#07080a",
  colorScheme: "dark light",
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  alternateName: site.handle,
  jobTitle: site.role,
  email: `mailto:${site.email}`,
  url: site.url,
  address: { "@type": "PostalAddress", addressLocality: "Lagos", addressCountry: "NG" },
  sameAs: [
    "https://github.com/DartMaskedGuy",
    "https://www.linkedin.com/in/moyinoluwa-olatona/",
    "https://x.com/DartMaskedGuy",
  ],
  knowsAbout: ["Flutter", "Dart", "Mobile development", "BLoC", "Real-time systems", "Payments"],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: introBootScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only z-[200] rounded-full bg-accent px-4 py-2 text-accent-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <MotionConfig reducedMotion="user">
          <ThemeProvider>
            <SmoothScroll>
              <IntroProvider>
                <ScrollProgress />
                {children}
                <Cursor />
              </IntroProvider>
            </SmoothScroll>
          </ThemeProvider>
        </MotionConfig>
        <div aria-hidden className="grain" />
      </body>
    </html>
  );
}
