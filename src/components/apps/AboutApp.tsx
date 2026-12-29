"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <div className="h-12 w-12 animate-pulse rounded-2xl border border-cyan-400/30 bg-cyan-400/10" />
    </div>
  ),
});

type StackCategory = "all" | "frontend" | "motion" | "backend" | "mobile";
type HonorIconKind = "trophy" | "sparkles" | "shield" | "medal";

interface HonorCard {
  id: string;
  icon: HonorIconKind;
  accent: string;
  year: string;
  badgeEn: string;
  badgeMy: string;
  titleEn: string;
  titleMy: string;
  metaEn: string;
  metaMy: string;
}

interface StackTool {
  id: string;
  name: string;
  roleEn: string;
  roleMy: string;
  category: Exclude<StackCategory, "all">;
  accent: string;
  glyph: string;
}

const HONORS: HonorCard[] = [
  {
    id: "hackathon-champion-2026",
    icon: "trophy",
    accent: "#F59E0B",
    year: "2026",
    badgeEn: "1ST PLACE",
    badgeMy: "ပထမဆု",
    titleEn: "UNITECH Hackathon Champion",
    titleMy: "UNITECH Hackathon ချန်ပီယံ",
    metaEn: 'Team 8 "Digital Companion" · UCSTGO',
    metaMy: 'Team 8 "Digital Companion" · UCSTGO',
  },
  {
    id: "science-fair-sweep-2026",
    icon: "sparkles",
    accent: "#22D3EE",
    year: "Dec 2026",
    badgeEn: "4× AWARDS",
    badgeMy: "ဆု ၄ ခု",
    titleEn: "Science Fair 2026 Sweep",
    titleMy: "သိပ္ပံပွဲတော် ၂၀၂၆ ဆု ၄ ခု",
    metaEn: "EDU Connect · Face AI · X-Vision · Waste2Wealth",
    metaMy: "EDU Connect · Face AI · X-Vision · Waste2Wealth",
  },
  {
    id: "livestock-census-ministry",
    icon: "shield",
    accent: "#10B981",
    year: "2026",
    badgeEn: "MINISTRY",
    badgeMy: "ဝန်ကြီးဌာန",
    titleEn: "Livestock Census Appreciation",
    titleMy: "Livestock Census ဂုဏ်ပြုလွှာ",
    metaEn: "Ministry of Science & Tech · Web & Mobile",
    metaMy: "သိပ္ပံနှင့် နည်းပညာဝန်ကြီးဌာန · Web & Mobile",
  },
  {
    id: "business-plan-2nd-prize",
    icon: "medal",
    accent: "#A78BFA",
    year: "2024–25",
    badgeEn: "2ND PRIZE",
    badgeMy: "ဒုတိယဆု",
    titleEn: "IT Business Plan · Senior",
    titleMy: "IT Business Plan · Senior",
    metaEn: "Multi-Channel E-Commerce · UCSTGO",
    metaMy: "Multi-Channel E-Commerce · UCSTGO",
  },
];

const STACK_TOOLS: StackTool[] = [
  {
    id: "nextjs",
    name: "Next.js",
    roleEn: "App Router",
    roleMy: "App Router",
    category: "frontend",
    accent: "#22D3EE",
    glyph: "NX",
  },
  {
    id: "react",
    name: "React 19",
    roleEn: "UI Core",
    roleMy: "UI Core",
    category: "frontend",
    accent: "#38BDF8",
    glyph: "R19",
  },
  {
    id: "typescript",
    name: "TypeScript",
    roleEn: "Strict Types",
    roleMy: "Type-Safe",
    category: "frontend",
    accent: "#3B82F6",
    glyph: "TS",
  },
  {
    id: "tailwind",
    name: "Tailwind v4",
    roleEn: "Glass UI",
    roleMy: "Glass UI",
    category: "frontend",
    accent: "#06B6D4",
    glyph: "TW",
  },
  {
    id: "threejs",
    name: "Three.js",
    roleEn: "WebGL 3D",
    roleMy: "WebGL 3D",
    category: "motion",
    accent: "#A78BFA",
    glyph: "3D",
  },
  {
    id: "gsap",
    name: "GSAP",
    roleEn: "Motion",
    roleMy: "Motion",
    category: "motion",
    accent: "#34D399",
    glyph: "GS",
  },
  {
    id: "framer",
    name: "Framer Motion",
    roleEn: "Spring UI",
    roleMy: "Spring UI",
    category: "motion",
    accent: "#FB7185",
    glyph: "FM",
  },
  {
    id: "supabase",
    name: "Supabase",
    roleEn: "Postgres",
    roleMy: "Postgres",
    category: "backend",
    accent: "#10B981",
    glyph: "SB",
  },
  {
    id: "nodejs",
    name: "Node.js",
    roleEn: "REST APIs",
    roleMy: "REST APIs",
    category: "backend",
    accent: "#22C55E",
    glyph: "ND",
  },
  {
    id: "aivision",
    name: "AI Vision",
    roleEn: "Python",
    roleMy: "Python AI",
    category: "backend",
    accent: "#F59E0B",
    glyph: "AI",
  },
  {
    id: "reactnative",
    name: "React Native",
    roleEn: "Mobile",
    roleMy: "မိုဘိုင်း",
    category: "mobile",
    accent: "#0EA5E9",
    glyph: "RN",
  },
  {
    id: "docker",
    name: "Docker & Git",
    roleEn: "DevOps CI",
    roleMy: "DevOps CI",
    category: "mobile",
    accent: "#EC4899",
    glyph: "DK",
  },
];

const STACK_FILTERS: {
  id: StackCategory;
  labelEn: string;
  labelMy: string;
}[] = [
  { id: "all", labelEn: "All", labelMy: "အားလုံး" },
  { id: "frontend", labelEn: "Frontend", labelMy: "Frontend" },
  { id: "motion", labelEn: "3D & Motion", labelMy: "3D" },
  { id: "backend", labelEn: "Backend & AI", labelMy: "AI / DB" },
  { id: "mobile", labelEn: "Mobile & Ops", labelMy: "Mobile" },
];

const EASE = [0.22, 1, 0.36, 1] as const;

function HonorSvgIcon({ kind, color }: { kind: HonorIconKind; color: string }) {
  switch (kind) {
    case "trophy":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5" style={{ color }}>
          <path
            d="M8 21h8m-4-4v4m-5-14H4a2 2 0 0 0-2 2v1a4 4 0 0 0 4 4h1m10-7h3a2 2 0 0 1 2 2v1a4 4 0 0 1-4 4h-1M7 4h10v6a5 5 0 0 1-10 0V4Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "sparkles":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5" style={{ color }}>
          <path
            d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Zm6.5 12 .8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "shield":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5" style={{ color }}>
          <path
            d="M12 3 5 6v6c0 4.5 3 7.7 7 9 4-1.3 7-4.5 7-9V6l-7-3Zm-2.5 9.2 1.8 1.8 3.7-3.8"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "medal":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5" style={{ color }}>
          <path
            d="M8.5 3h7l-2.2 6h-2.6L8.5 3ZM12 21a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0-7.2.7 1.4 1.5.2-1.1 1 .3 1.5-1.4-.7-1.4.7.3-1.5-1.1-1 1.5-.2.7-1.4Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

function ToolGlyphIcon({ tool }: { tool: StackTool }) {
  switch (tool.id) {
    case "threejs":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-4 w-4" style={{ color: tool.accent }}>
          <path
            d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Zm0 0v9m0 0 8-4.5M12 12 4 7.5"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "aivision":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-4 w-4" style={{ color: tool.accent }}>
          <path
            d="M2.5 12S6 6.5 12 6.5 21.5 12 21.5 12 18 17.5 12 17.5 2.5 12 2.5 12Z"
            stroke="currentColor"
            strokeWidth="1.7"
          />
          <circle cx="12" cy="12" r="2.6" stroke="currentColor" strokeWidth="1.7" />
        </svg>
      );
    case "supabase":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-4 w-4" style={{ color: tool.accent }}>
          <path
            d="M13 3 4.5 13.5H12L11 21l8.5-10.5H12L13 3Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "reactnative":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-4 w-4" style={{ color: tool.accent }}>
          <rect x="7" y="3" width="10" height="18" rx="2.2" stroke="currentColor" strokeWidth="1.7" />
          <path d="M11 17.5h2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case "docker":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-4 w-4" style={{ color: tool.accent }}>
          <path
            d="M4 13.5h16a6 6 0 0 1-6 6H9a5 5 0 0 1-5-5v-1Zm3-3h3v3H7v-3Zm4 0h3v3h-3v-3Zm4 0h3v3h-3v-3Zm-4-3h3v3h-3v-3Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      );
    default:
      return (
        <span
          className="font-mono text-[11px] font-bold tracking-tight"
          style={{ color: tool.accent }}
        >
          {tool.glyph}
        </span>
      );
  }
}

export default function AboutApp({
  onOpenApp,
}: {
  onOpenApp?: (app: "safari" | "finder" | "terminal" | "contact") => void;
}) {
  const { lang, t } = useLanguage();
  const { theme } = useTheme();
  const prefersReduced = useReducedMotion();

  const isLight = theme === "light";
  const isMy = lang === "my";

  const [activeCategory, setActiveCategory] = useState<StackCategory>("all");
  const [taungooTime, setTaungooTime] = useState<string>("--:--:--");

  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat("en-US", {
          timeZone: "Asia/Yangon",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        }).format(new Date());
        setTaungooTime(formatted);
      } catch {
        setTaungooTime("UTC+6:30");
      }
    };
    updateClock();
    const timer = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const visibleTools =
    activeCategory === "all"
      ? STACK_TOOLS
      : STACK_TOOLS.filter((tool) => tool.category === activeCategory);

  const surfaceCard = isLight
    ? "bg-[#E7EDF5]/82 border-slate-900/12 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.14)]"
    : "bg-slate-900/55 border-white/10 shadow-[0_12px_32px_-16px_rgba(0,0,0,0.6)]";

  const subtlePanel = isLight
    ? "bg-[#DCE5F0]/75 border-slate-900/12"
    : "bg-white/[0.04] border-white/10";

  const headingText = isLight ? "text-[#131C2E]" : "text-slate-100";
  const mutedText = isLight ? "text-[#526077]" : "text-slate-400";

  return (
    <div
      className={`h-full w-full overflow-y-auto overflow-x-hidden mac-scroll px-3.5 py-4 sm:px-5 sm:py-5 ${
        isLight
          ? "bg-gradient-to-b from-[#DFE7F2]/95 via-[#E4ECF5]/92 to-[#D8E2EE]/92 text-[#131C2E]"
          : "bg-gradient-to-b from-[#080d18]/90 via-[#0b1221]/85 to-[#070b14]/90 text-slate-100"
      }`}
    >
      <div className="mx-auto flex w-full max-w-4xl min-w-0 flex-col gap-4 sm:gap-5">
        {/* 1. Hero Card — Visual-First 3D + Identity + 3 Crisp Icon Stat Pills */}
        <section
          className={`relative overflow-hidden rounded-2xl border p-4 sm:p-5 backdrop-blur-xl ${surfaceCard}`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full opacity-35 blur-3xl"
            style={{
              background:
                "radial-gradient(circle, rgba(34,211,238,0.45) 0%, rgba(167,139,250,0.22) 55%, transparent 75%)",
            }}
          />

          <div className="relative grid grid-cols-1 items-center gap-4 md:grid-cols-12">
            {/* Live 3D HeroScene Preview */}
            <div className="md:col-span-5">
              <div
                className={`relative h-44 sm:h-48 w-full overflow-hidden rounded-2xl border ${
                  isLight
                    ? "border-slate-900/15 bg-gradient-to-br from-slate-900 via-[#0f172a] to-[#1e1b4b]"
                    : "border-white/10 bg-gradient-to-br from-[#050811] via-[#0b1326] to-[#13112b]"
                }`}
              >
                <HeroScene />
                <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 flex items-center justify-between gap-2 rounded-xl border border-white/15 bg-slate-950/65 px-2.5 py-1 backdrop-blur-md">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-cyan-400 to-violet-500 font-mono text-[10px] font-bold text-slate-950">
                      SMK
                    </span>
                    <span className="truncate font-mono text-[11px] font-medium text-slate-200">
                      Xennus · 3D
                    </span>
                  </div>
                  <span className="shrink-0 rounded-full bg-cyan-400/15 px-2 py-0.5 font-mono text-[10px] text-cyan-300">
                    WebGL
                  </span>
                </div>
              </div>
            </div>

            {/* Identity + 1 Concise Tagline + 3 Icon Stat Pills */}
            <div className="flex min-w-0 flex-col gap-3 md:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                    isLight
                      ? "border-emerald-700/25 bg-emerald-500/12 text-emerald-900"
                      : "border-emerald-400/25 bg-emerald-400/10 text-emerald-300"
                  }`}
                >
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                  </span>
                  {t.hero.availability}
                </span>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                    isLight
                      ? "border-amber-700/30 bg-amber-500/15 text-amber-900"
                      : "border-amber-400/30 bg-amber-400/15 text-amber-300"
                  }`}
                >
                  <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5">
                    <path
                      d="M7 17h6m-3-3v3M6 4h8v4a4 4 0 0 1-8 0V4Zm-2 2h2m8 0h2"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </svg>
                  {isMy ? "Hackathon 2026 ချန်ပီယံ" : "Hackathon 2026 Champion"}
                </span>
              </div>

              <div>
                <h1
                  className={`font-display text-2xl font-bold tracking-tight sm:text-3xl ${headingText}`}
                >
                  Soe Moe Kyaw{" "}
                  <span className="bg-gradient-to-r from-cyan-500 via-emerald-500 to-violet-500 bg-clip-text text-transparent">
                    (SMK)
                  </span>
                </h1>
                <p className={`mt-1 truncate text-xs sm:text-sm font-medium ${mutedText}`}>
                  {isMy
                    ? "Full-Stack, 3D Web & AI Developer · တောင်ငူ (UCSTGO)"
                    : "Full-Stack, 3D Web & AI Builder · Taungoo (UCSTGO)"}
                </p>
              </div>

              {/* 3 Crisp Icon Stat Pills */}
              <div className="grid grid-cols-1 gap-2 pt-0.5 sm:grid-cols-3">
                <div className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 ${subtlePanel}`}>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-500">
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-4 w-4">
                      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.8" />
                      <path d="M12 7.5V12l3 1.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <div className={`truncate font-mono text-[9px] uppercase tracking-wider ${mutedText}`}>
                      {isMy ? "တောင်ငူ LIVE" : "TAUNGOO LIVE"}
                    </div>
                    <div className={`truncate font-mono text-xs font-semibold tabular-nums ${headingText}`}>
                      {taungooTime}
                    </div>
                  </div>
                </div>

                <div className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 ${subtlePanel}`}>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-500">
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-4 w-4">
                      <path
                        d="M8 21h8m-4-4v4M7 4h10v6a5 5 0 0 1-10 0V4Zm-3 2h3m10 0h3"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <div className={`truncate font-mono text-[9px] uppercase tracking-wider ${mutedText}`}>
                      {isMy ? "ဆုတံဆိပ်များ" : "Awards"}
                    </div>
                    <div className={`truncate font-display text-xs font-bold ${headingText}`}>
                      6+ {isMy ? "ဆု" : "Awards"}
                    </div>
                  </div>
                </div>

                <div className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 ${subtlePanel}`}>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-500/15 text-violet-500">
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-4 w-4">
                      <path
                        d="m12 3 9 4.5-9 4.5-9-4.5L12 3Zm-9 9 9 4.5 9-4.5M3 16.5 12 21l9-4.5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <div className={`truncate font-mono text-[9px] uppercase tracking-wider ${mutedText}`}>
                      {isMy ? "ပရောဂျက်များ" : "Projects"}
                    </div>
                    <div className={`truncate font-display text-xs font-bold ${headingText}`}>
                      20+ {isMy ? "ခု" : "Projects"}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Honors & Trophies — Sleek Visual Icon Cards (Zero Long Paragraphs) */}
        <section
          className={`rounded-2xl border p-4 sm:p-5 backdrop-blur-xl ${surfaceCard}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/15 text-amber-500">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-4 w-4">
                  <path
                    d="M8 21h8m-4-4v4M7 4h10v6a5 5 0 0 1-10 0V4Zm-3 2h3m10 0h3"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <h2 className={`font-display text-sm sm:text-base font-semibold ${headingText}`}>
                {isMy ? "ဆုတံဆိပ်နှင့် အောင်မြင်မှုများ" : "Honors & Trophies"}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onOpenApp?.("finder")}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                isLight
                  ? "border-slate-900/15 bg-[#DCE5F0]/85 text-[#131C2E] hover:bg-[#CFD9E7]"
                  : "border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
              }`}
            >
              <span>{isMy ? "Finder တွင်ကြည့်ရန်" : "Gallery in Finder"}</span>
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5">
                <path
                  d="M6 14 14 6m0 0H7.5M14 6v6.5"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>

          <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {HONORS.map((item) => (
              <div
                key={item.id}
                className={`flex items-center gap-3 rounded-xl border p-3 transition-colors ${subtlePanel}`}
              >
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border"
                  style={{
                    borderColor: `${item.accent}44`,
                    backgroundColor: `${item.accent}18`,
                  }}
                >
                  <HonorSvgIcon kind={item.icon} color={item.accent} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="rounded-md px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-wide"
                      style={{
                        color: isLight ? "#131C2E" : item.accent,
                        backgroundColor: `${item.accent}22`,
                      }}
                    >
                      {isMy ? item.badgeMy : item.badgeEn}
                    </span>
                    <span
                      className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px] ${
                        isLight
                          ? "border-slate-900/12 bg-[#E7EDF5]/90 text-[#475569]"
                          : "border-white/10 bg-white/5 text-slate-300"
                      }`}
                    >
                      {item.year}
                    </span>
                  </div>
                  <h3 className={`mt-1 truncate text-xs sm:text-sm font-semibold ${headingText}`}>
                    {isMy ? item.titleMy : item.titleEn}
                  </h3>
                  <p className={`truncate text-[11px] ${mutedText}`}>
                    {isMy ? item.metaMy : item.metaEn}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Related Tools & Stack — Instant 2-Second Visual Icon Grid */}
        <section
          className={`rounded-2xl border p-4 sm:p-5 backdrop-blur-xl ${surfaceCard}`}
        >
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-500">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-4 w-4">
                  <path
                    d="m8 9-4 3 4 3m8-6 4 3-4 3m-5 3 2-12"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <h2 className={`font-display text-sm sm:text-base font-semibold ${headingText}`}>
                {isMy ? "နည်းပညာနှင့် ကိရိယာများ" : "Related Tools & Stack"}
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Filter stack tools"
              className={`flex flex-wrap gap-1 rounded-xl border p-1 ${subtlePanel}`}
            >
              {STACK_FILTERS.map((filter) => {
                const active = filter.id === activeCategory;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveCategory(filter.id)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                      active
                        ? isLight
                          ? "bg-[#E7EDF5] text-[#131C2E] shadow-xs ring-1 ring-slate-900/12"
                          : "bg-white/15 text-white"
                        : isLight
                        ? "text-[#475569] hover:text-[#131C2E]"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {isMy ? filter.labelMy : filter.labelEn}
                  </button>
                );
              })}
            </div>
          </div>

          <motion.div
            key={activeCategory}
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: EASE }}
            className="mt-3.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4"
          >
            {visibleTools.map((tool) => (
              <div
                key={tool.id}
                className={`flex items-center gap-2.5 rounded-xl border p-2.5 transition-colors ${
                  isLight
                    ? "border-slate-900/12 bg-[#DCE5F0]/70 hover:border-slate-900/20 hover:bg-[#E7EDF5]/90"
                    : "border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.06]"
                }`}
              >
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
                  style={{
                    borderColor: `${tool.accent}44`,
                    backgroundColor: `${tool.accent}18`,
                  }}
                >
                  <ToolGlyphIcon tool={tool} />
                </div>
                <div className="min-w-0">
                  <div className={`truncate text-xs font-semibold ${headingText}`}>
                    {tool.name}
                  </div>
                  <div className={`truncate font-mono text-[10px] ${mutedText}`}>
                    {isMy ? tool.roleMy : tool.roleEn}
                  </div>
                </div>
              </div>
            ))}
          </motion.div>
        </section>

        {/* 4. Compact Quick App Launchers */}
        <section
          className={`flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border px-4 py-3 backdrop-blur-xl ${surfaceCard}`}
        >
          <span className={`font-mono text-[11px] font-medium ${mutedText}`}>
            {isMy ? "အခြားအက်ပ်များ ဖွင့်ရန်" : "Quick Launch"}
          </span>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenApp?.("finder")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-3 py-1.5 text-xs font-semibold text-slate-950 shadow-sm transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            >
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
                <path d="M2 5.5A1.5 1.5 0 0 1 3.5 4h4.172a1.5 1.5 0 0 1 1.06.44l1.122 1.12a.5.5 0 0 0 .353.147H16.5A1.5 1.5 0 0 1 18 7.207V14.5A1.5 1.5 0 0 1 16.5 16h-13A1.5 1.5 0 0 1 2 14.5v-9Z" />
              </svg>
              <span>{isMy ? "Finder" : "Finder"}</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenApp?.("terminal")}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                isLight
                  ? "border-slate-900/15 bg-[#DCE5F0]/85 text-[#131C2E] hover:bg-[#CFD9E7]"
                  : "border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
              }`}
            >
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5">
                <path
                  d="m5 7 3.5 3L5 13m5.5 0H15"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Terminal</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenApp?.("contact")}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                isLight
                  ? "border-slate-900/15 bg-[#DCE5F0]/85 text-[#131C2E] hover:bg-[#CFD9E7]"
                  : "border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
              }`}
            >
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5">
                <rect x="2.5" y="4.5" width="15" height="11" rx="2" stroke="currentColor" strokeWidth="1.6" />
                <path d="m3.5 6 6.5 4.5L16.5 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              <span>{isMy ? "ဆက်သွယ်ရန်" : "Contact"}</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
