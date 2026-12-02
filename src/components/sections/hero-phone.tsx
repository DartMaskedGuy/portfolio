"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { EASE, cn } from "@/lib/utils";

const ROUND_SECONDS = 8;

const questions = [
  {
    q: "Which widget rebuilds only the part of the tree that changed?",
    options: [
      { label: "BlocBuilder", pct: 72 },
      { label: "StatefulWidget", pct: 18 },
      { label: "InheritedWidget", pct: 10 },
    ],
  },
  {
    q: "What keeps thousands of live players on the same second?",
    options: [
      { label: "WebSockets", pct: 81 },
      { label: "Polling", pct: 12 },
      { label: "Refreshing", pct: 7 },
    ],
  },
  {
    q: "Fastest way to ship a hotfix without a store review?",
    options: [
      { label: "Shorebird", pct: 64 },
      { label: "New release", pct: 27 },
      { label: "Hope", pct: 9 },
    ],
  },
];

/**
 * A miniature, self-playing live trivia session — a nod to Salary for Life.
 * Countdown → votes fill → answer reveal → next round.
 */
export function HeroPhone({ className }: { className?: string }) {
  const reduced = useReducedMotion();
  const [tick, setTick] = useState(0);

  // Everything derives from one tick: 8s countdown, then a 3s reveal, then next round.
  const cycle = ROUND_SECONDS + 3;
  const round = Math.floor(tick / cycle);
  const seconds = ROUND_SECONDS - (tick % cycle); // goes 8 → 0 → -2
  const revealed = seconds <= 0;
  const question = questions[round % questions.length];
  // Deterministic "live" jitter so SSR and client agree.
  const players = 42381 + Math.round(tick * 9 + Math.sin(tick * 1.7) * 37);

  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => setTick((t) => t + 1), 1000);
    return () => window.clearInterval(id);
  }, [reduced]);

  const shown = Math.max(0, seconds);
  const progress = shown / ROUND_SECONDS;
  const R = 15;
  const C = 2 * Math.PI * R;

  return (
    <div className={cn("relative", className)}>
      {/* Phone body */}
      <div className="relative aspect-[9/19] w-full rounded-[2.75rem] border border-white/15 bg-gradient-to-b from-[#1b1f26] to-[#0b0d10] p-[7px] shadow-[0_40px_120px_-20px_rgba(84,197,248,0.35),inset_0_1px_0_rgba(255,255,255,0.08)]">
        <div className="relative h-full w-full overflow-hidden rounded-[2.35rem] bg-[#0a0b12]">
          {/* Screen gradient */}
          <div className="absolute inset-0 bg-[radial-gradient(120%_60%_at_50%_0%,rgba(124,58,237,0.45),transparent_60%),radial-gradient(90%_50%_at_50%_100%,rgba(245,181,68,0.22),transparent_70%)]" />

          {/* Status bar + island */}
          <div className="relative flex items-center justify-between px-6 pt-3 text-[10px] font-semibold text-white/90">
            <span>9:41</span>
            <span className="absolute left-1/2 top-2 h-[22px] w-[78px] -translate-x-1/2 rounded-full bg-black" />
            <span className="flex items-center gap-1">
              <span className="flex items-end gap-[2px]">
                {[3, 5, 7, 9].map((h) => (
                  <span key={h} className="w-[2px] rounded-sm bg-white/90" style={{ height: h }} />
                ))}
              </span>
              <span className="ml-1 h-[9px] w-[18px] rounded-[3px] border border-white/60 p-[1px]">
                <span className="block h-full w-3/4 rounded-[1px] bg-white/90" />
              </span>
            </span>
          </div>

          <div className="relative flex h-[calc(100%-2rem)] flex-col px-4 pb-4 pt-4">
            {/* Session header */}
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.18em] text-rose-400">
                  <span className="pulse-dot size-1.5 rounded-full bg-rose-500" />
                  Live session
                </div>
                <p className="mt-1 text-[13px] font-semibold text-white">
                  Round {(round % 7) + 4} of 10
                </p>
              </div>
              {/* Countdown ring */}
              <div className="relative grid size-11 place-items-center">
                <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90">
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
                    transition={{ duration: seconds === ROUND_SECONDS ? 0.4 : 1, ease: seconds === ROUND_SECONDS ? EASE : "linear" }}
                  />
                </svg>
                <span className="font-mono text-[13px] font-bold tabular-nums text-white">
                  {String(shown).padStart(2, "0")}
                </span>
              </div>
            </div>

            <div className="mt-2 flex items-center gap-1.5 text-[10px] text-white/55">
              <span className="size-1.5 rounded-full bg-emerald-400" />
              <span className="tabular-nums">{players.toLocaleString("en-US")}</span> players online
            </div>

            {/* Question */}
            <div className="relative mt-5 min-h-[4.5rem]">
              <AnimatePresence mode="wait">
                <motion.p
                  key={round}
                  className="text-[15px] font-semibold leading-snug text-white"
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
            <div className="mt-4 flex flex-col gap-2.5">
              {question.options.map((opt, i) => {
                const correct = i === 0;
                return (
                  <div
                    key={`${round}-${opt.label}`}
                    className={cn(
                      "relative overflow-hidden rounded-xl border px-3 py-2.5 transition-colors duration-500",
                      revealed && correct
                        ? "border-emerald-400/70 bg-emerald-400/10"
                        : "border-white/10 bg-white/[0.04]",
                    )}
                  >
                    <motion.div
                      className={cn(
                        "absolute inset-y-0 left-0",
                        revealed && correct ? "bg-emerald-400/25" : "bg-white/[0.08]",
                      )}
                      initial={{ width: "0%" }}
                      animate={{ width: `${revealed ? opt.pct : opt.pct * (1 - progress) * 0.85}%` }}
                      transition={{ duration: 0.9, ease: EASE }}
                    />
                    <div className="relative flex items-center justify-between text-[12px]">
                      <span className="font-medium text-white">{opt.label}</span>
                      <span className="font-mono tabular-nums text-white/70">
                        {revealed ? `${opt.pct}%` : "··"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            <div className="mt-auto">
              <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.05] px-3 py-2.5 backdrop-blur">
                <div>
                  <p className="text-[9px] uppercase tracking-wider text-white/50">Prize pool</p>
                  <p className="text-[13px] font-bold text-[#F5B544]">₦5,000,000</p>
                </div>
                <div className="whitespace-nowrap rounded-full bg-[#F5B544] px-3 py-1.5 text-[10px] font-bold text-[#1a1203]">
                  {revealed ? "Next round" : "Lock answer"}
                </div>
              </div>
              <div className="mx-auto mt-3 h-1 w-24 rounded-full bg-white/40" />
            </div>
          </div>
        </div>
      </div>

      {/* Floating telemetry chips */}
      <FloatChip className="-left-8 top-[24%] sm:-left-28" delay={0}>
        <span className="size-1.5 rounded-full bg-emerald-400 pulse-dot" />
        <span>ws: connected</span>
      </FloatChip>
      <FloatChip className="-right-6 top-[62%] sm:-right-20" delay={1.2}>
        <span className="text-accent">●</span>
        <span>{revealed ? "emit(AnswerRevealed)" : "emit(TimerTicked)"}</span>
      </FloatChip>
      <FloatChip className="-left-6 bottom-[4%] sm:-left-24" delay={2.4}>
        <span className="text-emerald-400">✓</span>
        <span>build passing</span>
      </FloatChip>
    </div>
  );
}

function FloatChip({ children, className, delay }: { children: React.ReactNode; className?: string; delay: number }) {
  return (
    <motion.div
      className={cn(
        "absolute z-10 flex items-center gap-2 whitespace-nowrap rounded-full border border-line-strong bg-bg-elevated/85 px-3 py-1.5 font-mono text-[10px] text-fg-muted shadow-2xl backdrop-blur-xl sm:text-[11px]",
        className,
      )}
      animate={{ y: [0, -10, 0] }}
      transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay }}
    >
      {children}
    </motion.div>
  );
}
