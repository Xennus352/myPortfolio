"use client";

import React, { useRef } from "react";
import dynamic from "next/dynamic";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useLanguage } from "@/lib/i18n";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), {
  ssr: false,
  loading: () => (
    <div className="pointer-events-none absolute inset-0 bg-[#060911]" aria-hidden="true" />
  ),
});

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

const SPRING_SNAPPY = {
  type: "spring" as const,
  stiffness: 340,
  damping: 26,
  mass: 0.7,
};

const lineReveal = {
  hidden: { y: "106%", opacity: 0, scale: 0.98 },
  show: (index: number) => ({
    y: "0%",
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.88,
      delay: 0.2 + index * 0.13,
      ease: EASE_OUT_EXPO,
    },
  }),
};

type MagneticAnchorProps = {
  href: string;
  className: string;
  children: React.ReactNode;
};

function MagneticAnchor({ href, className, children }: MagneticAnchorProps) {
  const ref = useRef<HTMLAnchorElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 260, damping: 20, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 260, damping: 20, mass: 0.4 });

  const handleMouseMove = (event: React.MouseEvent<HTMLAnchorElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const offsetX = event.clientX - (rect.left + rect.width / 2);
    const offsetY = event.clientY - (rect.top + rect.height / 2);
    rawX.set(offsetX * 0.18);
    rawY.set(offsetY * 0.22);
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.a
      ref={ref}
      href={href}
      style={{ x, y }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 380, damping: 24 }}
      className={className}
    >
      {children}
    </motion.a>
  );
}

export default function Hero() {
  const progress = useRef(0);
  const { lang, t } = useLanguage();
  const isMyanmar = lang === "my";

  const headlineLines = [
    { text: t.hero.headlineLine1, accent: false },
    { text: t.hero.headlineAccent, accent: true },
  ];

  const craftBadges = [
    {
      id: "badge-1",
      label: t.hero.badge1Label,
      detail: t.hero.badge1Value,
      dotColor: "#22D3EE",
      position: "left-6 xl:left-12 top-[28%]",
      floatY: [-6, 6, -6],
      duration: 7.5,
      delay: 0.9,
    },
    {
      id: "badge-2",
      label: t.hero.badge2Label,
      detail: t.hero.badge2Value,
      dotColor: "#34D399",
      position: "right-6 xl:right-12 top-[24%]",
      floatY: [6, -6, 6],
      duration: 8.4,
      delay: 1.05,
    },
    {
      id: "badge-3",
      label: t.hero.badge3Label,
      detail: t.hero.badge3Value,
      dotColor: "#A78BFA",
      position: "right-8 xl:right-16 bottom-[20%]",
      floatY: [-5, 7, -5],
      duration: 9.2,
      delay: 1.2,
    },
  ];

  return (
    <section
      id="top"
      className="relative flex min-h-[calc(100vh-11rem)] w-full flex-col justify-center overflow-hidden bg-[#060911] pb-24 text-[#F1F5F9] sm:min-h-[680px] sm:pb-28"
    >
      {/* Ambient Obsidian Aurora Backdrop */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {/* Deep radial atmospheric base */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_40%,rgba(13,19,34,0.85)_0%,#060911_75%)]" />

        {/* Subtle aurora light fields */}
        <motion.div
          animate={{
            scale: [1, 1.08, 1],
            opacity: [0.22, 0.34, 0.22],
          }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-32 left-1/4 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(34,211,238,0.22)_0%,transparent_70%)] blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.18, 0.3, 0.18],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute bottom-0 right-1/4 h-[440px] w-[440px] translate-x-1/3 rounded-full bg-[radial-gradient(circle,rgba(167,139,250,0.2)_0%,transparent_70%)] blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1, 1.06, 1],
            opacity: [0.14, 0.24, 0.14],
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 4 }}
          className="absolute left-1/2 top-1/2 h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(52,211,153,0.16)_0%,transparent_72%)] blur-3xl"
        />

        {/* Subtle Cinematic Horizontal Light-Beam Hairline */}
        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 1.15, delay: 0.15, ease: EASE_OUT_EXPO }}
          className="absolute inset-x-0 top-0 h-px origin-center bg-gradient-to-r from-transparent via-[#22D3EE]/55 to-transparent"
        />
        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 0.65 }}
          transition={{ duration: 1.35, delay: 0.25, ease: EASE_OUT_EXPO }}
          className="absolute inset-x-8 top-0 h-[3px] origin-center bg-gradient-to-r from-transparent via-[#A78BFA]/35 to-transparent blur-sm"
        />

        {/* Fine studio grid */}
        <div
          className="absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(148,163,184,0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.14) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage:
              "radial-gradient(ellipse 75% 65% at 50% 45%, #000 35%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 75% 65% at 50% 45%, #000 35%, transparent 100%)",
          }}
        />
      </div>

      {/* Interactive 3D Three.js Centerpiece */}
      <div className="absolute inset-0 z-0">
        <HeroScene progress={progress} />
      </div>

      {/* Soft readability vignette over canvas edges */}
      <div
        className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_70%_60%_at_50%_50%,rgba(6,9,17,0.16)_0%,rgba(6,9,17,0.72)_100%)]"
        aria-hidden="true"
      />

      {/* Floating Specular Glass Craft Badges (Desktop only — zero clutter on mobile) */}
      <div className="pointer-events-none absolute inset-0 z-10 hidden lg:block" aria-hidden="true">
        {craftBadges.map((badge) => (
          <motion.div
            key={badge.id}
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ ...SPRING_SNAPPY, delay: badge.delay }}
            className={`absolute ${badge.position}`}
          >
            <motion.div
              animate={{ y: [...badge.floatY] }}
              transition={{ duration: badge.duration, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-auto relative flex items-center gap-3 overflow-hidden rounded-2xl border border-white/15 bg-[rgba(13,19,34,0.66)] px-4 py-3 shadow-[0_14px_42px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-xl transition-colors duration-300 hover:border-white/25"
            >
              {/* Specular top rim sheen */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-3 top-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent"
              />
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{
                  backgroundColor: badge.dotColor,
                  boxShadow: `0 0 12px ${badge.dotColor}`,
                }}
              />
              <div className="text-left">
                <p className="font-display text-xs font-semibold tracking-wide text-[#F1F5F9]">
                  {badge.label}
                </p>
                <p className="font-mono text-[10px] tracking-wider text-[#94A3B8]">
                  {badge.detail}
                </p>
              </div>
            </motion.div>
          </motion.div>
        ))}
      </div>

      {/* Main Hero Content */}
      <div className="pointer-events-none relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center px-4 pb-20 pt-10 text-center sm:px-8 sm:pb-24 sm:pt-14 md:pb-24 md:pt-16">
        {/* Animated Availability Status Pill with Specular Rim (hidden on compact mobile to keep 3D unobstructed) */}
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ ...SPRING_SNAPPY, delay: 0.08 }}
          className="pointer-events-auto relative mb-5 hidden items-center gap-2.5 overflow-hidden rounded-full border border-white/15 bg-[rgba(13,19,34,0.68)] px-4 py-1.5 shadow-[0_10px_34px_rgba(0,0,0,0.42),inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-xl sm:mb-6 sm:inline-flex sm:px-5 sm:py-2"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent"
          />
          <span className="relative flex h-2.5 w-2.5 shrink-0 items-center justify-center">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#34D399] opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#34D399] shadow-[0_0_10px_#34D399]" />
          </span>
          <span
            className={`font-mono text-[11px] font-medium text-[#F1F5F9]/90 sm:text-xs ${
              isMyanmar ? "tracking-wide" : "uppercase tracking-[0.22em]"
            }`}
          >
            {t.hero.availability}
          </span>
        </motion.div>

        {/* Oversized Kinetic Display Headline */}
        <h1
          className={`mb-4 w-full max-w-4xl font-display font-bold text-[#F1F5F9] sm:mb-5 ${
            isMyanmar
              ? "leading-[1.18] tracking-normal"
              : "leading-[0.92] tracking-[-0.04em]"
          }`}
        >
          {headlineLines.map((line, index) => (
            <span
              key={index}
              className={`block overflow-hidden ${isMyanmar ? "py-1.5" : "py-0.5"}`}
            >
              {line.accent ? (
                <motion.span
                  initial={{ y: "106%", opacity: 0, scale: 0.98, backgroundPosition: "0% 50%" }}
                  animate={{
                    y: "0%",
                    opacity: 1,
                    scale: 1,
                    backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
                  }}
                  transition={{
                    y: { duration: 0.88, delay: 0.2 + index * 0.13, ease: EASE_OUT_EXPO },
                    opacity: { duration: 0.88, delay: 0.2 + index * 0.13, ease: EASE_OUT_EXPO },
                    scale: { duration: 0.88, delay: 0.2 + index * 0.13, ease: EASE_OUT_EXPO },
                    backgroundPosition: { duration: 9, repeat: Infinity, ease: "linear" },
                  }}
                  className={`inline-block max-w-full bg-[linear-gradient(110deg,#22D3EE_0%,#34D399_38%,#A78BFA_72%,#22D3EE_100%)] bg-[length:220%_auto] bg-clip-text text-transparent ${
                    isMyanmar
                      ? "text-[clamp(2.35rem,10.5vw,6.75rem)]"
                      : "text-[clamp(2.75rem,11.5vw,7.75rem)]"
                  }`}
                >
                  {line.text}
                </motion.span>
              ) : (
                <motion.span
                  custom={index}
                  variants={lineReveal}
                  initial="hidden"
                  animate="show"
                  className={`inline-block max-w-full text-[#F1F5F9] drop-shadow-[0_10px_35px_rgba(6,9,17,0.85)] ${
                    isMyanmar
                      ? "text-[clamp(2.35rem,10.5vw,6.75rem)]"
                      : "text-[clamp(2.75rem,11.5vw,7.75rem)]"
                  }`}
                >
                  {line.text}
                </motion.span>
              )}
            </span>
          ))}
        </h1>

        {/* Subtle Centerpiece Light-Beam Accent */}
        <motion.div
          aria-hidden="true"
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.95, delay: 0.42, ease: EASE_OUT_EXPO }}
          className="mb-4 h-px w-36 origin-center bg-gradient-to-r from-transparent via-[#22D3EE]/60 to-transparent sm:mb-5 sm:w-52"
        />

        {/* Role / Identity Kicker Strip (Desktop & Tablet) */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.72, delay: 0.48, ease: EASE_OUT_EXPO }}
          className={`mb-4 hidden flex-wrap items-center justify-center gap-2.5 font-mono text-xs text-[#94A3B8] sm:flex sm:text-sm ${
            isMyanmar ? "tracking-wide" : "uppercase tracking-[0.22em]"
          }`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#22D3EE] shadow-[0_0_8px_#22D3EE]" aria-hidden="true" />
          <span className="text-[#F1F5F9]/95">{t.hero.kicker}</span>
          <span className="h-1.5 w-1.5 rounded-full bg-[#A78BFA] shadow-[0_0_8px_#A78BFA]" aria-hidden="true" />
        </motion.div>

        {/* Subheadline Copy */}
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.78, delay: 0.56, ease: EASE_OUT_EXPO }}
          className={`mb-7 max-w-[30ch] text-balance font-sans text-sm text-[#94A3B8] sm:mb-8 sm:max-w-2xl sm:text-base md:text-lg ${
            isMyanmar ? "leading-[1.8]" : "leading-relaxed"
          }`}
        >
          {t.hero.subheadline}
        </motion.p>

        {/* Interactive Magnetic CTAs (Mobile: crisp Primary CTA only; Desktop: Primary + Studio OS + Secondary) */}
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ ...SPRING_SNAPPY, delay: 0.68 }}
          className="pointer-events-auto flex w-full max-w-[260px] flex-col items-stretch justify-center gap-3 sm:max-w-none sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5"
        >
          {/* Primary Glowing Aurora CTA */}
          <MagneticAnchor
            href="#projects"
            className={`group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-full bg-gradient-to-r from-[#22D3EE] via-[#34D399] to-[#A78BFA] px-7 py-3.5 font-mono text-xs font-semibold text-[#060911] shadow-[0_0_32px_rgba(34,211,238,0.34),inset_0_1px_0_rgba(255,255,255,0.45)] transition-shadow duration-300 hover:shadow-[0_0_46px_rgba(34,211,238,0.55)] ${
              isMyanmar ? "tracking-wide" : "uppercase tracking-[0.18em]"
            }`}
          >
            <span className="relative z-10">{t.hero.primaryCta}</span>
            <svg
              className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
            <span
              className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-full"
              aria-hidden="true"
            />
          </MagneticAnchor>

          {/* Studio OS Interactive Pill CTA (sm+ to keep mobile clean & unobstructed) */}
          <MagneticAnchor
            href="#studio"
            className={`group relative hidden items-center justify-center gap-2.5 overflow-hidden rounded-full border border-[#A78BFA]/35 bg-[linear-gradient(135deg,rgba(15,23,42,0.78),rgba(30,27,75,0.55))] px-6 py-3.5 font-mono text-xs font-medium text-[#F1F5F9] shadow-[0_10px_28px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-xl transition-all duration-300 hover:border-[#A78BFA]/70 hover:shadow-[0_0_32px_rgba(167,139,250,0.32)] sm:inline-flex ${
              isMyanmar ? "tracking-wide" : "uppercase tracking-[0.18em]"
            }`}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent"
            />
            <span className="relative z-10 flex items-center gap-1" aria-hidden="true">
              <span className="h-2 w-2 rounded-full bg-[#FB7185]" />
              <span className="h-2 w-2 rounded-full bg-[#FBBF24]" />
              <span className="h-2 w-2 rounded-full bg-[#34D399]" />
            </span>
            <span className="relative z-10 transition-colors duration-300 group-hover:text-[#A78BFA]">
              {t.hero.studioCta}
            </span>
          </MagneticAnchor>

          {/* Secondary Specular Glass CTA (sm+ to keep mobile clean & unobstructed) */}
          <MagneticAnchor
            href="#contact"
            className={`group relative hidden items-center justify-center gap-2.5 overflow-hidden rounded-full border border-white/15 bg-[rgba(13,19,34,0.68)] px-7 py-3.5 font-mono text-xs font-medium text-[#F1F5F9] shadow-[0_10px_28px_rgba(0,0,0,0.38),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-xl transition-all duration-300 hover:border-[#22D3EE]/50 hover:bg-[#0D1322]/90 hover:shadow-[0_0_28px_rgba(34,211,238,0.22)] sm:inline-flex ${
              isMyanmar ? "tracking-wide" : "uppercase tracking-[0.18em]"
            }`}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
            />
            <span className="relative z-10 transition-colors duration-300 group-hover:text-[#22D3EE]">
              {t.hero.secondaryCta}
            </span>
            <span
              className="relative z-10 h-1.5 w-1.5 rounded-full bg-[#34D399] transition-transform duration-300 group-hover:scale-125"
              aria-hidden="true"
            />
          </MagneticAnchor>
        </motion.div>
      </div>

      {/* Animated Scroll-Down Cue */}
      <motion.a
        href="#stack"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.85, delay: 1.05, ease: EASE_OUT_EXPO }}
        aria-label={t.hero.scrollCue}
        className="group absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-2 focus-visible:outline-none sm:bottom-5"
      >
        <span
          className={`font-mono text-[10px] text-[#64748B] transition-colors duration-300 group-hover:text-[#94A3B8] ${
            isMyanmar ? "tracking-wide" : "uppercase tracking-[0.34em]"
          }`}
        >
          {t.hero.scrollCue}
        </span>
        <span className="relative h-8 w-px overflow-hidden bg-white/10 sm:h-9">
          <motion.span
            animate={{ y: ["-100%", "220%"] }}
            transition={{ duration: 1.9, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-transparent via-[#22D3EE] to-[#34D399]"
          />
        </span>
      </motion.a>

      {/* Bottom fade into page canvas */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-24 bg-gradient-to-b from-transparent to-[#060911]"
        aria-hidden="true"
      />
    </section>
  );
}
