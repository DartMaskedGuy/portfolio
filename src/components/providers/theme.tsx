"use client";

import { createContext, useCallback, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";
import { THEME_STORAGE_KEY } from "@/lib/intro-script";

export type Theme = "light" | "dim" | "dark";

const THEME_META_COLOR: Record<Theme, string> = {
  light: "#f7f8fa",
  dim: "#141821",
  dark: "#07080a",
};

const THEME_EVENT = "mo-theme-change";

type ThemeContextValue = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
};

const ThemeContext = createContext<ThemeContextValue>({
  theme: "dark",
  setTheme: () => {},
});

function isTheme(value: string | null | undefined): value is Theme {
  return value === "light" || value === "dim" || value === "dark";
}

// Storage is the source of truth; the attribute is only a mirror. Reading the
// attribute first let the hydration render (server snapshot "dark") overwrite a
// saved theme on every reload.
function getClientTheme(): Theme {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (isTheme(saved)) return saved;
  } catch {
    // Ignore storage errors
  }
  const attr = document.documentElement.dataset.theme;
  return isTheme(attr) ? attr : "dark";
}

function subscribeTheme(callback: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_STORAGE_KEY) callback();
  };
  window.addEventListener(THEME_EVENT, callback);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(THEME_EVENT, callback);
    window.removeEventListener("storage", onStorage);
  };
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore<Theme>(subscribeTheme, getClientTheme, () => "dark");

  useEffect(() => {
    // Mirror the real client theme — never the server snapshot used during hydration.
    const actual = getClientTheme();
    document.documentElement.dataset.theme = actual;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) meta.content = THEME_META_COLOR[actual];
  }, [theme]);

  const setTheme = useCallback((next: Theme) => {
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors (e.g. private browsing)
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  }, []);

  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
