"use client";

import React from "react";
import { motion } from "framer-motion";
import { useLanguage } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";

type TechItem = {
  name: string;
  tag: string;
  accent: string;
};

const ROW_ONE: TechItem[] = [
  { name: "React 19", tag: "UI", accent: "#22D3EE" },
  { name: "Next.js 16", tag: "APP", accent: "#34D399" },
  { name: "TypeScript", tag: "TS", accent: "#A78BFA" },
  { name: "Three.js", tag: "3D", accent: "#22D3EE" },
  { name: "React Three Fiber", tag: "R3F", accent: "#FB7185" },
  { name: "WebGL / GLSL", tag: "GPU", accent: "#34D399" },
  { name: "Framer Motion", tag: "FX", accent: "#A78BFA" },
  { name: "GSAP", tag: "TL", accent: "#22D3EE" },
];

const ROW_TWO: TechItem[] = [
  { name: "Tailwind CSS", tag: "CSS", accent: "#34D399" },
  { name: "Node.js", tag: "API", accent: "#A78BFA" },
  { name: "PostgreSQL", tag: "DB", accent: "#22D3EE" },
  { name: "Supabase", tag: "BAAS", accent: "#34D399" },
  { name: "React Native", tag: "MOB", accent: "#FB7185" },
  { name: "Docker", tag: "OPS", accent: "#22D3EE" },
  { name: "Figma", tag: "SYS", accent: "#A78BFA" },
  { name: "Git & CI", tag: "DEV", accent: "#FB7185" },
];

function TechPill({ item, isDark }: { item: TechItem; isDark: boolean }) {
  return (
    <div
      className={`group/chip relative flex shrink-0 items-center gap-3 rounded-full border px-4 py-2.5 backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 sm:px-5 sm:py-3 ${
        isDark
          ? "border-white/10 bg-[rgba(15,23,42,0.62)] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] hover:border-white/25 hover:bg-[#0D1322]/90"
          : "border-slate-900/12 bg-[#EBF0F6]/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] hover:border-sky-600/30 hover:bg-[#E2EAF3]"
      }`}
    >
      <span
        className="h-2 w-2 shrink-0 rounded-full transition-transform duration-300 group-hover/chip:scale-125"
        style={{
          backgroundColor: item.accent,
          boxShadow: isDark
            ? `0 0 10px ${item.accent}`
            : `0 0 6px ${item.accent}99`,
        }}
        aria-hidden="true"
      />
      <span
        className={`font-display text-sm font-medium tracking-wide sm:text-base ${
          isDark ? "text-[#F1F5F9]" : "text-[#172033]"
        }`}
      >
        {item.name}
      </span>
      <span
        className={`rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors duration-300 ${
          isDark
            ? "border-white/10 bg-white/[0.04] text-[#94A3B8] group-hover/chip:text-[#F1F5F9]"
            : "border-slate-900/12 bg-[#DCE5F0]/80 text-[#475569] group-hover/chip:text-[#172033]"
        }`}
      >
        {item.tag}
      </span>
    </div>
  );
}

function MarqueeRow({
  items,
  reverse = false,
  durationSec = 38,
  label,
  isDark,
}: {
  items: TechItem[];
  reverse?: boolean;
  durationSec?: number;
  label: string;
  isDark: boolean;
}) {
  return (
    <div
      className="tech-marquee-row relative w-full overflow-hidden py-1.5"
      aria-label={label}
      style={{
        maskImage:
          "linear-gradient(90deg, transparent 0%, #000 10%, #000 90%, transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(90deg, transparent 0%, #000 10%, #000 90%, transparent 100%)",
      }}
    >
      <div
        className="tech-marquee-track flex w-max items-center"
        style={{
          animationName: "tech-marquee-scroll",
          animationDuration: `${durationSec}s`,
          animationTimingFunction: "linear",
          animationIterationCount: "infinite",
          animationDirection: reverse ? "reverse" : "normal",
        }}
      >
        {[0, 1].map((dupIndex) => (
          <div
            key={dupIndex}
            className="flex shrink-0 items-center gap-3 pr-3 sm:gap-4 sm:pr-4"
            aria-hidden={dupIndex === 1}
          >
            {items.map((item) => (
              <TechPill
                key={`${dupIndex}-${item.name}`}
                item={item}
                isDark={isDark}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function TechMarquee() {
  const { lang, t } = useLanguage();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const isMyanmar = lang === "my";

  return (
    <section
      id="stack"
      className={`relative w-full overflow-hidden py-16 transition-colors duration-300 md:py-24 ${
        isDark ? "bg-[#060911]" : "bg-[#DFE8F2]/80"
      }`}
    >
      <style>{`
        @keyframes tech-marquee-scroll {
          from {
            transform: translate3d(0, 0, 0);
          }
          to {
            transform: translate3d(-50%, 0, 0);
          }
        }
        .tech-marquee-row:hover .tech-marquee-track,
        .tech-marquee-row:focus-within .tech-marquee-track {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .tech-marquee-track {
            animation: none !important;
          }
        }
      `}</style>

      {/* Subtle ambient glow behind marquee */}
      <div
        className={`pointer-events-none absolute left-1/2 top-1/2 h-44 w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl ${
          isDark
            ? "bg-[radial-gradient(ellipse_at_center,rgba(34,211,238,0.08)_0%,rgba(167,139,250,0.05)_50%,transparent_75%)]"
            : "bg-[radial-gradient(ellipse_at_center,rgba(2,132,199,0.09)_0%,rgba(5,150,105,0.06)_50%,transparent_75%)]"
        }`}
        aria-hidden="true"
      />

      {/* Section eyebrow header */}
      <div className="relative z-10 mx-auto mb-10 max-w-6xl px-5 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-center gap-4"
        >
          <span
            className={`h-px flex-1 bg-gradient-to-r from-transparent ${
              isDark
                ? "via-white/10 to-[#22D3EE]/35"
                : "via-slate-900/12 to-sky-600/35"
            }`}
          />
          <p
            className={`shrink-0 text-center font-mono text-[11px] sm:text-xs ${
              isDark ? "text-[#94A3B8]" : "text-[#475569]"
            } ${isMyanmar ? "tracking-wide" : "uppercase tracking-[0.28em]"}`}
          >
            {t.marquee.label}
          </p>
          <span
            className={`h-px flex-1 bg-gradient-to-l from-transparent ${
              isDark
                ? "via-white/10 to-[#A78BFA]/35"
                : "via-slate-900/12 to-indigo-600/35"
            }`}
          />
        </motion.div>
      </div>

      {/* Dual counter-scrolling tracks */}
      <div className="relative z-10 flex flex-col gap-3 sm:gap-4">
        <MarqueeRow
          items={ROW_ONE}
          durationSec={40}
          label="Frontend and 3D technologies"
          isDark={isDark}
        />
        <MarqueeRow
          items={ROW_TWO}
          reverse
          durationSec={44}
          label="Backend, mobile, and infrastructure technologies"
          isDark={isDark}
        />
      </div>

      {/* Soft edge fade overlays for crisp blending */}
      <div
        className={`pointer-events-none absolute inset-y-0 left-0 z-20 w-12 bg-gradient-to-r to-transparent sm:w-24 ${
          isDark ? "from-[#060911]" : "from-[#DFE8F2]"
        }`}
        aria-hidden="true"
      />
      <div
        className={`pointer-events-none absolute inset-y-0 right-0 z-20 w-12 bg-gradient-to-l to-transparent sm:w-24 ${
          isDark ? "from-[#060911]" : "from-[#DFE8F2]"
        }`}
        aria-hidden="true"
      />
    </section>
  );
}
