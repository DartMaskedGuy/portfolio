/**
 * Single source of truth for all portfolio copy.
 * Edit this file to update content — components render from it.
 */

export const site = {
  name: "Moyinoluwa Olatona",
  firstName: "Moyinoluwa",
  lastName: "Olatona",
  handle: "DartMaskedGuy",
  role: "Flutter Engineer",
  location: "Lagos, Nigeria",
  timezone: "Africa/Lagos",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://dartmaskedguy.github.io",
  email: "moyinolatheo@gmail.com",
  resume: "/Moyinoluwa-Olatona-Resume.pdf",
  description:
    "Flutter engineer with 4 years shipping production mobile apps across fintech, logistics, e-commerce and live entertainment — real-time systems, payment rails and pixel-careful UI.",
  available: true,
} as const;

export const roles = [
  "Flutter Engineer",
  "Mobile Architect",
  "Fintech Builder",
  "Real-time Specialist",
  "XR Explorer",
];

export const nav = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "work", label: "Work" },
  { id: "contact", label: "Let's Build" },
] as const;

export type SocialKey = "email" | "whatsapp" | "linkedin" | "github" | "x";

export const socials: { key: SocialKey; label: string; value: string; href: string }[] = [
  { key: "email", label: "Email", value: "moyinolatheo@gmail.com", href: "mailto:moyinolatheo@gmail.com" },
  { key: "linkedin", label: "LinkedIn", value: "/in/moyinoluwa-olatona", href: "https://www.linkedin.com/in/moyinoluwa-olatona/" },
  { key: "github", label: "GitHub", value: "@DartMaskedGuy", href: "https://github.com/DartMaskedGuy" },
  { key: "whatsapp", label: "WhatsApp", value: "@DartMaskedGuy", href: "https://api.whatsapp.com/send?phone=2349135781111" },
  { key: "x", label: "X", value: "@DartMaskedGuy", href: "https://x.com/DartMaskedGuy" },
];

export const heroStats = [
  { value: 4, suffix: "+", label: "Years in Flutter" },
  { value: 15, suffix: "+", label: "Production features" },
  { value: 40, suffix: "%", label: "Faster app performance" },
];

/* ───────────────────────────── About ───────────────────────────── */

export const about = {
  statement:
    "I build mobile products that hold up when it matters — live game shows with thousands of players on the same second, courier apps coordinating riders across a city, and payment flows that simply can't fail.",
  paragraphs: [
    "I'm a Flutter engineer with four years of experience taking cross-platform apps from architecture to App Store. At Liberty Assured I'm the founding — and sole — mobile developer on two production fintech apps, owning everything from state architecture to release day and the quiet weeks after.",
    "My work lives where clean architecture meets high-stakes reliability: WebSocket event streams that can't drop a beat, airtight payment rails across Paystack, PalmPay and RevenueCat, and live video that recovers gracefully. I lean on BLoC, deliberate component decomposition and a strong bias toward fewer dependencies.",
    "Lately I've been pulling that same rigour into AI and XR — exploring where spatial computing and real-time mobile architecture meet.",
  ],
  stats: [
    { value: 5, suffix: " mo", label: "Concept to store launch" },
    { value: 0, suffix: "", label: "Critical post-launch defects" },
    { value: 3, suffix: "", label: "Payment providers integrated" },
    { value: 7, suffix: "", label: "Engineers led at Smart Campus" },
  ],
  strengths: [
    {
      title: "Real-time at scale",
      body: "Sealed-class event hierarchies over Ably WebSockets drive live trivia — pushed questions, synced timers, result reveals and leaderboards — with payload normalisation for resilience.",
    },
    {
      title: "Fintech-grade payments",
      body: "End-to-end checkout, wallet and transaction flows across Paystack, PalmPay and RevenueCat — including the edge cases and failure states other teams miss.",
    },
    {
      title: "Live video that recovers",
      body: "Fixed HLS buffer residue on player init and built a retry/polling state machine so a live stream always comes back gracefully.",
    },
    {
      title: "Design-literate engineering",
      body: "Comfortable owning UI from Figma to pixel — custom painters, glass surfaces and staggered motion that feels premium, not generic.",
    },
  ],
};

/* ───────────────────────────── Skills ───────────────────────────── */

export const skillGroups = [
  {
    title: "Core & Architecture",
    blurb: "How I structure apps that stay maintainable at feature fifteen.",
    items: [
      { name: "Flutter & Dart", note: "Sealed classes, null-safety, async streams — used deliberately." },
      { name: "BLoC / Provider", note: "Predictable state across complex, multi-screen real-time flows." },
      { name: "Clean Architecture", note: "MVVM, repository pattern and modularisation with clear layer boundaries." },
      { name: "Testing", note: "Unit, widget and integration tests around the business-critical paths." },
    ],
  },
  {
    title: "Realtime, Data & Payments",
    blurb: "The infrastructure that makes an app feel alive — and trustworthy.",
    items: [
      { name: "WebSockets · Ably · MQTT", note: "Event-driven sync for live gameplay and order dispatch." },
      { name: "REST · Dio", note: "Centralised interceptors, typed errors, pagination and auth refresh." },
      { name: "Payments", note: "Paystack, PalmPay and RevenueCat — wallets, transactions, receipts." },
      { name: "Offline-first storage", note: "Drift, SQLite, Hive and caching for flaky networks." },
    ],
  },
  {
    title: "Platform & Delivery",
    blurb: "The unglamorous pipeline that gets an app into someone's pocket.",
    items: [
      { name: "CI/CD · Shorebird", note: "GitHub Actions, flavour-aware builds and over-the-air patches." },
      { name: "Store releases", note: "Play Store & App Store release management and crash triage." },
      { name: "Auth & security", note: "Firebase Auth, JWT, Google/Apple sign-in and biometrics." },
      { name: "Maps & deep links", note: "Google Maps, geolocation, FCM, app & universal links." },
    ],
  },
];

export const marquee = [
  "Flutter",
  "Dart",
  "BLoC",
  "Clean Architecture",
  "Ably",
  "WebSockets",
  "Paystack",
  "PalmPay",
  "RevenueCat",
  "Firebase",
  "Dio",
  "Drift",
  "Google Maps",
  "Shorebird",
  "GitHub Actions",
  "HLS Streaming",
];

/* ─────────────────────────── Experience ─────────────────────────── */

export const experience = [
  {
    company: "Liberty Assured",
    role: "Mobile Application Developer",
    sector: "Fintech",
    period: "Jun 2025 — Present",
    current: true,
    summary:
      "Founding and sole mobile developer for two production fintech apps — owning architecture, features, integrations, testing, releases and post-launch support.",
    highlights: [
      "Led Salary for Life — the live, interactive companion to Nigeria's TV game show — from concept to Google Play and the App Store.",
      "Took a production app from kickoff to launch in five months, with zero critical post-launch defects.",
      "Shipped 15+ production features across auth, payments, social, push notifications, real-time communication and livestreaming.",
      "Improved app performance by ~40% through API optimisation, state-management refinements and architectural clean-up.",
      "Integrated Paystack, PalmPay and RevenueCat with complete transaction, error and receipt states.",
      "Replaced a third-party walkthrough package with a custom CustomPainter spotlight overlay — one less dependency.",
    ],
    stack: ["Flutter", "BLoC", "Ably", "Paystack", "PalmPay", "RevenueCat", "FCM"],
  },
  {
    company: "Glimere",
    role: "Mobile Application Developer",
    sector: "Fashion Tech",
    period: "2023 — 2025",
    current: false,
    summary:
      "Pioneered the company's Flutter app — establishing its core flows, codebase conventions and development workflow.",
    highlights: [
      "Cut development time by 30% through improved coding practices and agile workflows.",
      "Built catalog-to-checkout commerce flows with brand-led motion, optimised for low-bandwidth image browsing.",
      "Engagement and acquisition features contributed to +40% organic downloads and +30% DAU within four months of launch.",
    ],
    stack: ["Flutter", "Provider", "REST APIs", "Animations"],
  },
  {
    company: "Smart Campus",
    role: "Mobile Application Developer",
    sector: "Ed-tech",
    period: "2022",
    current: false,
    summary:
      "Led a seven-person team delivering the Smart Campus Android app from first commit to launch.",
    highlights: [
      "Reached 100+ downloads in the first month after launch.",
      "Introduced a centralised API error-handling pattern that cut integration bug reports by 30%.",
      "Ran bi-weekly code reviews that reduced critical defects by 25%.",
    ],
    stack: ["Flutter", "Firebase", "Push Notifications"],
  },
];

export const education = {
  school: "Federal University Oye-Ekiti",
  degree: "BSc Computer Science (Honours)",
  period: "2018 — 2023",
  detail: "CGPA 4.19 / 5.0",
  extra: "Mobile Developer, Google Developer Student Club · 2022 — 2024",
};

/* ───────────────────────────── Projects ───────────────────────────── */

export type ProjectLink = { label: string; href: string };

export type FeaturedProject = {
  slug: string;
  title: string;
  category: string;
  status: string;
  summary: string;
  highlights: string[];
  architecture?: string;
  stack: string[];
  image: string;
  imageAlt: string;
  /** Accent used for the card's glow and gradient. */
  accent: string;
  links: ProjectLink[];
};

export const featuredProjects: FeaturedProject[] = [
  {
    slug: "salary-for-life",
    title: "Salary for Life",
    category: "Live entertainment · Fintech",
    status: "Live",
    summary:
      "The interactive companion to Nigeria's first fully interactive TV game show. Viewers watch, play along in real time and win — with synced questions, countdowns, result reveals and leaderboards.",
    highlights: [
      "Real-time multiplayer gameplay over Ably",
      "HLS live streaming with retry state machine",
      "Paystack-powered ticket payments",
    ],
    stack: ["Flutter", "BLoC", "Ably", "Paystack", "Firebase"],
    image: "/projects/salary4life.webp",
    imageAlt: "Salary for Life app home screen showing the Hustle TV show, Hustle Numbers, Watch Ticket and Live Flip games",
    accent: "#F5B544",
    links: [
      {
        label: "Google Play",
        href: "https://play.google.com/store/apps/details?id=com.salary4.life&pcampaignid=web_share",
      },
    ],
  },
  {
    slug: "assured-xpress-rider",
    title: "Assured Xpress Rider",
    category: "Logistics · Fintech",
    status: "Production",
    summary:
      "A courier app for delivery riders: real-time order dispatch, live map tracking, biometric sign-in and an earnings wallet with monthly targets and ride-to-own progress.",
    highlights: [
      "Real-time dispatch via Ably",
      "Google Maps & live location tracking",
      "Biometric auth + wallet & earnings",
    ],
    stack: ["Flutter", "BLoC", "Ably", "Google Maps", "FCM"],
    image: "/projects/ax-rider.webp",
    imageAlt: "Assured Xpress Rider dashboard showing earnings recap, monthly target and ride-to-own progress",
    accent: "#E0A93B",
    links: [
      {
        label: "App Store",
        href: "https://apps.apple.com/ng/app/assured-express-rider/id6771676077",
      },
    ],
  },
  {
    slug: "smart-assist",
    title: "Smart Assist",
    category: "AI · Productivity",
    status: "Production",
    summary:
      "Smart Assist by Whisper360 turns a business phone into an assistant — helping owners reply faster, remember every promise, organise bookings and see what needs attention.",
    highlights: [
      "Faster replies to customers",
      "Never-forget follow-ups & bookings",
      "Built for ease of use & accessibility",
    ],
    architecture:
      "Built with BLoC state isolation for rapid reply threads, local reminder scheduling, and FCM-driven follow-up nudges so business owners never drop a customer commitment.",
    stack: ["Flutter", "BLoC", "Firebase", "FCM"],
    image: "/projects/smart-assist.webp",
    imageAlt: "Smart Assist onboarding screen: Your business phone now has an assistant",
    accent: "#9B6BFF",
    links: [],
  },
  {
    slug: "smart-campus",
    title: "Smart Campus",
    category: "Ed-tech · Social",
    status: "Shipped",
    summary:
      "A student companion app — campus feed, stories, communities, events and announcements — delivered for Android by a seven-person team I led.",
    highlights: [
      "Led a team of seven engineers",
      "Centralised API error handling",
      "100+ downloads in month one",
    ],
    architecture:
      "Introduced a shared Dio/API error-handling layer, bi-weekly PR reviews, and modular feature boundaries across seven contributors to ship on schedule.",
    stack: ["Flutter", "Firebase", "Push Notifications"],
    image: "/projects/smart-campus.webp",
    imageAlt: "Smart Campus app feed with stories, a featured spring fest event and community posts",
    accent: "#2EA8FF",
    links: [],
  },
];

export type MoreProject = {
  title: string;
  category: string;
  summary: string;
  architecture: string;
  stack: string[];
};

export const moreProjects: MoreProject[] = [
  {
    title: "Glimere Commerce",
    category: "Fashion",
    summary: "Catalog-to-checkout shopping with optimised image loading and brand-led micro-animations.",
    architecture: "Established Provider-based cart & catalog caching conventions for low-bandwidth browsing, contributing to +40% organic downloads.",
    stack: ["Flutter", "REST", "Animations"],
  },
  {
    title: "Wanna Chat",
    category: "Real-time",
    summary: "Community chat with image sharing, reaction chips, host badges and an animated, modal-driven UX.",
    architecture: "BLoC-driven message stream with optimistic reaction updates, media picker integration, and host-role badge rendering.",
    stack: ["Flutter", "BLoC", "image_picker"],
  },
  {
    title: "Trivia Game",
    category: "Game",
    summary: "Layered answer tiles with vote-fill effects, card-flip transitions and a five-controller cosmic loader.",
    architecture: "CustomPainter progress fills and coordinated multi-controller AnimationControllers for 60fps card flips and reveal sequences.",
    stack: ["Flutter", "CustomPainter", "Animations"],
  },
];
