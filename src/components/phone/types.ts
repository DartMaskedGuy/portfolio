import type { ComponentType } from "react";

export type GameId = "trivia" | "multiplier" | "flip";

/** Props every mini-game receives from the phone shell. */
export type GameProps = {
  /**
   * False when the phone is off-screen or the tab is hidden.
   * Games must pause every timer / animation frame while this is false.
   */
  running: boolean;
  /** Push the latest engineering event to the live telemetry pill beside the phone. */
  emit: (event: string) => void;
};

export type GameMeta = {
  id: GameId;
  /** Full name shown in the switcher. */
  label: string;
  /** Short label for narrow screens. */
  short: string;
  /** Accent used for the switcher pill and hero glow. */
  accent: string;
  /** What this demo proves, shown under the phone. */
  skill: string;
  /** Static telemetry pills around the device. */
  telemetry: { top: string; bottom: string };
  /** Initial value of the live event pill before the game emits anything. */
  initialEvent: string;
  Component: ComponentType<GameProps>;
};
