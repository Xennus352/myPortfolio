"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";

interface MacBookBootProps {
  onComplete: () => void;
}

const BOOT_DURATION_MS = 2700;

interface LetterGlyph {
  id: string;
  paths: string[];
  drawDelay: number;
  drawDuration: number;
  waveDelay: number;
  isAccent?: boolean;
}

const HELLO_X_GLYPHS: LetterGlyph[] = [
  {
    id: "H",
    paths: [
      "M 48 136 C 54 96, 62 56, 70 28",
      "M 118 28 C 110 60, 102 98, 96 136",
      "M 44 86 C 68 82, 92 78, 118 76",
    ],
    drawDelay: 0.05,
    drawDuration: 0.42,
    waveDelay: 0,
  },
  {
    id: "e",
    paths: [
      "M 134 104 C 156 104, 184 92, 182 74 C 180 58, 156 58, 144 74 C 132 90, 134 124, 160 128 C 176 130, 190 120, 200 108",
    ],
    drawDelay: 0.34,
    drawDuration: 0.38,
    waveDelay: 0.12,
  },
  {
    id: "l1",
    paths: [
      "M 206 108 C 224 86, 246 46, 244 26 C 242 14, 228 24, 222 52 C 214 86, 212 126, 232 128 C 244 130, 254 118, 262 106",
    ],
    drawDelay: 0.58,
    drawDuration: 0.34,
    waveDelay: 0.24,
  },
  {
    id: "l2",
    paths: [
      "M 268 106 C 286 84, 308 46, 306 26 C 304 14, 290 24, 284 52 C 276 86, 274 126, 294 128 C 306 130, 316 118, 326 106",
    ],
    drawDelay: 0.78,
    drawDuration: 0.34,
    waveDelay: 0.36,
  },
  {
    id: "o",
    paths: [
      "M 374 74 C 356 60, 332 76, 332 102 C 332 124, 352 134, 372 124 C 390 114, 394 86, 376 74 C 366 68, 374 96, 404 92",
    ],
    drawDelay: 0.98,
    drawDuration: 0.38,
    waveDelay: 0.48,
  },
  {
    id: "X",
    paths: [
      "M 462 34 C 488 64, 518 102, 554 136",
      "M 556 34 C 524 68, 492 104, 458 136",
    ],
    drawDelay: 1.24,
    drawDuration: 0.48,
    waveDelay: 0.62,
    isAccent: true,
  },
];

export default function MacBookBoot({ onComplete }: MacBookBootProps) {
  const { t } = useLanguage();
  const { theme } = useTheme();
  const isLight = theme === "light";
  const shouldReduceMotion = useReducedMotion();
  const [progress, setProgress] = useState(0);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const finishBoot = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onCompleteRef.current();
  }, []);

  useEffect(() => {
    if (shouldReduceMotion) {
      finishBoot();
      return;
    }

    let rafId = 0;
    let finishTimer: ReturnType<typeof setTimeout> | null = null;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const linear = Math.min(1, elapsed / BOOT_DURATION_MS);
      // Authentic macOS boot curve: fast initial wake, smooth middle mount, crisp finish
      const eased =
        linear < 0.68
          ? (linear / 0.68) * 0.78
          : 0.78 + Math.pow((linear - 0.68) / 0.32, 0.85) * 0.22;

      const pct = Math.min(100, Math.round(eased * 100));
      setProgress(pct);

      if (linear < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setProgress(100);
        finishTimer = setTimeout(() => {
          finishBoot();
        }, 180);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      if (finishTimer) clearTimeout(finishTimer);
    };
  }, [shouldReduceMotion, finishBoot]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        finishBoot();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [finishBoot]);

  const stageLabel =
    progress < 36
      ? t.macbook.bootStage1
      : progress < 74
        ? t.macbook.bootStage2
        : t.macbook.bootStage3;

  return (
    <motion.div
      role="status"
      aria-live="polite"
      aria-label={t.macbook.booting}
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{
        opacity: 0,
        scale: 1.03,
        filter: "blur(8px)",
        transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
      }}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden px-6 select-none ${
        isLight
          ? "bg-[#D8E2EE] text-[#141E30]"
          : "bg-[#020307] text-slate-100"
      }`}
    >
      {/* Atmospheric silk / studio backdrop */}
      {isLight && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,rgba(255,255,255,0.68)_0%,rgba(216,226,238,0.35)_45%,rgba(191,208,228,0.55)_100%)]"
        />
      )}

      {/* Subtle studio light-sweep across the Liquid Retina glass */}
      <motion.div
        aria-hidden="true"
        initial={{ x: "-120%", opacity: 0 }}
        animate={{ x: "140%", opacity: [0, isLight ? 0.55 : 0.45, 0] }}
        transition={{ duration: 2.0, ease: [0.22, 1, 0.36, 1] }}
        className={`pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent to-transparent ${
          isLight ? "via-white/50" : "via-cyan-300/[0.08]"
        }`}
      />

      {/* Ambient neural / porcelain silk radial glow */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute h-80 w-80 rounded-full blur-2xl ${
          isLight
            ? "bg-[radial-gradient(circle,rgba(14,165,233,0.18)_0%,rgba(255,255,255,0.55)_42%,transparent_72%)]"
            : "bg-[radial-gradient(circle,rgba(34,211,238,0.16)_0%,rgba(52,211,153,0.09)_44%,transparent_72%)]"
        }`}
      />

      {/* Central Cursive "Hello X" SVG Path Drawing + Waving Effect */}
      <div className="relative flex w-full max-w-2xl flex-col items-center">
        <div className="relative flex w-full items-center justify-center">
          <svg
            viewBox="0 0 600 185"
            className={`h-auto w-[min(90vw,540px)] overflow-visible ${
              isLight
                ? "drop-shadow-[0_10px_24px_rgba(3,105,161,0.22)]"
                : "drop-shadow-[0_0_26px_rgba(34,211,238,0.4)]"
            }`}
            fill="none"
            aria-label="Hello X"
            role="img"
          >
            <defs>
              <linearGradient
                id="hello-x-stroke"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop
                  offset="0%"
                  stopColor={isLight ? "#0F172A" : "#F8FAFC"}
                />
                <stop
                  offset="55%"
                  stopColor={isLight ? "#0369A1" : "#67E8F9"}
                />
                <stop
                  offset="100%"
                  stopColor={isLight ? "#047857" : "#34D399"}
                />
              </linearGradient>

              <linearGradient
                id="hello-x-accent"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop
                  offset="0%"
                  stopColor={isLight ? "#0284C7" : "#22D3EE"}
                />
                <stop
                  offset="52%"
                  stopColor={isLight ? "#059669" : "#34D399"}
                />
                <stop
                  offset="100%"
                  stopColor={isLight ? "#6D28D9" : "#A78BFA"}
                />
              </linearGradient>

              <linearGradient
                id="hello-x-wave"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop
                  offset="0%"
                  stopColor={isLight ? "#0369A1" : "#22D3EE"}
                  stopOpacity="0"
                />
                <stop
                  offset="28%"
                  stopColor={isLight ? "#0369A1" : "#22D3EE"}
                  stopOpacity="0.85"
                />
                <stop
                  offset="72%"
                  stopColor={isLight ? "#059669" : "#34D399"}
                  stopOpacity="0.85"
                />
                <stop
                  offset="100%"
                  stopColor={isLight ? "#6D28D9" : "#A78BFA"}
                  stopOpacity="0"
                />
              </linearGradient>
            </defs>

            {HELLO_X_GLYPHS.map((glyph) => (
              <motion.g
                key={glyph.id}
                animate={{
                  y: [0, -7, 0, 4, 0],
                  rotate: [0, -1.2, 0, 1.2, 0],
                }}
                transition={{
                  duration: 2.1,
                  delay: glyph.waveDelay,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                style={{ transformOrigin: "center" }}
              >
                {glyph.paths.map((d, idx) => (
                  <motion.path
                    key={`${glyph.id}-${idx}`}
                    d={d}
                    stroke={
                      glyph.isAccent
                        ? "url(#hello-x-accent)"
                        : "url(#hello-x-stroke)"
                    }
                    strokeWidth={glyph.isAccent ? 10.5 : 8.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{
                      pathLength: {
                        delay: glyph.drawDelay + idx * 0.11,
                        duration: glyph.drawDuration,
                        ease: [0.22, 1, 0.36, 1],
                      },
                      opacity: {
                        delay: glyph.drawDelay + idx * 0.11,
                        duration: 0.14,
                      },
                    }}
                  />
                ))}
              </motion.g>
            ))}

            {/* Flowing Silk Wave Ribbon Underneath */}
            <motion.path
              d="M 56 160 Q 130 144, 204 160 T 352 160 T 500 160 T 566 156"
              stroke="url(#hello-x-wave)"
              strokeWidth="4.5"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{
                pathLength: 1,
                opacity: 1,
                y: [0, -4, 0, 4, 0],
              }}
              transition={{
                pathLength: {
                  delay: 0.85,
                  duration: 1.15,
                  ease: [0.22, 1, 0.36, 1],
                },
                opacity: { delay: 0.85, duration: 0.25 },
                y: {
                  delay: 1.1,
                  duration: 2.2,
                  repeat: Infinity,
                  ease: "easeInOut",
                },
              }}
            />
          </svg>
        </div>

        {/* Chip Badge */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18, duration: 0.45 }}
          className={`mt-7 flex items-center gap-2 rounded-full border px-3.5 py-1 backdrop-blur-md ${
            isLight
              ? "border-slate-900/14 bg-white/60 shadow-2xs"
              : "border-white/10 bg-white/[0.04]"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isLight
                ? "bg-sky-600 shadow-[0_0_8px_rgba(2,132,199,0.65)]"
                : "bg-emerald-400 shadow-[0_0_10px_#34D399]"
            }`}
          />
          <span
            className={`font-mono text-[11px] tracking-[0.14em] ${
              isLight ? "font-medium text-[#141E30]" : "text-slate-200"
            }`}
          >
            {t.macbook.chip}
          </span>
        </motion.div>

        {/* Authentic macOS Glowing Progress Bar */}
        <motion.div
          initial={{ opacity: 0, scaleX: 0.92 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ delay: 0.24, duration: 0.35 }}
          className="mt-7 w-60 sm:w-72"
        >
          <div
            className={`relative h-1.5 w-full overflow-hidden rounded-full ${
              isLight
                ? "bg-slate-900/12 shadow-[inset_0_1px_2px_rgba(15,23,42,0.16)]"
                : "bg-white/12 shadow-[inset_0_1px_2px_rgba(0,0,0,0.6)]"
            }`}
          >
            <div
              className={`h-full rounded-full transition-[width] duration-75 ease-out ${
                isLight
                  ? "bg-gradient-to-r from-[#0369A1] via-[#0284C7] to-[#06B6D4] shadow-[0_0_12px_rgba(2,132,199,0.45)]"
                  : "bg-gradient-to-r from-emerald-300 via-cyan-200 to-cyan-400 shadow-[0_0_14px_rgba(34,211,238,0.85)]"
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="mt-3 flex items-center justify-between gap-3 text-[11px]">
            <AnimatePresence mode="wait">
              <motion.p
                key={stageLabel}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
                className={`truncate ${
                  isLight ? "text-slate-600" : "text-slate-400"
                }`}
              >
                {stageLabel}
              </motion.p>
            </AnimatePresence>
            <span
              className={`shrink-0 font-mono text-[10px] tabular-nums ${
                isLight ? "font-semibold text-sky-700" : "text-cyan-300/85"
              }`}
            >
              {progress}%
            </span>
          </div>
        </motion.div>
      </div>

      {/* Skip Boot CTA */}
      <motion.button
        type="button"
        onClick={finishBoot}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.3 }}
        className={`mt-10 cursor-pointer rounded-full border px-4 py-2 text-xs font-medium backdrop-blur-md transition-all focus-visible:outline-2 ${
          isLight
            ? "border-slate-900/15 bg-white/65 text-[#141E30] shadow-xs hover:border-sky-600/50 hover:bg-white/90 hover:text-sky-900 focus-visible:outline-sky-600"
            : "border-white/15 bg-white/[0.05] text-slate-300 hover:border-cyan-400/50 hover:bg-cyan-400/10 hover:text-white focus-visible:outline-cyan-400"
        }`}
      >
        {t.macbook.skipBoot}
      </motion.button>
    </motion.div>
  );
}
