"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";
import { useEffect, useRef } from "react";

/* ---------- Magnetic Hover Wrapper ---------- */
type MagneticProps = {
  children: React.ReactNode;
  className?: string;
  strength?: number;
};

export function Magnetic({
  children,
  className = "",
  strength = 0.28,
}: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, { stiffness: 320, damping: 24, mass: 0.45 });
  const springY = useSpring(y, { stiffness: 320, damping: 24, mass: 0.45 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const offsetX = e.clientX - (rect.left + rect.width / 2);
    const offsetY = e.clientY - (rect.top + rect.height / 2);
    x.set(offsetX * strength);
    y.set(offsetY * strength);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={prefersReduced ? undefined : { x: springX, y: springY }}
      className={`inline-flex ${className}`}
    >
      {children}
    </motion.div>
  );
}

/* ---------- Top Scroll Progress Bar ---------- */
export function ScrollProgressBar({ className = "" }: { className?: string }) {
  const { scrollYProgress } = useScroll();
  const prefersReduced = useReducedMotion();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] bg-white/[0.04] ${className}`}
    >
      <motion.div
        style={{ scaleX: prefersReduced ? scrollYProgress : scaleX }}
        className="h-full w-full origin-left bg-gradient-to-r from-accent-cyan via-accent-emerald to-accent-violet shadow-[0_0_12px_rgba(34,211,238,0.75)]"
      />
    </div>
  );
}

/* ---------- Ambient Cursor Aura ---------- */
export function CursorAura() {
  const prefersReduced = useReducedMotion();

  const mouseX = useMotionValue(-600);
  const mouseY = useMotionValue(-600);
  const opacity = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 140, damping: 28, mass: 0.6 });
  const smoothY = useSpring(mouseY, { stiffness: 140, damping: 28, mass: 0.6 });
  const smoothOpacity = useSpring(opacity, { stiffness: 160, damping: 26 });

  useEffect(() => {
    if (prefersReduced) return;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (!finePointer) return;

    const onPointerMove = (e: PointerEvent) => {
      mouseX.set(e.clientX - 240);
      mouseY.set(e.clientY - 240);
      opacity.set(0.14);
    };

    const onPointerLeave = () => {
      opacity.set(0);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
    };
  }, [prefersReduced, mouseX, mouseY, opacity]);

  if (prefersReduced) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] hidden overflow-hidden md:block"
    >
      <motion.div
        style={{ x: smoothX, y: smoothY, opacity: smoothOpacity }}
        className="h-[480px] w-[480px] rounded-full blur-[90px] will-change-transform"
      >
        <div
          className="h-full w-full rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(34,211,238,0.65) 0%, rgba(167,139,250,0.42) 45%, transparent 72%)",
          }}
        />
      </motion.div>
    </div>
  );
}

/* ---------- Smooth Section / Element Reveal ---------- */
const CINEMATIC_EASE = [0.16, 1, 0.3, 1] as const;

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  duration?: number;
  scale?: number;
};

export function Reveal({
  children,
  className = "",
  delay = 0,
  y = 22,
  duration = 0.72,
  scale = 0.985,
}: RevealProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y, scale }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-48px" }}
      transition={{ duration, delay, ease: CINEMATIC_EASE }}
      style={{ willChange: "transform, opacity" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
