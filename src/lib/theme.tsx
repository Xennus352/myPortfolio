"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export type ThemeMode = "dark" | "light";

interface ThemeContextValue {
  theme: ThemeMode;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "dark",
  setTheme: () => {},
  toggleTheme: () => {},
});

const STORAGE_KEY = "portfolio-theme";
const themeListeners = new Set<() => void>();

function subscribeTheme(callback: () => void) {
  themeListeners.add(callback);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    themeListeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getClientThemeSnapshot(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

function getServerThemeSnapshot(): ThemeMode {
  return "dark";
}

function buildAdaptiveFaviconDataUrl(mode: ThemeMode): string {
  const svg =
    mode === "light"
      ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#EDF2F8"/><stop offset="100%" stop-color="#D6E0EB"/></linearGradient><linearGradient id="x" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0369A1"/><stop offset="55%" stop-color="#047857"/><stop offset="100%" stop-color="#6D28D9"/></linearGradient></defs><rect x="2" y="2" width="60" height="60" rx="15" fill="url(#bg)" stroke="rgba(20,30,48,0.18)" stroke-width="2"/><polygon points="32,9 55,32 32,55 9,32" fill="none" stroke="rgba(20,30,48,0.28)" stroke-width="2.2" stroke-linejoin="round"/><path d="M21 21 L43 43 M43 21 L21 43" fill="none" stroke="url(#x)" stroke-width="6" stroke-linecap="round"/><polygon points="32,26 38,32 32,38 26,32" fill="#0369A1"/></svg>`
      : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0B1324"/><stop offset="100%" stop-color="#060911"/></linearGradient><linearGradient id="x" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#22D3EE"/><stop offset="52%" stop-color="#34D399"/><stop offset="100%" stop-color="#A78BFA"/></linearGradient></defs><rect x="2" y="2" width="60" height="60" rx="15" fill="url(#bg)" stroke="rgba(34,211,238,0.35)" stroke-width="2"/><polygon points="32,9 55,32 32,55 9,32" fill="none" stroke="rgba(148,163,184,0.4)" stroke-width="2.2" stroke-linejoin="round"/><path d="M21 21 L43 43 M43 21 L21 43" fill="none" stroke="url(#x)" stroke-width="6" stroke-linecap="round"/><polygon points="32,26 38,32 32,38 26,32" fill="#22D3EE"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function syncFaviconAndThemeColor(mode: ThemeMode) {
  const href = buildAdaptiveFaviconDataUrl(mode);
  let link = document.querySelector<HTMLLinkElement>('link[data-dynamic-favicon="true"]');
  if (!link) {
    link = document.createElement("link");
    link.rel = "icon";
    link.type = "image/svg+xml";
    link.dataset.dynamicFavicon = "true";
    document.head.appendChild(link);
  }
  link.href = href;

  let meta = document.querySelector<HTMLMetaElement>('meta[data-dynamic-theme-color="true"]');
  if (!meta) {
    meta = document.createElement("meta");
    meta.name = "theme-color";
    meta.dataset.dynamicThemeColor = "true";
    document.head.appendChild(meta);
  }
  meta.content = mode === "light" ? "#D6E0EB" : "#060911";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getClientThemeSnapshot,
    getServerThemeSnapshot
  );

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.classList.toggle("dark", theme === "dark");
    root.classList.toggle("light", theme === "light");
    root.style.colorScheme = theme;
    syncFaviconAndThemeColor(theme);
  }, [theme]);

  const setTheme = useCallback((next: ThemeMode) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
    const root = document.documentElement;
    root.dataset.theme = next;
    root.classList.toggle("dark", next === "dark");
    root.classList.toggle("light", next === "light");
    root.style.colorScheme = next;
    syncFaviconAndThemeColor(next);
    themeListeners.forEach((cb) => cb());
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  const value = useMemo(
    () => ({ theme, setTheme, toggleTheme }),
    [theme, setTheme, toggleTheme]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
