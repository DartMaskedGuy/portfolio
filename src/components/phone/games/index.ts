import type { GameId, GameMeta } from "../types";
import { CardFlipDemo } from "./card-flip-demo";
import { MultiplierDemo } from "./multiplier-demo";
import { TriviaDemo } from "./trivia-demo";

export const games: GameMeta[] = [
  {
    id: "trivia",
    label: "Live Trivia",
    short: "Trivia",
    accent: "#F5B544",
    skill: "Event-driven state, synced countdowns & server-authoritative scoring.",
    telemetry: { top: "ws: connected", bottom: "build passing" },
    initialEvent: "emit(TimerTicked)",
    Component: TriviaDemo,
  },
  {
    id: "multiplier",
    label: "Multiplier",
    short: "Rush",
    accent: "#34d399",
    skill: "Continuous 60fps streaming updates & race-safe cash-out locking.",
    telemetry: { top: "tick: 16ms · 60fps", bottom: "lock: atomic" },
    initialEvent: "bet: ₦500 queued",
    Component: MultiplierDemo,
  },
  {
    id: "flip",
    label: "Card Flip",
    short: "Flip",
    accent: "#a78bfa",
    skill: "Tactile 3D transforms, spring physics & optimistic UI state.",
    telemetry: { top: "anim: 60fps", bottom: "optimistic: on" },
    initialEvent: "state: synced",
    Component: CardFlipDemo,
  },
];

export const gameById = (id: GameId) => games.find((g) => g.id === id)!;
