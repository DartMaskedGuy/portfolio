"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useReducer, useState } from "react";
import { EASE, cn } from "@/lib/utils";
import type { GameProps } from "../types";

const VALUES = [
  { label: "2×", value: 2, color: "#54c5f8" },
  { label: "5×", value: 5, color: "#a78bfa" },
  { label: "10×", value: 10, color: "#F5B544" },
] as const;

type Card = { id: number; v: 0 | 1 | 2 };

/** Simulated real-time feed of other players' wins. */
const FEED: { who: string; v: Card["v"] }[] = [
  { who: "@kemi", v: 2 },
  { who: "@dayo_b", v: 1 },
  { who: "@ifeoma", v: 0 },
  { who: "@seun.j", v: 2 },
  { who: "@bola", v: 1 },
  { who: "@chidi", v: 0 },
];
type LastEvent = "idle" | "flip" | "match" | "miss" | "won";

type State = {
  deck: Card[];
  flipped: number[]; // indices currently face-up but unmatched
  matched: number[]; // value indices that have been paired
  moves: number;
  best: number | null;
  last: LastEvent;
  game: number;
};

type Action = { type: "flip"; index: number } | { type: "hide" } | { type: "reset"; deck: Card[] };

// Deterministic first deal so server and client render identically.
const FIRST_DEAL: Card[] = [1, 0, 2, 0, 2, 1].map((v, id) => ({ id, v: v as Card["v"] }));

function shuffledDeck(): Card[] {
  const vals: Card["v"][] = [0, 0, 1, 1, 2, 2];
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
        state.flipped.length >= 2 ||
        state.flipped.includes(index) ||
        state.matched.includes(card.v) ||
        state.matched.length === VALUES.length
      ) {
        return state;
      }
      if (state.flipped.length === 0) return { ...state, flipped: [index], last: "flip" };

      const first = state.deck[state.flipped[0]];
      const moves = state.moves + 1;
      if (first.v === card.v) {
        const matched = [...state.matched, card.v];
        const won = matched.length === VALUES.length;
        return {
          ...state,
          flipped: [],
          matched,
          moves,
          best: won ? Math.min(state.best ?? Infinity, moves) : state.best,
          last: won ? "won" : "match",
        };
      }
      return { ...state, flipped: [state.flipped[0], index], moves, last: "miss" };
    }
    case "hide":
      return { ...state, flipped: [], last: "idle" };
    case "reset":
      return { ...state, deck: action.deck, flipped: [], matched: [], moves: 0, last: "idle", game: state.game + 1 };
  }
}

const initial: State = { deck: FIRST_DEAL, flipped: [], matched: [], moves: 0, best: null, last: "idle", game: 0 };

export function CardFlipDemo({ running, emit }: GameProps) {
  const [state, dispatch] = useReducer(reducer, initial);
  const { deck, flipped, matched, moves, best, last, game } = state;
  const won = matched.length === VALUES.length;
  const mismatch = flipped.length === 2;
  const idle = moves === 0 && flipped.length === 0;

  // Flip a mismatched pair back down.
  useEffect(() => {
    if (!mismatch) return;
    const id = window.setTimeout(() => dispatch({ type: "hide" }), 850);
    return () => window.clearTimeout(id);
  }, [mismatch]);

  // Celebrate, then deal a fresh board.
  useEffect(() => {
    if (!won || !running) return;
    const id = window.setTimeout(() => dispatch({ type: "reset", deck: shuffledDeck() }), 2800);
    return () => window.clearTimeout(id);
  }, [won, running]);

  const event =
    last === "won"
      ? "state: synced ✓ cleared"
      : last === "match"
        ? "emit(PairMatched)"
        : last === "miss"
          ? "emit(PairMismatch)"
          : last === "flip"
            ? "emit(CardFlipped)"
            : "state: synced";
  useEffect(() => emit(event), [event, emit]);

  const prize = matched.reduce((sum, v) => sum + VALUES[v].value, 0);

  const [feedTick, setFeedTick] = useState(0);
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setFeedTick((t) => t + 1), 2400);
    return () => window.clearInterval(id);
  }, [running]);
  const feed = [0, 1, 2].map((i) => {
    const n = feedTick + 2 - i; // newest first
    return { n, ...FEED[n % FEED.length] };
  });

  return (
    <div className="absolute inset-0 flex flex-col bg-[#0b0814] px-4 pb-7 pt-11 text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(110%_55%_at_50%_0%,rgba(139,92,246,0.4),transparent_62%),radial-gradient(80%_45%_at_50%_100%,rgba(84,197,248,0.16),transparent_70%)]"
      />

      {/* Header */}
      <div className="relative flex items-center justify-between">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-violet-300">Flip 2 Win</p>
          <p className="mt-1 text-[13px] font-semibold">Match the multipliers</p>
        </div>
        {/* Optimistic sync indicator: amber on every local change, green once "confirmed". */}
        <motion.span
          key={`${moves}-${flipped.length}-${game}`}
          className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-2 py-1 font-mono text-[9px]"
          initial={{ color: "#F5B544" }}
          animate={{ color: "#4ade80" }}
          transition={{ duration: 0.5, delay: 0.25 }}
        >
          <span className="size-1.5 rounded-full bg-current" />
          synced
        </motion.span>
      </div>

      <div className="relative mt-3 flex items-center gap-3 font-mono text-[10px] text-white/55">
        <span>
          Moves <span className="tabular-nums text-white">{moves}</span>
        </span>
        <span className="text-white/20">/</span>
        <span>
          Best <span className="tabular-nums text-white">{best ?? "—"}</span>
        </span>
        <span className="ml-auto flex gap-1" aria-label={`${matched.length} of 3 pairs found`}>
          {VALUES.map((val, i) => (
            <motion.span
              key={val.label}
              className="size-2 rounded-full"
              animate={{ backgroundColor: matched.includes(i as Card["v"]) ? val.color : "rgba(255,255,255,0.15)" }}
            />
          ))}
        </span>
      </div>

      {/* Board */}
      <div className="relative mt-5 grid grid-cols-3 gap-2.5" style={{ perspective: 800 }}>
        {deck.map((card, index) => {
          const val = VALUES[card.v];
          const isMatched = matched.includes(card.v);
          const faceUp = isMatched || flipped.includes(index);
          return (
            <motion.button
              key={`${game}-${card.id}`}
              type="button"
              onClick={() => dispatch({ type: "flip", index })}
              aria-label={faceUp ? `Card ${index + 1}: ${val.label}${isMatched ? ", matched" : ""}` : `Card ${index + 1}, face down`}
              disabled={isMatched || won}
              className="relative aspect-[3/4] disabled:cursor-default"
              initial={{ opacity: 0, y: 14, scale: 0.9 }}
              animate={
                idle && running
                  ? { opacity: 1, y: [0, -4, 0], scale: 1 }
                  : { opacity: 1, y: 0, scale: isMatched ? [1, 1.08, 1] : 1 }
              }
              transition={
                idle && running
                  ? { y: { duration: 0.6, repeat: Infinity, repeatDelay: 2.6, delay: 0.6 + index * 0.08 }, opacity: { duration: 0.4, delay: index * 0.05 } }
                  : { duration: 0.45, ease: EASE, delay: game > 0 && moves === 0 ? index * 0.05 : 0 }
              }
              whileTap={!faceUp ? { scale: 0.94 } : undefined}
            >
              <motion.span
                className="absolute inset-0 block"
                style={{ transformStyle: "preserve-3d" }}
                initial={false}
                animate={{ rotateY: faceUp ? 180 : 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 22 }}
              >
                {/* Back (face-down) */}
                <span
                  className="absolute inset-0 grid place-items-center overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-[#2a1f4a] to-[#140f24]"
                  style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
                >
                  <span
                    aria-hidden
                    className="absolute inset-1.5 rounded-lg border border-white/[0.06] bg-[repeating-linear-gradient(45deg,rgba(255,255,255,0.04)_0_4px,transparent_4px_9px)]"
                  />
                  <span className="relative font-mono text-[11px] font-bold tracking-widest text-white/50">MO</span>
                </span>
                {/* Front (face-up) */}
                <span
                  className={cn(
                    "absolute inset-0 flex flex-col items-center justify-center rounded-xl border bg-[#120f1c]",
                    isMatched ? "border-transparent" : "border-white/15",
                  )}
                  style={{
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    transform: "rotateY(180deg)",
                    boxShadow: isMatched ? `0 0 0 1.5px ${val.color}, 0 8px 24px -6px ${val.color}88` : undefined,
                  }}
                >
                  <span className="text-[22px] font-bold tracking-tight" style={{ color: val.color }}>
                    {val.label}
                  </span>
                  <span className="mt-0.5 text-[8px] uppercase tracking-[0.18em] text-white/40">multiplier</span>
                </span>
              </motion.span>
            </motion.button>
          );
        })}

        {/* Win overlay */}
        <AnimatePresence>
          {won && (
            <motion.div
              className="absolute -inset-2 grid place-items-center rounded-2xl bg-[#0b0814]/80 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, delay: 0.45 }}
            >
              {Array.from({ length: 14 }).map((_, i) => {
                const angle = (i / 14) * Math.PI * 2;
                return (
                  <motion.span
                    key={i}
                    aria-hidden
                    className="absolute left-1/2 top-1/2 size-1.5 rounded-full"
                    style={{ backgroundColor: VALUES[i % 3].color }}
                    initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                    animate={{ x: Math.cos(angle) * 90, y: Math.sin(angle) * 70, opacity: 0, scale: 0.4 }}
                    transition={{ duration: 1.1, ease: EASE, delay: 0.5 }}
                  />
                );
              })}
              <motion.div
                className="relative text-center"
                initial={{ scale: 0.8, y: 8 }}
                animate={{ scale: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 18, delay: 0.5 }}
              >
                <p className="text-[22px] font-bold">Board cleared</p>
                <p className="mt-1 font-mono text-[11px] text-white/60">
                  +{prize}× in {moves} moves
                </p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Live wins feed */}
      <div className="relative mt-5 rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
        <p className="mb-1.5 flex items-center justify-between text-[9px] uppercase tracking-wider text-white/45">
          <span>Live wins</span>
          <span className="flex items-center gap-1 font-mono normal-case tracking-normal text-white/35">
            <span className="pulse-dot size-1 rounded-full bg-emerald-400" />
            stream
          </span>
        </p>
        <ul className="relative h-[4.5rem] overflow-hidden">
          <AnimatePresence initial={false}>
            {feed.map((f, i) => (
              <motion.li
                key={f.n}
                className="absolute inset-x-0 flex items-center justify-between text-[11px]"
                initial={{ opacity: 0, y: -18 }}
                animate={{ opacity: 1 - i * 0.28, y: i * 24 }}
                exit={{ opacity: 0, y: 72 }}
                transition={{ duration: 0.5, ease: EASE }}
              >
                <span className="text-white/75">
                  <span className="font-medium text-white">{f.who}</span> matched
                </span>
                <span className="font-mono font-bold" style={{ color: VALUES[f.v].color }}>
                  {VALUES[f.v].label}
                </span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>

      {/* Footer */}
      <div className="relative mt-auto rounded-2xl border border-white/10 bg-white/[0.05] px-3 py-2.5 backdrop-blur" aria-live="polite">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[9px] uppercase tracking-wider text-white/50">Prize multiplier</p>
            <p className="text-[13px] font-bold tabular-nums text-violet-300">{prize}×</p>
          </div>
          <span className="whitespace-nowrap rounded-full bg-violet-400 px-3 py-1.5 text-[10px] font-bold text-[#140a2a]">
            {won ? "New board…" : mismatch ? "No match" : flipped.length === 1 ? "Pick its pair" : "Tap two cards"}
          </span>
        </div>
      </div>
    </div>
  );
}
