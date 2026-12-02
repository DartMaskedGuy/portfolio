"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useReducer } from "react";
import { EASE, cn } from "@/lib/utils";
import type { GameProps } from "../types";

const QUESTION_SECONDS = 8;
const REVEAL_SECONDS = 3;

const questions = [
  {
    q: "Which widget rebuilds only the part of the tree that changed?",
    options: ["StatefulWidget", "BlocBuilder", "InheritedWidget"],
    answer: 1,
    votes: [18, 72, 10],
  },
  {
    q: "What keeps thousands of live players on the same second?",
    options: ["WebSockets", "Polling", "Pull-to-refresh"],
    answer: 0,
    votes: [81, 12, 7],
  },
  {
    q: "Fastest way to ship a Flutter hotfix without a store review?",
    options: ["New release", "Hope", "Shorebird"],
    answer: 2,
    votes: [27, 9, 64],
  },
  {
    q: "Which Dart feature makes event hierarchies exhaustive?",
    options: ["sealed classes", "mixins", "extensions"],
    answer: 0,
    votes: [69, 19, 12],
  },
];

type State = {
  round: number;
  /** QUESTION_SECONDS → 0 is the question; 0 → -REVEAL_SECONDS+1 is the reveal. */
  seconds: number;
  picked: number | null;
  score: number;
  streak: number;
};

type Action = { type: "tick" } | { type: "pick"; index: number };

const initial: State = { round: 0, seconds: QUESTION_SECONDS, picked: null, score: 0, streak: 0 };

function reducer(state: State, action: Action): State {
  const q = questions[state.round % questions.length];
  switch (action.type) {
    case "pick":
      if (state.seconds <= 0 || state.picked !== null) return state;
      return { ...state, picked: action.index };
    case "tick": {
      // Next round once the reveal has been shown.
      if (state.seconds <= -REVEAL_SECONDS + 1) {
        return { ...state, round: state.round + 1, seconds: QUESTION_SECONDS, picked: null };
      }
      const seconds = state.seconds - 1;
      // Score at the instant the timer hits zero — the "server" is authoritative.
      if (seconds === 0 && state.picked !== null) {
        const correct = state.picked === q.answer;
        return {
          ...state,
          seconds,
          score: state.score + (correct ? 1 : 0),
          streak: correct ? state.streak + 1 : 0,
        };
      }
      return { ...state, seconds };
    }
  }
}

export function TriviaDemo({ running, emit }: GameProps) {
  const [state, dispatch] = useReducer(reducer, initial);
  const { round, seconds, picked, score, streak } = state;
  const question = questions[round % questions.length];
  const revealed = seconds <= 0;
  const shown = Math.max(0, seconds);
  const progress = shown / QUESTION_SECONDS;
  const players = 42381 + round * 57 + (QUESTION_SECONDS - shown) * 9;

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => dispatch({ type: "tick" }), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  // Telemetry is derived from state, so it can never drift from what's on screen.
  const event = revealed
    ? picked === null
      ? "emit(AnswerRevealed)"
      : picked === question.answer
        ? "emit(AnswerCorrect) +1"
        : "emit(AnswerWrong)"
    : picked !== null
      ? "emit(AnswerLocked)"
      : "emit(TimerTicked)";
  useEffect(() => emit(event), [event, emit]);

  const leaderboard = [
    { name: "@ada.k", pts: 200 + round * 70, you: false },
    { name: "@tunde_o", pts: 120 + round * 55, you: false },
    { name: "You", pts: score * 150, you: true },
  ].sort((a, b) => b.pts - a.pts);

  const R = 15;
  const C = 2 * Math.PI * R;

  return (
    <div className="absolute inset-0 flex flex-col bg-[#0a0b12] px-4 pb-7 pt-11 text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_60%_at_50%_0%,rgba(124,58,237,0.45),transparent_60%),radial-gradient(90%_50%_at_50%_100%,rgba(245,181,68,0.22),transparent_70%)]"
      />

      {/* Session header */}
      <div className="relative flex items-center justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.18em] text-rose-400">
            <span className="pulse-dot size-1.5 rounded-full bg-rose-500" />
            Live session
          </div>
          <p className="mt-1 text-[13px] font-semibold">Round {(round % 7) + 4} of 10</p>
        </div>
        <div className="relative grid size-11 place-items-center" aria-label={`${shown} seconds left`}>
          <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90" aria-hidden>
            <circle cx="18" cy="18" r={R} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="3" />
            <motion.circle
              cx="18"
              cy="18"
              r={R}
              fill="none"
              stroke={revealed ? "#4ade80" : "#F5B544"}
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={C}
              animate={{ strokeDashoffset: C * (1 - progress) }}
              transition={{
                duration: seconds === QUESTION_SECONDS ? 0.4 : 1,
                ease: seconds === QUESTION_SECONDS ? EASE : "linear",
              }}
            />
          </svg>
          <span className="font-mono text-[13px] font-bold tabular-nums">{String(shown).padStart(2, "0")}</span>
        </div>
      </div>

      <div className="relative mt-2 flex items-center gap-1.5 text-[10px] text-white/55">
        <span className="size-1.5 rounded-full bg-emerald-400" />
        <span className="tabular-nums">{players.toLocaleString("en-US")}</span> players online
      </div>

      {/* Question */}
      <div className="relative mt-5 min-h-[4.75rem]">
        <AnimatePresence mode="wait">
          <motion.p
            key={round}
            className="text-[15px] font-semibold leading-snug"
            initial={{ opacity: 0, y: 12, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -12, filter: "blur(4px)" }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            {question.q}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Options */}
      <div className="relative mt-3 flex flex-col gap-2.5" role="group" aria-label="Answers">
        {question.options.map((label, i) => {
          const isAnswer = i === question.answer;
          const isPicked = i === picked;
          const pct = question.votes[i];
          return (
            <motion.button
              type="button"
              key={`${round}-${label}`}
              onClick={() => dispatch({ type: "pick", index: i })}
              disabled={revealed || picked !== null}
              aria-pressed={isPicked}
              whileTap={{ scale: 0.97 }}
              className={cn(
                "relative overflow-hidden rounded-xl border px-3 py-2.5 text-left transition-colors duration-500 disabled:cursor-default",
                revealed && isAnswer
                  ? "border-emerald-400/70 bg-emerald-400/10"
                  : revealed && isPicked
                    ? "border-rose-400/70 bg-rose-400/10"
                    : isPicked
                      ? "border-[#F5B544]/80 bg-[#F5B544]/10"
                      : "border-white/10 bg-white/[0.04] hover:border-white/25",
              )}
            >
              <motion.span
                aria-hidden
                className={cn(
                  "absolute inset-y-0 left-0",
                  revealed && isAnswer ? "bg-emerald-400/25" : isPicked ? "bg-[#F5B544]/15" : "bg-white/[0.08]",
                )}
                initial={{ width: "0%" }}
                animate={{ width: `${revealed ? pct : pct * (1 - progress) * 0.85}%` }}
                transition={{ duration: 0.9, ease: EASE }}
              />
              <span className="relative flex items-center justify-between text-[12px]">
                <span className="font-medium">{label}</span>
                <span className="font-mono tabular-nums text-white/70">
                  {revealed ? `${pct}%` : isPicked ? "locked" : "··"}
                </span>
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Live leaderboard — you climb as you score */}
      <div className="relative mt-4 rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
        <p className="mb-1.5 flex items-center justify-between text-[9px] uppercase tracking-wider text-white/45">
          <span>Leaderboard</span>
          <span className="font-mono normal-case tracking-normal text-white/35">live</span>
        </p>
        <ol className="space-y-1">
          {leaderboard.map((p, i) => (
            <motion.li
              layout
              key={p.name}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              className={cn(
                "flex items-center justify-between rounded-lg px-2 py-1 text-[11px]",
                p.you ? "bg-[#F5B544]/15 text-[#F5B544]" : "text-white/75",
              )}
            >
              <span className="flex items-center gap-2">
                <span className="w-3 font-mono text-white/40">{i + 1}</span>
                <span className="font-medium">{p.name}</span>
              </span>
              <span className="font-mono tabular-nums">{p.pts.toLocaleString("en-US")}</span>
            </motion.li>
          ))}
        </ol>
      </div>

      {/* Footer */}
      <div className="relative mt-auto flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.05] px-3 py-2.5 backdrop-blur">
        <div>
          <p className="text-[9px] uppercase tracking-wider text-white/50">Score · streak</p>
          <p className="text-[13px] font-bold tabular-nums text-[#F5B544]" aria-live="polite">
            {score} pts · {streak}🔥
          </p>
        </div>
        <div className="whitespace-nowrap rounded-full bg-[#F5B544] px-3 py-1.5 text-[10px] font-bold text-[#1a1203]">
          {revealed ? (picked === question.answer ? "Correct!" : "Next round") : picked !== null ? "Locked ✓" : "Tap an answer"}
        </div>
      </div>
    </div>
  );
}
