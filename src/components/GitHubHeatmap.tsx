"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import SectionHeading from "./SectionHeading";
import { useLanguage } from "@/lib/i18n";

type Contribution = {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
};

type ActiveCell = {
  day: Contribution;
  xPercent: number;
  yPercent: number;
};

const EASE = [0.22, 1, 0.36, 1] as const;

// Obsidian Aurora emerald-to-cyan contribution scale
const LEVEL_COLORS: readonly string[] = [
  "rgba(148, 163, 184, 0.08)", // 0: empty obsidian cell
  "rgba(52, 211, 153, 0.30)",  // 1: soft emerald
  "rgba(52, 211, 153, 0.62)",  // 2: vibrant emerald
  "rgba(34, 211, 238, 0.80)",  // 3: luminous cyan
  "#22D3EE",                   // 4: electric aurora cyan
];

const LEVEL_GLOWS: readonly string[] = [
  "none",
  "0 0 6px rgba(52, 211, 153, 0.25)",
  "0 0 8px rgba(52, 211, 153, 0.4)",
  "0 0 10px rgba(34, 211, 238, 0.5)",
  "0 0 12px rgba(34, 211, 238, 0.75)",
];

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

function formatIsoDate(iso: string): string {
  const parts = iso.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return iso;
  const [y, m, d] = parts;
  const month = MONTH_NAMES[(m - 1 + 12) % 12] ?? "";
  return `${month} ${d}, ${y}`;
}

async function getContributions(): Promise<Contribution[] | null> {
  try {
    const res = await fetch(
      "https://github-contributions-api.jogruber.de/v4/Xennus352?y=last"
    );
    if (!res.ok) return null;
    const data = await res.json();
    if (!data || !Array.isArray(data.contributions)) return null;
    return data.contributions as Contribution[];
  } catch {
    return null;
  }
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
  let bestDay: { count: number; date: string } = {
    count: 0,
    date: contributions[0].date,
  };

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

function HeatmapContent({
  contributions,
}: {
  contributions: Contribution[] | null;
}) {
  const { t, lang } = useLanguage();
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, margin: "-80px" });
  const [activeCell, setActiveCell] = useState<ActiveCell | null>(null);

  const stats = useMemo(() => computeStats(contributions), [contributions]);

  const { weeks, monthLabels } = useMemo(() => {
    const grouped: Contribution[][] = [];
    if (contributions) {
      for (let i = 0; i < contributions.length; i += 7) {
        grouped.push(contributions.slice(i, i + 7));
      }
    }

    const labels: { weekIndex: number; label: string }[] = [];
    let lastMonth = -1;
    grouped.forEach((week, wIdx) => {
      const first = week[0];
      if (!first) return;
      const monthIdx = Number(first.date.split("-")[1]) - 1;
      if (!Number.isNaN(monthIdx) && monthIdx !== lastMonth) {
        if (labels.length === 0 || wIdx - labels[labels.length - 1].weekIndex >= 3) {
          labels.push({ weekIndex: wIdx, label: MONTH_NAMES[monthIdx] ?? "" });
        }
        lastMonth = monthIdx;
      }
    });

    return { weeks: grouped, monthLabels: labels };
  }, [contributions]);

  const CELL = 13;
  const GAP = 4;
  const STEP = CELL + GAP;
  const LEFT_PAD = 30;
  const TOP_PAD = 22;
  const width = LEFT_PAD + Math.max(weeks.length, 1) * STEP + 4;
  const height = TOP_PAD + 7 * STEP + 4;

  const statPills = [
    {
      id: "total",
      label: t.heatmap.totalCommits,
      value: stats.total !== null ? stats.total.toLocaleString() : "—",
      accent: "#22D3EE",
    },
    {
      id: "streak",
      label: t.heatmap.longestStreak,
      value:
        stats.longestStreak !== null
          ? `${stats.longestStreak}${t.heatmap.daysSuffix}`
          : "—",
      accent: "#34D399",
    },
    {
      id: "best",
      label: t.heatmap.bestDay,
      value:
        stats.bestDay !== null
          ? `${stats.bestDay.count} ${t.heatmap.commitsSuffix}`
          : "—",
      sub: stats.bestDay ? formatIsoDate(stats.bestDay.date) : undefined,
      accent: "#A78BFA",
    },
    {
      id: "active",
      label: t.heatmap.activeDays,
      value:
        stats.activeDays !== null
          ? `${stats.activeDays} ${t.heatmap.daysSuffix}`
          : "—",
      accent: "#FB7185",
    },
  ];

  return (
    <div ref={containerRef}>
      {/* Top Header + Summary Stat Pills */}
      <div className="mb-7 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {statPills.map((pill, i) => (
            <motion.div
              key={pill.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: i * 0.06, ease: EASE }}
              className="rounded-2xl border border-white/10 bg-[#060911]/65 px-4 py-3"
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{
                    backgroundColor: pill.accent,
                    boxShadow: `0 0 8px ${pill.accent}`,
                  }}
                />
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#64748B]">
                  {pill.label}
                </span>
              </div>
              <p className="mt-1.5 font-display text-xl font-bold text-[#F1F5F9] sm:text-2xl">
                {pill.value}
              </p>
              {pill.sub && (
                <p className="mt-0.5 font-mono text-[10px] text-[#94A3B8]">
                  {pill.sub}
                </p>
              )}
            </motion.div>
          ))}
        </div>

        <a
          href="https://github.com/Xennus352"
          target="_blank"
          rel="noreferrer"
          className="inline-flex w-fit items-center gap-2 self-start rounded-full border border-white/10 bg-[#0D1322]/90 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#94A3B8] transition-colors hover:border-[#22D3EE]/50 hover:text-[#22D3EE] lg:self-end"
        >
          <span className="h-2 w-2 rounded-full bg-[#34D399]" />
          @Xennus352 →
        </a>
      </div>

      {/* Live Inspector Readout Bar (always accessible on desktop & mobile) */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/[0.08] bg-[#060911]/55 px-4 py-2.5 font-mono text-xs">
        <div className="flex items-center gap-2.5">
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-[3px] transition-colors"
            style={{
              backgroundColor: activeCell
                ? LEVEL_COLORS[activeCell.day.level] ?? LEVEL_COLORS[0]
                : LEVEL_COLORS[3],
              boxShadow: activeCell
                ? LEVEL_GLOWS[activeCell.day.level]
                : LEVEL_GLOWS[3],
            }}
          />
          {activeCell ? (
            <span className="text-[#F1F5F9]">
              <strong className="text-[#22D3EE]">{activeCell.day.count}</strong>{" "}
              <span className="text-[#94A3B8]">
                {t.heatmap.commitsOn} {formatIsoDate(activeCell.day.date)}
              </span>
            </span>
          ) : (
            <span className="text-[#94A3B8]">{t.heatmap.hoverPrompt}</span>
          )}
        </div>
        <span className="text-[10px] uppercase tracking-[0.2em] text-[#64748B]">
          {lang === "my" ? "ပြီးခဲ့သည့် ၁၂ လ" : "Last 12 Months"}
        </span>
      </div>

      {/* Heatmap Canvas with Clean Horizontal Scroll on Mobile */}
      {contributions ? (
        <div className="relative">
          <div className="overflow-x-auto pb-3">
            <style>{`
              @keyframes aurora-hm-in {
                from { opacity: 0; transform: scale(0.35); }
                to { opacity: 1; transform: scale(1); }
              }
              .aurora-hm-cell {
                transform-box: fill-box;
                transform-origin: center;
                transition: transform 0.16s ease, stroke 0.16s ease, filter 0.16s ease;
                cursor: pointer;
                outline: none;
              }
              .aurora-hm-cell-animate {
                animation: aurora-hm-in 0.45s cubic-bezier(0.22, 1, 0.36, 1) backwards;
              }
              .aurora-hm-cell:hover,
              .aurora-hm-cell:focus-visible {
                transform: scale(1.38);
                stroke: #F1F5F9;
                stroke-width: 1.25;
                filter: drop-shadow(0 0 6px rgba(34, 211, 238, 0.85));
              }
            `}</style>

            <div className="relative min-w-[740px]">
              {/* Floating Tooltip */}
              <AnimatePresence>
                {activeCell && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.96 }}
                    transition={{ duration: 0.14 }}
                    style={{
                      left: `${Math.min(Math.max(activeCell.xPercent, 10), 90)}%`,
                      top: `${Math.max(activeCell.yPercent - 12, 0)}%`,
                    }}
                    className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-xl border border-[#22D3EE]/35 bg-[#060911]/95 px-3 py-1.5 font-mono text-[11px] text-[#F1F5F9] shadow-[0_10px_30px_rgba(0,0,0,0.65)] backdrop-blur-xl"
                  >
                    <span className="font-semibold text-[#22D3EE]">
                      {activeCell.day.count} {t.heatmap.commitsSuffix}
                    </span>
                    <span className="mx-1.5 text-[#64748B]">·</span>
                    <span className="text-[#94A3B8]">
                      {formatIsoDate(activeCell.day.date)}
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

              <svg
                viewBox={`0 0 ${width} ${height}`}
                className="h-auto w-full select-none"
                role="img"
                aria-label="GitHub contribution heatmap for Xennus352"
                onMouseLeave={() => setActiveCell(null)}
              >
                <defs>
                  <filter
                    id="aurora-cell-glow"
                    x="-40%"
                    y="-40%"
                    width="180%"
                    height="180%"
                  >
                    <feGaussianBlur stdDeviation="1.8" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Month Labels */}
                {monthLabels.map((m) => (
                  <text
                    key={`${m.label}-${m.weekIndex}`}
                    x={LEFT_PAD + m.weekIndex * STEP}
                    y={12}
                    fill="#64748B"
                    fontSize="9.5"
                    fontFamily="var(--font-mono), ui-monospace, monospace"
                  >
                    {m.label}
                  </text>
                ))}

                {/* Weekday Labels */}
                {[
                  { row: 1, label: "Mon" },
                  { row: 3, label: "Wed" },
                  { row: 5, label: "Fri" },
                ].map((wd) => (
                  <text
                    key={wd.label}
                    x={0}
                    y={TOP_PAD + wd.row * STEP + 10}
                    fill="#64748B"
                    fontSize="9"
                    fontFamily="var(--font-mono), ui-monospace, monospace"
                  >
                    {wd.label}
                  </text>
                ))}

                {/* Contribution Cells */}
                {weeks.map((week, w) =>
                  week.map((day, d) => {
                    const cx = LEFT_PAD + w * STEP;
                    const cy = TOP_PAD + d * STEP;
                    const xPercent = ((cx + CELL / 2) / width) * 100;
                    const yPercent = (cy / height) * 100;
                    const fill = LEVEL_COLORS[day.level] ?? LEVEL_COLORS[0];

                    return (
                      <rect
                        key={day.date}
                        tabIndex={0}
                        aria-label={`${day.count} ${t.heatmap.commitsOn} ${formatIsoDate(day.date)}`}
                        className={`aurora-hm-cell ${
                          isInView ? "aurora-hm-cell-animate" : "opacity-0"
                        }`}
                        style={{
                          animationDelay: isInView
                            ? `${Math.min((w * 7 + d) * 3, 950)}ms`
                            : undefined,
                        }}
                        x={cx}
                        y={cy}
                        width={CELL}
                        height={CELL}
                        rx={3.5}
                        fill={fill}
                        stroke={
                          day.level === 0
                            ? "rgba(148, 163, 184, 0.12)"
                            : "rgba(255, 255, 255, 0.08)"
                        }
                        strokeWidth={0.75}
                        filter={
                          day.level === 4 ? "url(#aurora-cell-glow)" : undefined
                        }
                        onMouseEnter={() =>
                          setActiveCell({ day, xPercent, yPercent })
                        }
                        onFocus={() =>
                          setActiveCell({ day, xPercent, yPercent })
                        }
                        onBlur={() => setActiveCell(null)}
                      >
                        <title>{`${day.count} ${t.heatmap.commitsOn} ${formatIsoDate(day.date)}`}</title>
                      </rect>
                    );
                  })
                )}
              </svg>
            </div>
          </div>

          {/* Mobile scroll cue */}
          <p className="mt-1 text-right font-mono text-[10px] text-[#64748B] md:hidden">
            {lang === "my"
              ? "တစ်နှစ်စာကြည့်ရန် ဘေးသို့ဆွဲပါ →"
              : "Swipe horizontally to explore full year →"}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto pb-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://ghchart.rshah.org/22D3EE/Xennus352"
            alt="Xennus352's GitHub contribution chart"
            className="mx-auto h-auto w-full min-w-[640px] max-w-4xl rounded-xl opacity-90"
          />
        </div>
      )}

      {/* Legend */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#64748B]">
          {lang === "my"
            ? "Obsidian Aurora စကေး · တိုက်ရိုက် GitHub ဒေတာ"
            : "Obsidian Aurora Scale · Live GitHub Data"}
        </span>
        <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#64748B]">
          <span className="mr-1">{t.heatmap.less}</span>
          {LEVEL_COLORS.map((color, i) => (
            <span
              key={i}
              className="h-3 w-3 rounded-[4px] border border-white/10"
              style={{
                backgroundColor: color,
                boxShadow: LEVEL_GLOWS[i],
              }}
            />
          ))}
          <span className="ml-1">{t.heatmap.more}</span>
        </div>
      </div>
    </div>
  );
}

export default function GitHubHeatmap() {
  const { t, lang } = useLanguage();
  const [contributions, setContributions] = useState<Contribution[] | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    getContributions().then((data) => {
      if (mounted) {
        setContributions(data);
        setIsLoading(false);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <section id="activity" className="relative py-24 md:py-36 overflow-x-clip">
      {/* Ambient Obsidian Aurora Background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          animate={{
            scale: [1, 1.05, 1],
            x: [0, 12, -8, 0],
            y: [0, -8, 10, 0],
          }}
          transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
          className="absolute left-1/2 top-0 h-[440px] w-[760px] -translate-x-1/2 rounded-full blur-[130px] opacity-20"
          style={{
            background:
              "radial-gradient(circle at 50% 45%, #34D399 0%, rgba(34, 211, 238, 0.4) 55%, transparent 75%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              "linear-gradient(rgba(148, 163, 184, 0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(148, 163, 184, 0.04) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          index="04"
          kicker={t.heatmap.kicker}
          title={t.heatmap.title}
          description={t.heatmap.description}
        />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease: EASE }}
          className="relative overflow-hidden rounded-3xl border border-white/10 bg-[rgba(15,23,42,0.65)] p-5 backdrop-blur-xl transition-colors duration-300 hover:border-[#22D3EE]/30 sm:p-7 md:p-10"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#34D399]/40 to-transparent"
          />

          {isLoading ? (
            <div className="flex h-64 flex-col items-center justify-center gap-3">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="h-8 w-8 rounded-full border-2 border-[#22D3EE] border-t-transparent"
              />
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#64748B]">
                {lang === "my"
                  ? "GitHub လှုပ်ရှားမှုများ ရယူနေပါသည်…"
                  : "Loading GitHub activity…"}
              </span>
            </div>
          ) : (
            <HeatmapContent contributions={contributions} />
          )}
        </motion.div>
      </div>
    </section>
  );
}
