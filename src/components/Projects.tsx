"use client";

import { useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import SectionHeading from "./SectionHeading";
import { formatDate, langColor, type Profile, type Repo } from "@/lib/github";
import { useLanguage } from "@/lib/i18n";

type Props = {
  repos: Repo[];
  profile: Profile | null;
};

type SortMode = "recent" | "stars";

type ExtendedRepo = Repo & {
  homepage?: string | null;
  forks_count?: number;
};

const ALL_LANG_KEY = "__ALL__";

/** Match flagship repositories to real portfolio cover screenshots */
function getFlagshipImage(repoName: string): string | null {
  const lower = repoName.toLowerCase();
  if (lower.includes("connected")) return "/images/portfolio/connectEd.jpg";
  if (lower.includes("waste2wealth")) return "/images/portfolio/waste2wealth.jpg";
  if (lower.includes("commerce") || lower.includes("ecommerce")) {
    return "/images/portfolio/commerce.png";
  }
  return null;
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

/** Deterministic string hash for hydration-safe generative card art */
function hashString(str: string): number {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

const ART_PALETTES = [
  {
    primary: "#22D3EE",
    secondary: "#34D399",
    tertiary: "#A78BFA",
  },
  {
    primary: "#A78BFA",
    secondary: "#22D3EE",
    tertiary: "#FB7185",
  },
  {
    primary: "#34D399",
    secondary: "#22D3EE",
    tertiary: "#A78BFA",
  },
  {
    primary: "#FB7185",
    secondary: "#A78BFA",
    tertiary: "#22D3EE",
  },
] as const;

export default function Projects({ repos, profile }: Props) {
  const { t, lang } = useLanguage();
  const [selectedLang, setSelectedLang] = useState<string>(ALL_LANG_KEY);
  const [sortMode, setSortMode] = useState<SortMode>("recent");
  const [showAll, setShowAll] = useState(false);

  const sortedRepos = useMemo(() => {
    const list = [...repos];
    return list.sort(sortMode === "stars" ? byStarsDesc : byPushedDesc);
  }, [repos, sortMode]);

  const totalStars = useMemo(
    () => repos.reduce((sum, r) => sum + r.stargazers_count, 0),
    [repos]
  );

  const languageCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of repos) {
      if (r.language) {
        counts.set(r.language, (counts.get(r.language) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [repos]);

  const filters = useMemo(
    () => [
      { key: ALL_LANG_KEY, label: t.projects.all, count: repos.length },
      ...languageCounts.map(([language, count]) => ({
        key: language,
        label: language,
        count,
      })),
    ],
    [repos.length, languageCounts, t.projects.all]
  );

  const filteredRepos = useMemo(() => {
    if (selectedLang === ALL_LANG_KEY) return sortedRepos;
    return sortedRepos.filter((r) => r.language === selectedLang);
  }, [sortedRepos, selectedLang]);

  const visibleRepos = showAll ? filteredRepos : filteredRepos.slice(0, 6);
  const hasMore = filteredRepos.length > 6;

  const login = profile?.login ?? "Xennus352";
  const profileUrl = profile?.html_url ?? "https://github.com/Xennus352";
  const latestPush = sortedRepos[0]?.pushed_at
    ? formatDate(sortedRepos[0].pushed_at)
    : lang === "my"
    ? "မကြာသေးမီက"
    : "recently";

  return (
    <section
      id="projects"
      className="relative py-24 md:py-36 overflow-x-clip"
    >
      {/* Ambient Obsidian Aurora background */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute -top-32 left-1/4 h-[460px] w-[460px] rounded-full bg-[#22D3EE]/[0.07] blur-[120px]" />
        <div className="absolute bottom-0 right-1/5 h-[420px] w-[420px] rounded-full bg-[#A78BFA]/[0.08] blur-[120px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[340px] w-[340px] rounded-full bg-[#34D399]/[0.05] blur-[110px]" />
        <div
          className="absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage:
              "radial-gradient(rgba(148, 163, 184, 0.25) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          index="03"
          kicker={t.projects.kicker}
          title={t.projects.title}
          description={t.projects.description}
        />

        {/* Live GitHub Profile Summary Bar */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mb-10 overflow-hidden rounded-2xl border border-white/10 bg-[#0D1322]/75 p-4 sm:p-5 backdrop-blur-xl shadow-[0_12px_40px_-16px_rgba(0,0,0,0.65)]"
        >
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            {/* Identity */}
            <div className="flex items-center gap-4 min-w-0">
              <div className="relative shrink-0">
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={`${login} GitHub avatar`}
                    width={48}
                    height={48}
                    className="h-12 w-12 rounded-full object-cover ring-2 ring-[#22D3EE]/40"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#22D3EE]/25 to-[#A78BFA]/25 ring-2 ring-[#22D3EE]/40 font-display text-lg font-bold text-[#F1F5F9]">
                    {login.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <span
                  className="absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5"
                  aria-hidden="true"
                >
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#34D399] opacity-60" />
                  <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-[#0D1322] bg-[#34D399]" />
                </span>
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="truncate font-display text-base font-bold tracking-tight text-[#F1F5F9]">
                    @{login}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#34D399]/25 bg-[#34D399]/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#34D399]">
                    {t.projects.liveSync}
                  </span>
                </div>
                <p className="mt-0.5 font-mono text-xs text-[#64748B]">
                  {t.projects.lastPush} ·{" "}
                  <span className="text-[#94A3B8]">{latestPush}</span>
                </p>
              </div>
            </div>

            {/* Live Stats + Profile Link */}
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <StatPill
                label={t.projects.repos}
                value={profile?.public_repos ?? repos.length}
                accent="text-[#22D3EE]"
              />
              <StatPill
                label={t.projects.stars}
                value={totalStars}
                accent="text-[#34D399]"
              />
              {profile && (
                <StatPill
                  label={t.projects.followers}
                  value={profile.followers}
                  accent="text-[#A78BFA]"
                />
              )}

              <a
                href={profileUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="group inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 font-mono text-xs uppercase tracking-[0.16em] text-[#F1F5F9] transition-all duration-300 hover:border-[#22D3EE]/60 hover:bg-[#22D3EE]/10 hover:text-[#22D3EE]"
              >
                <GitHubIcon className="h-3.5 w-3.5" />
                <span>{t.projects.profile}</span>
                <span className="transition-transform duration-300 group-hover:translate-x-0.5">
                  ↗
                </span>
              </a>
            </div>
          </div>
        </motion.div>

        {repos.length === 0 ? (
          <EmptyState profileUrl={profileUrl} />
        ) : (
          <>
            {/* Filter Pills & Sort Controls */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="mb-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between"
            >
              {/* Language Filter Pills with layoutId */}
              <div
                className="flex flex-wrap items-center gap-2"
                role="tablist"
                aria-label="Filter projects by language"
              >
                {filters.map((f) => {
                  const isActive = selectedLang === f.key;
                  return (
                    <button
                      key={f.key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        setSelectedLang(f.key);
                        setShowAll(false);
                      }}
                      className={`relative inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono text-xs transition-colors duration-200 cursor-pointer ${
                        isActive
                          ? "text-[#060911] font-semibold"
                          : "border border-white/10 bg-[#0D1322]/70 text-[#94A3B8] hover:border-white/25 hover:text-[#F1F5F9]"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="projects-active-filter"
                          transition={{
                            type: "spring",
                            stiffness: 420,
                            damping: 32,
                          }}
                          className="absolute inset-0 rounded-full bg-gradient-to-r from-[#22D3EE] via-[#34D399] to-[#A78BFA] shadow-[0_0_24px_-4px_rgba(34,211,238,0.55)]"
                        />
                      )}
                      <span className="relative z-10 flex items-center gap-2">
                        {f.key !== ALL_LANG_KEY && (
                          <span
                            className="h-2 w-2 rounded-full shrink-0"
                            style={{
                              backgroundColor: isActive
                                ? "#060911"
                                : langColor(f.key),
                            }}
                          />
                        )}
                        <span>{f.label}</span>
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none ${
                            isActive
                              ? "bg-[#060911]/15 text-[#060911]"
                              : "bg-white/[0.06] text-[#64748B]"
                          }`}
                        >
                          {f.count}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Sort Toggle */}
              <div className="inline-flex shrink-0 self-start rounded-full border border-white/10 bg-[#0D1322]/75 p-1 backdrop-blur-md">
                {(
                  [
                    { id: "recent", label: t.projects.recent },
                    { id: "stars", label: t.projects.topStars },
                  ] as const
                ).map((mode) => {
                  const active = sortMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setSortMode(mode.id)}
                      className={`relative whitespace-nowrap rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                        active
                          ? "text-[#F1F5F9]"
                          : "text-[#64748B] hover:text-[#94A3B8]"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="projects-sort-pill"
                          transition={{
                            type: "spring",
                            stiffness: 420,
                            damping: 32,
                          }}
                          className="absolute inset-0 rounded-full border border-white/15 bg-white/10"
                        />
                      )}
                      <span className="relative z-10">{mode.label}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>

            {/* Projects Grid */}
            <motion.div
              layout
              className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
            >
              <AnimatePresence mode="popLayout">
                {visibleRepos.map((repo, index) => (
                  <ProjectCard
                    key={repo.id}
                    repo={repo as ExtendedRepo}
                    index={index}
                  />
                ))}
              </AnimatePresence>
            </motion.div>

            {/* Show More / Browse All Footer */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5 }}
              className="mt-12 flex flex-wrap items-center justify-center gap-4"
            >
              {hasMore && (
                <button
                  type="button"
                  onClick={() => setShowAll((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-full border border-[#22D3EE]/35 bg-[#22D3EE]/10 px-6 py-3 font-mono text-xs uppercase tracking-[0.18em] text-[#22D3EE] transition-all duration-300 hover:border-[#22D3EE] hover:bg-[#22D3EE]/20 cursor-pointer"
                >
                  <span>
                    {showAll ? t.projects.showLess : t.projects.showMore}
                  </span>
                  {!showAll && (
                    <span className="rounded-full bg-[#22D3EE]/20 px-2 py-0.5 text-[10px]">
                      {filteredRepos.length}
                    </span>
                  )}
                </button>
              )}

              <a
                href={profileUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="group inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-[#0D1322]/80 px-6 py-3 font-mono text-xs uppercase tracking-[0.18em] text-[#94A3B8] backdrop-blur-md transition-all duration-300 hover:border-[#A78BFA]/50 hover:bg-[#A78BFA]/10 hover:text-[#F1F5F9]"
              >
                <GitHubIcon className="h-3.5 w-3.5 text-[#F1F5F9]" />
                <span>
                  GitHub · {t.projects.profile}
                </span>
                <span className="transition-transform duration-300 group-hover:translate-x-1 text-[#22D3EE]">
                  →
                </span>
              </a>
            </motion.div>
          </>
        )}
      </div>
    </section>
  );
}

function StatPill({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent: string;
}) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2">
      <span className={`font-display text-base font-bold ${accent}`}>
        {value}
      </span>
      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#64748B]">
        {label}
      </span>
    </div>
  );
}

function EmptyState({ profileUrl }: { profileUrl: string }) {
  const { t } = useLanguage();
  return (
    <div className="rounded-3xl border border-white/10 bg-[#0D1322]/75 p-10 sm:p-14 text-center backdrop-blur-xl">
      <p className="font-mono text-xs uppercase tracking-[0.28em] text-[#22D3EE]">
        {t.projects.emptyTitle}
      </p>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#94A3B8]">
        {t.projects.emptyDesc}
      </p>
      <a
        href={profileUrl}
        target="_blank"
        rel="noreferrer noopener"
        className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#22D3EE]/40 bg-[#22D3EE]/10 px-6 py-3 font-mono text-xs uppercase tracking-[0.2em] text-[#22D3EE] transition-all hover:bg-[#22D3EE]/20"
      >
        GitHub · {t.projects.profile} ↗
      </a>
    </div>
  );
}

function ProjectCard({
  repo,
  index,
}: {
  repo: ExtendedRepo;
  index: number;
}) {
  const { t, lang } = useLanguage();
  const cardRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  // Motion values for zero-rerender cursor spotlight & subtle 3D tilt
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, { stiffness: 260, damping: 24 });
  const rotateY = useSpring(rawRotateY, { stiffness: 260, damping: 24 });

  const spotlightBg = useMotionTemplate`radial-gradient(360px circle at ${mouseX}px ${mouseY}px, rgba(34, 211, 238, 0.14), rgba(167, 139, 250, 0.06) 45%, transparent 75%)`;

  const flagshipImage = getFlagshipImage(repo.name);
  const hash = hashString(`${repo.name}-${repo.id}`);
  const palette = ART_PALETTES[hash % ART_PALETTES.length];
  const angle = 115 + (hash % 50);
  const orbX = 20 + (hash % 60);
  const orbY = 25 + ((hash >> 3) % 50);

  const liveUrl =
    repo.homepage && repo.homepage.trim().length > 0
      ? repo.homepage.startsWith("http")
        ? repo.homepage
        : `https://${repo.homepage}`
      : null;

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    mouseX.set(x);
    mouseY.set(y);

    if (!prefersReducedMotion) {
      const px = (x / rect.width - 0.5) * 2; // -1 to 1
      const py = (y / rect.height - 0.5) * 2; // -1 to 1
      rawRotateX.set(-py * 4);
      rawRotateY.set(px * 4);
    }
  };

  const handleMouseLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  return (
    <motion.article
      ref={cardRef}
      layout
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 16, scale: 0.96 }}
      transition={{
        duration: 0.45,
        delay: Math.min(index * 0.05, 0.25),
        ease: [0.22, 1, 0.36, 1],
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        prefersReducedMotion
          ? undefined
          : {
              rotateX,
              rotateY,
              transformPerspective: 900,
              transformStyle: "preserve-3d",
            }
      }
      className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#0D1322]/75 backdrop-blur-xl transition-[border-color,box-shadow] duration-300 hover:border-[#22D3EE]/40 hover:shadow-[0_24px_60px_-20px_rgba(34,211,238,0.22)]"
    >
      {/* Cursor-tracking spotlight overlay */}
      <motion.div
        className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: spotlightBg }}
        aria-hidden="true"
      />

      {/* Flagship Real Screenshot OR Generative Gradient Art Header */}
      <div
        className="relative h-40 w-full overflow-hidden border-b border-white/10"
        style={
          flagshipImage
            ? undefined
            : {
                background: `linear-gradient(${angle}deg, #090E1A 0%, #0F172A 55%, #090E1A 100%)`,
              }
        }
      >
        {flagshipImage ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={flagshipImage}
              alt={`${repo.name} preview`}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            />
            {/* Glossy glass gradient overlay */}
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060911]/95 via-[#060911]/40 to-[#060911]/35"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/15 via-transparent to-[#22D3EE]/10 opacity-70"
              aria-hidden="true"
            />
          </>
        ) : (
          <>
            {/* Generative aurora orbs */}
            <div
              className="absolute h-40 w-40 rounded-full blur-2xl opacity-45 transition-transform duration-700 group-hover:scale-125"
              style={{
                left: `${orbX}%`,
                top: `${orbY}%`,
                transform: "translate(-50%, -50%)",
                background: `radial-gradient(circle, ${palette.primary} 0%, transparent 70%)`,
              }}
            />
            <div
              className="absolute -right-8 -bottom-10 h-36 w-36 rounded-full blur-2xl opacity-35 transition-transform duration-700 group-hover:scale-125"
              style={{
                background: `radial-gradient(circle, ${palette.secondary} 0%, transparent 70%)`,
              }}
            />
            <div
              className="absolute -left-6 -top-8 h-28 w-28 rounded-full blur-2xl opacity-30"
              style={{
                background: `radial-gradient(circle, ${palette.tertiary} 0%, transparent 70%)`,
              }}
            />

            {/* Subtle geometric mesh overlay */}
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
              aria-hidden="true"
            >
              <defs>
                <pattern
                  id={`grid-${repo.id}`}
                  width="24"
                  height="24"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 24 0 L 0 0 0 24"
                    fill="none"
                    stroke="rgba(241,245,249,0.28)"
                    strokeWidth="0.6"
                  />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill={`url(#grid-${repo.id})`} />
            </svg>
          </>
        )}

        {/* Top badges over header */}
        <div className="relative z-10 flex h-full flex-col justify-between p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center rounded-lg border border-white/15 bg-[#060911]/70 px-2.5 py-1 font-mono text-[11px] tracking-[0.14em] text-[#F1F5F9] backdrop-blur-md">
                #{String(index + 1).padStart(2, "0")}
              </span>
              {flagshipImage && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#22D3EE]/45 bg-[#060911]/75 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#22D3EE] backdrop-blur-md shadow-[0_0_18px_-4px_rgba(34,211,238,0.65)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#34D399]" />
                  {t.projects.featuredBadge}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {repo.archived && (
                <span className="rounded-full border border-[#FB7185]/35 bg-[#FB7185]/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#FB7185]">
                  Archived
                </span>
              )}
              {repo.language && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#060911]/75 px-2.5 py-1 font-mono text-[11px] text-[#F1F5F9] backdrop-blur-md">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: langColor(repo.language) }}
                  />
                  {repo.language}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono text-[#94A3B8]">
            <span className="rounded-md bg-[#060911]/65 px-2 py-0.5 backdrop-blur-sm">
              {t.projects.lastPush} · {formatDate(repo.pushed_at)}
            </span>
            <div className="flex items-center gap-2.5 rounded-md bg-[#060911]/65 px-2.5 py-0.5 backdrop-blur-sm">
              <span
                className="inline-flex items-center gap-1 text-[#F1F5F9]"
                title={`${repo.stargazers_count} ${t.projects.stars}`}
              >
                <StarIcon className="h-3.5 w-3.5 text-[#34D399]" />
                {repo.stargazers_count}
              </span>
              <span
                className="inline-flex items-center gap-1 text-[#94A3B8]"
                title={repo.fork ? "Forked repository" : "Original source"}
              >
                <ForkIcon className="h-3.5 w-3.5 text-[#A78BFA]" />
                {typeof repo.forks_count === "number"
                  ? repo.forks_count
                  : repo.fork
                  ? "Fork"
                  : "Src"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="relative z-20 flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="font-display text-xl font-bold tracking-tight text-[#F1F5F9] transition-colors duration-300 group-hover:text-[#22D3EE] break-words">
          {repo.name}
        </h3>

        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#94A3B8]">
          {repo.description ? (
            repo.description
          ) : (
            <span className="italic text-[#64748B]">
              {lang === "my"
                ? `${repo.language ?? "ဆော့ဖ်ဝဲ"} Open-Source ပရောဂျက် — GitHub ပေါ်တွင် ကုဒ်နှင့် တည်ဆောက်ပုံကို ကြည့်ရှုနိုင်ပါသည်။`
                : `Open-source ${repo.language ?? "software"} repository — explore the codebase and architecture on GitHub.`}
            </span>
          )}
        </p>

        {/* Topic Tags */}
        {repo.topics && repo.topics.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {repo.topics.slice(0, 4).map((topic) => (
              <span
                key={topic}
                className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-[#94A3B8] transition-colors group-hover:border-[#22D3EE]/25 group-hover:text-[#F1F5F9]"
              >
                #{topic}
              </span>
            ))}
            {repo.topics.length > 4 && (
              <span className="rounded-md border border-white/10 bg-white/[0.02] px-2 py-0.5 font-mono text-[10px] text-[#64748B]">
                +{repo.topics.length - 4}
              </span>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-6 flex items-center gap-2.5 border-t border-white/10 pt-4">
          <a
            href={repo.html_url}
            target="_blank"
            rel="noreferrer noopener"
            className="group/btn inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-3.5 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F1F5F9] transition-all duration-300 hover:border-[#22D3EE]/60 hover:bg-[#22D3EE]/15 hover:text-[#22D3EE]"
          >
            <GitHubIcon className="h-3.5 w-3.5 shrink-0" />
            <span>{t.projects.sourceCode}</span>
          </a>

          {liveUrl ? (
            <a
              href={liveUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="group/demo inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#22D3EE] to-[#34D399] px-3.5 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#060911] transition-all duration-300 hover:shadow-[0_0_20px_-4px_rgba(34,211,238,0.65)] hover:brightness-110"
            >
              <span>{t.projects.liveDemo}</span>
              <span className="transition-transform duration-300 group-hover/demo:translate-x-0.5 group-hover/demo:-translate-y-0.5">
                ↗
              </span>
            </a>
          ) : (
            <a
              href={`${repo.html_url}#readme`}
              target="_blank"
              rel="noreferrer noopener"
              className="group/readme inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#A78BFA]/30 bg-[#A78BFA]/10 px-3.5 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#A78BFA] transition-all duration-300 hover:border-[#A78BFA] hover:bg-[#A78BFA]/20 hover:text-[#F1F5F9]"
            >
              <span>{t.projects.overview}</span>
              <span className="transition-transform duration-300 group-hover/readme:translate-x-0.5">
                →
              </span>
            </a>
          )}
        </div>
      </div>
    </motion.article>
  );
}

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-2.17c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.7 1.25 3.35.96.1-.75.4-1.25.72-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.24 2.76.12 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.26 5.68.41.35.78 1.05.78 2.12v3.14c0 .3.2.66.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

function StarIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2.5l2.45 5.1 5.55.66-4.1 3.88 1.05 5.5L12 14.77l-4.95 2.87 1.05-5.5-4.1-3.88 5.55-.66L12 2.5z" />
    </svg>
  );
}

function ForkIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="6" cy="6" r="2.5" />
      <circle cx="18" cy="6" r="2.5" />
      <circle cx="12" cy="18" r="2.5" />
      <path d="M6 8.5v2a3.5 3.5 0 0 0 3.5 3.5h5A3.5 3.5 0 0 0 18 10.5v-2" />
      <path d="M12 14v1.5" />
    </svg>
  );
}
