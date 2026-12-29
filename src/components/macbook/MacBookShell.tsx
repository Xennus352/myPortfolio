"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import type { Profile, Repo } from "@/lib/github";
import { useLanguage, type Language } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import AboutApp from "@/components/apps/AboutApp";
import FinderApp from "@/components/apps/FinderApp";
import SafariApp from "@/components/apps/SafariApp";
import TerminalApp from "@/components/apps/TerminalApp";
import ContactApp from "@/components/apps/ContactApp";
import CommandsNoteApp from "@/components/apps/CommandsNoteApp";
import MacBookBoot from "./MacBookBoot";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), {
  ssr: false,
  loading: () => (
    <div className="pointer-events-none flex h-full w-full items-center justify-center">
      <div className="h-24 w-24 animate-pulse rounded-3xl border border-accent-cyan/25 bg-accent-cyan/10" />
    </div>
  ),
});

export type AppId =
  | "safari"
  | "about"
  | "finder"
  | "terminal"
  | "contact"
  | "commands";
export type FinderFolder = "awards" | "repos" | "stack";

interface MacBookShellProps {
  repos: Repo[];
  profile: Profile | null;
}

interface WindowPosition {
  left: number;
  top: number;
}

interface WindowState {
  isOpen: boolean;
  isClosing: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
  pos: WindowPosition | null;
}

type WindowsMap = Record<AppId, WindowState>;

const MENU_BAR_DESKTOP_H = 36;
const DOCK_SAFE_BOTTOM = 84;

const APP_DEFAULT_DIMS: Record<
  AppId,
  { width: number; height: number; cascadeX: number; cascadeY: number }
> = {
  safari: { width: 1060, height: 700, cascadeX: -22, cascadeY: -10 },
  about: { width: 940, height: 660, cascadeX: 0, cascadeY: 0 },
  finder: { width: 1020, height: 680, cascadeX: 28, cascadeY: 16 },
  terminal: { width: 800, height: 540, cascadeX: 48, cascadeY: 30 },
  contact: { width: 860, height: 620, cascadeX: -32, cascadeY: 20 },
  commands: { width: 640, height: 540, cascadeX: 64, cascadeY: -16 },
};

function computeWindowSize(app: AppId, vw: number, vh: number) {
  const dims = APP_DEFAULT_DIMS[app];
  const maxW = Math.max(320, vw - 24);
  const maxH = Math.max(320, vh - MENU_BAR_DESKTOP_H - DOCK_SAFE_BOTTOM - 16);
  return {
    width: Math.min(dims.width, Math.round(vw * 0.9), maxW),
    height: Math.min(dims.height, Math.round(vh * 0.78), maxH),
  };
}

function computeInitialWindowPos(
  app: AppId,
  vw: number,
  vh: number,
  openIndex: number
): WindowPosition {
  const dims = APP_DEFAULT_DIMS[app];
  const { width, height } = computeWindowSize(app, vw, vh);
  const step = (openIndex % 5) * 18;
  const rawLeft = Math.round((vw - width) / 2) + dims.cascadeX + step;
  const rawTop = Math.round((vh - height) / 2) - 18 + dims.cascadeY + step;
  const maxLeft = Math.max(12, vw - width - 12);
  const maxTop = Math.max(MENU_BAR_DESKTOP_H + 8, vh - height - DOCK_SAFE_BOTTOM);
  return {
    left: Math.max(12, Math.min(maxLeft, rawLeft)),
    top: Math.max(MENU_BAR_DESKTOP_H + 8, Math.min(maxTop, rawTop)),
  };
}

function createInitialWindows(): WindowsMap {
  return {
    safari: {
      isOpen: false,
      isClosing: false,
      isMinimized: false,
      isMaximized: false,
      zIndex: 10,
      pos: null,
    },
    about: {
      isOpen: false,
      isClosing: false,
      isMinimized: false,
      isMaximized: false,
      zIndex: 11,
      pos: null,
    },
    finder: {
      isOpen: false,
      isClosing: false,
      isMinimized: false,
      isMaximized: false,
      zIndex: 12,
      pos: null,
    },
    terminal: {
      isOpen: false,
      isClosing: false,
      isMinimized: false,
      isMaximized: false,
      zIndex: 13,
      pos: null,
    },
    contact: {
      isOpen: false,
      isClosing: false,
      isMinimized: false,
      isMaximized: false,
      zIndex: 14,
      pos: null,
    },
    commands: {
      isOpen: false,
      isClosing: false,
      isMinimized: false,
      isMaximized: false,
      zIndex: 15,
      pos: null,
    },
  };
}

function AboutAppIcon({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-[22%] border border-white/25 bg-gradient-to-br from-cyan-400 via-sky-500 to-violet-600 shadow-[0_8px_18px_-4px_rgba(14,165,233,0.55),inset_0_1px_1px_rgba(255,255,255,0.55)] ${className}`}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.45),transparent_55%)]" />
      <svg
        viewBox="0 0 36 36"
        className="relative h-[62%] w-[62%] text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.3)]"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M9 9.5 18 18l9-8.5M9 26.5 18 18l9 8.5"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="18" cy="18" r="2.2" fill="currentColor" />
      </svg>
    </div>
  );
}

function AwardsDesktopIcon({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-[22%] border border-amber-300/40 bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 shadow-[0_8px_18px_-4px_rgba(245,158,11,0.5),inset_0_1px_1px_rgba(255,255,255,0.6)] ${className}`}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_28%_20%,rgba(255,255,255,0.45),transparent_55%)]" />
      <svg
        viewBox="0 0 24 24"
        className="relative h-[58%] w-[58%] text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.28)]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
        <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
        <path d="M4 22h16" />
        <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
        <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
        <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
      </svg>
    </div>
  );
}

type SpotlightIconKind =
  | "about"
  | "awards"
  | "image"
  | "theme"
  | "lang"
  | "mac"
  | "close"
  | "reboot";

interface SpotlightEntry {
  id: string;
  label: string;
  meta: string;
  categoryKey: "apps" | "awards" | "system";
  categoryLabel: string;
  iconKind: SpotlightIconKind;
  iconSrc?: string;
  description: string;
  tags: string[];
  actionLabel: string;
  previewImage?: string;
  previewBadge?: string;
}

function SpotlightItemIcon({
  kind,
  src,
  size = "sm",
  isLight,
}: {
  kind: SpotlightIconKind;
  src?: string;
  size?: "sm" | "lg";
  isLight: boolean;
}) {
  const boxClass = size === "lg" ? "h-16 w-16" : "h-7 w-7";
  const imgPx = size === "lg" ? 64 : 28;
  const svgClass = size === "lg" ? "h-8 w-8" : "h-4 w-4";

  if (kind === "about") {
    return <AboutAppIcon className={boxClass} />;
  }
  if (kind === "awards") {
    return <AwardsDesktopIcon className={boxClass} />;
  }
  if (kind === "image" && src) {
    return (
      <Image
        src={src}
        alt=""
        width={imgPx}
        height={imgPx}
        className={`${boxClass} shrink-0 rounded-[22%] object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.3)]`}
      />
    );
  }

  const badgeGradient: Record<Exclude<SpotlightIconKind, "about" | "awards" | "image">, string> = {
    theme: isLight
      ? "from-amber-400 via-orange-400 to-sky-500 text-white"
      : "from-indigo-500 via-sky-500 to-cyan-400 text-white",
    lang: "from-emerald-400 via-teal-500 to-cyan-500 text-white",
    mac: "from-slate-600 via-slate-800 to-slate-950 text-cyan-300",
    close: "from-rose-400 via-pink-500 to-fuchsia-600 text-white",
    reboot: "from-violet-500 via-indigo-500 to-sky-500 text-white",
  };

  const resolvedKind = kind as Exclude<SpotlightIconKind, "about" | "awards" | "image">;

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-[22%] border border-white/25 bg-gradient-to-br shadow-[0_6px_14px_-4px_rgba(15,23,42,0.4),inset_0_1px_1px_rgba(255,255,255,0.45)] ${boxClass} ${badgeGradient[resolvedKind]}`}
    >
      {resolvedKind === "theme" && (
        <svg viewBox="0 0 20 20" className={svgClass} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <circle cx="10" cy="10" r="3.5" fill="currentColor" />
          <path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4" />
        </svg>
      )}
      {resolvedKind === "lang" && (
        <svg viewBox="0 0 24 24" className={svgClass} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M3.6 9h16.8M3.6 15h16.8M12 3a14.5 14.5 0 0 0 0 18M12 3a14.5 14.5 0 0 1 0 18" />
        </svg>
      )}
      {resolvedKind === "mac" && (
        <span className={`font-mono font-bold tracking-wider ${size === "lg" ? "text-lg" : "text-[9px]"}`}>
          M6
        </span>
      )}
      {resolvedKind === "close" && (
        <svg viewBox="0 0 24 24" className={svgClass} fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="4" width="18" height="14" rx="2.5" />
          <path d="m9.5 8.5 5 5M14.5 8.5l-5 5" />
        </svg>
      )}
      {resolvedKind === "reboot" && (
        <svg viewBox="0 0 24 24" className={svgClass} fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 12a9 9 0 1 1-2.64-6.36" />
          <path d="M21 3v6h-6" />
        </svg>
      )}
    </div>
  );
}

function M6LanguageToggle({
  lang,
  setLang,
  ariaLabel,
  layoutId,
  isLight,
}: {
  lang: Language;
  setLang: (next: Language) => void;
  ariaLabel: string;
  layoutId: string;
  isLight: boolean;
}) {
  const options: { value: Language; label: string }[] = [
    { value: "en", label: "EN" },
    { value: "my", label: "မြန်မာ" },
  ];

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`relative inline-flex items-center rounded-full border p-0.5 text-[10px] backdrop-blur-md transition-colors ${
        isLight
          ? "border-slate-900/15 bg-[#DCE5F0]/80"
          : "border-white/12 bg-white/[0.06]"
      }`}
    >
      {options.map((opt) => {
        const active = lang === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => setLang(opt.value)}
            className={`relative z-10 cursor-pointer rounded-full px-2 py-0.5 transition-colors duration-200 ${
              opt.value === "en"
                ? "font-mono tracking-[0.08em]"
                : "tracking-normal"
            } ${
              active
                ? isLight
                  ? "font-semibold text-sky-950"
                  : "font-semibold text-white"
                : isLight
                  ? "text-slate-600 hover:text-slate-900"
                  : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: "spring", stiffness: 460, damping: 34 }}
                className={`absolute inset-0 -z-10 rounded-full border ${
                  isLight
                    ? "border-sky-500/35 bg-gradient-to-r from-sky-200/90 via-cyan-100/90 to-violet-200/80 shadow-xs"
                    : "border-cyan-400/45 bg-gradient-to-r from-cyan-400/30 via-emerald-400/25 to-violet-400/25 shadow-[0_0_12px_-2px_rgba(34,211,238,0.55)]"
                }`}
              />
            )}
            <span className="relative whitespace-nowrap">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function ThemeToggleButton({
  theme,
  toggleTheme,
  lang,
}: {
  theme: "dark" | "light";
  toggleTheme: () => void;
  lang: Language;
}) {
  const isLight = theme === "light";
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={
        isLight
          ? lang === "my"
            ? "အမှောင်မုဒ်သို့ ပြောင်းရန်"
            : "Switch to Dark Mode"
          : lang === "my"
            ? "အလင်းမုဒ်သို့ ပြောင်းရန်"
            : "Switch to Light Mode"
      }
      title={isLight ? "Dark Mode" : "Light Mode"}
      className={`flex h-6 cursor-pointer items-center gap-1.5 rounded-full border px-2 text-[10px] font-medium transition-all ${
        isLight
          ? "border-slate-900/18 bg-[#E7EDF5]/90 text-slate-900 shadow-xs hover:border-sky-600/45 hover:bg-[#DCE5F0]/95"
          : "border-white/12 bg-white/[0.06] text-slate-200 hover:border-cyan-400/40 hover:bg-white/12"
      }`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {isLight ? (
          <motion.span
            key="sun"
            initial={{ rotate: -60, scale: 0.6, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: 60, scale: 0.6, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex items-center text-amber-600"
          >
            <svg
              viewBox="0 0 20 20"
              className="h-3.5 w-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="10" cy="10" r="3.5" fill="currentColor" />
              <path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4" />
            </svg>
          </motion.span>
        ) : (
          <motion.span
            key="moon"
            initial={{ rotate: 60, scale: 0.6, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: -60, scale: 0.6, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex items-center text-cyan-300"
          >
            <svg
              viewBox="0 0 20 20"
              className="h-3.5 w-3.5"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M15.8 12.6A6.5 6.5 0 0 1 7.4 4.2a6.5 6.5 0 1 0 8.4 8.4Z" />
            </svg>
          </motion.span>
        )}
      </AnimatePresence>
      <span className="hidden lg:inline">
        {isLight
          ? lang === "my"
            ? "အလင်း"
            : "Light"
          : lang === "my"
            ? "အမှောင်"
            : "Dark"}
      </span>
    </button>
  );
}

interface IslandStatusFlash {
  label: string;
  accent: "cyan" | "emerald" | "amber" | "violet";
}

function DynamicIsland({
  lang,
  theme,
  statusFlash,
  onToggleTheme,
  onToggleLang,
  onOpenTerminal,
}: {
  lang: Language;
  theme: "dark" | "light";
  statusFlash: IslandStatusFlash | null;
  onToggleTheme: () => void;
  onToggleLang: () => void;
  onOpenTerminal: () => void;
}) {
  const isLight = theme === "light";
  const [pinnedOpen, setPinnedOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const islandRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const waveBarsRef = useRef<Array<HTMLSpanElement | null>>([]);
  const hoverCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isExpanded = pinnedOpen || isHovered;

  // Close pinned Dynamic Island on outside click or Escape
  useEffect(() => {
    if (!pinnedOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (islandRef.current && !islandRef.current.contains(e.target as Node)) {
        setPinnedOpen(false);
        setIsHovered(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPinnedOpen(false);
        setIsHovered(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [pinnedOpen]);

  // Clear pending hover timer on unmount
  useEffect(() => {
    return () => {
      if (hoverCloseTimerRef.current) {
        clearTimeout(hoverCloseTimerRef.current);
      }
    };
  }, []);

  // GSAP entrance + 5-bar live audio/neural visualizer wave when expanded
  useEffect(() => {
    if (!isExpanded) return;
    const ctx = gsap.context(() => {
      if (cardRef.current) {
        gsap.fromTo(
          cardRef.current,
          { opacity: 0, y: -8, scale: 0.94 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.3,
            ease: "power3.out",
            clearProps: "transform",
          }
        );
      }
      const peaks = [1.0, 0.72, 1.0, 0.85, 0.68];
      const mins = [0.28, 0.35, 0.25, 0.32, 0.24];
      const durations = [0.42, 0.56, 0.36, 0.48, 0.52];
      waveBarsRef.current.forEach((bar, idx) => {
        if (!bar) return;
        gsap.fromTo(
          bar,
          { scaleY: mins[idx] ?? 0.3 },
          {
            scaleY: peaks[idx] ?? 1,
            duration: durations[idx] ?? 0.45,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            delay: idx * 0.07,
          }
        );
      });
    }, islandRef);

    return () => ctx.revert();
  }, [isExpanded]);

  const handleMouseEnter = () => {
    if (hoverCloseTimerRef.current) {
      clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    if (pinnedOpen) return;
    hoverCloseTimerRef.current = setTimeout(() => {
      setIsHovered(false);
    }, 180);
  };

  const accentDotClass =
    statusFlash?.accent === "emerald"
      ? "bg-emerald-400 shadow-[0_0_8px_#34D399]"
      : statusFlash?.accent === "amber"
        ? "bg-amber-400 shadow-[0_0_8px_#FBBF24]"
        : statusFlash?.accent === "violet"
          ? "bg-violet-400 shadow-[0_0_8px_#A78BFA]"
          : "bg-cyan-400 shadow-[0_0_8px_#22D3EE]";

  return (
    <div
      ref={islandRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="fixed top-0 left-1/2 z-[68] hidden -translate-x-1/2 flex-col items-center md:flex"
    >
      {/* Interactive Dynamic Island Shell */}
      <div
        className={`relative cursor-pointer overflow-hidden border border-white/[0.11] bg-[#05070B]/95 text-slate-100 shadow-[0_12px_34px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-2xl transition-[width,border-radius,padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isExpanded
            ? "w-[min(344px,92vw)] rounded-2xl p-3 sm:rounded-t-none sm:rounded-b-[22px] sm:pt-2.5 sm:pb-3.5"
            : statusFlash
              ? "w-auto max-w-[88vw] rounded-full px-3.5 py-1 sm:rounded-t-none sm:rounded-b-[15px] sm:py-0"
              : "w-[116px] rounded-full px-3 py-1 sm:w-[158px] sm:rounded-t-none sm:rounded-b-[15px] sm:py-0"
        }`}
      >
        {!isExpanded ? (
          <button
            type="button"
            onClick={() => setPinnedOpen(true)}
            aria-expanded={false}
            aria-label={
              lang === "my"
                ? "Dynamic Island ဖွင့်ရန်"
                : "Expand Dynamic Island"
            }
            className="flex h-[20px] w-full cursor-pointer items-center justify-center gap-2 sm:h-[24px]"
          >
            {/* FaceTime Camera Lens */}
            <span className="h-2.5 w-2.5 shrink-0 rounded-full border border-slate-700/80 bg-[#0D1322] shadow-[inset_0_0_4px_rgba(56,189,248,0.4)]" />

            {/* Pulsing FaceTime / Status LED */}
            <span
              className={`h-1.5 w-1.5 shrink-0 animate-pulse rounded-full ${
                statusFlash
                  ? accentDotClass
                  : "bg-emerald-400 shadow-[0_0_8px_#34D399]"
              }`}
            />

            {statusFlash ? (
              <span className="truncate font-mono text-[10px] font-medium tracking-tight text-cyan-100">
                {statusFlash.label}
              </span>
            ) : (
              /* Subtle Idle Mini Wave Indicator */
              <span
                aria-hidden="true"
                className="flex items-end gap-[2px] opacity-75"
              >
                <span className="h-1.5 w-[2px] animate-pulse rounded-full bg-cyan-400/80" />
                <span
                  className="h-2.5 w-[2px] animate-pulse rounded-full bg-emerald-400/90"
                  style={{ animationDelay: "180ms" }}
                />
                <span
                  className="h-1.5 w-[2px] animate-pulse rounded-full bg-cyan-300/80"
                  style={{ animationDelay: "360ms" }}
                />
              </span>
            )}
          </button>
        ) : (
          <div ref={cardRef} className="cursor-pointer space-y-2.5">
            {/* Header: Camera LED + 5-Bar Live Neural/Audio Wave + Availability + Collapse */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full border border-white/10 bg-[#0D1322]">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_8px_#34D399]" />
                </span>
                {/* Animated 5-Bar Live Audio/Neural Visualizer */}
                <div
                  aria-hidden="true"
                  className="flex h-4 items-end gap-[2.5px]"
                >
                  {[0, 1, 2, 3, 4].map((barIdx) => (
                    <span
                      key={barIdx}
                      ref={(el) => {
                        waveBarsRef.current[barIdx] = el;
                      }}
                      className={`h-full w-[2.5px] origin-bottom rounded-full ${
                        barIdx % 2 === 0
                          ? "bg-gradient-to-t from-cyan-500 to-emerald-300"
                          : "bg-gradient-to-t from-sky-500 to-cyan-300"
                      }`}
                    />
                  ))}
                </div>
                <span className="rounded-full border border-emerald-400/25 bg-emerald-400/12 px-2 py-0.5 font-mono text-[9px] font-medium text-emerald-300">
                  {lang === "my"
                    ? "အလုပ်လက်ခံသည် · တောင်ငူ"
                    : "Available · Taungoo"}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setPinnedOpen(false);
                  setIsHovered(false);
                }}
                aria-label={lang === "my" ? "ပိတ်ရန်" : "Collapse Dynamic Island"}
                className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-white/10 text-[11px] text-slate-300 transition-colors hover:bg-white/20 hover:text-white"
              >
                ×
              </button>
            </div>

            {/* Bilingual Visitor Greeting */}
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2">
              <p className="text-xs font-semibold tracking-tight text-white">
                {lang === "my"
                  ? "စိုးမိုးကျော်၏ M6 Studio မှ ကြိုဆိုပါသည်"
                  : "Welcome to SMK's M6 Studio"}
              </p>
              <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                {statusFlash
                  ? statusFlash.label
                  : lang === "my"
                    ? "MacBook Pro M6 Max · အသင့်အသုံးပြုနိုင်သည်"
                    : "MacBook Pro M6 Max · Interactive OS"}
              </p>
            </div>

            {/* Quick Interactive Mini-Actions */}
            <div className="grid grid-cols-4 gap-1.5">
              <button
                type="button"
                onClick={onToggleTheme}
                className="flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border border-white/10 bg-white/[0.06] px-1.5 py-1.5 text-[10px] font-medium text-slate-200 transition-colors hover:border-cyan-400/40 hover:bg-cyan-400/15 hover:text-white"
              >
                <span className="text-xs leading-none">
                  {isLight ? "🌙" : "☀️"}
                </span>
                <span className="truncate">
                  {isLight
                    ? lang === "my"
                      ? "အမှောင်"
                      : "Dark"
                    : lang === "my"
                      ? "အလင်း"
                      : "Light"}
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleLang}
                className="flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border border-white/10 bg-white/[0.06] px-1.5 py-1.5 text-[10px] font-medium text-slate-200 transition-colors hover:border-emerald-400/40 hover:bg-emerald-400/15 hover:text-white"
              >
                <span className="font-mono text-[10px] font-bold text-cyan-300">
                  {lang === "en" ? "မြန်မာ" : "EN"}
                </span>
                <span className="truncate opacity-80">
                  {lang === "en" ? "Lang" : "ဘာသာ"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onOpenTerminal();
                  setPinnedOpen(false);
                  setIsHovered(false);
                }}
                className="flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border border-white/10 bg-white/[0.06] px-1.5 py-1.5 text-[10px] font-medium text-slate-200 transition-colors hover:border-violet-400/40 hover:bg-violet-400/15 hover:text-white"
              >
                <span className="font-mono text-[11px] font-bold text-emerald-300">
                  &gt;_
                </span>
                <span className="truncate">Terminal</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPinnedOpen(false);
                  setIsHovered(false);
                }}
                className="flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border border-white/10 bg-white/[0.06] px-1.5 py-1.5 text-[10px] font-medium text-slate-300 transition-colors hover:border-rose-400/40 hover:bg-rose-400/15 hover:text-white"
              >
                <span className="text-[11px] leading-none">⌃</span>
                <span className="truncate">
                  {lang === "my" ? "ပိတ်" : "Close"}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface MacWindowFrameProps {
  id: AppId;
  title: string;
  subtitle: string;
  iconSrc?: string;
  customIcon?: ReactNode;
  win: WindowState;
  viewport: { width: number; height: number };
  isActive: boolean;
  isLight: boolean;
  onFocus: (id: AppId) => void;
  onClose: (id: AppId) => void;
  onFinishClose: (id: AppId) => void;
  onMinimize: (id: AppId) => void;
  onToggleMaximize: (id: AppId) => void;
  onMove: (id: AppId, pos: WindowPosition) => void;
  children: ReactNode;
}

function MacWindowFrame({
  id,
  title,
  subtitle,
  iconSrc,
  customIcon,
  win,
  viewport,
  isActive,
  isLight,
  onFocus,
  onClose,
  onFinishClose,
  onMinimize,
  onToggleMaximize,
  onMove,
  children,
}: MacWindowFrameProps) {
  const windowRef = useRef<HTMLElement>(null);
  const prevMinimizedRef = useRef(win.isMinimized);
  const onFinishCloseRef = useRef(onFinishClose);
  const dragRef = useRef<{
    startX: number;
    startY: number;
    originLeft: number;
    originTop: number;
    winWidth: number;
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    onFinishCloseRef.current = onFinishClose;
  }, [onFinishClose]);

  const isDesktop = viewport.width >= 768;
  const computedSize = computeWindowSize(id, viewport.width, viewport.height);
  const fallbackPos = computeInitialWindowPos(id, viewport.width, viewport.height, 0);
  const resolvedPos = win.pos ?? fallbackPos;

  // GSAP Open animation on mount (120Hz feather-light)
  useEffect(() => {
    const el = windowRef.current;
    if (!el) return;
    gsap.killTweensOf(el);
    gsap.fromTo(
      el,
      { opacity: 0, scale: 0.93, y: 22 },
      {
        opacity: 1,
        scale: 1,
        y: 0,
        duration: 0.28,
        ease: "expo.out",
        force3D: true,
        clearProps: "transform",
      }
    );
  }, []);

  // GSAP Minimize / Restore animation (120Hz feather-light, zero heavy skew)
  useEffect(() => {
    const el = windowRef.current;
    const prev = prevMinimizedRef.current;
    prevMinimizedRef.current = win.isMinimized;
    if (!el || prev === win.isMinimized) return;

    gsap.killTweensOf(el);
    if (win.isMinimized) {
      gsap.to(el, {
        opacity: 0,
        scale: 0.78,
        y: 72,
        duration: 0.22,
        ease: "power3.inOut",
        force3D: true,
      });
    } else {
      gsap.fromTo(
        el,
        { opacity: 0, scale: 0.86, y: 40 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.26,
          ease: "expo.out",
          force3D: true,
          clearProps: "transform",
        }
      );
    }
  }, [win.isMinimized]);

  // GSAP Close animation (triggered by Red button, Done button, or Terminal `exit`)
  useEffect(() => {
    if (!win.isClosing) return;
    const el = windowRef.current;
    if (!el) {
      onFinishCloseRef.current(id);
      return;
    }
    gsap.killTweensOf(el);
    gsap.to(el, {
      opacity: 0,
      scale: 0.94,
      y: 12,
      duration: 0.16,
      ease: "power2.out",
      force3D: true,
      onComplete: () => onFinishCloseRef.current(id),
    });
  }, [win.isClosing, id]);

  const handleTitleBarPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    onFocus(id);
    // Only drag on desktop when not maximized and not clicking a button
    if (win.isMaximized) return;
    if (typeof window !== "undefined" && window.innerWidth < 768) return;
    if ((e.target as HTMLElement).closest("button")) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    const rect = windowRef.current?.getBoundingClientRect();
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      originLeft: resolvedPos.left,
      originTop: resolvedPos.top,
      winWidth: rect?.width ?? computedSize.width,
    };
  };

  const handleTitleBarPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const minLeft = -Math.max(0, drag.winWidth - 160);
    const maxLeft = Math.max(12, vw - 160);
    const minTop = MENU_BAR_DESKTOP_H;
    const maxTop = Math.max(MENU_BAR_DESKTOP_H, vh - 120);

    const nextLeft = Math.max(
      minLeft,
      Math.min(maxLeft, drag.originLeft + (e.clientX - drag.startX))
    );
    const nextTop = Math.max(
      minTop,
      Math.min(maxTop, drag.originTop + (e.clientY - drag.startY))
    );
    onMove(id, { left: Math.round(nextLeft), top: Math.round(nextTop) });
  };

  const handleTitleBarPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dragRef.current) {
      dragRef.current = null;
      setIsDragging(false);
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  const desktopFrameStyle = isDesktop
    ? win.isMaximized
      ? {
          left: 8,
          top: MENU_BAR_DESKTOP_H,
          width: Math.max(320, viewport.width - 16),
          height: Math.max(320, viewport.height - MENU_BAR_DESKTOP_H - 8),
        }
      : {
          left: resolvedPos.left,
          top: resolvedPos.top,
          width: computedSize.width,
          height: computedSize.height,
        }
    : undefined;

  return (
    <section
      ref={windowRef}
      aria-label={title}
      onPointerDown={() => onFocus(id)}
      style={{
        zIndex: win.zIndex,
        ...desktopFrameStyle,
      }}
      className={`mac-window fixed flex origin-bottom flex-col overflow-hidden ${
        win.isMinimized || win.isClosing ? "pointer-events-none" : "pointer-events-auto"
      } ${
        !isDragging
          ? "transition-[left,top,width,height,border-radius] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          : ""
      } ${
        isDesktop
          ? "rounded-2xl"
          : win.isMaximized
            ? "inset-x-0 top-11 bottom-1 rounded-none"
            : "inset-x-0 top-11 bottom-[68px] rounded-t-2xl"
      } ${
        isActive
          ? isLight
            ? "ring-1 ring-sky-500/30"
            : "ring-1 ring-cyan-400/35"
          : "opacity-[0.97]"
      }`}
    >
      {/* Authentic macOS Window Title Bar */}
      <div
        onPointerDown={handleTitleBarPointerDown}
        onPointerMove={handleTitleBarPointerMove}
        onPointerUp={handleTitleBarPointerUp}
        onPointerCancel={handleTitleBarPointerUp}
        onDoubleClick={() => onToggleMaximize(id)}
        className={`flex h-11 shrink-0 items-center justify-between border-b px-3.5 select-none md:h-10 ${
          win.isMaximized ? "cursor-default" : "md:cursor-grab md:active:cursor-grabbing"
        } ${
          isLight
            ? "border-slate-900/12 bg-[#DCE5F0]/80 text-slate-900"
            : "border-white/[0.09] bg-white/[0.04] text-slate-100"
        }`}
      >
        {/* Left: macOS Traffic Lights */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose(id);
            }}
            aria-label={`Close ${title}`}
            title="Close"
            className="group flex h-3.5 w-3.5 cursor-pointer items-center justify-center rounded-full bg-[#FF5F57] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.2)] transition-transform hover:scale-110"
          >
            <span className="text-[9px] leading-none font-bold text-black/65 opacity-0 transition-opacity group-hover:opacity-100">
              ×
            </span>
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onMinimize(id);
            }}
            aria-label={`Minimize ${title}`}
            title="Minimize"
            className="group flex h-3.5 w-3.5 cursor-pointer items-center justify-center rounded-full bg-[#FEBC2E] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.2)] transition-transform hover:scale-110"
          >
            <span className="text-[9px] leading-none font-bold text-black/65 opacity-0 transition-opacity group-hover:opacity-100">
              −
            </span>
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleMaximize(id);
            }}
            aria-label={win.isMaximized ? `Restore ${title}` : `Maximize ${title}`}
            title={win.isMaximized ? "Restore" : "Maximize"}
            className="group hidden h-3.5 w-3.5 cursor-pointer items-center justify-center rounded-full bg-[#28C840] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.2)] transition-transform hover:scale-110 md:flex"
          >
            <span className="text-[8px] leading-none font-bold text-black/65 opacity-0 transition-opacity group-hover:opacity-100">
              {win.isMaximized ? "⤡" : "⤢"}
            </span>
          </button>
        </div>

        {/* Center: App Icon + Window Title */}
        <div className="flex min-w-0 items-center gap-2 px-2">
          {customIcon ? (
            <div className="shrink-0">{customIcon}</div>
          ) : iconSrc ? (
            <Image
              src={iconSrc}
              alt=""
              width={16}
              height={16}
              className="h-4 w-4 shrink-0 rounded-[4px] object-contain"
            />
          ) : null}
          <span className="truncate text-xs font-semibold tracking-tight">
            {title}
          </span>
          <span
            className={`hidden truncate font-mono text-[10px] sm:inline ${
              isLight ? "text-slate-500" : "text-slate-400"
            }`}
          >
            — {subtitle}
          </span>
        </div>

        {/* Right: Mobile close pill / Desktop balance */}
        <div className="flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose(id);
            }}
            className={`cursor-pointer rounded-md px-2 py-0.5 text-[11px] font-medium md:hidden ${
              isLight
                ? "bg-slate-900/8 text-slate-700"
                : "bg-white/10 text-slate-200"
            }`}
          >
            Done
          </button>
          <span className="hidden w-12 md:block" aria-hidden="true" />
        </div>
      </div>

      {/* App Viewport (internally scrollable, zero horizontal overflow) */}
      <div className="mac-scroll relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
        {children}
      </div>
    </section>
  );
}

export default function MacBookShell({ repos, profile }: MacBookShellProps) {
  const { lang, setLang, toggleLang, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === "light";

  const [booted, setBooted] = useState(false);
  const [bootKey, setBootKey] = useState(0);

  const [windows, setWindows] = useState<WindowsMap>(createInitialWindows);
  const [activeApp, setActiveApp] = useState<AppId | null>(null);
  const [finderFolder, setFinderFolder] = useState<FinderFolder>("awards");
  const zCounterRef = useRef(20);

  const [appleMenuOpen, setAppleMenuOpen] = useState(false);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [aboutMacOpen, setAboutMacOpen] = useState(false);
  const [spotlightQuery, setSpotlightQuery] = useState("");
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const [yangonTime, setYangonTime] = useState("");
  const [viewport, setViewport] = useState({ width: 1280, height: 800 });
  const [islandStatus, setIslandStatus] = useState<IslandStatusFlash | null>(null);
  const [dockPeek, setDockPeek] = useState(false);

  const appleMenuRef = useRef<HTMLDivElement>(null);
  const spotlightInputRef = useRef<HTMLInputElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const dockBtnRefs = useRef<Partial<Record<AppId, HTMLButtonElement | null>>>({});
  const islandTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hasMaximizedWindow = (Object.keys(windows) as AppId[]).some(
    (k) =>
      windows[k].isOpen &&
      !windows[k].isClosing &&
      !windows[k].isMinimized &&
      windows[k].isMaximized
  );
  const shouldHideDock = hasMaximizedWindow && !dockPeek;

  // Auto-hide Dock with smooth GSAP animation whenever any window is maximized
  useEffect(() => {
    if (!booted) return;
    const dockEl = dockRef.current;
    if (!dockEl) return;
    gsap.killTweensOf(dockEl);
    if (shouldHideDock) {
      dockEl.style.pointerEvents = "none";
      gsap.to(dockEl, {
        y: 92,
        opacity: 0,
        duration: 0.28,
        ease: "power3.inOut",
        force3D: true,
      });
    } else {
      dockEl.style.pointerEvents = "auto";
      gsap.to(dockEl, {
        y: 0,
        opacity: 1,
        duration: 0.28,
        ease: "power3.out",
        force3D: true,
      });
    }
  }, [booted, shouldHideDock]);

  const flashIslandStatus = useCallback(
    (label: string, accent: IslandStatusFlash["accent"] = "cyan") => {
      if (islandTimerRef.current) {
        clearTimeout(islandTimerRef.current);
      }
      setIslandStatus({ label, accent });
      islandTimerRef.current = setTimeout(() => {
        setIslandStatus(null);
        islandTimerRef.current = null;
      }, 2200);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (islandTimerRef.current) {
        clearTimeout(islandTimerRef.current);
      }
    };
  }, []);

  // Hydration-safe viewport width/height state for responsive device label & window clamping
  useEffect(() => {
    const syncViewport = () => {
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };
    syncViewport();
    window.addEventListener("resize", syncViewport);
    return () => window.removeEventListener("resize", syncViewport);
  }, []);

  const triggerDockBounce = useCallback((app: AppId) => {
    const dockBtn = dockBtnRefs.current[app];
    if (!dockBtn) return;
    gsap.killTweensOf(dockBtn);
    gsap.fromTo(
      dockBtn,
      { y: 0 },
      {
        y: -14,
        duration: 0.18,
        yoyo: true,
        repeat: 1,
        ease: "power2.out",
        clearProps: "transform",
      }
    );
  }, []);

  const handleToggleTheme = useCallback(() => {
    const nextIsLight = theme !== "light";
    toggleTheme();
    flashIslandStatus(
      nextIsLight
        ? lang === "my"
          ? "အလင်းမုဒ် · Light Mode"
          : "Light Mode"
        : lang === "my"
          ? "အမှောင်မုဒ် · Dark Mode"
          : "Dark Mode",
      nextIsLight ? "amber" : "violet"
    );
  }, [flashIslandStatus, lang, theme, toggleTheme]);

  const handleSetLang = useCallback(
    (next: Language) => {
      if (next === lang) return;
      setLang(next);
      flashIslandStatus(
        next === "my" ? "ဘာသာစကား · မြန်မာ" : "Language · English",
        "emerald"
      );
    },
    [flashIslandStatus, lang, setLang]
  );

  const handleToggleLang = useCallback(() => {
    const next: Language = lang === "en" ? "my" : "en";
    toggleLang();
    flashIslandStatus(
      next === "my" ? "ဘာသာစကား · မြန်မာ" : "Language · English",
      "emerald"
    );
  }, [flashIslandStatus, lang, toggleLang]);

  const appMeta = useMemo(
    () => ({
      safari: {
        name: lang === "my" ? "Safari ဘရောက်ဆာ" : "Safari",
        subtitle: "soemoekyaw.dev",
        icon: "/images/portfolio/safari.png",
      },
      about: {
        name: lang === "my" ? "ကျွန်ုပ်အကြောင်း" : "About Me",
        subtitle: lang === "my" ? "Soe Moe Kyaw · Tools" : "Soe Moe Kyaw · Stack & Bio",
        icon: undefined,
      },
      finder: {
        name: lang === "my" ? "Finder ဖိုင်များ" : "Finder",
        subtitle: lang === "my" ? "ပရောဂျက်များ & ဆုတံဆိပ်များ" : "Projects · Awards · Repos",
        icon: "/images/portfolio/finder.png",
      },
      terminal: {
        name: lang === "my" ? "Terminal" : "Terminal",
        subtitle: "smk — zsh",
        icon: "/images/portfolio/terminal.png",
      },
      contact: {
        name: lang === "my" ? "ဆက်သွယ်ရန်" : "Contact",
        subtitle: "Mail · Telegram Relay",
        icon: "/images/portfolio/contact.png",
      },
      commands: {
        name: "commands.txt",
        subtitle:
          lang === "my"
            ? "Terminal အမိန့်လမ်းညွှန် · TextEdit"
            : "Terminal Command Guide · TextEdit",
        icon: "/images/portfolio/txt.png",
      },
    }),
    [lang]
  );

  const openApp = useCallback(
    (app: AppId, options?: { folder?: FinderFolder; toggleIfFocused?: boolean }) => {
      if (app === "finder" && options?.folder) {
        setFinderFolder(options.folder);
      }

      triggerDockBounce(app);

      setWindows((prev) => {
        const current = prev[app];
        // If clicking the currently focused, open, maximized app from Dock, restore nicely
        if (
          options?.toggleIfFocused &&
          current.isOpen &&
          !current.isClosing &&
          !current.isMinimized &&
          activeApp === app
        ) {
          if (current.isMaximized) {
            return {
              ...prev,
              [app]: { ...current, isMaximized: false },
            };
          }
          return prev;
        }

        const openCount = (Object.keys(prev) as AppId[]).filter(
          (k) => prev[k].isOpen && !prev[k].isClosing && k !== app
        ).length;
        const vw = typeof window !== "undefined" ? window.innerWidth : 1280;
        const vh = typeof window !== "undefined" ? window.innerHeight : 800;
        const nextPos =
          current.pos ?? computeInitialWindowPos(app, vw, vh, openCount);

        zCounterRef.current += 1;
        return {
          ...prev,
          [app]: {
            ...current,
            isOpen: true,
            isClosing: false,
            isMinimized: false,
            zIndex: zCounterRef.current,
            pos: nextPos,
          },
        };
      });

      flashIslandStatus(
        lang === "my"
          ? `${appMeta[app].name} ဖွင့်လိုက်ပါပြီ`
          : `Launched ${appMeta[app].name}`,
        "cyan"
      );

      setActiveApp(app);
      setAppleMenuOpen(false);
      setSpotlightOpen(false);
    },
    [activeApp, appMeta, flashIslandStatus, lang, triggerDockBounce]
  );

  const focusApp = useCallback((app: AppId) => {
    setWindows((prev) => {
      const current = prev[app];
      if (!current.isOpen || current.isClosing) return prev;
      zCounterRef.current += 1;
      return {
        ...prev,
        [app]: {
          ...current,
          isMinimized: false,
          zIndex: zCounterRef.current,
        },
      };
    });
    setActiveApp(app);
  }, []);

  const requestCloseApp = useCallback((app: AppId) => {
    setWindows((prev) => {
      const current = prev[app];
      if (!current.isOpen || current.isClosing) return prev;
      return {
        ...prev,
        [app]: {
          ...current,
          isClosing: true,
        },
      };
    });
  }, []);

  const finishCloseApp = useCallback((app: AppId) => {
    setWindows((prev) => {
      const next: WindowsMap = {
        ...prev,
        [app]: {
          ...prev[app],
          isOpen: false,
          isClosing: false,
          isMinimized: false,
          isMaximized: false,
          pos: null,
        },
      };

      // Pick the highest remaining visible window as activeApp
      const remaining = (Object.keys(next) as AppId[])
        .filter((k) => next[k].isOpen && !next[k].isClosing && !next[k].isMinimized)
        .sort((a, b) => next[b].zIndex - next[a].zIndex);
      setActiveApp(remaining[0] ?? null);
      return next;
    });
  }, []);

  const minimizeApp = useCallback((app: AppId) => {
    setWindows((prev) => {
      const next: WindowsMap = {
        ...prev,
        [app]: {
          ...prev[app],
          isMinimized: true,
        },
      };
      const remaining = (Object.keys(next) as AppId[])
        .filter((k) => next[k].isOpen && !next[k].isClosing && !next[k].isMinimized)
        .sort((a, b) => next[b].zIndex - next[a].zIndex);
      setActiveApp(remaining[0] ?? null);
      return next;
    });
  }, []);

  const toggleMaximizeApp = useCallback((app: AppId) => {
    setDockPeek(false);
    setWindows((prev) => {
      zCounterRef.current += 1;
      return {
        ...prev,
        [app]: {
          ...prev[app],
          isMaximized: !prev[app].isMaximized,
          zIndex: zCounterRef.current,
        },
      };
    });
    setActiveApp(app);
  }, []);

  const moveApp = useCallback((app: AppId, pos: WindowPosition) => {
    setWindows((prev) => ({
      ...prev,
      [app]: {
        ...prev[app],
        pos,
      },
    }));
  }, []);

  const closeAllWindows = useCallback(() => {
    setWindows(createInitialWindows());
    setActiveApp(null);
    setAppleMenuOpen(false);
  }, []);

  const triggerReboot = useCallback(() => {
    setAppleMenuOpen(false);
    setSpotlightOpen(false);
    setAboutMacOpen(false);
    setWindows(createInitialWindows());
    setActiveApp(null);
    setBootKey((k) => k + 1);
    setBooted(false);
  }, []);

  // Hydration-safe live Yangon clock
  useEffect(() => {
    const formatClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat("en-US", {
          timeZone: "Asia/Yangon",
          weekday: "short",
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        }).format(new Date());
        setYangonTime(formatted);
      } catch {
        setYangonTime("Taungoo");
      }
    };
    formatClock();
    const timer = setInterval(formatClock, 15000);
    return () => clearInterval(timer);
  }, []);

  // Keyboard shortcuts: Cmd/Ctrl+K for Spotlight, Escape for modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (!booted) return;
        setAppleMenuOpen(false);
        setAboutMacOpen(false);
        setSpotlightOpen((prev) => {
          const next = !prev;
          if (next) {
            setSpotlightQuery("");
            setSpotlightIndex(0);
          }
          return next;
        });
      } else if (e.key === "Escape") {
        setAppleMenuOpen(false);
        setSpotlightOpen(false);
        setAboutMacOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [booted]);

  // Close Apple menu on outside pointerdown
  useEffect(() => {
    if (!appleMenuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (
        appleMenuRef.current &&
        !appleMenuRef.current.contains(e.target as Node)
      ) {
        setAppleMenuOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [appleMenuOpen]);

  // Auto-focus Spotlight search input
  useEffect(() => {
    if (!spotlightOpen) return;
    const raf = requestAnimationFrame(() => {
      spotlightInputRef.current?.focus();
    });
    return () => cancelAnimationFrame(raf);
  }, [spotlightOpen]);

  const desktopIcons = useMemo(
    () => [
      {
        id: "about" as const,
        label: lang === "my" ? "ကျွန်ုပ်အကြောင်း" : "About Me",
        kind: "about" as const,
      },
      {
        id: "safari" as const,
        label: "Safari",
        icon: "/images/portfolio/safari.png",
        kind: "image" as const,
      },
      {
        id: "finder" as const,
        label: lang === "my" ? "ဖိုင်များ" : "Files",
        icon: "/images/portfolio/folder.png",
        kind: "image" as const,
        folder: "repos" as FinderFolder,
      },
      {
        id: "awards" as const,
        label: lang === "my" ? "ဆုတံဆိပ်များ" : "Awards",
        kind: "awards" as const,
        folder: "awards" as FinderFolder,
      },
      {
        id: "terminal" as const,
        label: "Terminal",
        icon: "/images/portfolio/terminal.png",
        kind: "image" as const,
      },
      {
        id: "commands" as const,
        label: "commands.txt",
        icon: "/images/portfolio/txt.png",
        kind: "image" as const,
      },
      {
        id: "contact" as const,
        label: lang === "my" ? "ဆက်သွယ်ရန်" : "Contact",
        icon: "/images/portfolio/contact.png",
        kind: "image" as const,
      },
    ],
    [lang]
  );

  const dockItems = useMemo(() => {
    const items = [
      {
        id: "safari" as AppId,
        label: appMeta.safari.name,
        icon: "/images/portfolio/safari.png",
      },
      {
        id: "about" as AppId,
        label: appMeta.about.name,
        icon: undefined,
      },
      {
        id: "finder" as AppId,
        label: appMeta.finder.name,
        icon: "/images/portfolio/finder.png",
      },
      {
        id: "terminal" as AppId,
        label: appMeta.terminal.name,
        icon: "/images/portfolio/terminal.png",
      },
      {
        id: "contact" as AppId,
        label: appMeta.contact.name,
        icon: "/images/portfolio/contact.png",
      },
    ];
    if (windows.commands.isOpen) {
      items.push({
        id: "commands" as AppId,
        label: appMeta.commands.name,
        icon: "/images/portfolio/txt.png",
      });
    }
    return items;
  }, [appMeta, windows.commands.isOpen]);

  const spotlightItems = useMemo<SpotlightEntry[]>(() => {
    const items: SpotlightEntry[] = [
      {
        id: "open-about",
        label: lang === "my" ? "About Me" : "About Me",
        meta: "Bio & Tech Stack",
        categoryKey: "apps",
        categoryLabel: lang === "my" ? "အက်ပ်များ" : "Applications",
        iconKind: "about",
        description:
          lang === "my"
            ? "စိုးမိုးကျော် (Xennus) ၏ ကိုယ်ရေးအကျဉ်း၊ အင်ဂျင်နီယာကျွမ်းကျင်မှုများနှင့် ခေတ်မီ Web/AI နည်းပညာများ။"
            : "Creative full-stack developer profile, engineering philosophy, and core modern web & AI stack.",
        tags: ["Next.js", "TypeScript", "Three.js", "AI Systems"],
        actionLabel: lang === "my" ? "About Me ဖွင့်ရန်" : "Open About Me",
      },
      {
        id: "open-safari",
        label: lang === "my" ? "Safari ဘရောက်ဆာ" : "Safari",
        meta: "soemoekyaw.dev",
        categoryKey: "apps",
        categoryLabel: lang === "my" ? "အက်ပ်များ" : "Applications",
        iconKind: "image",
        iconSrc: "/images/portfolio/safari.png",
        description:
          lang === "my"
            ? "တိုက်ရိုက် Portfolio ဝဘ်ဆိုက်၊ ထင်ရှားသော ပရောဂျက်များနှင့် Interactive Showcase များကို ကြည့်ရှုပါ။"
            : "Browse the interactive portfolio showcase, live project previews, and featured engineering work.",
        tags: ["Web Showcase", "Live Demos", "GitHub Sync"],
        actionLabel: lang === "my" ? "Safari ဖွင့်ရန်" : "Open Safari",
      },
      {
        id: "open-finder",
        label: lang === "my" ? "Files / Finder" : "Finder · Files & Repos",
        meta: `${repos.length} Repositories`,
        categoryKey: "apps",
        categoryLabel: lang === "my" ? "အက်ပ်များ" : "Applications",
        iconKind: "image",
        iconSrc: "/images/portfolio/finder.png",
        description:
          lang === "my"
            ? "GitHub Repository များ၊ ကုဒ်ဖိုင်များနှင့် နည်းပညာ Stack များကို macOS Finder ဖြင့် ရှာဖွေကြည့်ရှုပါ။"
            : "Explore live GitHub repositories, source archives, and technical stack specifications in macOS Finder.",
        tags: ["GitHub Repos", "Tech Stack", "Quick Look"],
        actionLabel: lang === "my" ? "Finder ဖွင့်ရန်" : "Open Finder",
      },
      {
        id: "open-terminal",
        label: "Terminal",
        meta: "smk — zsh",
        categoryKey: "apps",
        categoryLabel: lang === "my" ? "အက်ပ်များ" : "Applications",
        iconKind: "image",
        iconSrc: "/images/portfolio/terminal.png",
        description:
          lang === "my"
            ? "အပြန်အလှန်အသုံးပြုနိုင်သော zsh command-line shell — neofetch, projects, skills, contact တို့ကို စမ်းသပ်ပါ။"
            : "Interactive zsh shell with live commands: neofetch, whoami, projects, skills, theme, and reboot.",
        tags: ["zsh", "CLI", "neofetch"],
        actionLabel: lang === "my" ? "Terminal ဖွင့်ရန်" : "Launch Terminal",
      },
      {
        id: "open-commands",
        label: "commands.txt",
        meta:
          lang === "my"
            ? "Terminal အမိန့်လမ်းညွှန် · Plain Text"
            : "Terminal Command Guide · Plain Text",
        categoryKey: "awards",
        categoryLabel: lang === "my" ? "ဆုတံဆိပ်များ & ဖိုင်များ" : "Awards & Files",
        iconKind: "image",
        iconSrc: "/images/portfolio/txt.png",
        description:
          lang === "my"
            ? "Terminal အတွင်း အသုံးပြုနိုင်သော CLI အမိန့်အားလုံးကို တစ်ချက်နှိပ် Copy ကူးနိုင်သော macOS TextEdit မှတ်စုဖိုင်။"
            : "Complete interactive Terminal command cheat sheet in macOS TextEdit with one-click copy and quick launch.",
        tags: ["commands.txt", "Terminal", "CLI", "TextEdit"],
        actionLabel: lang === "my" ? "commands.txt ဖွင့်ရန်" : "Open commands.txt",
      },
      {
        id: "open-contact",
        label: lang === "my" ? "Contact · Mail" : "Contact",
        meta: "Mail · Telegram Relay",
        categoryKey: "apps",
        categoryLabel: lang === "my" ? "အက်ပ်များ" : "Applications",
        iconKind: "image",
        iconSrc: "/images/portfolio/contact.png",
        description:
          lang === "my"
            ? "ပရောဂျက်ပူးပေါင်းဆောင်ရွက်ရန် သို့မဟုတ် အလုပ်ကမ်းလှမ်းရန် Telegram Relay မှတစ်ဆင့် တိုက်ရိုက်စာပို့ပါ။"
            : "Send a direct message via instant Telegram Relay for collaborations, freelance builds, or opportunities.",
        tags: ["Telegram Relay", "Direct Mail", "Taungoo · MMT"],
        actionLabel: lang === "my" ? "Contact ဖွင့်ရန်" : "Open Contact",
      },
      {
        id: "open-awards",
        label: lang === "my" ? "UCSTGO ဆုတံဆိပ်များ" : "UCSTGO Awards",
        meta: "UNITECH Champion 2026",
        categoryKey: "awards",
        categoryLabel: lang === "my" ? "ဆုတံဆိပ်များ & ဖိုင်များ" : "Awards & Files",
        iconKind: "awards",
        previewImage: "/images/awards/hackathon-champion-trophy.jpg",
        previewBadge: lang === "my" ? "🏆 UNITECH 2026 ချန်ပီယံ" : "🏆 UNITECH Hackathon 2026 Champion",
        description:
          lang === "my"
            ? "UNITECH Hackathon 2026 ချန်ပီယံဆု၊ UCSTGO IT Business Plan ဒုတိယဆုနှင့် Science Fair အကောင်းဆုံးပရောဂျက်ဆု မှတ်တမ်းများ။"
            : "UNITECH Hackathon 2026 Champion Trophy alongside UCSTGO IT Business Plan 2nd Prize and Science Fair Best Project honors.",
        tags: ["Hackathon Champion", "Best Project", "UCSTGO"],
        actionLabel: lang === "my" ? "ဆုတံဆိပ်များ ကြည့်ရန်" : "Open Awards Gallery",
      },
      {
        id: "toggle-theme",
        label: isLight
          ? lang === "my"
            ? "အမှောင်မုဒ် (Dark Mode) သို့ ပြောင်းရန်"
            : "Switch to Dark Mode"
          : lang === "my"
            ? "အလင်းမုဒ် (Light Mode) သို့ ပြောင်းရန်"
            : "Switch to Light Mode",
        meta: isLight ? "Light → Dark" : "Dark → Light",
        categoryKey: "system",
        categoryLabel: lang === "my" ? "စနစ်အမိန့်များ" : "System Commands",
        iconKind: "theme",
        description:
          lang === "my"
            ? "OLED Dark Studio နှင့် Soft Mist Light Mode အကြား ချက်ချင်းပြောင်းလဲအသုံးပြုပါ။"
            : "Instantly toggle macOS Sequoia appearance between OLED Dark Studio and Soft Mist Light Mode.",
        tags: ["Appearance", isLight ? "Dark Mode" : "Light Mode"],
        actionLabel: lang === "my" ? "မုဒ်ပြောင်းရန်" : "Toggle Theme",
      },
      {
        id: "toggle-lang",
        label:
          lang === "en"
            ? "Switch Language to မြန်မာ (Myanmar)"
            : "Switch Language to English (EN)",
        meta: lang === "en" ? "EN → MY" : "MY → EN",
        categoryKey: "system",
        categoryLabel: lang === "my" ? "စနစ်အမိန့်များ" : "System Commands",
        iconKind: "lang",
        description:
          lang === "my"
            ? "OS တစ်ခုလုံး၏ ဘာသာစကားကို English နှင့် မြန်မာ (Unicode) အကြား ပြောင်းလဲပါ။"
            : "Switch the entire MacBook OS interface seamlessly between English and Myanmar (Unicode).",
        tags: ["Bilingual OS", "EN / မြန်မာ"],
        actionLabel: lang === "my" ? "ဘာသာစကား ပြောင်းရန်" : "Switch Language",
      },
      {
        id: "about-mac",
        label: t.macbook.aboutMac,
        meta: "Apple M6 Max",
        categoryKey: "system",
        categoryLabel: lang === "my" ? "စနစ်အမိန့်များ" : "System Commands",
        iconKind: "mac",
        description:
          lang === "my"
            ? "MacBook Pro M6 Max စက်ပစ္စည်းအချက်အလက်၊ Unified Memory နှင့် Liquid Retina XDR မျက်နှာပြင်အသေးစိတ်။"
            : "Inspect MacBook Pro M6 Max silicon specifications, unified memory, Liquid Retina XDR display, and OS build.",
        tags: ["M6 Max", "128GB RAM", "Sequoia"],
        actionLabel: lang === "my" ? "စက်အချက်အလက် ကြည့်ရန်" : "Inspect System",
      },
      {
        id: "close-all",
        label: lang === "my" ? "ဝင်းဒိုးအားလုံး ပိတ်ရန်" : "Close All Windows",
        meta: "Show Desktop",
        categoryKey: "system",
        categoryLabel: lang === "my" ? "စနစ်အမိန့်များ" : "System Commands",
        iconKind: "close",
        description:
          lang === "my"
            ? "ဖွင့်ထားသော အက်ပ်ဝင်းဒိုးအားလုံးကို ပိတ်ပြီး 3D Desktop မြင်ကွင်းကို ရှင်းလင်းစွာ ကြည့်ရှုပါ။"
            : "Dismiss every open application window to reveal the clean live 3D Xennus desktop.",
        tags: ["Desktop", "Workspace"],
        actionLabel: lang === "my" ? "အားလုံးပိတ်ရန်" : "Clear Desktop",
      },
      {
        id: "reboot",
        label: t.macbook.reboot,
        meta: "Power Cycle",
        categoryKey: "system",
        categoryLabel: lang === "my" ? "စနစ်အမိန့်များ" : "System Commands",
        iconKind: "reboot",
        description:
          lang === "my"
            ? "MacBook Pro M6 Max စနစ်ကို အစမှပြန်လည်ဖွင့်ပြီး Cinematic Boot sequence ကို ကြည့်ရှုပါ။"
            : "Restart MacBook Pro M6 Max and replay the full-screen OLED silicon boot sequence.",
        tags: ["Restart", "M6 Boot"],
        actionLabel: lang === "my" ? "ပြန်လည်စတင်ရန်" : "Reboot Now",
      },
    ];

    const q = spotlightQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.meta.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.tags.some((tag) => tag.toLowerCase().includes(q))
    );
  }, [isLight, lang, repos.length, spotlightQuery, t.macbook.aboutMac, t.macbook.reboot]);

  const spotlightGroups = useMemo(() => {
    const order: Array<SpotlightEntry["categoryKey"]> = ["apps", "awards", "system"];
    return order
      .map((key) => {
        const entries = spotlightItems
          .map((item, flatIndex) => ({ item, flatIndex }))
          .filter(({ item }) => item.categoryKey === key);
        if (entries.length === 0) return null;
        return {
          key,
          label: entries[0].item.categoryLabel,
          entries,
        };
      })
      .filter((group): group is NonNullable<typeof group> => group !== null);
  }, [spotlightItems]);

  const activeSpotlightItem =
    spotlightItems[spotlightIndex] ?? spotlightItems[0] ?? null;

  const runSpotlightAction = useCallback(
    (actionId: string) => {
      setSpotlightOpen(false);
      switch (actionId) {
        case "open-about":
          openApp("about");
          break;
        case "open-safari":
          openApp("safari");
          break;
        case "open-finder":
          openApp("finder", { folder: "repos" });
          break;
        case "open-awards":
          openApp("finder", { folder: "awards" });
          break;
        case "open-terminal":
          openApp("terminal");
          break;
        case "open-commands":
          openApp("commands");
          break;
        case "open-contact":
          openApp("contact");
          break;
        case "toggle-theme":
          handleToggleTheme();
          break;
        case "toggle-lang":
          handleToggleLang();
          break;
        case "about-mac":
          setAboutMacOpen(true);
          break;
        case "close-all":
          closeAllWindows();
          break;
        case "reboot":
          triggerReboot();
          break;
      }
    },
    [closeAllWindows, handleToggleLang, handleToggleTheme, openApp, triggerReboot]
  );

  const deviceLabel =
    viewport.width < 640
      ? lang === "my"
        ? "မိုဘိုင်း"
        : "Mobile"
      : viewport.width < 1024
        ? "iPad"
        : "Desktop";

  const focusedAppName = activeApp ? appMeta[activeApp].name : deviceLabel;

  return (
    <div
      className={`relative flex h-dvh w-screen flex-col overflow-hidden select-none ${
        isLight ? "mac-wallpaper-light" : "mac-wallpaper-dark"
      }`}
    >
      {/* Razor-thin anodized aluminum Retina Display inner rim */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-[70] ${
          isLight
            ? "ring-2 ring-inset ring-slate-900/12"
            : "ring-2 ring-inset ring-white/[0.12]"
        }`}
      />

      {/* Subtle screen glass specular sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[65] hidden bg-[linear-gradient(125deg,rgba(255,255,255,0.04)_0%,transparent_26%,transparent_76%,rgba(34,211,238,0.025)_100%)] md:block"
      />

      {/* Interactive Animated Dynamic Island / MacBook Pro M6 Camera Notch */}
      {booted && (
        <DynamicIsland
          lang={lang}
          theme={theme}
          statusFlash={islandStatus}
          onToggleTheme={handleToggleTheme}
          onToggleLang={handleToggleLang}
          onOpenTerminal={() => openApp("terminal")}
        />
      )}

      {/* Power-On Cinematic MacBook Pro M6 Boot Overlay */}
      <AnimatePresence>
        {!booted && (
          <MacBookBoot key={bootKey} onComplete={() => setBooted(true)} />
        )}
      </AnimatePresence>

      {/* ==================== macOS TOP MENU BAR ==================== */}
      <AnimatePresence>
        {booted && (
          <motion.header
            key="mac-menubar"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ type: "spring", stiffness: 320, damping: 28, delay: 0.06 }}
            className={`mac-menubar relative z-[60] flex h-11 shrink-0 items-center justify-between px-2.5 text-[11px] md:h-8 md:px-3.5 ${
              isLight ? "text-slate-800" : "text-slate-100"
            }`}
          >
        {/* Left: Apple / SMK M6 Dropdown + Focused App Name */}
        <div className="flex min-w-0 items-center gap-1.5 md:gap-2.5" ref={appleMenuRef}>
          <button
            type="button"
            onClick={() => {
              setAppleMenuOpen((v) => !v);
              setSpotlightOpen(false);
            }}
            aria-expanded={appleMenuOpen}
            aria-haspopup="menu"
            aria-label="Apple SMK Menu"
            className={`flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2 transition-colors md:h-6 ${
              appleMenuOpen
                ? isLight
                  ? "bg-slate-900/12 text-slate-950"
                  : "bg-white/15 text-white"
                : isLight
                  ? "hover:bg-slate-900/8"
                  : "hover:bg-white/10"
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              className="h-3.5 w-3.5 fill-current"
              aria-hidden="true"
            >
              <path d="M15.1 5.2c.7-.9 1.2-2.1 1-3.2-1 .1-2.3.7-3 1.5-.6.7-1.2 1.9-1 3.1 1.1.1 2.3-.5 3-1.4Zm3.2 7.8c0-2.2 1.8-3.3 1.9-3.3-1-1.5-2.6-1.7-3.2-1.7-1.3-.1-2.7.8-3.4.8-.7 0-1.8-.8-2.9-.8-1.5 0-2.9.9-3.6 2.2-1.6 2.7-.4 6.8 1.1 9 .7 1.1 1.6 2.3 2.8 2.2 1.1 0 1.5-.7 2.9-.7 1.3 0 1.7.7 2.9.7 1.2 0 2-1.1 2.7-2.2.9-1.2 1.2-2.4 1.2-2.5-.1 0-2.4-.9-2.4-3.7Z" />
            </svg>
            <span
              className={`font-mono text-[10px] font-bold tracking-wider ${
                isLight ? "text-sky-700" : "text-cyan-300"
              }`}
            >
              SMK
            </span>
          </button>

          <span className="truncate text-xs font-semibold tracking-tight md:text-[11px]">
            {focusedAppName}
          </span>

          <span
            className={`hidden rounded-full border px-2 py-0.5 font-mono text-[9px] font-medium tracking-wider lg:inline-flex ${
              isLight
                ? "border-sky-600/25 bg-sky-500/10 text-sky-700"
                : "border-cyan-400/25 bg-cyan-400/10 text-cyan-300"
            }`}
          >
            M6 Max
          </span>

          {/* Frosted Apple / SMK Dropdown */}
          <AnimatePresence>
            {appleMenuOpen && (
              <motion.div
                role="menu"
                initial={{ opacity: 0, y: -6, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.97 }}
                transition={{ duration: 0.15, ease: "easeOut" }}
                className={`absolute top-11 left-2.5 z-[75] w-60 overflow-hidden rounded-xl border p-1.5 shadow-2xl backdrop-blur-2xl md:top-9 ${
                  isLight
                    ? "border-slate-900/15 bg-[#E7EDF5]/92 text-slate-900"
                    : "border-white/15 bg-[#0C1222]/95 text-slate-200"
                }`}
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setAppleMenuOpen(false);
                    setAboutMacOpen(true);
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                    isLight
                      ? "hover:bg-sky-500/12 hover:text-sky-900"
                      : "hover:bg-cyan-400/15 hover:text-white"
                  }`}
                >
                  <span>{t.macbook.aboutMac}</span>
                  <span className="font-mono text-[10px] text-accent-cyan">
                    M6
                  </span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={triggerReboot}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                    isLight
                      ? "hover:bg-sky-500/12 hover:text-sky-900"
                      : "hover:bg-cyan-400/15 hover:text-white"
                  }`}
                >
                  <span>{t.macbook.reboot}</span>
                  <span className="font-mono text-[10px] opacity-60">↻</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={closeAllWindows}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                    isLight
                      ? "hover:bg-sky-500/12 hover:text-sky-900"
                      : "hover:bg-cyan-400/15 hover:text-white"
                  }`}
                >
                  <span>
                    {lang === "my" ? "ဝင်းဒိုးအားလုံး ပိတ်ရန်" : "Close All Windows"}
                  </span>
                  <span className="font-mono text-[10px] opacity-60">⌘W</span>
                </button>

                <div
                  className={`my-1.5 h-px ${
                    isLight ? "bg-slate-900/10" : "bg-white/10"
                  }`}
                />

                <div className="px-2.5 py-1 font-mono text-[9px] tracking-widest uppercase opacity-55">
                  {lang === "my" ? "အက်ပ်များ" : "Applications"}
                </div>
                {(
                  [
                    "about",
                    "safari",
                    "finder",
                    "terminal",
                    "commands",
                    "contact",
                  ] as AppId[]
                ).map(
                  (id) => (
                    <button
                      key={id}
                      type="button"
                      role="menuitem"
                      onClick={() => openApp(id)}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                        activeApp === id
                          ? isLight
                            ? "bg-sky-500/15 font-semibold text-sky-900"
                            : "bg-white/10 font-semibold text-cyan-300"
                          : isLight
                            ? "hover:bg-slate-900/6"
                            : "hover:bg-white/[0.08]"
                      }`}
                    >
                      <span>{appMeta[id].name}</span>
                      {windows[id].isOpen && (
                        <span className="h-1.5 w-1.5 rounded-full bg-accent-cyan" />
                      )}
                    </button>
                  )
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right: Light/Dark Mode, EN|မြန်မာ, Spotlight ⌘K, Wi-Fi, Battery, Yangon Clock */}
        <div className="flex items-center gap-1.5 md:gap-2">
          <ThemeToggleButton
            theme={theme}
            toggleTheme={handleToggleTheme}
            lang={lang}
          />

          <M6LanguageToggle
            lang={lang}
            setLang={handleSetLang}
            ariaLabel={t.nav.langLabel}
            layoutId="m6-lang-pill"
            isLight={isLight}
          />

          {/* Wider Responsive Spotlight Search Button */}
          <button
            type="button"
            onClick={() => {
              setAppleMenuOpen(false);
              setSpotlightQuery("");
              setSpotlightIndex(0);
              setSpotlightOpen(true);
            }}
            aria-label={t.macbook.spotlight}
            className={`flex h-6 w-9 cursor-pointer items-center justify-center gap-1.5 rounded-md border px-2 transition-colors sm:w-24 sm:justify-between md:w-28 lg:w-40 xl:w-48 ${
              isLight
                ? "border-slate-900/15 bg-[#DCE5F0]/80 text-slate-800 hover:border-sky-600/45 hover:bg-[#E7EDF5]/95"
                : "border-white/10 bg-white/[0.05] text-slate-300 hover:border-cyan-400/40 hover:bg-white/10 hover:text-white"
            }`}
          >
            <span className="flex min-w-0 items-center gap-1.5">
              <svg
                viewBox="0 0 20 20"
                className="h-3 w-3 shrink-0 stroke-current opacity-85"
                fill="none"
                strokeWidth="2"
                aria-hidden="true"
              >
                <circle cx="9" cy="9" r="5.5" />
                <path d="M13.5 13.5 17 17" strokeLinecap="round" />
              </svg>
              <span className="hidden truncate text-[10px] opacity-70 sm:inline">
                {lang === "my" ? "ရှာဖွေရန်..." : "Search..."}
              </span>
            </span>
            <kbd
              className={`hidden shrink-0 rounded px-1 font-mono text-[9px] sm:inline ${
                isLight ? "bg-slate-900/8 text-slate-700" : "bg-white/10 text-slate-300"
              }`}
            >
              ⌘K
            </kbd>
          </button>

          {/* Wi-Fi */}
          <svg
            viewBox="0 0 20 20"
            className="hidden h-3.5 w-3.5 opacity-80 lg:block"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            aria-hidden="true"
          >
            <path
              d="M3.5 7.8a9.5 9.5 0 0 1 13 0M6.2 10.7a5.8 5.8 0 0 1 7.6 0M8.8 13.6a2.2 2.2 0 0 1 2.4 0"
              strokeLinecap="round"
            />
            <circle cx="10" cy="16" r="1" fill="currentColor" stroke="none" />
          </svg>

          {/* Battery 100% */}
          <div
            className="hidden items-center gap-1 text-[10px] lg:flex"
            aria-label="Battery 100%"
          >
            <span className="font-mono text-[10px] opacity-70">100%</span>
            <div className="flex items-center">
              <div
                className={`h-2.5 w-5 rounded-[3px] border p-[1.5px] ${
                  isLight ? "border-slate-700/60" : "border-slate-400/70"
                }`}
              >
                <div className="h-full w-full rounded-[1px] bg-emerald-500" />
              </div>
              <div
                className={`ml-[1px] h-1.5 w-[2px] rounded-r-sm ${
                  isLight ? "bg-slate-700/60" : "bg-slate-400/70"
                }`}
              />
            </div>
          </div>

          {/* Hydration-Safe Live Taungoo Clock */}
          <span className="hidden min-w-[80px] text-right font-mono text-[10px] tabular-nums sm:inline">
            {yangonTime || "Taungoo"}
          </span>
        </div>
          </motion.header>
        )}
      </AnimatePresence>

      {/* ==================== LIVE 3D DESKTOP WORKSPACE ==================== */}
      <main className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
        {/* Live Interactive 3D SMK / Xennus Brand Logo Wallpaper */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center"
        >
          <div className="h-full w-full opacity-95">
            <HeroScene />
          </div>
        </div>

        {/* Desktop App Icons (Left Column on Desktop, V-Shape Above Dock on Mobile) */}
        <AnimatePresence>
          {booted && (
            <motion.div
              key="mac-desktop-icons"
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1], delay: 0.14 }}
              className="pointer-events-none relative z-10 flex flex-1 flex-col justify-end px-3 pb-[84px] md:justify-between md:p-5 md:pb-24"
            >
              {/* Desktop Icon Cluster: V-shape above Dock on Mobile, Left Column on Desktop */}
              <div className="pointer-events-auto mx-auto grid w-full max-w-[360px] grid-cols-3 grid-rows-3 items-end gap-y-1.5 sm:max-w-[420px] md:mx-0 md:flex md:max-h-full md:w-fit md:max-w-none md:flex-col md:flex-wrap md:content-start md:items-start md:gap-2">
                {desktopIcons.map((item, idx) => {
                  const mobileVSlot = [
                    "col-start-1 row-start-1 justify-self-start -translate-y-2",
                    "col-start-3 row-start-1 justify-self-end -translate-y-2",
                    "col-start-1 row-start-2 justify-self-center translate-x-3",
                    "col-start-3 row-start-2 justify-self-center -translate-x-3",
                    "col-start-1 row-start-3 justify-self-end",
                    "col-start-2 row-start-3 justify-self-center translate-y-1.5",
                    "col-start-3 row-start-3 justify-self-start",
                  ][idx] ?? "";

                  return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (item.id === "awards") {
                        openApp("finder", { folder: "awards" });
                      } else if (item.id === "finder") {
                        openApp("finder", { folder: "repos" });
                      } else {
                        openApp(item.id);
                      }
                    }}
                    className={`group flex cursor-pointer flex-col items-center gap-1.5 rounded-xl p-1.5 text-center transition-all duration-200 md:col-auto md:row-auto md:translate-x-0 md:translate-y-0 md:justify-self-auto md:p-2 ${mobileVSlot} ${
                      isLight
                        ? "hover:bg-[#DCE5F0]/70 hover:shadow-sm"
                        : "hover:bg-white/[0.08]"
                    }`}
                  >
                    <div className="flex h-12 w-12 items-center justify-center transition-transform duration-200 group-hover:scale-108 group-active:scale-95">
                      {item.kind === "about" ? (
                        <AboutAppIcon className="h-11 w-11" />
                      ) : item.kind === "awards" ? (
                        <AwardsDesktopIcon className="h-11 w-11" />
                      ) : (
                        <Image
                          src={item.icon}
                          alt={item.label}
                          width={44}
                          height={44}
                          className="h-11 w-11 rounded-xl object-contain drop-shadow-[0_6px_14px_rgba(0,0,0,0.35)]"
                        />
                      )}
                    </div>
                    <span
                      className={`w-[78px] truncate rounded-md px-1.5 py-0.5 text-center text-[11px] leading-tight font-medium ${
                        isLight
                          ? "bg-[#E7EDF5]/80 text-slate-900 shadow-2xs backdrop-blur-sm"
                          : "bg-black/35 text-slate-100 backdrop-blur-sm"
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ==================== MULTI-WINDOW macOS APPS (GSAP) ==================== */}
        {windows.safari.isOpen && (
          <MacWindowFrame
            key="win-safari"
            id="safari"
            title={appMeta.safari.name}
            subtitle={appMeta.safari.subtitle}
            iconSrc={appMeta.safari.icon}
            win={windows.safari}
            viewport={viewport}
            isActive={activeApp === "safari"}
            isLight={isLight}
            onFocus={focusApp}
            onClose={requestCloseApp}
            onFinishClose={finishCloseApp}
            onMinimize={minimizeApp}
            onToggleMaximize={toggleMaximizeApp}
            onMove={moveApp}
          >
            <SafariApp
              repos={repos}
              profile={profile}
              onOpenApp={(target) => openApp(target)}
            />
          </MacWindowFrame>
        )}

        {windows.about.isOpen && (
          <MacWindowFrame
            key="win-about"
            id="about"
            title={appMeta.about.name}
            subtitle={appMeta.about.subtitle}
            customIcon={<AboutAppIcon className="h-4 w-4" />}
            win={windows.about}
            viewport={viewport}
            isActive={activeApp === "about"}
            isLight={isLight}
            onFocus={focusApp}
            onClose={requestCloseApp}
            onFinishClose={finishCloseApp}
            onMinimize={minimizeApp}
            onToggleMaximize={toggleMaximizeApp}
            onMove={moveApp}
          >
            <AboutApp onOpenApp={(target) => openApp(target)} />
          </MacWindowFrame>
        )}

        {windows.finder.isOpen && (
          <MacWindowFrame
            key="win-finder"
            id="finder"
            title={appMeta.finder.name}
            subtitle={appMeta.finder.subtitle}
            iconSrc={appMeta.finder.icon}
            win={windows.finder}
            viewport={viewport}
            isActive={activeApp === "finder"}
            isLight={isLight}
            onFocus={focusApp}
            onClose={requestCloseApp}
            onFinishClose={finishCloseApp}
            onMinimize={minimizeApp}
            onToggleMaximize={toggleMaximizeApp}
            onMove={moveApp}
          >
            <FinderApp
              repos={repos}
              profile={profile}
              initialFolder={finderFolder}
            />
          </MacWindowFrame>
        )}

        {windows.terminal.isOpen && (
          <MacWindowFrame
            key="win-terminal"
            id="terminal"
            title={appMeta.terminal.name}
            subtitle={appMeta.terminal.subtitle}
            iconSrc={appMeta.terminal.icon}
            win={windows.terminal}
            viewport={viewport}
            isActive={activeApp === "terminal"}
            isLight={isLight}
            onFocus={focusApp}
            onClose={requestCloseApp}
            onFinishClose={finishCloseApp}
            onMinimize={minimizeApp}
            onToggleMaximize={toggleMaximizeApp}
            onMove={moveApp}
          >
            <TerminalApp
              onReboot={triggerReboot}
              onClose={() => requestCloseApp("terminal")}
              onOpenApp={(target) => openApp(target)}
            />
          </MacWindowFrame>
        )}

        {windows.contact.isOpen && (
          <MacWindowFrame
            key="win-contact"
            id="contact"
            title={appMeta.contact.name}
            subtitle={appMeta.contact.subtitle}
            iconSrc={appMeta.contact.icon}
            win={windows.contact}
            viewport={viewport}
            isActive={activeApp === "contact"}
            isLight={isLight}
            onFocus={focusApp}
            onClose={requestCloseApp}
            onFinishClose={finishCloseApp}
            onMinimize={minimizeApp}
            onToggleMaximize={toggleMaximizeApp}
            onMove={moveApp}
          >
            <ContactApp />
          </MacWindowFrame>
        )}

        {windows.commands.isOpen && (
          <MacWindowFrame
            key="win-commands"
            id="commands"
            title={appMeta.commands.name}
            subtitle={appMeta.commands.subtitle}
            iconSrc={appMeta.commands.icon}
            win={windows.commands}
            viewport={viewport}
            isActive={activeApp === "commands"}
            isLight={isLight}
            onFocus={focusApp}
            onClose={requestCloseApp}
            onFinishClose={finishCloseApp}
            onMinimize={minimizeApp}
            onToggleMaximize={toggleMaximizeApp}
            onMove={moveApp}
          >
            <CommandsNoteApp onOpenTerminal={() => openApp("terminal")} />
          </MacWindowFrame>
        )}
      </main>

      {/* ==================== AUTO-HIDE DOCK HOVER TRIGGER ZONE ==================== */}
      {booted && hasMaximizedWindow && (
        <div
          aria-hidden="true"
          onMouseEnter={() => setDockPeek(true)}
          className="fixed inset-x-0 bottom-0 z-[58] hidden h-5 md:block"
        />
      )}

      {/* ==================== macOS MAGNIFICATION DOCK ==================== */}
      <AnimatePresence>
        {booted && (
          <motion.nav
            key="mac-dock"
            aria-label="macOS Dock"
            initial={{ opacity: 0, y: 28, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 26, delay: 0.1 }}
            className="pointer-events-none fixed inset-x-0 bottom-2 z-[62] flex justify-center px-2 md:bottom-3"
          >
            <div
              ref={dockRef}
              onMouseEnter={() => {
                if (hasMaximizedWindow) setDockPeek(true);
              }}
              onMouseLeave={() => {
                if (hasMaximizedWindow) setDockPeek(false);
              }}
              className="mac-dock pointer-events-auto flex max-w-full items-end gap-1.5 rounded-2xl px-2.5 py-1.5 md:gap-2.5 md:rounded-[22px] md:px-3.5 md:py-2"
            >
              {dockItems.map((item) => {
                const win = windows[item.id];
                const isRunning = win.isOpen;
                const isFocused = activeApp === item.id && !win.isMinimized;

                return (
                  <div key={item.id} className="group relative flex flex-col items-center">
                    {/* Tooltip (Desktop Hover) */}
                    <span
                      className={`pointer-events-none absolute -top-9 hidden rounded-lg border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap opacity-0 shadow-lg backdrop-blur-xl transition-all duration-150 group-hover:-translate-y-1 group-hover:opacity-100 md:block ${
                        isLight
                          ? "border-slate-900/15 bg-[#E7EDF5]/92 text-slate-900"
                          : "border-white/15 bg-[#0D1322]/92 text-slate-100"
                      }`}
                    >
                      {item.label}
                    </span>

                    <button
                      ref={(el) => {
                        dockBtnRefs.current[item.id] = el;
                      }}
                      type="button"
                      onClick={() => openApp(item.id, { toggleIfFocused: true })}
                      aria-label={item.label}
                      className="relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl focus-visible:outline-2 focus-visible:outline-accent-cyan md:h-12 md:w-12"
                    >
                      <span className="flex items-center justify-center transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-2 group-hover:scale-[1.18] group-active:scale-95">
                        {item.icon ? (
                          <Image
                            src={item.icon}
                            alt={item.label}
                            width={44}
                            height={44}
                            className="h-10 w-10 rounded-xl object-contain drop-shadow-[0_6px_14px_rgba(0,0,0,0.38)] md:h-11 md:w-11"
                          />
                        ) : (
                          <AboutAppIcon className="h-10 w-10 md:h-11 md:w-11" />
                        )}
                      </span>
                    </button>

                    {/* Active / Open Running Dot */}
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 h-1 w-1 rounded-full transition-all duration-200 ${
                        isFocused
                          ? "w-2 bg-accent-cyan shadow-[0_0_8px_var(--accent-cyan)]"
                          : isRunning
                            ? isLight
                              ? "bg-slate-700/70"
                              : "bg-white/70"
                            : "opacity-0"
                      }`}
                    />
                  </div>
                );
              })}

              {/* Dock Divider */}
              <div
                aria-hidden="true"
                className={`mx-0.5 my-1.5 h-8 w-px ${
                  isLight ? "bg-slate-900/15" : "bg-white/15"
                }`}
              />

              {/* External GitHub Link */}
              <div className="group relative flex flex-col items-center">
                <span
                  className={`pointer-events-none absolute -top-9 hidden rounded-lg border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap opacity-0 shadow-lg backdrop-blur-xl transition-all duration-150 group-hover:-translate-y-1 group-hover:opacity-100 md:block ${
                    isLight
                      ? "border-slate-900/15 bg-[#E7EDF5]/92 text-slate-900"
                      : "border-white/15 bg-[#0D1322]/92 text-slate-100"
                  }`}
                >
                  GitHub · Xennus352
                </span>
                <motion.a
                  href={profile?.html_url ?? "https://github.com/Xennus352"}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ y: -8, scale: 1.2 }}
                  whileTap={{ scale: 0.92 }}
                  transition={{ type: "spring", stiffness: 450, damping: 24 }}
                  aria-label="GitHub Profile"
                  className={`flex h-11 w-11 items-center justify-center rounded-xl border shadow-md md:h-12 md:w-12 ${
                    isLight
                      ? "border-slate-900/15 bg-slate-900 text-white"
                      : "border-white/20 bg-[#161B22] text-white"
                  }`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-6 w-6 fill-current"
                    aria-hidden="true"
                  >
                    <path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.48 0-.24-.01-1.02-.01-1.85-2.78.62-3.37-1.21-3.37-1.21-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.36 1.12 2.94.86.09-.67.35-1.12.64-1.38-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05A9.38 9.38 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.8-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.48A10.02 10.02 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z" />
                  </svg>
                </motion.a>
                <span className="mt-0.5 h-1 w-1 opacity-0" aria-hidden="true" />
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>

      {/* ==================== SPOTLIGHT SEARCH (⌘K) ==================== */}
      <AnimatePresence>
        {spotlightOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setSpotlightOpen(false)}
            className="fixed inset-0 z-[80] flex items-start justify-center bg-black/45 px-3 pt-10 backdrop-blur-md sm:px-4 sm:pt-16 md:pt-20"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={t.macbook.spotlight}
              initial={{ opacity: 0, y: -14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className={`flex max-h-[80vh] w-[94vw] max-w-3xl flex-col overflow-hidden rounded-2xl border shadow-2xl backdrop-blur-2xl ${
                isLight
                  ? "border-slate-900/15 bg-[#E7EDF5]/92 text-slate-900 shadow-[0_28px_70px_-14px_rgba(15,23,42,0.28)]"
                  : "border-white/15 bg-[#0C1324]/94 text-slate-100 shadow-[0_28px_70px_-14px_rgba(0,0,0,0.85)]"
              }`}
            >
              {/* Top Search Bar */}
              <div
                className={`flex shrink-0 items-center gap-3.5 border-b px-5 py-4 ${
                  isLight
                    ? "border-slate-900/12 bg-[#DCE5F0]/65"
                    : "border-white/10 bg-white/[0.03]"
                }`}
              >
                <svg
                  viewBox="0 0 20 20"
                  className={`h-5 w-5 shrink-0 ${
                    isLight
                      ? "text-sky-700 drop-shadow-[0_0_8px_rgba(3,105,161,0.35)]"
                      : "text-cyan-400 drop-shadow-[0_0_10px_rgba(34,211,238,0.7)]"
                  }`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  aria-hidden="true"
                >
                  <circle cx="9" cy="9" r="5.5" />
                  <path d="M13.5 13.5 17 17" strokeLinecap="round" />
                </svg>
                <input
                  ref={spotlightInputRef}
                  type="text"
                  value={spotlightQuery}
                  onChange={(e) => {
                    setSpotlightQuery(e.target.value);
                    setSpotlightIndex(0);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown") {
                      e.preventDefault();
                      setSpotlightIndex((i) =>
                        spotlightItems.length
                          ? (i + 1) % spotlightItems.length
                          : 0
                      );
                    } else if (e.key === "ArrowUp") {
                      e.preventDefault();
                      setSpotlightIndex((i) =>
                        spotlightItems.length
                          ? (i - 1 + spotlightItems.length) %
                            spotlightItems.length
                          : 0
                      );
                    } else if (e.key === "Enter" && activeSpotlightItem) {
                      e.preventDefault();
                      runSpotlightAction(activeSpotlightItem.id);
                    }
                  }}
                  placeholder={t.macbook.spotlightPlaceholder}
                  style={{ outline: "none", border: "none", boxShadow: "none" }}
                  className="w-full border-0 bg-transparent text-base font-medium shadow-none ring-0 outline-none placeholder:opacity-50 focus:border-0 focus:ring-0 focus:outline-none focus-visible:outline-none sm:text-lg"
                />
                <span
                  className={`hidden shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium tabular-nums sm:inline-flex ${
                    isLight
                      ? "border-slate-900/12 bg-[#E7EDF5]/90 text-slate-700"
                      : "border-white/12 bg-white/[0.06] text-slate-300"
                  }`}
                >
                  {spotlightItems.length}{" "}
                  {lang === "my" ? "ခု" : spotlightItems.length === 1 ? "result" : "results"}
                </span>
                <button
                  type="button"
                  onClick={() => setSpotlightOpen(false)}
                  className={`shrink-0 cursor-pointer rounded-md px-2 py-1 font-mono text-[10px] font-medium transition-colors ${
                    isLight
                      ? "bg-slate-900/10 text-slate-700 hover:bg-slate-900/15"
                      : "bg-white/10 text-slate-300 hover:bg-white/18"
                  }`}
                >
                  ESC
                </button>
              </div>

              {/* 2-Pane macOS Sequoia Spotlight Body */}
              <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-[1.05fr_1fr]">
                {/* Left Pane: Grouped Results */}
                <div className="mac-scroll max-h-[56vh] overflow-y-auto p-2.5 sm:p-3 md:max-h-[58vh]">
                  {spotlightItems.length === 0 ? (
                    <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
                      <p className="text-sm font-medium opacity-75">
                        {lang === "my" ? "ရလဒ်မတွေ့ပါ" : "No matching results"}
                      </p>
                      <p className="mt-1 text-xs opacity-50">
                        {lang === "my"
                          ? "About, Safari, Finder, Awards, Terminal သို့မဟုတ် Theme ဟု ရိုက်ရှာပါ"
                          : "Try searching About, Safari, Finder, Awards, Terminal, or Theme"}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {spotlightGroups.map((group) => (
                        <div key={group.key}>
                          <div
                            className={`px-2.5 pb-1 font-mono text-[10px] font-semibold tracking-wider uppercase ${
                              isLight ? "text-slate-600" : "text-slate-400"
                            }`}
                          >
                            {group.label}
                          </div>
                          <div className="space-y-0.5">
                            {group.entries.map(({ item, flatIndex }) => {
                              const selected = flatIndex === spotlightIndex;
                              return (
                                <button
                                  key={item.id}
                                  type="button"
                                  onMouseEnter={() => setSpotlightIndex(flatIndex)}
                                  onClick={() => runSpotlightAction(item.id)}
                                  className={`flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors ${
                                    selected
                                      ? isLight
                                        ? "bg-sky-600/16 text-slate-950 ring-1 ring-sky-600/25"
                                        : "bg-cyan-400/18 text-white ring-1 ring-cyan-400/30"
                                      : isLight
                                        ? "text-slate-800 hover:bg-slate-900/6"
                                        : "text-slate-200 hover:bg-white/[0.06]"
                                  }`}
                                >
                                  <div className="flex min-w-0 items-center gap-2.5">
                                    <SpotlightItemIcon
                                      kind={item.iconKind}
                                      src={item.iconSrc}
                                      size="sm"
                                      isLight={isLight}
                                    />
                                    <div className="min-w-0">
                                      <div className="truncate text-xs font-semibold sm:text-[13px]">
                                        {item.label}
                                      </div>
                                      <div
                                        className={`truncate font-mono text-[10px] ${
                                          selected
                                            ? isLight
                                              ? "text-sky-900/80"
                                              : "text-cyan-200/85"
                                            : "opacity-60"
                                        }`}
                                      >
                                        {item.meta}
                                      </div>
                                    </div>
                                  </div>
                                  {selected && (
                                    <span
                                      className={`shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                                        isLight
                                          ? "bg-sky-700 text-white"
                                          : "bg-cyan-400/25 text-cyan-200"
                                      }`}
                                    >
                                      ↵
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Right Pane: Live macOS Quick-Look Preview (md+) */}
                <div
                  className={`mac-scroll hidden max-h-[58vh] flex-col justify-between overflow-y-auto border-l p-5 md:flex ${
                    isLight
                      ? "border-slate-900/12 bg-[#DCE5F0]/55"
                      : "border-white/10 bg-white/[0.02]"
                  }`}
                >
                  {activeSpotlightItem ? (
                    <>
                      <div>
                        {/* Preview Visual: Real Trophy Image for Awards, or Large App Icon */}
                        {activeSpotlightItem.previewImage ? (
                          <div className="relative overflow-hidden rounded-xl border border-amber-400/35 shadow-lg">
                            <div className="relative aspect-[16/10] w-full bg-slate-950">
                              <Image
                                src={activeSpotlightItem.previewImage}
                                alt={activeSpotlightItem.label}
                                fill
                                sizes="(min-width: 768px) 340px, 100vw"
                                className="object-cover"
                              />
                              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                              {activeSpotlightItem.previewBadge && (
                                <span className="absolute bottom-2.5 left-2.5 rounded-full border border-amber-300/45 bg-black/65 px-2.5 py-1 text-[10px] font-semibold text-amber-200 backdrop-blur-md">
                                  {activeSpotlightItem.previewBadge}
                                </span>
                              )}
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center gap-4">
                            <SpotlightItemIcon
                              kind={activeSpotlightItem.iconKind}
                              src={activeSpotlightItem.iconSrc}
                              size="lg"
                              isLight={isLight}
                            />
                            <div className="min-w-0">
                              <span
                                className={`inline-flex rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                                  isLight
                                    ? "bg-sky-700/12 text-sky-800"
                                    : "bg-cyan-400/15 text-cyan-300"
                                }`}
                              >
                                {activeSpotlightItem.categoryLabel}
                              </span>
                              <h3 className="mt-1.5 truncate text-base font-bold tracking-tight">
                                {activeSpotlightItem.label}
                              </h3>
                              <p className="truncate font-mono text-[11px] opacity-65">
                                {activeSpotlightItem.meta}
                              </p>
                            </div>
                          </div>
                        )}

                        {activeSpotlightItem.previewImage && (
                          <div className="mt-4">
                            <span
                              className={`inline-flex rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                                isLight
                                  ? "bg-amber-600/15 text-amber-900"
                                  : "bg-amber-400/15 text-amber-300"
                              }`}
                            >
                              {activeSpotlightItem.categoryLabel}
                            </span>
                            <h3 className="mt-1.5 text-base font-bold tracking-tight">
                              {activeSpotlightItem.label}
                            </h3>
                          </div>
                        )}

                        <p
                          className={`mt-3 text-xs leading-relaxed ${
                            isLight ? "text-slate-700" : "text-slate-300"
                          }`}
                        >
                          {activeSpotlightItem.description}
                        </p>

                        {/* Metadata Tags */}
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {activeSpotlightItem.tags.map((tag) => (
                            <span
                              key={tag}
                              className={`rounded-md border px-2 py-0.5 font-mono text-[10px] ${
                                isLight
                                  ? "border-slate-900/12 bg-[#E7EDF5]/90 text-slate-700"
                                  : "border-white/10 bg-white/[0.05] text-slate-300"
                              }`}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Prominent Open / Run CTA */}
                      <div className="mt-5 pt-4">
                        <button
                          type="button"
                          onClick={() => runSpotlightAction(activeSpotlightItem.id)}
                          className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all ${
                            isLight
                              ? "bg-sky-700 text-white shadow-sm hover:bg-sky-800"
                              : "bg-gradient-to-r from-cyan-400 to-sky-500 text-slate-950 shadow-[0_0_24px_-6px_rgba(34,211,238,0.65)] hover:brightness-110"
                          }`}
                        >
                          <span>{activeSpotlightItem.actionLabel}</span>
                          <span className="rounded bg-black/15 px-1.5 py-0.5 font-mono text-[10px]">
                            ↵
                          </span>
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-1 items-center justify-center text-xs opacity-50">
                      {lang === "my" ? "အကြိုကြည့်ရှုရန် ရွေးချယ်ပါ" : "Select an item to preview"}
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom Keyboard Hint Bar */}
              <div
                className={`flex shrink-0 items-center justify-between border-t px-4 py-2 font-mono text-[10px] ${
                  isLight
                    ? "border-slate-900/12 bg-[#DCE5F0]/70 text-slate-600"
                    : "border-white/10 bg-white/[0.02] text-slate-400"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span>↑↓ {lang === "my" ? "ရွေးရန်" : "Navigate"}</span>
                  <span>↵ {lang === "my" ? "ဖွင့်ရန်" : "Open / Run"}</span>
                </div>
                <span>Spotlight · macOS Sequoia</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== ABOUT THIS MACBOOK M6 MODAL ==================== */}
      <AnimatePresence>
        {aboutMacOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setAboutMacOpen(false)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={t.macbook.aboutMac}
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-sm overflow-hidden rounded-2xl border p-6 text-center shadow-2xl backdrop-blur-2xl ${
                isLight
                  ? "border-slate-900/15 bg-[#E7EDF5]/92 text-slate-900"
                  : "border-white/15 bg-[#0C1324]/95 text-slate-100"
              }`}
            >
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-accent-cyan/35 bg-gradient-to-br from-cyan-400/20 via-sky-500/20 to-violet-500/25 shadow-[0_0_32px_-6px_rgba(34,211,238,0.5)]">
                <span className="font-mono text-lg font-bold tracking-wider text-accent-cyan">
                  M6
                </span>
              </div>

              <h2 className="mt-4 text-lg font-bold tracking-tight">
                MacBook Pro M6 Max
              </h2>
              <p className="mt-0.5 font-mono text-xs text-accent-cyan">
                {t.macbook.osName}
              </p>

              <dl
                className={`mt-5 space-y-2 rounded-xl border p-3.5 text-left text-xs ${
                  isLight
                    ? "border-slate-900/10 bg-slate-900/[0.03]"
                    : "border-white/10 bg-white/[0.03]"
                }`}
              >
                <div className="flex justify-between gap-2">
                  <dt className="opacity-60">Chip</dt>
                  <dd className="font-mono font-medium">{t.macbook.chip}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="opacity-60">Memory</dt>
                  <dd className="font-mono font-medium">{t.macbook.memory}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="opacity-60">Display</dt>
                  <dd className="font-mono font-medium">{t.macbook.display}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="opacity-60">Owner</dt>
                  <dd className="font-medium">{t.macbook.owner}</dd>
                </div>
              </dl>

              <div className="mt-5 flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={triggerReboot}
                  className={`cursor-pointer rounded-xl border px-4 py-2 text-xs font-medium transition-colors ${
                    isLight
                      ? "border-slate-900/15 bg-slate-900/5 hover:bg-slate-900/10"
                      : "border-white/15 bg-white/5 hover:bg-white/12"
                  }`}
                >
                  {t.macbook.reboot}
                </button>
                <button
                  type="button"
                  onClick={() => setAboutMacOpen(false)}
                  className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                    isLight
                      ? "bg-sky-600 text-white hover:bg-sky-700"
                      : "bg-cyan-400 text-slate-950 hover:bg-cyan-300"
                  }`}
                >
                  {t.macbook.close}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
