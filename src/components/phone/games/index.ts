import type { GameId, GameMeta } from "../types";
import { IconMatchDemo } from "./icon-match-demo";
import { PenaltyDemo } from "./penalty-demo";
import { TriviaDemo } from "./trivia-demo";

export const games: GameMeta[] = [
  {
    id: "trivia",
    label: "Live Trivia",
    short: "Trivia",
    accent: "#F5B544",
    skill: "Real-time room sync, synced countdowns & server-authoritative scoring.",
    telemetry: { top: "ws: connected", bottom: "build passing" },
    initialEvent: "emit(TimerTicked)",
    Component: TriviaDemo,
  },
  {
    id: "match",
    label: "Icon Match",
    short: "Match",
    accent: "#a78bfa",
    skill: "Tactile 3D card flips, clean state transitions & a snappy reset loop.",
    telemetry: { top: "anim: 60fps", bottom: "state: local" },
    initialEvent: "state: idle",
    Component: IconMatchDemo,
  },
  {
    id: "penalty",
    label: "Penalty Kick",
    short: "Penalty",
    accent: "#34d399",
    skill: "Shot-clock timing, spring-physics dives & instant touch feedback.",
    telemetry: { top: "clock: 100ms tick", bottom: "input: <16ms" },
    initialEvent: "emit(ShotClockTicked)",
    Component: PenaltyDemo,
  },
];

export const gameById = (id: GameId) => games.find((g) => g.id === id)!;
