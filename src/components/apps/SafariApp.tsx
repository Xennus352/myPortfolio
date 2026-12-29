"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { formatDate, langColor, type Profile, type Repo } from "@/lib/github";
import { useLanguage } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import TechMarquee from "@/components/TechMarquee";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), {
  ssr: false,
  loading: () => (
    <div
      className="pointer-events-none absolute inset-0 bg-transparent"
      aria-hidden="true"
    />
  ),
});

type SafariTabId = "home" | "projects" | "activity";
type SortMode = "recent" | "stars";
type LaunchableApp = "about" | "finder" | "terminal" | "contact";

type Contribution = {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
};

type ExtendedRepo = Repo & {
  homepage?: string | null;
  forks_count?: number;
};

const ALL_LANG_KEY = "__ALL__";

const TAB_URLS: Record<SafariTabId, string> = {
  home: "https://soemoekyaw.dev/",
  projects: "https://soemoekyaw.dev/projects",
  activity: "https://soemoekyaw.dev/activity",
};

const ART_PALETTES = [
  { primary: "#22D3EE", secondary: "#34D399", tertiary: "#A78BFA" },
  { primary: "#A78BFA", secondary: "#22D3EE", tertiary: "#FB7185" },
  { primary: "#34D399", secondary: "#22D3EE", tertiary: "#A78BFA" },
  { primary: "#FB7185", secondary: "#A78BFA", tertiary: "#22D3EE" },
] as const;

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function getFlagshipImage(repoName: string): string | null {
  const lower = repoName.toLowerCase();
  if (lower.includes("connected")) return "/images/portfolio/connectEd.jpg";
  if (lower.includes("waste2wealth")) return "/images/portfolio/waste2wealth.jpg";
  if (lower.includes("commerce") || lower.includes("ecommerce")) {
    return "/images/portfolio/commerce.png";
  }
  return null;
}

function hashString(str: string): number {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

function byPushedDesc(a: Repo, b: Repo) {
  return b.pushed_at > a.pushed_at ? 1 : b.pushed_at < a.pushed_at ? -1 : 0;
}

function byStarsDesc(a: Repo, b: Repo) {
  if (b.stargazers_count !== a.stargazers_count) {
    return b.stargazers_count - a.stargazers_count;
  }
  return byPushedDesc(a, b);
}

function formatIsoDate(iso: string): string {
  const parts = iso.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return iso;
  const [y, m, d] = parts;
  const month = MONTH_NAMES[(m - 1 + 12) % 12] ?? "";
  return `${month} ${d}, ${y}`;
}

function computeStats(contributions: Contribution[] | null) {
  if (!contributions || contributions.length === 0) {
    return {
      total: null as number | null,
      longestStreak: null as number | null,
      bestDay: null as { count: number; date: string } | null,
      activeDays: null as number | null,
    };
  }
  let total = 0;
  let longestStreak = 0;
  let currentStreak = 0;
  let activeDays = 0;
  let bestDay = { count: 0, date: contributions[0].date };

  for (const day of contributions) {
    total += day.count;
    if (day.count > 0) {
      activeDays += 1;
      currentStreak += 1;
      if (currentStreak > longestStreak) longestStreak = currentStreak;
      if (day.count > bestDay.count) {
        bestDay = { count: day.count, date: day.date };
      }
    } else {
      currentStreak = 0;
    }
  }
  return { total, longestStreak, bestDay, activeDays };
}

export default function SafariApp({
  repos,
  profile,
  onOpenApp,
}: {
  repos: Repo[];
  profile: Profile | null;
  onOpenApp?: (app: LaunchableApp) => void;
}) {
  const { lang, t } = useLanguage();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const isMyanmar = lang === "my";

  const heroProgress = useRef(0);

  // Safari tab history stack (Back / Forward)
  const [historyStack, setHistoryStack] = useState<SafariTabId[]>(["home"]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [isReloading, setIsReloading] = useState(false);
  const [reloadNonce, setReloadNonce] = useState(0);
  const reloadTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeTab = historyStack[historyIndex] ?? "home";
  const canGoBack = historyIndex > 0;
  const canGoForward = historyIndex < historyStack.length - 1;

  // Projects tab state
  const [selectedLang, setSelectedLang] = useState<string>(ALL_LANG_KEY);
  const [sortMode, setSortMode] = useState<SortMode>("recent");
  const [showAllRepos, setShowAllRepos] = useState(false);

  // GitHub Activity tab state
  const [contributions, setContributions] = useState<Contribution[] | null>(null);
  const [activityLoaded, setActivityLoaded] = useState(false);
  const [hoveredCell, setHoveredCell] = useState<{
    day: Contribution;
    xPct: number;
    yPct: number;
  } | null>(null);
  const hoveredDay = hoveredCell?.day ?? null;
  const activityLoading = activeTab === "activity" && !activityLoaded;

  const navigateToTab = useCallback(
    (tab: SafariTabId) => {
      if (tab === activeTab) return;
      setHistoryStack((prev) => {
        const truncated = prev.slice(0, historyIndex + 1);
        return [...truncated, tab];
      });
      setHistoryIndex((prev) => prev + 1);
    },
    [activeTab, historyIndex]
  );

  const goBack = useCallback(() => {
    setHistoryIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const goForward = useCallback(() => {
    setHistoryIndex((prev) => Math.min(historyStack.length - 1, prev + 1));
  }, [historyStack.length]);

  const triggerReload = useCallback(() => {
    setIsReloading(true);
    setReloadNonce((n) => n + 1);
    if (activeTab === "activity") {
      setActivityLoaded(false);
    }
    if (reloadTimerRef.current) clearTimeout(reloadTimerRef.current);
    reloadTimerRef.current = setTimeout(() => setIsReloading(false), 620);
  }, [activeTab]);

  useEffect(() => {
    return () => {
      if (reloadTimerRef.current) clearTimeout(reloadTimerRef.current);
    };
  }, []);

  // Fetch GitHub contributions when Activity tab is opened
  useEffect(() => {
    if (activeTab !== "activity" || activityLoaded) return;
    let cancelled = false;

    fetch("https://github-contributions-api.jogruber.de/v4/Xennus352?y=last")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        if (data && Array.isArray(data.contributions)) {
          setContributions(data.contributions as Contribution[]);
        } else {
          setContributions([]);
        }
        setActivityLoaded(true);
      })
      .catch(() => {
        if (cancelled) return;
        setContributions([]);
        setActivityLoaded(true);
      });

    return () => {
      cancelled = true;
    };
  }, [activeTab, activityLoaded, reloadNonce]);

  // Projects derived data
  const sortedRepos = useMemo(() => {
    const list = [...repos];
    return list.sort(sortMode === "stars" ? byStarsDesc : byPushedDesc);
  }, [repos, sortMode]);

  const totalStars = useMemo(
    () => repos.reduce((sum, r) => sum + r.stargazers_count, 0),
    [repos]
  );

  const languageFilters = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of repos) {
      if (r.language) {
        counts.set(r.language, (counts.get(r.language) ?? 0) + 1);
      }
    }
    const top = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
    return [
      { key: ALL_LANG_KEY, label: t.projects.all, count: repos.length },
      ...top.map(([language, count]) => ({
        key: language,
        label: language,
        count,
      })),
    ];
  }, [repos, t.projects.all]);

  const filteredRepos = useMemo(() => {
    if (selectedLang === ALL_LANG_KEY) return sortedRepos;
    return sortedRepos.filter((r) => r.language === selectedLang);
  }, [sortedRepos, selectedLang]);

  const visibleRepos = showAllRepos ? filteredRepos : filteredRepos.slice(0, 6);

  // Activity derived data
  const stats = useMemo(() => computeStats(contributions), [contributions]);

  const weeks = useMemo(() => {
    if (!contributions || contributions.length === 0) return [];
    const grouped: (Contribution | null)[][] = [];
    let currentWeek: (Contribution | null)[] = Array(7).fill(null);

    for (const day of contributions) {
      const parts = day.date.split("-").map(Number);
      const dow =
        parts.length === 3 && !parts.some(Number.isNaN)
          ? new Date(Date.UTC(parts[0], parts[1] - 1, parts[2])).getUTCDay()
          : 0;
      if (dow === 0 && currentWeek.some((c) => c !== null)) {
        grouped.push(currentWeek);
        currentWeek = Array(7).fill(null);
      }
      currentWeek[dow] = day;
    }
    if (currentWeek.some((c) => c !== null)) {
      grouped.push(currentWeek);
    }
    return grouped;
  }, [contributions]);

  const monthLabels = useMemo(() => {
    const labels: { weekIndex: number; label: string }[] = [];
    let lastMonth = -1;
    let lastLabeledWeek = -4;

    weeks.forEach((week, wIdx) => {
      const firstDay = week.find((d): d is Contribution => d !== null);
      if (!firstDay) return;
      const parts = firstDay.date.split("-").map(Number);
      if (parts.length !== 3 || parts.some(Number.isNaN)) return;
      const monthIdx = (parts[1] - 1 + 12) % 12;
      if (monthIdx !== lastMonth && wIdx - lastLabeledWeek >= 3) {
        labels.push({
          weekIndex: wIdx,
          label: MONTH_NAMES[monthIdx] ?? "",
        });
        lastMonth = monthIdx;
        lastLabeledWeek = wIdx;
      } else if (monthIdx !== lastMonth) {
        lastMonth = monthIdx;
      }
    });

    return labels;
  }, [weeks]);

  const heatmapGeometry = useMemo(() => {
    const leftPad = 28;
    const topPad = 18;
    const cellSize = 11;
    const gap = 3;
    const pitch = cellSize + gap;
    const cols = Math.max(weeks.length, 1);
    const width = leftPad + cols * pitch - gap;
    const height = topPad + 7 * pitch - gap;
    return { leftPad, topPad, cellSize, gap, pitch, width, height };
  }, [weeks.length]);

  const levelColors = isDark
    ? [
        "rgba(148, 163, 184, 0.14)",
        "rgba(52, 211, 153, 0.34)",
        "rgba(52, 211, 153, 0.65)",
        "rgba(34, 211, 238, 0.82)",
        "#22D3EE",
      ]
    : ["#CFD9E6", "#86EFAC", "#34D399", "#0EA5E9", "#0369A1"];

  const tabs: { id: SafariTabId; label: string; badge?: string }[] = [
    { id: "home", label: isMyanmar ? "ပင်မ" : "Home" },
    {
      id: "projects",
      label: isMyanmar ? "ပရောဂျက်များ" : "Projects",
      badge: repos.length > 0 ? String(repos.length) : undefined,
    },
    {
      id: "activity",
      label: isMyanmar ? "GitHub လှုပ်ရှားမှု" : "GitHub Activity",
    },
  ];

  return (
    <div
      className={`flex h-full min-h-0 w-full flex-col overflow-hidden ${
        isDark
          ? "bg-[#090E1A] text-slate-100"
          : "bg-[#EBF0F6] text-[#141E30]"
      }`}
    >
      {/* Safari Unified Toolbar */}
      <div
        className={`relative shrink-0 border-b px-3 py-2 sm:px-4 ${
          isDark
            ? "border-white/10 bg-[#0E1526]/95"
            : "border-slate-900/12 bg-[#E3EBF4]/92"
        }`}
      >
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Back / Forward navigation */}
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={goBack}
              disabled={!canGoBack}
              aria-label={isMyanmar ? "နောက်သို့" : "Back"}
              className={`flex h-7 w-7 items-center justify-center rounded-md border transition-colors ${
                canGoBack
                  ? isDark
                    ? "cursor-pointer border-white/10 bg-white/[0.04] text-slate-200 hover:bg-white/10"
                    : "cursor-pointer border-slate-900/12 bg-[#D9E3EF]/85 text-slate-700 hover:bg-[#CFDCEB]"
                  : isDark
                  ? "cursor-not-allowed border-transparent text-slate-600"
                  : "cursor-not-allowed border-transparent text-slate-400"
              }`}
            >
              <svg
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                className="h-3.5 w-3.5"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12.5 4.5 7 10l5.5 5.5"
                />
              </svg>
            </button>
            <button
              type="button"
              onClick={goForward}
              disabled={!canGoForward}
              aria-label={isMyanmar ? "ရှေ့သို့" : "Forward"}
              className={`flex h-7 w-7 items-center justify-center rounded-md border transition-colors ${
                canGoForward
                  ? isDark
                    ? "cursor-pointer border-white/10 bg-white/[0.04] text-slate-200 hover:bg-white/10"
                    : "cursor-pointer border-slate-900/12 bg-[#D9E3EF]/85 text-slate-700 hover:bg-[#CFDCEB]"
                  : isDark
                  ? "cursor-not-allowed border-transparent text-slate-600"
                  : "cursor-not-allowed border-transparent text-slate-400"
              }`}
            >
              <svg
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                className="h-3.5 w-3.5"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M7.5 4.5 13 10l-5.5 5.5"
                />
              </svg>
            </button>
          </div>

          {/* Safari Live Address Bar */}
          <div
            className={`flex min-w-0 flex-1 items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs ${
              isDark
                ? "border-white/10 bg-[#060A14]/90 text-slate-300 shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)]"
                : "border-slate-900/12 bg-[#D9E3EF]/85 text-[#1E293B] shadow-[inset_0_1px_2px_rgba(15,23,42,0.06)]"
            }`}
          >
            <div className="flex min-w-0 items-center gap-1.5">
              <svg
                viewBox="0 0 16 16"
                fill="currentColor"
                className={`h-3 w-3 shrink-0 ${
                  isDark ? "text-emerald-400" : "text-emerald-600"
                }`}
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M8 1.5a3 3 0 0 0-3 3V6H4a1.5 1.5 0 0 0-1.5 1.5v5A1.5 1.5 0 0 0 4 14h8a1.5 1.5 0 0 0 1.5-1.5v-5A1.5 1.5 0 0 0 12 6h-1V4.5a3 3 0 0 0-3-3Zm1.5 4.5V4.5a1.5 1.5 0 1 0-3 0V6h3Z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="truncate font-mono text-[11px] sm:text-xs">
                {TAB_URLS[activeTab]}
              </span>
            </div>

            <button
              type="button"
              onClick={triggerReload}
              aria-label={isMyanmar ? "ပြန်လည်ဖွင့်ရန်" : "Reload page"}
              className={`flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded transition-colors ${
                isDark
                  ? "text-slate-400 hover:bg-white/10 hover:text-white"
                  : "text-slate-600 hover:bg-[#C8D6E6] hover:text-[#141E30]"
              }`}
            >
              <svg
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                className={`h-3.5 w-3.5 ${isReloading ? "animate-spin" : ""}`}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16 10a6 6 0 1 1-1.76-4.24M16 4v3.5h-3.5"
                />
              </svg>
            </button>
          </div>

          {/* Right Quick Actions */}
          <div className="hidden shrink-0 items-center gap-1.5 sm:flex">
            {onOpenApp && (
              <button
                type="button"
                onClick={() => onOpenApp("terminal")}
                className={`cursor-pointer rounded-md border px-2 py-1 font-mono text-[11px] transition-colors ${
                  isDark
                    ? "border-white/10 bg-white/[0.04] text-slate-300 hover:border-cyan-400/40 hover:text-cyan-300"
                    : "border-slate-900/12 bg-[#D9E3EF]/85 text-slate-700 hover:border-sky-600/40 hover:text-sky-800"
                }`}
              >
                zsh
              </button>
            )}
            <a
              href={profile?.html_url ?? "https://github.com/Xennus352"}
              target="_blank"
              rel="noreferrer"
              className={`rounded-md border px-2 py-1 font-mono text-[11px] transition-colors ${
                isDark
                  ? "border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/25 hover:text-white"
                  : "border-slate-900/12 bg-[#D9E3EF]/85 text-slate-700 hover:border-slate-500/40 hover:text-[#141E30]"
              }`}
            >
              GitHub ↗
            </a>
          </div>
        </div>

        {/* Safari Browser Tabs Strip */}
        <div
          role="tablist"
          aria-label="Safari Tabs"
          className="mt-2 grid grid-cols-3 gap-1.5"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => navigateToTab(tab.id)}
                className={`relative flex min-w-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs font-medium transition-all ${
                  isActive
                    ? isDark
                      ? "border-cyan-400/35 bg-[#162038] text-white shadow-[0_2px_10px_rgba(34,211,238,0.12)]"
                      : "border-sky-600/30 bg-[#EEF3F9] text-[#141E30] shadow-xs"
                    : isDark
                    ? "border-transparent bg-white/[0.03] text-slate-400 hover:bg-white/[0.06] hover:text-slate-200"
                    : "border-transparent bg-[#D7E1ED]/70 text-slate-600 hover:bg-[#CDD9E8] hover:text-[#141E30]"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                    isActive
                      ? isDark
                        ? "bg-cyan-400 shadow-[0_0_8px_#22D3EE]"
                        : "bg-sky-600"
                      : isDark
                      ? "bg-slate-600"
                      : "bg-slate-400"
                  }`}
                  aria-hidden="true"
                />
                <span className="truncate">{tab.label}</span>
                {tab.badge && (
                  <span
                    className={`hidden rounded-full px-1.5 py-0.2 font-mono text-[10px] sm:inline-block ${
                      isActive
                        ? isDark
                          ? "bg-cyan-400/20 text-cyan-300"
                          : "bg-sky-600/14 text-sky-800"
                        : isDark
                        ? "bg-white/10 text-slate-400"
                        : "bg-slate-400/25 text-slate-600"
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Safari Reload Progress Pulse */}
        <AnimatePresence>
          {isReloading && (
            <motion.div
              initial={{ scaleX: 0, opacity: 1 }}
              animate={{ scaleX: 1, opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: "0% 50%" }}
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-cyan-400 via-emerald-400 to-violet-400"
            />
          )}
        </AnimatePresence>
      </div>

      {/* Active Tab Content Viewport — ONLY the active tab renders */}
      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-3 sm:p-5">
        <AnimatePresence mode="wait">
          {activeTab === "home" && (
            <motion.div
              key={`home-${reloadNonce}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="mx-auto flex w-full max-w-5xl flex-col gap-4"
            >
              {/* Compact Cinematic 3D Hero Stage */}
              <div
                className={`relative min-h-[300px] w-full overflow-hidden rounded-2xl border p-5 transition-colors duration-300 sm:min-h-[330px] sm:p-7 ${
                  isDark
                    ? "border-white/12 bg-[#060911] text-slate-100 shadow-xl"
                    : "border-slate-900/12 bg-gradient-to-br from-[#E6EEF6] via-[#DCE7F3] to-[#D4E2F0] text-[#141E30] shadow-sm"
                }`}
              >
                <div className="pointer-events-none absolute inset-0">
                  <HeroScene progress={heroProgress} />
                </div>
                <div
                  className={`pointer-events-none absolute inset-0 ${
                    isDark
                      ? "bg-gradient-to-t from-[#060911] via-[#060911]/55 to-[#060911]/30"
                      : "bg-[radial-gradient(ellipse_at_15%_15%,rgba(14,165,233,0.12),transparent_55%),radial-gradient(ellipse_at_85%_20%,rgba(16,185,129,0.10),transparent_55%),linear-gradient(to_top,rgba(212,226,240,0.92)_0%,rgba(220,231,243,0.58)_55%,rgba(230,238,246,0.28)_100%)]"
                  }`}
                  aria-hidden="true"
                />

                <div className="relative z-10 flex h-full flex-col justify-between gap-5">
                  {/* Top Status Pill + Visual Highlight Chips */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-medium backdrop-blur-md ${
                        isDark
                          ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                          : "border-emerald-700/25 bg-emerald-500/12 text-emerald-800"
                      }`}
                    >
                      <span
                        className={`h-2 w-2 animate-pulse rounded-full ${
                          isDark ? "bg-emerald-400" : "bg-emerald-600"
                        }`}
                      />
                      {t.hero.availability}
                    </span>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium backdrop-blur-md ${
                          isDark
                            ? "border-amber-400/25 bg-amber-400/10 text-amber-200"
                            : "border-amber-700/20 bg-amber-500/10 text-amber-900"
                        }`}
                      >
                        <svg
                          viewBox="0 0 16 16"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.5}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        >
                          <path d="M5 2.5h6v3.5a3 3 0 0 1-6 0V2.5Z" />
                          <path d="M5 4H3a1.5 1.5 0 0 0 1.5 2.5H5M11 4h2a1.5 1.5 0 0 1-1.5 2.5H11" />
                          <path d="M8 9v3M5.5 13.5h5" />
                        </svg>
                        <span>{isMyanmar ? "UNITECH ချန်ပီယံ" : "UNITECH Champion"}</span>
                      </span>

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium backdrop-blur-md ${
                          isDark
                            ? "border-cyan-400/25 bg-cyan-400/10 text-cyan-200"
                            : "border-sky-700/20 bg-sky-500/10 text-sky-900"
                        }`}
                      >
                        <svg
                          viewBox="0 0 16 16"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.5}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        >
                          <path d="M8 14s4.5-3.8 4.5-7.5a4.5 4.5 0 1 0-9 0C3.5 10.2 8 14 8 14Z" />
                          <circle cx="8" cy="6.5" r="1.5" />
                        </svg>
                        <span>{isMyanmar ? "တောင်ငူ" : "Taungoo"}</span>
                      </span>

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium backdrop-blur-md ${
                          isDark
                            ? "border-violet-400/25 bg-violet-400/10 text-violet-200"
                            : "border-indigo-700/20 bg-indigo-500/10 text-indigo-900"
                        }`}
                      >
                        <svg
                          viewBox="0 0 16 16"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.5}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        >
                          <path d="M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5M9 3l-2 10" />
                        </svg>
                        <span>3D · Full-Stack</span>
                      </span>
                    </div>
                  </div>

                  {/* Concise Headline & 1-Line Subtitle */}
                  <div className="max-w-2xl space-y-2">
                    <h1
                      className={`font-display font-bold leading-[1.04] tracking-tight ${
                        isDark ? "text-white" : "text-[#141E30]"
                      } ${
                        isMyanmar
                          ? "text-3xl sm:text-5xl"
                          : "text-4xl sm:text-5xl"
                      }`}
                    >
                      <span>{t.hero.headlineLine1} </span>
                      <span
                        className={`bg-gradient-to-r bg-clip-text text-transparent ${
                          isDark
                            ? "from-[#22D3EE] via-[#34D399] to-[#A78BFA]"
                            : "from-[#0284C7] via-[#059669] to-[#4F46E5]"
                        }`}
                      >
                        {t.hero.headlineAccent}
                      </span>
                    </h1>
                    <p
                      className={`text-sm font-medium sm:text-base ${
                        isDark ? "text-slate-300" : "text-[#334155]"
                      }`}
                    >
                      {isMyanmar
                        ? "Soe Moe Kyaw · 3D & Full-Stack ဆော့ဖ်ဝဲအင်ဂျင်နီယာ"
                        : "Soe Moe Kyaw · Interactive 3D & Full-Stack Software Engineer"}
                    </p>
                  </div>

                  {/* Visual Icon-Labeled Action Pills */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => navigateToTab("projects")}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-transform hover:scale-[1.02] active:scale-[0.98] sm:text-sm ${
                        isDark
                          ? "bg-gradient-to-r from-[#22D3EE] to-[#34D399] text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.28)]"
                          : "bg-gradient-to-r from-[#0284C7] to-[#059669] text-[#F8FAFC] shadow-[0_6px_20px_rgba(2,132,199,0.25)]"
                      }`}
                    >
                      <svg
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.7}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      >
                        <rect x="2" y="2" width="5" height="5" rx="1" />
                        <rect x="9" y="2" width="5" height="5" rx="1" />
                        <rect x="2" y="9" width="5" height="5" rx="1" />
                        <rect x="9" y="9" width="5" height="5" rx="1" />
                      </svg>
                      <span>{isMyanmar ? "ပရောဂျက်များ" : "Projects"}</span>
                    </button>
                    {onOpenApp && (
                      <>
                        <button
                          type="button"
                          onClick={() => onOpenApp("about")}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium backdrop-blur-md transition-colors sm:text-sm ${
                            isDark
                              ? "border-white/15 bg-white/10 text-white hover:border-cyan-400/40 hover:bg-white/15"
                              : "border-slate-900/15 bg-[#EDF3F9]/85 text-[#141E30] hover:border-sky-600/45 hover:bg-[#E1EAF4]"
                          }`}
                        >
                          <svg
                            viewBox="0 0 16 16"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={1.6}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-3.5 w-3.5 shrink-0"
                            aria-hidden="true"
                          >
                            <circle cx="8" cy="5.25" r="2.75" />
                            <path d="M3 13.5a5 5 0 0 1 10 0" />
                          </svg>
                          <span>{isMyanmar ? "ကိုယ်ရေးအကျဉ်း" : "About"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenApp("finder")}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium backdrop-blur-md transition-colors sm:text-sm ${
                            isDark
                              ? "border-white/15 bg-white/10 text-white hover:border-amber-400/40 hover:bg-white/15"
                              : "border-slate-900/15 bg-[#EDF3F9]/85 text-[#141E30] hover:border-amber-600/45 hover:bg-[#E1EAF4]"
                          }`}
                        >
                          <svg
                            viewBox="0 0 16 16"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={1.6}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-3.5 w-3.5 shrink-0"
                            aria-hidden="true"
                          >
                            <path d="M5 2.5h6v3.5a3 3 0 0 1-6 0V2.5Z" />
                            <path d="M5 4H3a1.5 1.5 0 0 0 1.5 2.5H5M11 4h2a1.5 1.5 0 0 1-1.5 2.5H11" />
                            <path d="M8 9v3M5.5 13.5h5" />
                          </svg>
                          <span>{isMyanmar ? "ဆုတံဆိပ်များ" : "Awards"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenApp("contact")}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium backdrop-blur-md transition-colors sm:text-sm ${
                            isDark
                              ? "border-white/15 bg-white/10 text-white hover:border-violet-400/40 hover:bg-white/15"
                              : "border-slate-900/15 bg-[#EDF3F9]/85 text-[#141E30] hover:border-indigo-600/45 hover:bg-[#E1EAF4]"
                          }`}
                        >
                          <svg
                            viewBox="0 0 16 16"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={1.6}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-3.5 w-3.5 shrink-0"
                            aria-hidden="true"
                          >
                            <rect x="2" y="3.5" width="12" height="9" rx="1.5" />
                            <path d="m2.75 4.5 5.25 4 5.25-4" />
                          </svg>
                          <span>{isMyanmar ? "ဆက်သွယ်ရန်" : "Contact"}</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Compact Tech Stack Marquee */}
              <div
                className={`overflow-hidden rounded-2xl border ${
                  isDark ? "border-white/10" : "border-slate-900/12 shadow-sm"
                }`}
              >
                <div className="[&_section]:!py-6">
                  <TechMarquee />
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "projects" && (
            <motion.div
              key={`projects-${reloadNonce}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="mx-auto flex w-full max-w-5xl flex-col gap-4"
            >
              {/* Live GitHub Sync Ribbon */}
              <div
                className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 sm:px-4 ${
                  isDark
                    ? "border-white/10 bg-white/[0.03]"
                    : "border-slate-900/12 bg-[#E5ECF4]/95 shadow-xs"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                  <span className="text-xs font-semibold">
                    {t.projects.liveSync}
                  </span>
                  {repos[0]?.pushed_at && (
                    <span
                      className={`hidden font-mono text-[11px] sm:inline ${
                        isDark ? "text-slate-400" : "text-slate-600"
                      }`}
                    >
                      · {t.projects.lastPush}: {formatDate(repos[0].pushed_at)}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
                  <span>
                    <strong className={isDark ? "text-cyan-300" : "text-sky-700"}>
                      {profile?.public_repos ?? repos.length}
                    </strong>{" "}
                    <span className={isDark ? "text-slate-400" : "text-slate-600"}>
                      {t.projects.repos}
                    </span>
                  </span>
                  <span>
                    <strong
                      className={isDark ? "text-emerald-300" : "text-emerald-700"}
                    >
                      {totalStars}
                    </strong>{" "}
                    <span className={isDark ? "text-slate-400" : "text-slate-600"}>
                      {t.projects.stars}
                    </span>
                  </span>
                  {profile && (
                    <span>
                      <strong
                        className={isDark ? "text-violet-300" : "text-indigo-700"}
                      >
                        {profile.followers}
                      </strong>{" "}
                      <span
                        className={isDark ? "text-slate-400" : "text-slate-600"}
                      >
                        {t.projects.followers}
                      </span>
                    </span>
                  )}
                </div>
              </div>

              {/* Filter Pills + Sort Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {languageFilters.map((filter) => {
                    const active = selectedLang === filter.key;
                    return (
                      <button
                        key={filter.key}
                        type="button"
                        onClick={() => {
                          setSelectedLang(filter.key);
                          setShowAllRepos(false);
                        }}
                        className={`cursor-pointer rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                          active
                            ? isDark
                              ? "border-cyan-400/50 bg-cyan-400/15 text-cyan-200"
                              : "border-sky-600/45 bg-sky-600 text-[#F8FAFC]"
                            : isDark
                            ? "border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/20"
                            : "border-slate-900/12 bg-[#E5ECF4]/90 text-[#1E293B] hover:bg-[#D9E3EF]"
                        }`}
                      >
                        {filter.label}{" "}
                        <span className="opacity-70">({filter.count})</span>
                      </button>
                    );
                  })}
                </div>

                <div
                  className={`inline-flex rounded-lg border p-0.5 text-xs ${
                    isDark
                      ? "border-white/10 bg-white/[0.03]"
                      : "border-slate-900/12 bg-[#DAE4F0]/80"
                  }`}
                >
                  {(["recent", "stars"] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setSortMode(mode)}
                      className={`cursor-pointer rounded-md px-2.5 py-1 font-medium transition-colors ${
                        sortMode === mode
                          ? isDark
                            ? "bg-white/12 text-white"
                            : "bg-[#EEF3F9] text-[#141E30] shadow-xs"
                          : isDark
                          ? "text-slate-400 hover:text-slate-200"
                          : "text-slate-600 hover:text-[#141E30]"
                      }`}
                    >
                      {mode === "recent"
                        ? t.projects.recent
                        : t.projects.topStars}
                    </button>
                  ))}
                </div>
              </div>

              {/* Repo Grid */}
              {visibleRepos.length === 0 ? (
                <div
                  className={`rounded-2xl border p-8 text-center ${
                    isDark
                      ? "border-white/10 bg-white/[0.02]"
                      : "border-slate-900/12 bg-[#E7EDF5]/90"
                  }`}
                >
                  <p className="text-sm font-semibold">{t.projects.emptyTitle}</p>
                  <p
                    className={`mt-1 text-xs ${
                      isDark ? "text-slate-400" : "text-slate-600"
                    }`}
                  >
                    {t.projects.emptyDesc}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {visibleRepos.map((repo) => {
                    const extRepo = repo as ExtendedRepo;
                    const cover = getFlagshipImage(repo.name);
                    const palette =
                      ART_PALETTES[hashString(repo.name) % ART_PALETTES.length];
                    return (
                      <article
                        key={repo.id}
                        className={`group flex flex-col overflow-hidden rounded-2xl border transition-all ${
                          isDark
                            ? "border-white/10 bg-[#0F172A]/85 hover:border-cyan-400/35"
                            : "border-slate-900/12 bg-[#E7EDF5]/90 shadow-xs hover:border-sky-600/40 hover:shadow-md"
                        }`}
                      >
                        {/* Cover Image or Deterministic Aurora Header */}
                        <div
                          className={`relative h-32 w-full overflow-hidden ${
                            isDark ? "bg-[#060911]" : "bg-[#DCE5F0]"
                          }`}
                        >
                          {cover ? (
                            <>
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={cover}
                                alt={repo.name}
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060911]/80 via-transparent to-black/20" />
                              <span className="absolute left-2.5 top-2.5 rounded-full border border-cyan-400/40 bg-[#060911]/75 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-cyan-200 backdrop-blur-md">
                                {t.projects.featuredBadge}
                              </span>
                            </>
                          ) : (
                            <div
                              className="h-full w-full"
                              style={{
                                background: isDark
                                  ? `radial-gradient(circle at 20% 25%, ${palette.primary}38, transparent 55%), radial-gradient(circle at 80% 75%, ${palette.secondary}30, transparent 55%), linear-gradient(135deg, #090F1E 0%, #111A30 100%)`
                                  : `radial-gradient(circle at 20% 25%, ${palette.primary}36, transparent 58%), radial-gradient(circle at 80% 75%, ${palette.secondary}32, transparent 58%), linear-gradient(135deg, #DCE7F3 0%, #CFDCEB 100%)`,
                              }}
                            >
                              <div className="flex h-full items-end justify-between p-3">
                                <span
                                  className={`rounded-md border px-2 py-0.5 font-mono text-[10px] backdrop-blur-sm ${
                                    isDark
                                      ? "border-white/12 bg-black/35 text-slate-300"
                                      : "border-slate-900/12 bg-[#EDF3F9]/80 text-[#1E293B]"
                                  }`}
                                >
                                  {repo.language ?? "Repository"}
                                </span>
                                <span
                                  className={`font-mono text-[10px] ${
                                    isDark ? "text-slate-400" : "text-slate-600"
                                  }`}
                                >
                                  {formatDate(repo.pushed_at)}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Card Body */}
                        <div className="flex flex-1 flex-col justify-between gap-2.5 p-3.5">
                          <div className="space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="truncate font-display text-sm font-semibold">
                                {repo.name}
                              </h3>
                              <div className="flex shrink-0 items-center gap-2 font-mono text-[11px]">
                                <span
                                  className={`inline-flex items-center gap-1 ${
                                    isDark ? "text-amber-300" : "text-amber-700"
                                  }`}
                                  title="Stars"
                                >
                                  <svg
                                    viewBox="0 0 16 16"
                                    fill="currentColor"
                                    className="h-3 w-3 shrink-0"
                                    aria-hidden="true"
                                  >
                                    <path d="M8 1.75 9.93 5.66l4.32.63-3.13 3.05.74 4.3L8 11.61l-3.86 2.03.74-4.3L1.75 6.29l4.32-.63L8 1.75Z" />
                                  </svg>
                                  <span>{repo.stargazers_count}</span>
                                </span>
                                <span
                                  className={`inline-flex items-center gap-1 ${
                                    isDark ? "text-slate-400" : "text-slate-600"
                                  }`}
                                  title="Forks"
                                >
                                  <svg
                                    viewBox="0 0 16 16"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth={1.5}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="h-3 w-3 shrink-0"
                                    aria-hidden="true"
                                  >
                                    <circle cx="4.5" cy="3.5" r="1.5" />
                                    <circle cx="11.5" cy="3.5" r="1.5" />
                                    <circle cx="8" cy="12.5" r="1.5" />
                                    <path d="M4.5 5v1.5A2.5 2.5 0 0 0 7 9h2a2.5 2.5 0 0 0 2.5-2.5V5M8 9v2" />
                                  </svg>
                                  <span>{extRepo.forks_count ?? 0}</span>
                                </span>
                              </div>
                            </div>
                            <p
                              className={`truncate text-xs ${
                                isDark ? "text-slate-400" : "text-slate-600"
                              }`}
                            >
                              {repo.description ||
                                (isMyanmar
                                  ? "GitHub ဆော့ဖ်ဝဲပရောဂျက်"
                                  : "Open-source GitHub repository")}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                            <div className="flex items-center gap-1.5 text-[11px]">
                              {repo.language && (
                                <span className="inline-flex items-center gap-1.5">
                                  <svg
                                    viewBox="0 0 10 10"
                                    className="h-2.5 w-2.5 shrink-0"
                                    aria-hidden="true"
                                  >
                                    <circle
                                      cx="5"
                                      cy="5"
                                      r="4"
                                      fill={langColor(repo.language)}
                                    />
                                  </svg>
                                  <span
                                    className={
                                      isDark
                                        ? "text-slate-300"
                                        : "text-slate-700"
                                    }
                                  >
                                    {repo.language}
                                  </span>
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5">
                              {extRepo.homepage && (
                                <a
                                  href={extRepo.homepage}
                                  target="_blank"
                                  rel="noreferrer"
                                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                                    isDark
                                      ? "border-emerald-400/35 bg-emerald-400/10 text-emerald-300 hover:bg-emerald-400/20"
                                      : "border-emerald-700/25 bg-emerald-500/12 text-emerald-800 hover:bg-emerald-500/20"
                                  }`}
                                >
                                  <svg
                                    viewBox="0 0 16 16"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth={1.6}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="h-3 w-3 shrink-0"
                                    aria-hidden="true"
                                  >
                                    <path d="M6.5 3.5H3.5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-3" />
                                    <path d="M9.5 2.5h4v4M13.5 2.5 7.5 8.5" />
                                  </svg>
                                  <span>{isMyanmar ? "တိုက်ရိုက်" : "Demo"}</span>
                                </a>
                              )}
                              <a
                                href={repo.html_url}
                                target="_blank"
                                rel="noreferrer"
                                className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                                  isDark
                                    ? "border-white/12 bg-white/[0.05] text-slate-200 hover:border-cyan-400/40 hover:text-cyan-200"
                                    : "border-slate-900/12 bg-[#DCE5F0]/85 text-[#1E293B] hover:border-sky-600/40 hover:text-sky-800"
                                }`}
                              >
                                <svg
                                  viewBox="0 0 16 16"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth={1.6}
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  className="h-3 w-3 shrink-0"
                                  aria-hidden="true"
                                >
                                  <path d="M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5" />
                                </svg>
                                <span>{isMyanmar ? "ကုဒ်" : "Code"}</span>
                              </a>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {filteredRepos.length > 6 && (
                <div className="flex justify-center pt-1">
                  <button
                    type="button"
                    onClick={() => setShowAllRepos((prev) => !prev)}
                    className={`cursor-pointer rounded-xl border px-4 py-2 text-xs font-medium transition-colors ${
                      isDark
                        ? "border-white/12 bg-white/[0.05] text-slate-200 hover:bg-white/10"
                        : "border-slate-900/12 bg-[#E5ECF4]/90 text-[#141E30] hover:bg-[#D9E3EF]"
                    }`}
                  >
                    {showAllRepos
                      ? t.projects.showLess
                      : `${t.projects.showMore} (${filteredRepos.length})`}
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === "activity" && (
            <motion.div
              key={`activity-${reloadNonce}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="mx-auto flex w-full max-w-5xl flex-col gap-4"
            >
              {/* Activity Header */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-bold sm:text-xl">
                    {t.heatmap.title}
                  </h2>
                  <p
                    className={`text-xs sm:text-sm ${
                      isDark ? "text-slate-400" : "text-slate-600"
                    }`}
                  >
                    {t.heatmap.description}
                  </p>
                </div>
                <a
                  href="https://github.com/Xennus352"
                  target="_blank"
                  rel="noreferrer"
                  className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors ${
                    isDark
                      ? "border-cyan-400/30 bg-cyan-400/10 text-cyan-200 hover:bg-cyan-400/20"
                      : "border-sky-600/30 bg-[#DCE5F0] text-sky-800 hover:bg-[#D0DCEB]"
                  }`}
                >
                  @Xennus352 ↗
                </a>
              </div>

              {/* 4 Summary Stat Pills */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {[
                  {
                    label: t.heatmap.totalCommits,
                    value:
                      stats.total !== null ? stats.total.toLocaleString() : "—",
                    accent: isDark ? "text-cyan-300" : "text-sky-700",
                  },
                  {
                    label: t.heatmap.longestStreak,
                    value:
                      stats.longestStreak !== null
                        ? `${stats.longestStreak} ${t.heatmap.daysSuffix}`
                        : "—",
                    accent: isDark ? "text-emerald-300" : "text-emerald-700",
                  },
                  {
                    label: t.heatmap.bestDay,
                    value:
                      stats.bestDay !== null
                        ? `${stats.bestDay.count} ${t.heatmap.commitsSuffix}`
                        : "—",
                    accent: isDark ? "text-violet-300" : "text-indigo-700",
                  },
                  {
                    label: t.heatmap.activeDays,
                    value:
                      stats.activeDays !== null
                        ? `${stats.activeDays} ${t.heatmap.daysSuffix}`
                        : "—",
                    accent: isDark ? "text-rose-300" : "text-rose-700",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className={`rounded-xl border p-3.5 transition-colors ${
                      isDark
                        ? "border-white/10 bg-white/[0.03]"
                        : "border-slate-900/12 bg-[#E5ECF4] shadow-xs"
                    }`}
                  >
                    <p
                      className={`text-[11px] font-medium ${
                        isDark ? "text-slate-400" : "text-slate-600"
                      }`}
                    >
                      {item.label}
                    </p>
                    <p className={`mt-1 font-mono text-base font-bold sm:text-lg ${item.accent}`}>
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Contribution Heatmap Card */}
              <div
                className={`rounded-2xl border p-4 sm:p-5 ${
                  isDark
                    ? "border-white/10 bg-[#0D1424]"
                    : "border-slate-900/12 bg-[#E5ECF4] shadow-xs"
                }`}
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span
                    className={`font-mono font-medium ${
                      isDark ? "text-slate-300" : "text-[#1E293B]"
                    }`}
                  >
                    {hoveredDay
                      ? `${hoveredDay.count} ${t.heatmap.commitsOn} ${formatIsoDate(
                          hoveredDay.date
                        )}`
                      : t.heatmap.hoverPrompt}
                  </span>

                  <div className="flex items-center gap-1.5 text-[11px]">
                    <span className={isDark ? "text-slate-400" : "text-slate-600"}>
                      {t.heatmap.less}
                    </span>
                    {levelColors.map((color, idx) => (
                      <span
                        key={idx}
                        className="h-2.5 w-2.5 rounded-[3px]"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                    <span className={isDark ? "text-slate-400" : "text-slate-600"}>
                      {t.heatmap.more}
                    </span>
                  </div>
                </div>

                {activityLoading ? (
                  <div className="flex h-36 items-center justify-center font-mono text-xs opacity-65">
                    {isMyanmar
                      ? "GitHub လှုပ်ရှားမှုများ ရယူနေသည်..."
                      : "Loading live GitHub contributions..."}
                  </div>
                ) : weeks.length === 0 ? (
                  <div className="flex h-32 items-center justify-center text-xs opacity-70">
                    {isMyanmar
                      ? "GitHub အချက်အလက်များ ယာယီမရရှိနိုင်သေးပါ။"
                      : "Contribution feed temporarily unavailable — view live profile on GitHub."}
                  </div>
                ) : (
                  <div
                    className={`relative w-full rounded-xl border p-2.5 sm:p-3.5 ${
                      isDark
                        ? "border-white/8 bg-[#090F1D]/80"
                        : "border-slate-900/10 bg-[#DCE5F0]/80"
                    }`}
                    onMouseLeave={() => setHoveredCell(null)}
                  >
                    {/* Crisp floating tooltip anchored above hovered cell */}
                    {hoveredCell && (
                      <div
                        className={`pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg border px-2.5 py-1 font-mono text-[11px] font-medium shadow-md backdrop-blur-md transition-all duration-100 ${
                          isDark
                            ? "border-cyan-400/35 bg-[#0A1122]/95 text-slate-100"
                            : "border-slate-900/15 bg-[#141E30]/92 text-[#F1F5F9]"
                        }`}
                        style={{
                          left: `clamp(72px, ${hoveredCell.xPct}%, calc(100% - 72px))`,
                          top: `calc(${hoveredCell.yPct}% - 4px)`,
                        }}
                      >
                        <span className={isDark ? "text-cyan-300" : "text-sky-300"}>
                          {hoveredCell.day.count}
                        </span>{" "}
                        {t.heatmap.commitsOn} {formatIsoDate(hoveredCell.day.date)}
                      </div>
                    )}

                    <svg
                      viewBox={`0 0 ${heatmapGeometry.width} ${heatmapGeometry.height}`}
                      className="block h-auto w-full select-none"
                      role="img"
                      aria-label={t.heatmap.title}
                    >
                      {/* Month labels */}
                      {monthLabels.map((m) => (
                        <text
                          key={`${m.weekIndex}-${m.label}`}
                          x={heatmapGeometry.leftPad + m.weekIndex * heatmapGeometry.pitch}
                          y={11}
                          fontSize={9}
                          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                          fill={isDark ? "#94A3B8" : "#475569"}
                        >
                          {m.label}
                        </text>
                      ))}

                      {/* Weekday labels (Mon, Wed, Fri) */}
                      {[
                        { row: 1, label: "Mon" },
                        { row: 3, label: "Wed" },
                        { row: 5, label: "Fri" },
                      ].map((d) => (
                        <text
                          key={d.label}
                          x={0}
                          y={
                            heatmapGeometry.topPad +
                            d.row * heatmapGeometry.pitch +
                            heatmapGeometry.cellSize -
                            2
                          }
                          fontSize={8.5}
                          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                          fill={isDark ? "#64748B" : "#475569"}
                        >
                          {d.label}
                        </text>
                      ))}

                      {/* Contribution cells spanning full width */}
                      {weeks.map((week, wIdx) =>
                        week.map((day, dIdx) => {
                          if (!day) return null;
                          const x =
                            heatmapGeometry.leftPad + wIdx * heatmapGeometry.pitch;
                          const y =
                            heatmapGeometry.topPad + dIdx * heatmapGeometry.pitch;
                          const xPct =
                            ((x + heatmapGeometry.cellSize / 2) /
                              heatmapGeometry.width) *
                            100;
                          const yPct = (y / heatmapGeometry.height) * 100;
                          const isHovered = hoveredDay?.date === day.date;

                          return (
                            <rect
                              key={day.date}
                              x={x}
                              y={y}
                              width={heatmapGeometry.cellSize}
                              height={heatmapGeometry.cellSize}
                              rx={2.5}
                              ry={2.5}
                              fill={levelColors[day.level] ?? levelColors[0]}
                              stroke={
                                isHovered
                                  ? isDark
                                    ? "#22D3EE"
                                    : "#0369A1"
                                  : isDark
                                  ? "rgba(255,255,255,0.04)"
                                  : "rgba(15,23,42,0.06)"
                              }
                              strokeWidth={isHovered ? 1.4 : 0.6}
                              tabIndex={0}
                              role="button"
                              aria-label={`${day.count} commits on ${formatIsoDate(
                                day.date
                              )}`}
                              className="cursor-pointer transition-opacity duration-150 focus:outline-none"
                              onMouseEnter={() =>
                                setHoveredCell({ day, xPct, yPct })
                              }
                              onFocus={() => setHoveredCell({ day, xPct, yPct })}
                              onClick={() => setHoveredCell({ day, xPct, yPct })}
                            />
                          );
                        })
                      )}
                    </svg>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
