"use client";

import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { useRef } from "react";
import { wrap } from "@/lib/utils";

/**
 * Infinite ticker whose speed and direction respond to scroll velocity —
 * scroll fast and it surges, scroll up and it reverses.
 */
export function VelocityMarquee({
  items,
  baseVelocity = -2.2,
  className,
}: {
  items: string[];
  baseVelocity?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 400 });
  const velocityFactor = useTransform(smoothVelocity, [0, 1000], [0, 4], { clamp: false });
  const direction = useRef(1);

  // Content is rendered 4× and wrapped across one copy (25%) for a seamless loop.
  const x = useTransform(baseX, (v) => `${wrap(-25, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    if (reduced) return;
    let moveBy = direction.current * baseVelocity * (delta / 1000);
    const vf = velocityFactor.get();
    if (vf < 0) direction.current = -1;
    else if (vf > 0) direction.current = 1;
    moveBy += direction.current * moveBy * vf;
    baseX.set(baseX.get() + moveBy);
  });

  return (
    <div className={className}>
      <div className="flex overflow-hidden whitespace-nowrap">
        <motion.div className="flex shrink-0" style={{ x }}>
          {Array.from({ length: 4 }).map((_, copy) => (
            <div key={copy} className="flex shrink-0 items-center" aria-hidden={copy > 0}>
              {items.map((item) => (
                <span key={item} className="flex items-center">
                  <span className="px-6 md:px-10">{item}</span>
                  <svg viewBox="0 0 24 24" className="size-4 text-accent md:size-5" fill="currentColor" aria-hidden>
                    <path d="M12 0l2.4 9.6L24 12l-9.6 2.4L12 24l-2.4-9.6L0 12l9.6-2.4z" />
                  </svg>
                </span>
              ))}
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
