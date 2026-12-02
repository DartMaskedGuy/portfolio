"use client";

import { motion } from "motion/react";
import { Contrast, Moon, Sun } from "lucide-react";
import { useTheme, type Theme } from "@/components/providers/theme";
import { cn } from "@/lib/utils";

const THEMES: { id: Theme; label: string; icon: typeof Sun }[] = [
  { id: "light", label: "Light", icon: Sun },
  { id: "dim", label: "Dim", icon: Contrast },
  { id: "dark", label: "Dark", icon: Moon },
];

export function ThemeSwitcher({
  className,
  showLabels = false,
  layoutId = "theme-pill",
}: {
  className?: string;
  showLabels?: boolean;
  layoutId?: string;
}) {
  const { theme, setTheme } = useTheme();

  return (
    <div
      role="radiogroup"
      aria-label="Color theme"
      className={cn(
        "inline-flex items-center rounded-full border border-line-strong bg-surface/75 p-0.5 backdrop-blur-md",
        className,
      )}
    >
      {THEMES.map(({ id, label, icon: Icon }) => {
        const active = theme === id;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={`${label} theme`}
            title={`${label} theme`}
            onClick={() => setTheme(id)}
            className={cn(
              "relative inline-flex items-center justify-center gap-1.5 rounded-full transition-colors duration-200",
              showLabels ? "px-3 py-1.5 text-xs font-medium" : "size-7",
              active ? "text-fg" : "text-fg-subtle hover:text-fg",
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded-full bg-[var(--glass-strong)] ring-1 ring-line-strong"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
              />
            )}
            <Icon className="relative size-3.5" strokeWidth={2} />
            {showLabels && <span className="relative">{label}</span>}
          </button>
        );
      })}
    </div>
  );
}
