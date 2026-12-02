"use client";

import { AnimatePresence, motion } from "motion/react";
import { Flame, Rocket, RotateCcw, Shield, Zap, type LucideIcon } from "lucide-react";
import { useEffect, useReducer } from "react";
import { EASE, cn } from "@/lib/utils";
import type { GameProps } from "../types";

const ICONS: { name: string; Icon: LucideIcon; color: string }[] = [
  { name: "Bolt", Icon: Zap, color: "#54c5f8" },
  { name: "Rocket", Icon: Rocket, color: "#a78bfa" },
  { name: "Flame", Icon: Flame, color: "#F5B544" },
  { name: "Shield", Icon: Shield, color: "#34d399" },
];
const PAIRS = ICONS.length;
const MISMATCH_MS = 600;
const AUTO_RESET_MS = 4200;

type Card = { id: number; v: number };
/** The visible state machine: idle → flipped → checking → matched → cleared. */
type Status = "idle" | "flipped" | "checking" | "matched" | "cleared";
const STATUSES: Status[] = ["idle", "flipped", "checking", "matched", "cleared"];

type State = {
  deck: Card[];
  flipped: number[]; // face-up, unmatched card indices
  matched: number[]; // icon indices already paired
  moves: number;
  best: number | null;
  status: Status;
  elapsed: number; // ms, ticks only while a round is in progress
  game: number;
};

type Action =
  | { type: "flip"; index: number }
  | { type: "hide" }
  | { type: "settle" }
  | { type: "tick"; ms: number }
  | { type: "reset"; deck: Card[] };

// Deterministic first deal so server and client render identically.
const FIRST_DEAL: Card[] = [2, 0, 3, 1, 1, 3, 0, 2].map((v, id) => ({ id, v }));

function shuffledDeck(): Card[] {
  const vals = ICONS.flatMap((_, i) => [i, i]);
  for (let i = vals.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [vals[i], vals[j]] = [vals[j], vals[i]];
  }
  return vals.map((v, id) => ({ id, v }));
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "flip": {
      const { index } = action;
      const card = state.deck[index];
      if (
        state.status === "cleared" ||
        state.flipped.length >= 2 ||
        state.flipped.includes(index) ||
        state.matched.includes(card.v)
      ) {
        return state;
      }
      if (state.flipped.length === 0) return { ...state, flipped: [index], status: "flipped" };

      // Second card: compare.
      const moves = state.moves + 1;
      const first = state.deck[state.flipped[0]];
      if (first.v === card.v) {
        const matched = [...state.matched, card.v];
        const cleared = matched.length === PAIRS;
        return {
          ...state,
          flipped: [],
          matched,
          moves,
          status: cleared ? "cleared" : "matched",
          best: cleared ? Math.min(state.best ?? Infinity, moves) : state.best,
        };
      }
      return { ...state, flipped: [state.flipped[0], index], moves, status: "checking" };
    }
    case "hide":
      return { ...state, flipped: [], status: "idle" };
    case "settle":
      return state.status === "matched" ? { ...state, status: "idle" } : state;
    case "tick":
      return { ...state, elapsed: state.elapsed + action.ms };
    case "reset":
      return { ...state, deck: action.deck, flipped: [], matched: [], moves: 0, elapsed: 0, status: "idle", game: state.game + 1 };
  }
}

const initial: State = {
  deck: FIRST_DEAL,
  flipped: [],
  matched: [],
  moves: 0,
  best: null,
  status: "idle",
  elapsed: 0,
  game: 0,
};

export function IconMatchDemo({ running, emit }: GameProps) {
  const [state, dispatch] = useReducer(reducer, initial);
  const { deck, flipped, matched, moves, best, status, elapsed, game } = state;
  const cleared = status === "cleared";
  const started = moves > 0 || flipped.length > 0;
  const fresh = !started && matched.length === 0;

  // Mismatched pair flips back after a beat.
  useEffect(() => {
    if (status !== "checking") return;
    const id = window.setTimeout(() => dispatch({ type: "hide" }), MISMATCH_MS);
    return () => window.clearTimeout(id);
  }, [status]);

  // "matched" is a transient state — let it glow, then return to idle.
  useEffect(() => {
    if (status !== "matched") return;
    const id = window.setTimeout(() => dispatch({ type: "settle" }), 700);
    return () => window.clearTimeout(id);
  }, [status]);

  // Stopwatch: runs from the first flip until the board is cleared, pauses off-screen.
  useEffect(() => {
    if (!running || !started || cleared) return;
    const id = window.setInterval(() => dispatch({ type: "tick", ms: 100 }), 100);
    return () => window.clearInterval(id);
  }, [running, started, cleared]);

  // After a win, deal a fresh board unless the player hits Play again first.
  useEffect(() => {
    if (!cleared || !running) return;
    const id = window.setTimeout(() => dispatch({ type: "reset", deck: shuffledDeck() }), AUTO_RESET_MS);
    return () => window.clearTimeout(id);
  }, [cleared, running, game]);

  const playAgain = () => dispatch({ type: "reset", deck: shuffledDeck() });

  const event =
    status === "cleared"
      ? `state: cleared ✓ ${moves} moves`
      : status === "matched"
        ? "emit(PairMatched)"
        : status === "checking"
          ? "emit(PairMismatch)"
          : status === "flipped"
            ? "emit(CardFlipped)"
            : "state: idle";
  useEffect(() => emit(event), [event, emit]);

  const seconds = (elapsed / 1000).toFixed(1);

  return (
    <div className="absolute inset-0 flex flex-col bg-[#0b0a14] px-4 pb-7 pt-11 text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(110%_55%_at_50%_0%,rgba(139,92,246,0.35),transparent_62%),radial-gradient(80%_45%_at_50%_100%,rgba(84,197,248,0.14),transparent_70%)]"
      />

      {/* Header */}
      <div className="relative flex items-center justify-between">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-violet-300">Icon Match</p>
          <p className="mt-1 text-[13px] font-semibold">Find every pair</p>
        </div>
        <span className="flex gap-1" aria-label={`${matched.length} of ${PAIRS} pairs found`}>
          {ICONS.map((ic, i) => (
            <motion.span
              key={ic.name}
              className="size-2 rounded-full"
              animate={{ backgroundColor: matched.includes(i) ? ic.color : "rgba(255,255,255,0.15)" }}
            />
          ))}
        </span>
      </div>

      {/* Stats */}
      <div className="relative mt-4 grid grid-cols-3 gap-2">
        {[
          { label: "Moves", value: String(moves) },
          { label: "Best", value: best === null ? "—" : String(best) },
          { label: "Time", value: `${seconds}s` },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-2">
            <p className="text-[8px] uppercase tracking-[0.18em] text-white/45">{s.label}</p>
            <p className="mt-0.5 font-mono text-[14px] font-bold tabular-nums">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Board */}
      <div className="relative mt-4 grid grid-cols-4 gap-2" style={{ perspective: 700 }}>
        {deck.map((card, index) => {
          const ic = ICONS[card.v];
          const isMatched = matched.includes(card.v);
          const faceUp = isMatched || flipped.includes(index);
          const wrong = status === "checking" && flipped.includes(index);
          return (
            <motion.button
              key={`${game}-${card.id}`}
              type="button"
              onClick={() => dispatch({ type: "flip", index })}
              aria-label={faceUp ? `Card ${index + 1}: ${ic.name}${isMatched ? ", matched" : ""}` : `Card ${index + 1}, face down`}
              disabled={isMatched || cleared}
              className="relative aspect-[3/4] disabled:cursor-default"
              initial={{ opacity: 0, y: 12, scale: 0.9 }}
              animate={
                fresh && running
                  ? { opacity: 1, y: [0, -3, 0], scale: 1, x: 0 }
                  : { opacity: 1, y: 0, scale: isMatched ? [1, 1.07, 1] : 1, x: wrong ? [0, -3, 3, -2, 0] : 0 }
              }
              transition={
                fresh && running
                  ? {
                      y: { duration: 0.55, repeat: Infinity, repeatDelay: 2.8, delay: 0.6 + index * 0.07 },
                      opacity: { duration: 0.4, delay: index * 0.04 },
                      scale: { duration: 0.4, delay: index * 0.04 },
                    }
                  : { duration: 0.4, ease: EASE, x: { duration: 0.35, delay: 0.25 } }
              }
              whileTap={!faceUp ? { scale: 0.93 } : undefined}
            >
              <motion.span
                className="absolute inset-0 block"
                style={{ transformStyle: "preserve-3d" }}
                initial={false}
                animate={{ rotateY: faceUp ? 180 : 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 22 }}
              >
                {/* Back (face-down): dark glass */}
                <span
                  className="absolute inset-0 grid place-items-center overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-white/[0.09] to-white/[0.02] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                  style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
                >
                  <span aria-hidden className="absolute -left-1/2 top-0 h-full w-1/2 -skew-x-12 bg-white/[0.05]" />
                  <span aria-hidden className="size-2 rounded-full border border-white/25" />
                </span>
                {/* Front (face-up) */}
                <span
                  className={cn(
                    "absolute inset-0 grid place-items-center rounded-xl border bg-[#14121f]",
                    isMatched ? "border-transparent" : wrong ? "border-rose-400/60" : "border-white/15",
                  )}
                  style={{
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    transform: "rotateY(180deg)",
                    boxShadow: isMatched ? `0 0 0 1.5px ${ic.color}, 0 8px 22px -6px ${ic.color}99` : undefined,
                  }}
                >
                  <ic.Icon className="size-6" style={{ color: ic.color }} strokeWidth={2} />
                </span>
              </motion.span>
            </motion.button>
          );
        })}

        {/* Cleared overlay */}
        <AnimatePresence>
          {cleared && (
            <motion.div
              className="absolute -inset-1.5 grid place-items-center rounded-2xl bg-[#0b0a14]/80 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, delay: 0.4 }}
            >
              {Array.from({ length: 16 }).map((_, i) => {
                const angle = (i / 16) * Math.PI * 2;
                return (
                  <motion.span
                    key={i}
                    aria-hidden
                    className="absolute left-1/2 top-1/2 size-1.5 rounded-full"
                    style={{ backgroundColor: ICONS[i % PAIRS].color }}
                    initial={{ x: 0, y: 0, opacity: 1 }}
                    animate={{ x: Math.cos(angle) * 110, y: Math.sin(angle) * 70, opacity: 0 }}
                    transition={{ duration: 1.1, ease: EASE, delay: 0.45 }}
                  />
                );
              })}
              <motion.div
                className="relative text-center"
                initial={{ scale: 0.8, y: 8 }}
                animate={{ scale: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 18, delay: 0.45 }}
              >
                <p className="text-[20px] font-bold">Board cleared</p>
                <p className="mt-1 font-mono text-[11px] text-white/60">
                  {moves} moves · {seconds}s
                </p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Live state machine */}
      <div className="relative mt-4 rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
        <p className="mb-2 text-[9px] uppercase tracking-wider text-white/45">State</p>
        <ol className="flex flex-wrap items-center gap-1">
          {STATUSES.map((s, i) => {
            const active = s === status;
            return (
              <li key={s} className="flex items-center gap-1">
                <span
                  className={cn(
                    "relative rounded-md px-1.5 py-0.5 font-mono text-[9px] transition-colors duration-300",
                    active ? "text-[#140a2a]" : "text-white/40",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="icon-match-state"
                      className="absolute inset-0 rounded-md bg-violet-300"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    />
                  )}
                  <span className="relative">{s}</span>
                </span>
                {i < STATUSES.length - 1 && <span className="text-[8px] text-white/20">→</span>}
              </li>
            );
          })}
        </ol>
      </div>

      {/* Footer */}
      <div
        className="relative mt-auto flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.05] px-3 py-2.5 backdrop-blur"
        aria-live="polite"
      >
        <p className="text-[11px] text-white/60">
          {cleared
            ? "Nice — new board coming up."
            : status === "checking"
              ? "Not a pair."
              : status === "flipped"
                ? "Now find its pair."
                : status === "matched"
                  ? "Matched!"
                  : "Tap two cards."}
        </p>
        <motion.button
          type="button"
          onClick={playAgain}
          whileTap={{ scale: 0.95 }}
          className={cn(
            "flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[10px] font-bold transition-colors",
            cleared ? "bg-violet-300 text-[#140a2a]" : "bg-white/[0.08] text-white/80 hover:bg-white/[0.14]",
          )}
        >
          <RotateCcw className="size-3" strokeWidth={2.5} />
          Play again
        </motion.button>
      </div>
    </div>
  );
}
