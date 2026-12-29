"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import SectionHeading from "./SectionHeading";
import { useLanguage } from "@/lib/i18n";

type CraftTabKey = "frontend" | "motion" | "fullstack";

const TAB_META: Record<
  CraftTabKey,
  {
    tag: string;
    accent: string;
    accentBg: string;
    accentBorder: string;
    tools: string[];
  }
> = {
  frontend: {
    tag: "01 / UI & Systems",
    accent: "#22D3EE",
    accentBg: "rgba(34, 211, 238, 0.1)",
    accentBorder: "rgba(34, 211, 238, 0.3)",
    tools: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS", "React Native"],
  },
  motion: {
    tag: "02 / Spatial & Kinetic",
    accent: "#A78BFA",
    accentBg: "rgba(167, 139, 250, 0.1)",
    accentBorder: "rgba(167, 139, 250, 0.3)",
    tools: ["Framer Motion", "Three.js", "R3F", "GSAP", "WebGL"],
  },
  fullstack: {
    tag: "03 / Systems & AI",
    accent: "#34D399",
    accentBg: "rgba(52, 211, 153, 0.1)",
    accentBorder: "rgba(52, 211, 153, 0.3)",
    tools: ["Node.js", "PostgreSQL", "Supabase", "Docker", "Telegram API", "Python"],
  },
};

const TAB_KEYS: CraftTabKey[] = ["frontend", "motion", "fullstack"];

const STACK = [
  "Next.js",
  "React",
  "React Native",
  "TypeScript",
  "Three.js",
  "PostgreSQL",
  "Supabase",
  "Docker",
  "Node.js",
  "Python",
  "Tailwind CSS",
  "GSAP",
  "Git",
];

const EASE = [0.22, 1, 0.36, 1] as const;

export default function About() {
  const { lang, t } = useLanguage();
  const isMyanmar = lang === "my";
  const [activeTabKey, setActiveTabKey] = useState<CraftTabKey>("frontend");

  const activeMeta = TAB_META[activeTabKey];
  const activeCopy = t.about.tabs[activeTabKey];

  const stats = [
    {
      id: "years",
      value: "4+",
      label: t.about.stats.yearsLabel,
      accent: "from-[#22D3EE] to-[#34D399]",
    },
    {
      id: "projects",
      value: "20+",
      label: t.about.stats.projectsLabel,
      accent: "from-[#34D399] to-[#A78BFA]",
    },
    {
      id: "award",
      value: t.about.stats.awardValue,
      label: t.about.stats.awardLabel,
      accent: "from-[#A78BFA] to-[#FB7185]",
    },
  ];

  const focusAreas = isMyanmar
    ? [
        "Full-Stack ဖွံ့ဖြိုးရေး",
        "3D & Interactive Web",
        "Multi-Channel စနစ်များ",
        "Mobile (React Native)",
        "AI & Automation",
        "Product Engineering",
      ]
    : [
        "Full-Stack Development",
        "3D & Interactive Web",
        "Multi-Channel Systems",
        "Mobile (React Native)",
        "AI & Automation",
        "Product Engineering",
      ];

  return (
    <section id="about" className="relative py-24 md:py-36">
      {/* Ambient Obsidian Aurora Background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          animate={{
            scale: [1, 1.07, 1],
            x: [0, 18, -12, 0],
            y: [0, -14, 16, 0],
          }}
          transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -right-32 top-16 h-[420px] w-[520px] rounded-full opacity-25 blur-[120px]"
          style={{
            background:
              "radial-gradient(circle at 30% 30%, #A78BFA 0%, rgba(34, 211, 238, 0.35) 55%, transparent 75%)",
          }}
        />
        <motion.div
          animate={{
            scale: [1, 1.05, 1],
            x: [0, -14, 10, 0],
            y: [0, 12, -14, 0],
          }}
          transition={{
            duration: 19,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2.5,
          }}
          className="absolute -left-24 bottom-16 h-[360px] w-[420px] rounded-full opacity-20 blur-[110px]"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, #34D399 0%, rgba(34, 211, 238, 0.25) 60%, transparent 75%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "linear-gradient(rgba(148, 163, 184, 0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(148, 163, 184, 0.04) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6">
        <SectionHeading
          index="01"
          kicker={t.about.kicker}
          title={t.about.title}
          description={t.about.description}
          align="left"
        />

        {/* Asymmetrical Editorial Grid */}
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Column */}
          <div className="space-y-8 lg:col-span-7">
            {/* Editorial Narrative */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.7, ease: EASE }}
              className="space-y-5"
            >
              <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-[#0D1322]/80 px-3.5 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-xl">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#34D399] opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#34D399]" />
                </span>
                <span
                  className={`font-mono text-[11px] text-[#94A3B8] ${
                    isMyanmar ? "tracking-wide" : "uppercase tracking-[0.2em]"
                  }`}
                >
                  {isMyanmar
                    ? "ရန်ကုန်၊ မြန်မာ · UCSTGO"
                    : "Yangon, Myanmar · UCSTGO"}
                </span>
              </div>

              <p
                className={`text-base text-[#94A3B8] md:text-lg ${
                  isMyanmar ? "leading-[1.9]" : "leading-relaxed"
                }`}
              >
                {t.about.bio1}
              </p>

              <p
                className={`text-base text-[#94A3B8] md:text-lg ${
                  isMyanmar ? "leading-[1.9]" : "leading-relaxed"
                }`}
              >
                {t.about.bio2}
              </p>

              <motion.blockquote
                initial={{ opacity: 0, x: -14 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.65, delay: 0.12, ease: EASE }}
                className="relative overflow-hidden rounded-2xl border border-white/15 bg-[rgba(15,23,42,0.65)] p-5 pl-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-xl"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-[#22D3EE] via-[#34D399] to-[#A78BFA]"
                />
                <p
                  className={`font-display text-lg font-bold tracking-tight text-[#F1F5F9] md:text-2xl ${
                    isMyanmar ? "leading-relaxed" : "leading-snug"
                  }`}
                >
                  &ldquo;{t.about.quote}&rdquo;
                </p>
                <p className="mt-2.5 font-mono text-[11px] text-[#94A3B8]">
                  — {t.about.quoteBy}
                </p>
              </motion.blockquote>
            </motion.div>

            {/* Interactive Craft / Focus Tabs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
              className="rounded-3xl border border-white/15 bg-[rgba(15,23,42,0.65)] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-xl md:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <span
                  className={`font-mono text-[10px] text-[#64748B] ${
                    isMyanmar ? "tracking-wide" : "uppercase tracking-[0.28em]"
                  }`}
                >
                  {isMyanmar ? "အဓိက ကျွမ်းကျင်မှုများ" : "Core Disciplines"}
                </span>
                <div
                  role="tablist"
                  aria-label="Craft disciplines"
                  className="flex flex-wrap gap-1.5"
                >
                  {TAB_KEYS.map((key) => {
                    const isActive = key === activeTabKey;
                    const tabLabel = t.about.tabs[key].label;
                    return (
                      <button
                        key={key}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setActiveTabKey(key)}
                        className={`relative rounded-full px-3.5 py-1.5 font-mono text-[11px] transition-colors ${
                          isActive
                            ? "text-[#F1F5F9]"
                            : "text-[#94A3B8] hover:text-[#F1F5F9]"
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="about-craft-tab-pill"
                            transition={{
                              type: "spring",
                              stiffness: 420,
                              damping: 32,
                            }}
                            className="absolute inset-0 rounded-full border border-white/20 bg-white/[0.09] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
                          />
                        )}
                        <span className="relative z-10">{tabLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 min-h-[205px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${activeTabKey}-${lang}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.28, ease: EASE }}
                    className="space-y-4"
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className="rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.2em]"
                        style={{
                          color: activeMeta.accent,
                          backgroundColor: activeMeta.accentBg,
                          border: `1px solid ${activeMeta.accentBorder}`,
                        }}
                      >
                        {activeMeta.tag}
                      </span>
                    </div>

                    <h3 className="font-display text-xl font-bold text-[#F1F5F9] md:text-2xl">
                      {activeCopy.headline}
                    </h3>

                    <p
                      className={`text-sm text-[#94A3B8] md:text-[15px] ${
                        isMyanmar ? "leading-[1.85]" : "leading-relaxed"
                      }`}
                    >
                      {activeCopy.body}
                    </p>

                    <div className="grid gap-2 pt-1 sm:grid-cols-2">
                      {activeCopy.highlights.map((item) => (
                        <div
                          key={item}
                          className="flex items-start gap-2 rounded-xl border border-white/[0.08] bg-[#060911]/55 px-3 py-2.5 text-xs text-[#94A3B8]"
                        >
                          <span
                            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{
                              backgroundColor: activeMeta.accent,
                              boxShadow: `0 0 8px ${activeMeta.accent}`,
                            }}
                          />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {activeMeta.tools.map((tool) => (
                        <span
                          key={tool}
                          className="rounded-md border border-white/10 bg-[#0D1322]/90 px-2.5 py-1 font-mono text-[11px] text-[#F1F5F9]/90"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>

            {/* Animated Experience / Craft Stats */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              {stats.map((stat, i) => (
                <motion.div
                  key={stat.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{
                    duration: 0.55,
                    delay: i * 0.08,
                    ease: EASE,
                  }}
                  whileHover={{ y: -3 }}
                  className="group relative overflow-hidden rounded-2xl border border-white/15 bg-[#0D1322]/75 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl transition-colors hover:border-white/25"
                >
                  <div
                    className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${stat.accent} opacity-70 transition-opacity group-hover:opacity-100`}
                  />
                  <p
                    className={`bg-gradient-to-r font-display text-2xl font-bold ${stat.accent} bg-clip-text text-transparent md:text-3xl`}
                  >
                    {stat.value}
                  </p>
                  <p
                    className={`mt-2 font-mono text-[11px] text-[#F1F5F9]/90 ${
                      isMyanmar ? "tracking-wide" : "uppercase tracking-[0.18em]"
                    }`}
                  >
                    {stat.label}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Right Studio Dossier Sidebar */}
          <motion.aside
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, delay: 0.12, ease: EASE }}
            className="space-y-5 lg:col-span-5"
          >
            {/* Journey & Milestones Timeline Card */}
            <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-[rgba(15,23,42,0.68)] p-6 shadow-[0_16px_42px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-xl transition-colors duration-300 hover:border-[#22D3EE]/35">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full opacity-20 blur-3xl"
                style={{
                  background:
                    "radial-gradient(circle, #22D3EE 0%, transparent 70%)",
                }}
              />
              <div className="flex items-center justify-between gap-2">
                <p
                  className={`font-mono text-[11px] text-[#F1F5F9] ${
                    isMyanmar ? "tracking-wide" : "uppercase tracking-[0.26em]"
                  }`}
                >
                  {t.about.experienceTitle}
                </p>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#34D399]/30 bg-[#34D399]/10 px-2.5 py-0.5 font-mono text-[10px] text-[#34D399]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#34D399] shadow-[0_0_8px_#34D399]" />
                  UCSTGO · Studio
                </span>
              </div>

              {/* Vertical Glowing Timeline */}
              <div className="relative mt-6 space-y-6 pl-6">
                {/* Luminous gradient spine */}
                <span
                  aria-hidden="true"
                  className="absolute bottom-2 left-[7px] top-2 w-px bg-gradient-to-b from-[#22D3EE] via-[#34D399] to-[#A78BFA]/30"
                />

                {t.about.experiences.map((exp, idx) => {
                  const nodeColor = idx === 0 ? "#22D3EE" : "#A78BFA";
                  return (
                    <motion.div
                      key={`${exp.role}-${idx}`}
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{
                        duration: 0.5,
                        delay: 0.1 + idx * 0.12,
                        ease: EASE,
                      }}
                      className="relative"
                    >
                      {/* Glowing timeline node */}
                      <span
                        aria-hidden="true"
                        className="absolute -left-[22px] top-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-full border border-white/25 bg-[#060911]"
                      >
                        <motion.span
                          animate={{
                            scale: [1, 1.35, 1],
                            opacity: [0.8, 1, 0.8],
                          }}
                          transition={{
                            duration: 2.6,
                            repeat: Infinity,
                            delay: idx * 0.5,
                          }}
                          className="h-2 w-2 rounded-full"
                          style={{
                            backgroundColor: nodeColor,
                            boxShadow: `0 0 12px ${nodeColor}`,
                          }}
                        />
                      </span>

                      <div className="rounded-2xl border border-white/[0.08] bg-[#060911]/55 p-4 transition-colors duration-300 hover:border-white/20">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="font-display text-sm font-bold text-[#F1F5F9] sm:text-[15px]">
                            {exp.role}
                          </h4>
                          <span
                            className="rounded-full border px-2.5 py-0.5 font-mono text-[10px]"
                            style={{
                              color: nodeColor,
                              borderColor: `${nodeColor}44`,
                              backgroundColor: `${nodeColor}14`,
                            }}
                          >
                            {exp.period}
                          </span>
                        </div>
                        <p className="mt-1 font-mono text-[11px] text-[#94A3B8]">
                          {exp.org}
                        </p>
                        <p
                          className={`mt-2.5 text-xs text-[#94A3B8] ${
                            isMyanmar ? "leading-[1.8]" : "leading-relaxed"
                          }`}
                        >
                          {exp.detail}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Focus Areas Card */}
            <div className="rounded-3xl border border-white/15 bg-[rgba(15,23,42,0.65)] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl transition-colors duration-300 hover:border-[#22D3EE]/30">
              <div className="flex items-center justify-between">
                <p
                  className={`font-mono text-[10px] text-[#64748B] ${
                    isMyanmar ? "tracking-wide" : "uppercase tracking-[0.3em]"
                  }`}
                >
                  {isMyanmar ? "အဓိက အာရုံစိုက်နယ်ပယ်များ" : "Focus areas"}
                </p>
                <span className="font-mono text-[10px] text-[#22D3EE]/80">
                  {isMyanmar ? "နယ်ပယ် ၆ ခု" : "06 domains"}
                </span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {focusAreas.map((f, i) => (
                  <motion.span
                    key={f}
                    initial={{ opacity: 0, scale: 0.9, y: 6 }}
                    whileInView={{ opacity: 1, scale: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 0.4,
                      delay: i * 0.04,
                      ease: EASE,
                    }}
                    whileHover={{ scale: 1.04, y: -2 }}
                    className="cursor-default rounded-full border border-white/10 bg-[#0D1322]/90 px-3 py-1.5 font-mono text-[11px] text-[#94A3B8] transition-colors duration-200 hover:border-[#22D3EE]/40 hover:text-[#22D3EE]"
                  >
                    {f}
                  </motion.span>
                ))}
              </div>
            </div>

            {/* Tools Stack Card */}
            <div className="rounded-3xl border border-white/15 bg-[rgba(15,23,42,0.65)] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl transition-colors duration-300 hover:border-[#A78BFA]/30">
              <div className="flex items-center justify-between">
                <p
                  className={`font-mono text-[10px] text-[#64748B] ${
                    isMyanmar ? "tracking-wide" : "uppercase tracking-[0.3em]"
                  }`}
                >
                  {isMyanmar ? "နေ့စဉ်အသုံးပြုသည့် ကိရိယာများ" : "Tools I reach for"}
                </p>
                <span className="font-mono text-[10px] text-[#A78BFA]/80">
                  {isMyanmar ? "နေ့စဉ်သုံး" : "Daily driver"}
                </span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {STACK.map((s, i) => (
                  <motion.span
                    key={s}
                    initial={{ opacity: 0, scale: 0.9, y: 6 }}
                    whileInView={{ opacity: 1, scale: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 0.35,
                      delay: i * 0.03,
                      ease: EASE,
                    }}
                    whileHover={{ scale: 1.05, y: -2 }}
                    className="cursor-default rounded-full border border-[#A78BFA]/25 bg-[#A78BFA]/10 px-3 py-1.5 font-mono text-[11px] text-[#E2E8F0] transition-colors duration-200 hover:border-[#A78BFA]/60 hover:bg-[#A78BFA]/20 hover:text-white"
                  >
                    {s}
                  </motion.span>
                ))}
              </div>
            </div>
          </motion.aside>
        </div>
      </div>
    </section>
  );
}
