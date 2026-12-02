"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useReducer } from "react";
import { EASE, cn } from "@/lib/utils";
import type { GameProps } from "../types";

const TURNS = 6; // 3 kicks each, alternating: you shoot, then you keep
const CLOCK = 30; // tenths of a second → 3.0s shot clock
const RESOLVE_MS = 1600;
const FINAL_MS = 3400;

type Zone = 0 | 1 | 2;
type Role = "shoot" | "keep";
type Kick = "goal" | "miss";
type Phase = "aim" | "resolve" | "final";

const ZONES = ["left", "centre", "right"] as const;
/** Horizontal landing offsets (px) for ball and keeper, per zone. */
const ZONE_X = [-68, 0, 68];
/** Pitch geometry (px). Ball travel is derived from it so resizing the pitch can't break the shot. */
const PITCH_H = 272;
const GOAL_TOP = 12;
const GOAL_H = 92;
const BALL_BOTTOM = 18;
const BALL_SIZE = 22;
const TO_GOAL = -(PITCH_H - BALL_BOTTOM - BALL_SIZE / 2 - (GOAL_TOP + GOAL_H / 2)); // ≈ -185

const roleFor = (turn: number): Role => (turn % 2 === 0 ? "shoot" : "keep");

/** The CPU's decision for a kick. Only ever called from event handlers and timers, never render. */
const cpuRoll = () => Math.random();

type Last = { role: Role; shot: Zone; dive: Zone; goal: boolean; timedOut: boolean };

type State = {
  match: number;
  turn: number;
  phase: Phase;
  clock: number;
  you: number;
  cpu: number;
  youKicks: Kick[];
  cpuKicks: Kick[];
  last: Last | null;
  record: { w: number; l: number; d: number };
};

type Action =
  | { type: "tick"; rand: number }
  | { type: "pick"; zone: Zone; rand: number }
  | { type: "next" }
  | { type: "rematch" };

const initial: State = {
  match: 1,
  turn: 0,
  phase: "aim",
  clock: CLOCK,
  you: 0,
  cpu: 0,
  youKicks: [],
  cpuKicks: [],
  last: null,
  record: { w: 0, l: 0, d: 0 },
};

/** Randomness is generated outside (in callbacks) and passed in, keeping the reducer pure. */
function resolve(state: State, zone: Zone | null, rand: number): State {
  const cpuZone = Math.min(2, Math.floor(rand * 3)) as Zone;
  const role = roleFor(state.turn);
  const timedOut = zone === null;
  let last: Last;
  if (role === "shoot") {
    // Too slow = a scuffed shot straight at the keeper.
    last = timedOut
      ? { role, shot: 1, dive: 1, goal: false, timedOut }
      : { role, shot: zone, dive: cpuZone, goal: zone !== cpuZone, timedOut };
  } else {
    const dive = zone ?? 1; // frozen keeper stays central
    last = { role, shot: cpuZone, dive, goal: cpuZone !== dive, timedOut };
  }
  const kick: Kick = last.goal ? "goal" : "miss";
  return {
    ...state,
    phase: "resolve",
    last,
    you: state.you + (role === "shoot" && last.goal ? 1 : 0),
    cpu: state.cpu + (role === "keep" && last.goal ? 1 : 0),
    youKicks: role === "shoot" ? [...state.youKicks, kick] : state.youKicks,
    cpuKicks: role === "keep" ? [...state.cpuKicks, kick] : state.cpuKicks,
  };
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "tick": {
      if (state.phase !== "aim") return state;
      if (state.clock <= 1) return resolve({ ...state, clock: 0 }, null, action.rand);
      return { ...state, clock: state.clock - 1 };
    }
    case "pick":
      if (state.phase !== "aim") return state;
      return resolve(state, action.zone, action.rand);
    case "next": {
      if (state.phase !== "resolve") return state;
      const turn = state.turn + 1;
      const remainingYou = Math.ceil((TURNS - turn) / 2);
      const remainingCpu = Math.floor((TURNS - turn) / 2);
      // End early once the result is mathematically decided.
      const decided = state.you > state.cpu + remainingCpu || state.cpu > state.you + remainingYou;
      if (turn >= TURNS || decided) {
        const r = state.record;
        const record =
          state.you > state.cpu ? { ...r, w: r.w + 1 } : state.you < state.cpu ? { ...r, l: r.l + 1 } : { ...r, d: r.d + 1 };
        return { ...state, turn, phase: "final", record };
      }
      return { ...state, turn, phase: "aim", clock: CLOCK, last: null };
    }
    case "rematch":
      return { ...initial, match: state.match + 1, record: state.record };
  }
}

export function PenaltyDemo({ running, emit }: GameProps) {
  const [state, dispatch] = useReducer(reducer, initial);
  const { match, turn, phase, clock, you, cpu, youKicks, cpuKicks, last, record } = state;
  const role = roleFor(Math.min(turn, TURNS - 1));

  // Shot clock — 100ms resolution, paused off-screen.
  useEffect(() => {
    if (!running || phase !== "aim") return;
    const id = window.setInterval(() => dispatch({ type: "tick", rand: cpuRoll() }), 100);
    return () => window.clearInterval(id);
  }, [running, phase]);

  useEffect(() => {
    if (phase !== "resolve") return;
    const id = window.setTimeout(() => dispatch({ type: "next" }), RESOLVE_MS);
    return () => window.clearTimeout(id);
  }, [phase, turn]);

  useEffect(() => {
    if (phase !== "final" || !running) return;
    const id = window.setTimeout(() => dispatch({ type: "rematch" }), FINAL_MS);
    return () => window.clearTimeout(id);
  }, [phase, running]);

  const pick = (zone: Zone) => dispatch({ type: "pick", zone, rand: cpuRoll() });

  const event =
    phase === "final"
      ? `result: you ${you}–${cpu} cpu`
      : phase === "resolve" && last
        ? last.timedOut && last.role === "shoot"
          ? "emit(ShotClockExpired)"
          : last.role === "shoot"
            ? last.goal
              ? "emit(Goal) you +1"
              : "emit(ShotSaved)"
            : last.goal
              ? "emit(Goal) cpu +1"
              : "emit(Save) ✓"
        : role === "shoot"
          ? "emit(ShotClockTicked)"
          : "emit(AwaitingDive)";
  useEffect(() => emit(event), [event, emit]);

  // Result banner for the current kick.
  const banner =
    phase === "resolve" && last
      ? last.timedOut && last.role === "shoot"
        ? { text: "Too slow!", good: false }
        : last.role === "shoot"
          ? { text: last.goal ? "GOAL!" : "Saved!", good: last.goal }
          : { text: last.goal ? "Conceded" : "SAVED!", good: !last.goal }
      : null;

  const keeperIsYou = role === "keep";
  const keeperColor = keeperIsYou ? "#34d399" : "#fb7185";

  return (
    <div className="absolute inset-0 flex flex-col bg-[#06100b] px-4 pb-7 pt-11 text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(110%_55%_at_50%_0%,rgba(52,211,153,0.28),transparent_62%),radial-gradient(80%_40%_at_50%_100%,rgba(84,197,248,0.12),transparent_70%)]"
      />

      {/* Header */}
      <div className="relative flex items-center justify-between">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-emerald-300">Penalty Shootout</p>
          <p className="mt-1 text-[13px] font-semibold">Match #{match}</p>
        </div>
        <p className="font-mono text-[10px] text-white/50">
          W {record.w} · L {record.l} · D {record.d}
        </p>
      </div>

      {/* Scoreboard */}
      <div className="relative mt-3 grid grid-cols-[1fr_auto_1fr] items-center rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2.5">
        <Side label="You" kicks={youKicks} align="start" color="#34d399" />
        <p className="px-3 text-center font-mono text-[22px] font-bold tabular-nums" aria-live="polite">
          <motion.span key={`y${you}`} initial={{ scale: 1.4, color: "#34d399" }} animate={{ scale: 1, color: "#fff" }} className="inline-block">
            {you}
          </motion.span>
          <span className="mx-1.5 text-white/30">–</span>
          <motion.span key={`c${cpu}`} initial={{ scale: 1.4, color: "#fb7185" }} animate={{ scale: 1, color: "#fff" }} className="inline-block">
            {cpu}
          </motion.span>
        </p>
        <Side label="CPU" kicks={cpuKicks} align="end" color="#fb7185" />
      </div>

      {/* Role + shot clock */}
      <div className="relative mt-3">
        <div className="flex items-center justify-between text-[11px]">
          <AnimatePresence mode="wait">
            <motion.p
              key={`${phase}-${turn}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="font-medium"
            >
              {phase === "final"
                ? you > cpu
                  ? "You win the shootout 🏆"
                  : you < cpu
                    ? "CPU takes it this time"
                    : "Honours even"
                : role === "shoot"
                  ? "Your shot — pick a corner"
                  : "You're in goal — pick a dive"}
            </motion.p>
          </AnimatePresence>
          <span
            className={cn(
              "font-mono font-bold tabular-nums",
              phase === "aim" && clock <= 10 ? "text-rose-400" : "text-white/70",
            )}
          >
            {phase === "aim" ? `${(clock / 10).toFixed(1)}s` : "—"}
          </span>
        </div>
        <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/10">
          <div
            className={cn(
              "h-full origin-left rounded-full transition-[transform,background-color] duration-100 ease-linear",
              clock <= 10 ? "bg-rose-400" : "bg-emerald-400",
            )}
            style={{ transform: `scaleX(${phase === "aim" ? clock / CLOCK : 0})` }}
          />
        </div>
      </div>

      {/* Pitch */}
      <div style={{ height: PITCH_H }}
        className="relative mt-3 overflow-hidden rounded-2xl border border-white/10 bg-[repeating-linear-gradient(180deg,#0f4a2f_0_26px,#125536_26px_52px)]">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(90%_70%_at_50%_40%,transparent,rgba(0,0,0,0.45))]" />
        {/* Box markings */}
        <div aria-hidden className="absolute inset-x-5 top-[104px] h-[92px] border-x border-b border-white/25" />
        <div aria-hidden className="absolute bottom-[26px] left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-white/60" />

        {/* Goal */}
        <div className="absolute left-1/2 top-3 h-[92px] w-[88%] -translate-x-1/2">
          <div
            aria-hidden
            className="absolute inset-0 rounded-t-sm border-x-[3px] border-t-[3px] border-white bg-[linear-gradient(rgba(255,255,255,0.14)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.14)_1px,transparent_1px)] bg-[length:9px_9px] shadow-[0_6px_20px_rgba(0,0,0,0.35)]"
          />
          {/* Net ripple on goal */}
          <AnimatePresence>
            {phase === "resolve" && last?.goal && (
              <motion.div
                aria-hidden
                className="absolute top-1/2 size-16 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/60"
                style={{ left: `${50 + (ZONE_X[last.shot] / 216) * 100}%` }}
                initial={{ scale: 0.2, opacity: 0.9 }}
                animate={{ scale: 1.6, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.7, delay: 0.45, ease: EASE }}
              />
            )}
          </AnimatePresence>

          {/* Tap zones */}
          <div className="absolute inset-0 flex" role="group" aria-label={role === "shoot" ? "Choose where to shoot" : "Choose where to dive"}>
            {ZONES.map((z, i) => (
              <button
                key={z}
                type="button"
                disabled={phase !== "aim"}
                onClick={() => pick(i as Zone)}
                aria-label={role === "shoot" ? `Shoot ${z}` : `Dive ${z}`}
                className="group relative flex-1 disabled:cursor-default"
              >
                <span
                  className={cn(
                    "absolute inset-1 grid place-items-center rounded-md border border-dashed transition-all duration-200",
                    phase === "aim"
                      ? "border-white/25 group-hover:border-white/70 group-hover:bg-white/10 group-active:bg-white/20"
                      : "border-transparent",
                  )}
                >
                  {phase === "aim" && (
                    <span className="size-4 rounded-full border-2 border-white/40 transition-colors group-hover:border-white" />
                  )}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Keeper */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[44px] -ml-[14px] h-[58px] w-[28px]"
          animate={
            phase === "resolve" && last
              ? {
                  x: ZONE_X[last.dive],
                  y: last.dive === 1 ? -10 : 4,
                  rotate: [-62, 0, 62][last.dive],
                }
              : phase === "aim" && !keeperIsYou
                ? { x: [-8, 8, -8], y: 0, rotate: 0 }
                : { x: 0, y: 0, rotate: 0 }
          }
          transition={
            phase === "resolve"
              ? { type: "spring", stiffness: 260, damping: 16, delay: 0.12 }
              : phase === "aim" && !keeperIsYou
                ? { duration: 1.6, repeat: Infinity, ease: "easeInOut" }
                : { duration: 0.4, ease: EASE }
          }
        >
          <svg viewBox="0 0 28 58" className="size-full overflow-visible">
            <circle cx="14" cy="7" r="6" fill="#f2d3b3" />
            <rect x="5" y="14" width="18" height="24" rx="6" fill={keeperColor} />
            <rect x="-5" y="15" width="11" height="5" rx="2.5" fill={keeperColor} transform="rotate(-35 6 17)" />
            <rect x="22" y="15" width="11" height="5" rx="2.5" fill={keeperColor} transform="rotate(35 22 17)" />
            <circle cx="-4" cy="11" r="3" fill="#fff" />
            <circle cx="32" cy="11" r="3" fill="#fff" />
            <rect x="7" y="37" width="6" height="18" rx="3" fill="#1f2937" />
            <rect x="15" y="37" width="6" height="18" rx="3" fill="#1f2937" />
          </svg>
        </motion.div>

        {/* Ball */}
        <motion.div
          key={`${match}-${turn}`}
          aria-hidden
          className="pointer-events-none absolute bottom-[18px] left-1/2 -ml-[11px] size-[22px] rounded-full bg-[radial-gradient(circle_at_35%_30%,#ffffff,#d9dee5_60%,#9aa3ad)] shadow-[0_4px_10px_rgba(0,0,0,0.5)]"
          initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
          animate={
            phase === "resolve" && last
              ? last.goal
                ? { x: [0, ZONE_X[last.shot], ZONE_X[last.shot]], y: [0, TO_GOAL - 4, TO_GOAL + 4], scale: [1, 0.55, 0.55], rotate: 540 }
                : {
                    x: [0, ZONE_X[last.shot] * 0.92, ZONE_X[last.shot] * 0.92 + (last.shot === 0 ? -46 : 46)],
                    y: [0, TO_GOAL + 30, TO_GOAL + 88],
                    scale: [1, 0.62, 0.7],
                    rotate: 360,
                    opacity: [1, 1, 0.6],
                  }
              : { x: 0, y: 0, scale: 1, rotate: 0 }
          }
          transition={
            phase === "resolve" && last
              ? { duration: 0.75, ease: [0.22, 1, 0.36, 1], times: last.goal ? [0, 0.8, 1] : [0, 0.55, 1] }
              : { duration: 0 }
          }
        >
          <span className="absolute left-1/2 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[2px] bg-[#1f2937]" />
        </motion.div>

        {/* Result banner */}
        <AnimatePresence>
          {banner && (
            <motion.p
              key={`${match}-${turn}-banner`}
              className={cn(
                "pointer-events-none absolute inset-x-0 top-[118px] text-center text-[26px] font-black italic tracking-tight drop-shadow-[0_4px_12px_rgba(0,0,0,0.6)]",
                banner.good ? "text-emerald-300" : "text-rose-300",
              )}
              initial={{ opacity: 0, scale: 0.5, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.1 }}
              transition={{ type: "spring", stiffness: 380, damping: 18, delay: 0.55 }}
            >
              {banner.text}
            </motion.p>
          )}
        </AnimatePresence>

        {/* Final whistle */}
        <AnimatePresence>
          {phase === "final" && (
            <motion.div
              className="absolute inset-0 grid place-items-center bg-[#06100b]/75 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <motion.div
                className="text-center"
                initial={{ scale: 0.8, y: 8 }}
                animate={{ scale: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 18, delay: 0.1 }}
              >
                <p className="text-[11px] uppercase tracking-[0.2em] text-white/50">Full time</p>
                <p className="mt-1 font-mono text-[30px] font-bold">
                  {you} – {cpu}
                </p>
                <p className="mt-1 text-[11px] text-white/60">Rematch starting…</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <div className="relative mt-auto flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.05] px-3 py-2.5 text-[11px] backdrop-blur">
        <span className="text-white/60">
          Kick {Math.min(turn + 1, TURNS)} of {TURNS}
        </span>
        <span
          className={cn(
            "whitespace-nowrap rounded-full px-3 py-1.5 text-[10px] font-bold",
            role === "shoot" ? "bg-emerald-400 text-[#03140d]" : "bg-sky-300 text-[#02121c]",
          )}
        >
          {phase === "aim" ? (role === "shoot" ? "Tap a corner" : "Tap to dive") : phase === "final" ? "Full time" : "…"}
        </span>
      </div>
    </div>
  );
}

function Side({ label, kicks, align, color }: { label: string; kicks: Kick[]; align: "start" | "end"; color: string }) {
  return (
    <div className={cn("flex flex-col gap-1.5", align === "end" ? "items-end" : "items-start")}>
      <span className="text-[10px] font-semibold uppercase tracking-wider text-white/60">{label}</span>
      <span className="flex gap-1" aria-label={`${label}: ${kicks.filter((k) => k === "goal").length} scored`}>
        {[0, 1, 2].map((i) => {
          const k = kicks[i];
          return (
            <motion.span
              key={i}
              className="grid size-3 place-items-center rounded-full border text-[7px] font-bold"
              animate={{
                backgroundColor: k === "goal" ? color : "rgba(0,0,0,0)",
                borderColor: k ? (k === "goal" ? color : "rgba(255,255,255,0.35)") : "rgba(255,255,255,0.2)",
                scale: k ? [1.4, 1] : 1,
              }}
              transition={{ duration: 0.35 }}
            >
              {k === "miss" ? <span className="text-white/60">×</span> : null}
            </motion.span>
          );
        })}
      </span>
    </div>
  );
}
