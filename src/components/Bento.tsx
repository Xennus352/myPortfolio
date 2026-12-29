"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import SectionHeading from "./SectionHeading";
import { useLanguage, type Language } from "@/lib/i18n";

const EASE = [0.22, 1, 0.36, 1] as const;

type SpotlightCardProps = {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
  borderGlowColor?: string;
  delay?: number;
};

function SpotlightCard({
  children,
  className = "",
  spotlightColor = "rgba(34, 211, 238, 0.14)",
  borderGlowColor = "rgba(34, 211, 238, 0.35)",
  delay = 0,
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <motion.div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.65, delay, ease: EASE }}
      whileHover={{ y: -4, transition: { duration: 0.28, ease: EASE } }}
      style={
        {
          "--mx": "50%",
          "--my": "50%",
          boxShadow: hovered
            ? `0 20px 50px -20px rgba(0, 0, 0, 0.7), 0 0 0 1px ${borderGlowColor}, inset 0 1px 0 rgba(255, 255, 255, 0.16)`
            : "0 12px 32px -18px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.1)",
        } as React.CSSProperties
      }
      className={`group relative overflow-hidden rounded-3xl border border-white/10 bg-[rgba(15,23,42,0.65)] backdrop-blur-xl transition-shadow duration-300 ${className}`}
    >
      {/* Cursor-tracking radial spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: hovered ? 1 : 0,
          background: `radial-gradient(380px circle at var(--mx) var(--my), ${spotlightColor}, transparent 65%)`,
        }}
      />
      {/* Top hairline sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-70"
      />
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}

const STACK_LAYERS = [
  {
    layerEn: "Frontend",
    layerMy: "Frontend",
    color: "#22D3EE",
    items: ["Next.js 16", "React 19", "TypeScript", "Tailwind v4", "React Native"],
  },
  {
    layerEn: "Backend & Data",
    layerMy: "Backend & Data",
    color: "#34D399",
    items: ["PostgreSQL", "Supabase", "Node.js", "Python", "MongoDB"],
  },
  {
    layerEn: "3D, Cloud & AI",
    layerMy: "3D, Cloud & AI",
    color: "#A78BFA",
    items: ["Three.js", "GSAP", "Docker", "Telegram API", "RAG / AI"],
  },
];

const STEP_META = [
  { step: "01", color: "#22D3EE", artifact: "architecture.fig -> spec.md" },
  { step: "02", color: "#A78BFA", artifact: "spring-physics.ts -> 60fps" },
  { step: "03", color: "#34D399", artifact: "tsc --noEmit -> 0 errors" },
  { step: "04", color: "#FB7185", artifact: "vercel deploy -> edge live" },
];

const WAVE_BARS = [34, 62, 46, 84, 58, 94, 70, 50, 88, 64, 42, 76];

function LiveClockWidget({
  clockLabel,
  clockLocation,
  clockStatus,
  lang,
}: {
  clockLabel: string;
  clockLocation: string;
  clockStatus: string;
  lang: Language;
}) {
  const isMyanmar = lang === "my";
  const [clock, setClock] = useState<{
    time: string;
    date: string;
    hourNum: number;
  } | null>(null);

  useEffect(() => {
    const formatNow = () => {
      const now = new Date();
      const timeFormatter = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Yangon",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      });
      const dateFormatter = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Yangon",
        weekday: "short",
        month: "short",
        day: "numeric",
      });
      const hourNum = Number(
        new Intl.DateTimeFormat("en-US", {
          timeZone: "Asia/Yangon",
          hour: "2-digit",
          hour12: false,
        }).format(now)
      );

      setClock({
        time: timeFormatter.format(now),
        date: dateFormatter.format(now),
        hourNum,
      });
    };

    formatNow();
    const id = window.setInterval(formatNow, 1000);
    return () => window.clearInterval(id);
  }, []);

  const getPeriodLabel = (hourNum: number) => {
    if (isMyanmar) {
      if (hourNum >= 6 && hourNum < 12) return "မနက်ခင်း ကုဒ်ရေးချိန်";
      if (hourNum >= 12 && hourNum < 18) return "တည်ဆောက်ဖြန့်ချိချိန်";
      if (hourNum >= 18 && hourNum < 23) return "ညနေခင်း ဖန်တီးချိန်";
      return "ညဉ့်နက် စမ်းသပ်ချိန်";
    }
    if (hourNum >= 6 && hourNum < 12) return "Morning coffee & code";
    if (hourNum >= 12 && hourNum < 18) return "Building & shipping";
    if (hourNum >= 18 && hourNum < 23) return "Evening craft session";
    return "Late-night tinkering";
  };

  return (
    <div className="flex h-full flex-col justify-between gap-6 p-6 md:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-2 rounded-full border border-[#34D399]/30 bg-[#34D399]/10 px-3 py-1 font-mono text-[10px] text-[#34D399] ${
            isMyanmar ? "tracking-wide" : "uppercase tracking-[0.2em]"
          }`}
        >
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#34D399] opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#34D399]" />
          </span>
          {clockStatus}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#64748B]">
          MMT
        </span>
      </div>

      <div>
        <p
          className={`font-mono text-[10px] text-[#64748B] ${
            isMyanmar ? "tracking-wide" : "uppercase tracking-[0.28em]"
          }`}
        >
          {clockLabel}
        </p>
        <p className="mt-2 font-mono text-4xl font-bold tracking-tight text-[#F1F5F9] tabular-nums sm:text-5xl">
          {clock ? clock.time : "--:--:--"}
        </p>
        <p className="mt-1.5 font-mono text-xs text-[#94A3B8]">
          {clock ? `${clock.date} · ${clockLocation}` : clockLocation}
        </p>
      </div>

      <div className="space-y-2.5 border-t border-white/10 pt-4">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="text-[#64748B]">
            {isMyanmar ? "အခြေအနေ" : "Mode"}
          </span>
          <span className="font-mono text-[#22D3EE]">
            {clock
              ? getPeriodLabel(clock.hourNum)
              : isMyanmar
                ? "စတူဒီယို အွန်လိုင်း"
                : "Studio online"}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="text-[#64748B]">
            {isMyanmar ? "အဓိက" : "Focus"}
          </span>
          <span className="font-mono text-[#F1F5F9]">Next.js · 3D · AI</span>
        </div>
      </div>
    </div>
  );
}

export default function Bento() {
  const { lang, t } = useLanguage();
  const isMyanmar = lang === "my";
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [springActive, setSpringActive] = useState(false);

  const steps = t.bento.workflowSteps;
  const safeIdx = Math.min(activeStepIdx, Math.max(0, steps.length - 1));
  const activeStep = steps[safeIdx];
  const activeStepMeta = STEP_META[safeIdx] ?? STEP_META[0];

  return (
    <section id="skills" className="relative py-24 md:py-36">
      {/* Ambient Obsidian Aurora Background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          animate={{
            scale: [1, 1.05, 1],
            x: [0, -16, 12, 0],
            y: [0, 10, -12, 0],
          }}
          transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
          className="absolute left-1/2 top-0 h-[460px] w-[760px] -translate-x-1/2 rounded-full opacity-20 blur-[130px]"
          style={{
            background:
              "radial-gradient(circle at 50% 40%, #22D3EE 0%, rgba(167, 139, 250, 0.35) 55%, transparent 75%)",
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

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6">
        <SectionHeading
          index="02"
          kicker={t.bento.kicker}
          title={t.bento.title}
          description={t.bento.description}
        />

        {/* Responsive Bento Grid: 1-col mobile, 2-col tablet, 12-col asymmetric desktop */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-12">
          {/* Tile 1: Core Engineering Stack (7 cols desktop) */}
          <SpotlightCard
            className="md:col-span-2 lg:col-span-7"
            spotlightColor="rgba(34, 211, 238, 0.16)"
            borderGlowColor="rgba(34, 211, 238, 0.38)"
            delay={0}
          >
            <div className="flex h-full flex-col justify-between gap-7 p-6 md:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#22D3EE]/30 bg-[#22D3EE]/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.25em] text-[#22D3EE]">
                    01 · Stack
                  </span>
                  <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-[#F1F5F9] md:text-3xl">
                    {t.bento.coreStackTitle}
                  </h3>
                  <p
                    className={`mt-2 max-w-xl text-sm text-[#94A3B8] md:text-[15px] ${
                      isMyanmar ? "leading-[1.85]" : "leading-relaxed"
                    }`}
                  >
                    {t.bento.coreStackSub}
                  </p>
                </div>
                <div className="hidden rounded-2xl border border-white/10 bg-[#060911]/60 px-4 py-3 text-right sm:block">
                  <p className="bg-gradient-to-r from-[#22D3EE] to-[#34D399] bg-clip-text font-display text-2xl font-bold text-transparent">
                    15+
                  </p>
                  <p
                    className={`font-mono text-[10px] text-[#64748B] ${
                      isMyanmar ? "tracking-wide" : "uppercase tracking-[0.2em]"
                    }`}
                  >
                    {isMyanmar ? "အဓိက ကိရိယာ" : "Core Tools"}
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {STACK_LAYERS.map((group) => (
                  <div
                    key={group.layerEn}
                    className="rounded-2xl border border-white/[0.08] bg-[#060911]/55 p-4 transition-colors hover:border-white/15"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{
                          backgroundColor: group.color,
                          boxShadow: `0 0 10px ${group.color}`,
                        }}
                      />
                      <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#94A3B8]">
                        {isMyanmar ? group.layerMy : group.layerEn}
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {group.items.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-white/[0.08] bg-[#0D1322] px-2 py-1 font-mono text-[11px] text-[#E2E8F0] transition-colors hover:border-white/25 hover:text-white"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </SpotlightCard>

          {/* Tile 2: Live Local Time & Studio Status Widget (5 cols desktop) */}
          <SpotlightCard
            className="md:col-span-1 lg:col-span-5"
            spotlightColor="rgba(52, 211, 153, 0.16)"
            borderGlowColor="rgba(52, 211, 153, 0.38)"
            delay={0.06}
          >
            <LiveClockWidget
              clockLabel={t.bento.clockLabel}
              clockLocation={t.bento.clockLocation}
              clockStatus={t.bento.clockStatus}
              lang={lang}
            />
          </SpotlightCard>

          {/* Tile 3: Interactive Design-to-Code Workflow Visual (5 cols desktop) */}
          <SpotlightCard
            className="md:col-span-1 lg:col-span-5"
            spotlightColor="rgba(167, 139, 250, 0.16)"
            borderGlowColor="rgba(167, 139, 250, 0.38)"
            delay={0.1}
          >
            <div className="flex h-full flex-col justify-between gap-5 p-6 md:p-7">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`font-mono text-[10px] text-[#A78BFA] ${
                    isMyanmar ? "tracking-wide" : "uppercase tracking-[0.26em]"
                  }`}
                >
                  02 · {t.bento.workflowTitle}
                </span>
                <span className="font-mono text-[10px] text-[#64748B]">
                  0{safeIdx + 1} / 0{steps.length}
                </span>
              </div>

              {/* Stage Selector Pills */}
              <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-white/10 bg-[#060911]/70 p-1.5 sm:grid-cols-4">
                {steps.map((s, idx) => {
                  const isActive = idx === safeIdx;
                  return (
                    <button
                      key={`${idx}-${s.title}`}
                      type="button"
                      onClick={() => setActiveStepIdx(idx)}
                      className={`relative rounded-xl px-2 py-2 text-center font-mono text-[10px] transition-colors ${
                        isMyanmar ? "tracking-normal" : "uppercase tracking-[0.1em]"
                      } ${
                        isActive
                          ? "text-[#F1F5F9]"
                          : "text-[#64748B] hover:text-[#94A3B8]"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="bento-workflow-pill"
                          transition={{
                            type: "spring",
                            stiffness: 420,
                            damping: 32,
                          }}
                          className="absolute inset-0 rounded-xl border border-white/15 bg-white/[0.09]"
                        />
                      )}
                      <span className="relative z-10 block truncate">{s.title}</span>
                    </button>
                  );
                })}
              </div>

              {/* Stage Detail */}
              <div className="min-h-[120px] rounded-2xl border border-white/[0.08] bg-[#060911]/55 p-4">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${safeIdx}-${lang}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.24, ease: EASE }}
                    className="space-y-2"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="font-mono text-xs font-bold"
                        style={{ color: activeStepMeta.color }}
                      >
                        {activeStepMeta.step}
                      </span>
                      <h4 className="font-display text-base font-bold text-[#F1F5F9]">
                        {activeStep?.title}
                      </h4>
                    </div>
                    <p
                      className={`text-xs text-[#94A3B8] ${
                        isMyanmar ? "leading-[1.8]" : "leading-relaxed"
                      }`}
                    >
                      {activeStep?.detail}
                    </p>
                    <div className="pt-1">
                      <span className="inline-block rounded-md border border-white/10 bg-[#0D1322] px-2.5 py-1 font-mono text-[10px] text-[#22D3EE]">
                        {activeStepMeta.artifact}
                      </span>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </SpotlightCard>

          {/* Tile 4: Motion & 3D Craft Highlight (7 cols desktop) */}
          <SpotlightCard
            className="md:col-span-2 lg:col-span-7"
            spotlightColor="rgba(167, 139, 250, 0.16)"
            borderGlowColor="rgba(167, 139, 250, 0.38)"
            delay={0.14}
          >
            <div className="flex h-full flex-col justify-between gap-6 p-6 md:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="max-w-md">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#A78BFA]/30 bg-[#A78BFA]/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.25em] text-[#A78BFA]">
                    03 · 3D & Motion
                  </span>
                  <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-[#F1F5F9] md:text-3xl">
                    {t.bento.motionTitle}
                  </h3>
                  <p
                    className={`mt-2 text-sm text-[#94A3B8] ${
                      isMyanmar ? "leading-[1.85]" : "leading-relaxed"
                    }`}
                  >
                    {t.bento.motionSub}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSpringActive((v) => !v)}
                  className="rounded-full border border-white/15 bg-[#0D1322]/90 px-4 py-2 font-mono text-[11px] text-[#F1F5F9] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] transition-colors hover:border-[#A78BFA]/60 hover:text-[#A78BFA]"
                >
                  {t.bento.motionTrigger} {springActive ? "↺" : "✦"}
                </button>
              </div>

              {/* Interactive Kinetic Visual */}
              <div className="grid items-center gap-6 rounded-2xl border border-white/[0.08] bg-[#060911]/60 p-5 sm:grid-cols-12">
                {/* Orbital 3D Ring */}
                <div className="flex items-center justify-center sm:col-span-4">
                  <div className="relative h-24 w-24">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{
                        duration: springActive ? 4 : 11,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                      className="absolute inset-0 rounded-full border border-dashed border-[#22D3EE]/60"
                    />
                    <motion.div
                      animate={{ rotate: -360 }}
                      transition={{
                        duration: springActive ? 3 : 7,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                      className="absolute inset-3 rounded-full border border-[#A78BFA]/60"
                    />
                    <motion.div
                      animate={{
                        scale: springActive ? [1, 1.35, 1] : [1, 1.12, 1],
                      }}
                      transition={{
                        duration: 1.8,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="absolute inset-0 m-auto h-5 w-5 rounded-full bg-gradient-to-br from-[#22D3EE] via-[#34D399] to-[#A78BFA]"
                      style={{
                        boxShadow: "0 0 24px rgba(34, 211, 238, 0.75)",
                      }}
                    />
                  </div>
                </div>

                {/* Spring Waveform Bars */}
                <div className="sm:col-span-8">
                  <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-[#64748B]">
                    <span>cubic-bezier(0.22, 1, 0.36, 1)</span>
                    <span className="text-[#34D399]">60 FPS</span>
                  </div>
                  <div className="flex h-20 items-end gap-1.5 sm:gap-2">
                    {WAVE_BARS.map((height, idx) => {
                      const targetHeight = springActive
                        ? Math.max(24, 112 - height)
                        : height;
                      return (
                        <motion.span
                          key={idx}
                          animate={{ height: `${targetHeight}%` }}
                          transition={{
                            type: "spring",
                            stiffness: 260,
                            damping: 18,
                            delay: idx * 0.025,
                          }}
                          className="flex-1 rounded-t-md bg-gradient-to-t from-[#22D3EE]/40 via-[#34D399]/80 to-[#A78BFA]"
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </SpotlightCard>

          {/* Tile 5: AI & Multi-Channel Systems Terminal (7 cols desktop) */}
          <SpotlightCard
            className="md:col-span-1 lg:col-span-7"
            spotlightColor="rgba(52, 211, 153, 0.14)"
            borderGlowColor="rgba(52, 211, 153, 0.35)"
            delay={0.18}
          >
            <div className="flex h-full flex-col justify-between gap-5 p-6 md:p-7">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`font-mono text-[10px] text-[#34D399] ${
                      isMyanmar ? "tracking-wide" : "uppercase tracking-[0.26em]"
                    }`}
                  >
                    04 · {t.bento.aiTitle}
                  </span>
                  <span className="font-mono text-[10px] text-[#64748B]">
                    Telegram · Viber · Messenger
                  </span>
                </div>
                <p
                  className={`mt-2 text-sm text-[#94A3B8] ${
                    isMyanmar ? "leading-[1.8]" : "leading-relaxed"
                  }`}
                >
                  {t.bento.aiSub}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#060911]/85 p-4 font-mono text-xs leading-relaxed">
                <div className="mb-3 flex items-center gap-1.5 border-b border-white/[0.08] pb-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FB7185]/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FBBF24]/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#34D399]/80" />
                  <span className="ml-2 text-[10px] text-[#64748B]">
                    studio-multichannel — zsh
                  </span>
                </div>
                <p className="text-[#94A3B8]">
                  <span className="text-[#22D3EE]">$</span> relay --channels
                  telegram,viber,messenger --ai-assist
                </p>
                <p className="mt-1.5 text-[#34D399]">
                  &gt; syncing omnichannel orders &amp; webhooks&hellip; 100%
                </p>
                <p className="text-[#A78BFA]">
                  &gt; routing smart responses to Supabase edge&hellip; ready
                </p>
                <p className="mt-1 text-[#F1F5F9]">
                  &gt; awaiting next ambitious brief
                  <span className="ml-1 inline-block h-3.5 w-1.5 animate-pulse bg-[#22D3EE] align-middle" />
                </p>
              </div>
            </div>
          </SpotlightCard>

          {/* Tile 6: Philosophy Quote Tile (5 cols desktop) */}
          <SpotlightCard
            className="md:col-span-1 lg:col-span-5"
            spotlightColor="rgba(251, 113, 133, 0.14)"
            borderGlowColor="rgba(251, 113, 133, 0.35)"
            delay={0.22}
          >
            <div className="relative flex h-full flex-col justify-between gap-6 p-6 md:p-7">
              <div className="flex items-center justify-between">
                <span
                  className={`font-mono text-[10px] text-[#FB7185] ${
                    isMyanmar ? "tracking-wide" : "uppercase tracking-[0.26em]"
                  }`}
                >
                  05 · {t.bento.philosophyTitle}
                </span>
                <span
                  aria-hidden="true"
                  className="font-display text-3xl leading-none text-white/15"
                >
                  &ldquo;
                </span>
              </div>

              <blockquote
                className={`font-display text-xl font-bold tracking-tight text-[#F1F5F9] md:text-2xl ${
                  isMyanmar ? "leading-relaxed" : "leading-snug"
                }`}
              >
                &ldquo;{t.bento.philosophyQuote}&rdquo;
              </blockquote>

              <div className="flex items-center justify-between border-t border-white/10 pt-4">
                <span className="font-mono text-[11px] text-[#94A3B8]">
                  {isMyanmar ? "— စိုးမိုးကျော်" : "— Soe Moe Kyaw"}
                </span>
                <span className="h-1.5 w-12 rounded-full bg-gradient-to-r from-[#22D3EE] via-[#34D399] to-[#FB7185]" />
              </div>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}
