"use client";

import { motion, useReducedMotion } from "framer-motion";

type Props = {
  index: string;
  kicker: string;
  title: React.ReactNode;
  description?: string;
  align?: "center" | "left";
};

function renderAccentTitle(title: React.ReactNode) {
  if (typeof title !== "string") return title;
  const trimmed = title.trim();
  const words = trimmed.split(/\s+/);
  if (words.length < 2) {
    return <span className="aurora-text">{trimmed}</span>;
  }
  const lastWord = words.pop();
  return (
    <>
      {words.join(" ")}{" "}
      <span className="aurora-text">{lastWord}</span>
    </>
  );
}

export default function SectionHeading({
  index,
  kicker,
  title,
  description,
  align = "center",
}: Props) {
  const prefersReduced = useReducedMotion();
  const isLeft = align === "left";

  const textAlign = isLeft ? "text-left" : "text-center";
  const marginAuto = isLeft ? "" : "mx-auto";
  const justifyContent = isLeft ? "justify-start" : "justify-center";

  const initialOffset = prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 };
  const inViewTarget = { opacity: 1, y: 0 };

  return (
    <div className={`${marginAuto} mb-14 max-w-4xl px-4 sm:px-6 ${textAlign}`}>
      {/* Animated Eyebrow Badge */}
      <motion.div
        initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
        whileInView={inViewTarget}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className={`mb-5 flex ${justifyContent}`}
      >
        <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-surface/75 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.3em] text-foreground-secondary shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md">
          <span className="font-semibold text-accent-cyan">{index}</span>
          <motion.span
            aria-hidden="true"
            initial={prefersReduced ? { scaleX: 1 } : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="h-[2px] w-7 origin-left rounded-full bg-gradient-to-r from-accent-cyan via-accent-emerald to-accent-violet"
          />
          <span className="text-foreground/90">{kicker}</span>
        </div>
      </motion.div>

      {/* Expressive Kinetic Display Heading */}
      <motion.h2
        initial={initialOffset}
        whileInView={inViewTarget}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.68, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
        className="text-balance font-display text-3xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl lg:text-[3.85rem] lg:leading-[1.06]"
      >
        {renderAccentTitle(title)}
      </motion.h2>

      {/* Supporting Description */}
      {description && (
        <motion.p
          initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
          whileInView={inViewTarget}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className={`${marginAuto} mt-5 max-w-2xl text-base leading-relaxed text-foreground-secondary md:text-lg`}
        >
          {description}
        </motion.p>
      )}
    </div>
  );
}
