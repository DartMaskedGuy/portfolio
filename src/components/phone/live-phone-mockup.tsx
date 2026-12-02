"use client";

import { AnimatePresence, motion, useInView, type PanInfo } from "motion/react";
import { Layers, Radio, TrendingUp, type LucideIcon } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { EASE, cn } from "@/lib/utils";
import { useDocumentVisible } from "@/lib/hooks";
import { games, gameById } from "./games";
import type { GameId, GameMeta } from "./types";

const icons: Record<GameId, LucideIcon> = { trivia: Radio, multiplier: TrendingUp, flip: Layers };

/**
 * A persistent phone that hosts several self-contained mini-games.
 * The bezel, status bar and telemetry stay fixed; only the screen swaps —
 * so switching feels like changing apps on a real device.
 */
export function LivePhoneMockup({
  className,
  onGameChange,
  showHint = true,
}: {
  className?: string;
  onGameChange?: (game: GameMeta) => void;
  showHint?: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { amount: 0.25 });
  const visible = useDocumentVisible();
  const running = inView && visible;

  const [activeId, setActiveId] = useState<GameId>("trivia");
  const [switches, setSwitches] = useState(0);
  const [event, setEvent] = useState(gameById("trivia").initialEvent);
  const [interacted, setInteracted] = useState(false);
  const active = gameById(activeId);
  const Game = active.Component;

  const emit = useCallback((e: string) => setEvent(e), []);

  const switchTo = useCallback(
    (id: GameId) => {
      if (id === activeId) return;
      const next = gameById(id);
      setActiveId(id);
      setEvent(next.initialEvent);
      setSwitches((n) => n + 1);
      onGameChange?.(next);
    },
    [activeId, onGameChange],
  );

  const step = useCallback(
    (dir: 1 | -1) => {
      const i = games.findIndex((g) => g.id === activeId);
      switchTo(games[(i + dir + games.length) % games.length].id);
    },
    [activeId, switchTo],
  );

  return (
    <div ref={rootRef} data-phone className={cn("relative", className)}>
      <div className="relative" onPointerDown={() => setInteracted(true)}>
        <PhoneShell
          islandKey={switches}
          islandLabel={active.label}
          islandAccent={active.accent}
          onHomeSwipe={step}
        >
          <div id="phone-screen" role="tabpanel" aria-label={`${active.label} demo`} className="absolute inset-0">
          <AnimatePresence initial={false}>
            <motion.div
              key={activeId}
              className="absolute inset-0"
              initial={{ opacity: 0, scale: 1.08, filter: "blur(8px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.9, filter: "blur(8px)" }}
              transition={{ duration: 0.55, ease: EASE }}
            >
              <Game running={running} emit={emit} />
            </motion.div>
          </AnimatePresence>
          </div>
        </PhoneShell>

        {/* Telemetry pills — synced to the active game */}
        <FloatChip className="top-[24%] hidden sm:-left-32 sm:flex" delay={0}>
          <span className="pulse-dot size-1.5 rounded-full bg-emerald-400" />
          <Swap value={active.telemetry.top} />
        </FloatChip>
        <FloatChip className="-bottom-4 left-1/2 -translate-x-1/2 sm:bottom-auto sm:left-auto sm:top-[60%] sm:-right-36 sm:translate-x-0" delay={1.2}>
          <span style={{ color: active.accent }}>●</span>
          <Swap value={event} />
        </FloatChip>
        <FloatChip className="bottom-[5%] hidden sm:-left-28 sm:flex" delay={2.4}>
          <span className="text-emerald-400">✓</span>
          <Swap value={active.telemetry.bottom} />
        </FloatChip>

        {/* First-visit nudge */}
        <AnimatePresence>
          {showHint && !interacted && (
            <motion.div
              aria-hidden
              className="pointer-events-none absolute left-full top-[9%] ml-3 hidden items-start gap-1 whitespace-nowrap font-serif text-lg italic text-accent xl:flex"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.6, ease: EASE, delay: 1.8 }}
            >
              <svg viewBox="0 0 40 30" className="mt-3 size-8 -scale-x-100" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <path d="M4 4c10 2 22 8 28 20" />
                <path d="M26 22l6 3 1-7" />
              </svg>
              it&apos;s playable
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <GameSwitcher activeId={activeId} onSelect={switchTo} />

      <AnimatePresence mode="wait">
        <motion.p
          key={activeId}
          className="mx-auto mt-3 max-w-[18rem] text-center text-xs leading-relaxed text-fg-muted"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.35, ease: EASE }}
        >
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-fg-subtle">Demonstrates · </span>
          {active.skill}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

/* ───────────────────────── Shell ───────────────────────── */

function PhoneShell({
  children,
  islandKey,
  islandLabel,
  islandAccent,
  onHomeSwipe,
}: {
  children: ReactNode;
  /** Increments on every app switch; 0 means "never switched". */
  islandKey: number;
  islandLabel: string;
  islandAccent: string;
  onHomeSwipe: (dir: 1 | -1) => void;
}) {
  // The Dynamic Island expands briefly on every app switch.
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    if (islandKey === 0) return;
    const show = requestAnimationFrame(() => setExpanded(true));
    const hide = window.setTimeout(() => setExpanded(false), 1500);
    return () => {
      cancelAnimationFrame(show);
      window.clearTimeout(hide);
    };
  }, [islandKey]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -36) onHomeSwipe(1);
    else if (info.offset.x > 36) onHomeSwipe(-1);
  };

  return (
    <div className="relative aspect-[9/19] w-full rounded-[2.75rem] border border-white/15 bg-gradient-to-b from-[#1b1f26] to-[#0b0d10] p-[7px] shadow-[0_40px_120px_-20px_rgba(84,197,248,0.35),inset_0_1px_0_rgba(255,255,255,0.08)]">
      {/* Side buttons */}
      <span aria-hidden className="absolute -left-[3px] top-[22%] h-10 w-[3px] rounded-l bg-[#2a2f38]" />
      <span aria-hidden className="absolute -left-[3px] top-[31%] h-14 w-[3px] rounded-l bg-[#2a2f38]" />
      <span aria-hidden className="absolute -right-[3px] top-[27%] h-20 w-[3px] rounded-r bg-[#2a2f38]" />

      <div className="relative h-full w-full overflow-hidden rounded-[2.35rem] bg-black [isolation:isolate]">
        {children}

        {/* Status bar */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between px-6 pt-3 text-[10px] font-semibold text-white/90">
          <span>9:41</span>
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

        {/* Dynamic Island */}
        <motion.div
          aria-hidden
          className="absolute left-1/2 top-2 z-30 flex h-[22px] -translate-x-1/2 items-center justify-center gap-1.5 overflow-hidden rounded-full bg-black px-2"
          initial={false}
          animate={{ width: expanded ? 132 : 78 }}
          transition={{ type: "spring", stiffness: 420, damping: 30 }}
        >
          <AnimatePresence>
            {expanded && (
              <motion.span
                key={islandKey}
                className="flex items-center gap-1.5 whitespace-nowrap text-[9px] font-semibold text-white"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.2, delay: 0.08 }}
              >
                <span className="size-1.5 rounded-full" style={{ backgroundColor: islandAccent }} />
                {islandLabel}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Home indicator — swipe (or click) to switch apps */}
        <motion.button
          type="button"
          aria-label="Switch to next app"
          onClick={() => onHomeSwipe(1)}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.5}
          dragSnapToOrigin
          onDragEnd={onDragEnd}
          className="absolute inset-x-0 bottom-0 z-20 mx-auto flex h-6 w-36 touch-pan-y items-center justify-center"
        >
          <span className="h-1 w-24 rounded-full bg-white/50 transition-colors hover:bg-white/80" />
        </motion.button>
      </div>
    </div>
  );
}

/* ───────────────────────── Switcher ───────────────────────── */

function GameSwitcher({ activeId, onSelect }: { activeId: GameId; onSelect: (id: GameId) => void }) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = games.findIndex((g) => g.id === activeId);
    let next = -1;
    if (e.key === "ArrowRight") next = (i + 1) % games.length;
    else if (e.key === "ArrowLeft") next = (i - 1 + games.length) % games.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = games.length - 1;
    if (next < 0) return;
    e.preventDefault();
    const id = games[next].id;
    onSelect(id);
    refs.current[id]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label="Choose a demo app"
      onKeyDown={onKeyDown}
      className="relative mx-auto mt-6 flex w-fit items-center gap-1 rounded-full border border-line-strong bg-[var(--glass)] p-1 backdrop-blur-xl"
    >
      {games.map((g) => {
        const Icon = icons[g.id];
        const selected = g.id === activeId;
        return (
          <button
            key={g.id}
            ref={(el) => {
              refs.current[g.id] = el;
            }}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls="phone-screen"
            tabIndex={selected ? 0 : -1}
            onClick={() => onSelect(g.id)}
            className={cn(
              "relative flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors duration-300",
              selected ? "text-[#0b0d10]" : "text-fg-muted hover:text-fg",
            )}
          >
            {selected && (
              <motion.span
                layoutId="game-switcher-pill"
                className="absolute inset-0 rounded-full"
                style={{ backgroundColor: g.accent }}
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
            <Icon className="relative size-3.5" strokeWidth={2.25} />
            <span className="relative hidden min-[380px]:inline">{g.label}</span>
            <span className="relative min-[380px]:hidden">{g.short}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ───────────────────────── Telemetry ───────────────────────── */

function FloatChip({ children, className, delay }: { children: ReactNode; className?: string; delay: number }) {
  return (
    <motion.div
      aria-hidden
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

/** Cross-fades text when its value changes. */
function Swap({ value }: { value: string }) {
  return (
    <span className="relative inline-grid overflow-hidden">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ duration: 0.3, ease: EASE }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
