"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { GameProps } from "../types";

const STAKE = 500;
const BOARD_MS = 3000;
const CRASH_HOLD_MS = 2400;
/** m(t) = e^(GROWTH·t): 2× at ~3.5s, 4× at ~6.9s. */
const GROWTH = 0.2;
const W = 260;
const H = 200;

type Phase = "boarding" | "flying" | "crashed";

/** Other players' auto cash-out targets — deterministic per round. */
function rivalsFor(round: number) {
  const k = 1 + (round % 3) * 0.18;
  return [
    { who: "@ada.k", at: +(1.32 * k).toFixed(2) },
    { who: "@tunde_o", at: +(1.86 * k).toFixed(2) },
    { who: "@kemi", at: +(3.1 * k).toFixed(2) },
  ];
}

const naira = (n: number) => `₦${Math.round(n).toLocaleString("en-US")}`;

/** House-edge style distribution: half of flights crash before ~2×. Called only in effects/handlers. */
function randomCrash() {
  const u = Math.random();
  return Math.min(7.5, Math.max(1.12, 0.97 / (1 - u)));
}

function multiplierAt(ms: number) {
  return Math.exp((GROWTH * ms) / 1000);
}

function geometry(elapsedMs: number) {
  const m = multiplierAt(elapsedMs);
  const tMax = Math.max(6000, elapsedMs * 1.15);
  const yMax = Math.max(2, m * 1.2);
  const pt = (t: number) => {
    const x = (t / tMax) * W;
    const y = H - ((multiplierAt(t) - 1) / (yMax - 1)) * H;
    return [x, y] as const;
  };
  const steps = 48;
  let line = "M0," + H;
  for (let i = 1; i <= steps; i++) {
    const [x, y] = pt((elapsedMs * i) / steps);
    line += ` L${x.toFixed(1)},${y.toFixed(1)}`;
  }
  const [tipX, tipY] = pt(elapsedMs);
  const area = `${line} L${tipX.toFixed(1)},${H} Z`;
  return { m, line, area, tipX, tipY, yMax };
}

export function MultiplierDemo({ running, emit }: GameProps) {
  const [phase, setPhase] = useState<Phase>("boarding");
  const [crashAt, setCrashAt] = useState(2.84); // deterministic first flight (SSR-safe)
  const [cashedAt, setCashedAt] = useState<number | null>(null);
  const [balance, setBalance] = useState(10_000);
  const [history, setHistory] = useState(() =>
    [1.42, 3.87, 1.08, 2.25, 6.1].map((v, i) => ({ id: -1 - i, v })),
  );
  const [round, setRound] = useState(0);
  /** How many rival targets the live multiplier has crossed this flight. */
  const [passed, setPassed] = useState(0);
  const rivals = useMemo(() => rivalsFor(round), [round]);

  // Hot-path state lives in refs and is written straight to the DOM each frame.
  const elapsedRef = useRef(0);
  const mRef = useRef(1);
  const cashLockRef = useRef(false);
  const passedRef = useRef(0);
  const multTextRef = useRef<HTMLSpanElement>(null);
  const payoutRef = useRef<HTMLSpanElement>(null);
  const lineRef = useRef<SVGPathElement>(null);
  const areaRef = useRef<SVGPathElement>(null);
  const tipRef = useRef<SVGGElement>(null);
  const yLabelRef = useRef<SVGTextElement>(null);

  const paint = useCallback((elapsedMs: number, mOverride?: number) => {
    const g = geometry(elapsedMs);
    const m = mOverride ?? g.m;
    mRef.current = m;
    if (multTextRef.current) multTextRef.current.textContent = `${m.toFixed(2)}×`;
    if (payoutRef.current) payoutRef.current.textContent = naira(STAKE * m);
    lineRef.current?.setAttribute("d", g.line);
    areaRef.current?.setAttribute("d", g.area);
    tipRef.current?.setAttribute("transform", `translate(${g.tipX.toFixed(1)},${g.tipY.toFixed(1)})`);
    if (yLabelRef.current) yLabelRef.current.textContent = `${g.yMax.toFixed(1)}×`;
  }, []);

  // Boarding → take off.
  useEffect(() => {
    if (phase !== "boarding" || !running) return;
    elapsedRef.current = 0;
    cashLockRef.current = false;
    passedRef.current = 0;
    paint(0);
    const id = window.setTimeout(() => {
      setBalance((b) => b - STAKE); // auto-bet placed at take-off
      setPhase("flying");
    }, BOARD_MS);
    return () => window.clearTimeout(id);
  }, [phase, running, round, paint]);

  // Flight loop — continuous 60fps stream; pauses (and resumes) with `running`.
  useEffect(() => {
    if (phase !== "flying" || !running) return;
    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      elapsedRef.current += Math.min(64, now - last); // clamp long frames after tab switches
      last = now;
      const m = multiplierAt(elapsedRef.current);
      if (m >= crashAt) {
        paint(elapsedRef.current, crashAt);
        setHistory((h) => [{ id: round, v: crashAt }, ...h].slice(0, 6));
        setPhase("crashed");
        return;
      }
      paint(elapsedRef.current);
      // Re-render only when a rival's target is crossed — not every frame.
      const crossed = rivals.filter((r) => m >= r.at).length;
      if (crossed !== passedRef.current) {
        passedRef.current = crossed;
        setPassed(crossed);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [phase, running, crashAt, round, paint, rivals]);

  // Crashed → schedule the next flight.
  useEffect(() => {
    if (phase !== "crashed" || !running) return;
    const id = window.setTimeout(() => {
      setCrashAt(randomCrash());
      setCashedAt(null);
      setPassed(0);
      setRound((r) => r + 1);
      setPhase("boarding");
    }, CRASH_HOLD_MS);
    return () => window.clearTimeout(id);
  }, [phase, running]);

  const cashOut = () => {
    // Synchronous lock: a second tap, or a crash landing in the same frame, can't double-settle.
    if (phase !== "flying" || cashLockRef.current) return;
    cashLockRef.current = true;
    const m = mRef.current;
    setCashedAt(m);
    setBalance((b) => b + STAKE * m);
  };

  const event =
    phase === "boarding"
      ? `bet: ${naira(STAKE)} queued`
      : phase === "flying"
        ? cashedAt !== null
          ? `cashout: locked @${cashedAt.toFixed(2)}×`
          : "stream: tick 16ms"
        : cashedAt !== null
          ? `payout: +${naira(STAKE * cashedAt)} ✓`
          : `crash @${crashAt.toFixed(2)}×`;
  useEffect(() => emit(event), [event, emit]);

  const crashed = phase === "crashed";

  return (
    <div className="absolute inset-0 flex flex-col bg-[#060b0a] px-4 pb-7 pt-11 text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(100%_55%_at_50%_10%,rgba(16,185,129,0.28),transparent_65%),radial-gradient(80%_40%_at_50%_100%,rgba(245,181,68,0.14),transparent_70%)]"
      />

      {/* Header */}
      <div className="relative flex items-center justify-between">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-emerald-400">SkyRush</p>
          <p className="mt-1 text-[13px] font-semibold">Flight #{2140 + round}</p>
        </div>
        <div className="text-right">
          <p className="text-[9px] uppercase tracking-wider text-white/50">Balance</p>
          <motion.p
            key={Math.round(balance)}
            initial={{ y: -6, opacity: 0.4 }}
            animate={{ y: 0, opacity: 1 }}
            className="font-mono text-[13px] font-bold tabular-nums"
          >
            {naira(balance)}
          </motion.p>
        </div>
      </div>

      {/* Recent crash points */}
      <div className="relative mt-3 flex gap-1.5 overflow-hidden" aria-label="Recent flights">
        <AnimatePresence initial={false}>
          {history.map(({ id, v: h }) => (
            <motion.span
              layout
              key={id}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              className={cn(
                "shrink-0 rounded-full px-2 py-0.5 font-mono text-[9px] font-semibold tabular-nums",
                h >= 2 ? "bg-emerald-400/15 text-emerald-300" : "bg-white/[0.07] text-white/60",
              )}
            >
              {h.toFixed(2)}×
            </motion.span>
          ))}
        </AnimatePresence>
      </div>

      {/* Graph */}
      <div className="relative mt-3 overflow-hidden rounded-2xl border border-white/10 bg-black/30">
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" aria-hidden>
          <defs>
            <linearGradient id="sky-line" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#10b981" />
              <stop offset="1" stopColor="#F5B544" />
            </linearGradient>
            <linearGradient id="sky-area" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#10b981" stopOpacity="0.35" />
              <stop offset="1" stopColor="#10b981" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((f) => (
            <line key={f} x1="0" x2={W} y1={H * f} y2={H * f} stroke="rgba(255,255,255,0.06)" strokeDasharray="3 5" />
          ))}
          <text ref={yLabelRef} x="6" y="12" fill="rgba(255,255,255,0.35)" fontSize="8" fontFamily="monospace">
            2.0×
          </text>
          <path ref={areaRef} d={`M0,${H} Z`} fill="url(#sky-area)" />
          <path
            ref={lineRef}
            d={`M0,${H}`}
            fill="none"
            stroke={crashed ? "#fb7185" : "url(#sky-line)"}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <g ref={tipRef} transform={`translate(0,${H})`}>
            <circle r="9" fill={crashed ? "#fb7185" : "#F5B544"} opacity="0.25" />
            <circle r="4" fill={crashed ? "#fb7185" : "#F5B544"} />
          </g>
        </svg>

        {/* Centre read-out */}
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <div className="text-center">
            <span
              ref={multTextRef}
              className={cn(
                "block font-mono text-[34px] font-bold tabular-nums tracking-tight transition-colors duration-300",
                crashed ? (cashedAt !== null ? "text-white/40" : "text-rose-400") : "text-white",
              )}
            >
              1.00×
            </span>
            <AnimatePresence mode="wait">
              <motion.span
                key={phase + String(cashedAt !== null)}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className={cn(
                  "mt-1 block text-[10px] font-semibold uppercase tracking-[0.18em]",
                  crashed ? "text-rose-300" : cashedAt !== null ? "text-emerald-300" : "text-white/50",
                )}
              >
                {phase === "boarding" ? "Boarding…" : crashed ? "Flew away!" : cashedAt !== null ? "Cashed out" : "Climbing"}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Settlement line */}
      <div className="relative mt-3 min-h-[2.25rem] text-[11px] leading-snug text-white/60" aria-live="polite">
        {cashedAt !== null ? (
          <p>
            Locked at <span className="font-mono text-emerald-300">{cashedAt.toFixed(2)}×</span> → paid{" "}
            <span className="font-mono text-emerald-300">{naira(STAKE * cashedAt)}</span>
          </p>
        ) : crashed ? (
          <p>
            Crashed at <span className="font-mono text-rose-300">{crashAt.toFixed(2)}×</span> before cash-out.
          </p>
        ) : (
          <p>Auto-bet {naira(STAKE)} each flight. Cash out before it flies away.</p>
        )}
      </div>

      {/* Live cash-outs from other players */}
      <div className="relative mt-1 rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-2">
        <p className="mb-1 flex items-center justify-between text-[9px] uppercase tracking-wider text-white/45">
          <span>Live cash-outs</span>
          <span className="font-mono normal-case tracking-normal text-white/35">{rivals.length + 1} in flight</span>
        </p>
        <ul className="space-y-0.5">
          {rivals.map((r, i) => {
            const done = phase !== "boarding" && i < passed;
            const lost = crashed && !done;
            return (
              <li key={r.who} className="flex items-center justify-between text-[11px]">
                <span className="text-white/75">{r.who}</span>
                <motion.span
                  key={`${round}-${done}-${lost}`}
                  initial={{ opacity: 0, x: 6 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={cn(
                    "font-mono tabular-nums",
                    done ? "text-emerald-300" : lost ? "text-rose-300/80" : "text-white/35",
                  )}
                >
                  {done ? `@${r.at.toFixed(2)}× ✓` : lost ? "burned" : phase === "boarding" ? "queued" : "riding…"}
                </motion.span>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Action */}
      <motion.button
        type="button"
        onClick={cashOut}
        disabled={phase !== "flying" || cashedAt !== null}
        whileTap={{ scale: 0.96 }}
        className={cn(
          "relative mt-auto overflow-hidden rounded-2xl px-4 py-3.5 text-[13px] font-bold transition-colors duration-300",
          phase === "flying" && cashedAt === null
            ? "bg-emerald-400 text-[#03140d] shadow-[0_10px_30px_-8px_rgba(52,211,153,0.7)]"
            : "bg-white/[0.07] text-white/60",
        )}
      >
        {phase === "boarding" && (
          <motion.span
            key={`board-${round}-${running}`}
            aria-hidden
            className="absolute inset-y-0 left-0 bg-white/[0.08]"
            initial={{ width: "0%" }}
            animate={{ width: running ? "100%" : "0%" }}
            transition={{ duration: BOARD_MS / 1000, ease: "linear" }}
          />
        )}
        <span className="relative">
          {phase === "boarding" && "Next flight boarding…"}
          {phase === "flying" && cashedAt === null && (
            <>
              Cash out <span ref={payoutRef}>{naira(STAKE)}</span>
            </>
          )}
          {phase === "flying" && cashedAt !== null && `Cashed @ ${cashedAt.toFixed(2)}× ✓`}
          {crashed && "Next flight soon"}
        </span>
      </motion.button>
    </div>
  );
}
