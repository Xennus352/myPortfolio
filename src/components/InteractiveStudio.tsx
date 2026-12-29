"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/lib/i18n";
import SectionHeading from "@/components/SectionHeading";

type StudioApp = "showcase" | "awards" | "terminal";

interface TerminalLine {
  id: number;
  kind: "command" | "info" | "success" | "accent" | "error" | "muted";
  text: string;
}

interface AwardPhoto {
  src: string;
  titleEn: string;
  titleMy: string;
  captionEn: string;
  captionMy: string;
  spanClass: string;
}

const EASE = [0.22, 1, 0.36, 1] as const;

const AWARD_PHOTOS: AwardPhoto[] = [
  {
    src: "/images/portfolio/business_plan_price.jpg",
    titleEn: "2nd Prize Award Ceremony",
    titleMy: "ဒုတိယဆု လက်ခံရယူခြင်း",
    captionEn:
      "Receiving the 2nd Prize (Senior Level) at the UCSTGO IT Business Plan Competition 2024–2025.",
    captionMy:
      "တောင်ငူကွန်ပျူတာတက္ကသိုလ် (UCSTGO) IT Business Plan ပြိုင်ပွဲတွင် Senior Level ဒုတိယဆု လက်ခံရယူစဉ်။",
    spanClass: "sm:col-span-2 sm:row-span-2",
  },
  {
    src: "/images/portfolio/business_plan_group.jpg",
    titleEn: "Team & Mentors",
    titleMy: "ပြိုင်ပွဲဝင်အဖွဲ့နှင့် မှတ်တမ်း",
    captionEn:
      "Celebrating with our project team after presenting the Multi-Channel System Design.",
    captionMy:
      "Multi-Channel System Design တင်ပြအပြီး အဖွဲ့သားများနှင့် အမှတ်တရမှတ်တမ်း။",
    spanClass: "sm:col-span-1",
  },
  {
    src: "/images/portfolio/business_plan.jpg",
    titleEn: "Pitch & Showcase",
    titleMy: "ပရောဂျက် တင်ပြမှု",
    captionEn:
      "Live presentation of our omnichannel commerce architecture and business roadmap.",
    captionMy:
      "E-Commerce စနစ်ဗိသုကာနှင့် စီးပွားရေးအစီအစဉ် တင်ပြနေစဉ်။",
    spanClass: "sm:col-span-1",
  },
  {
    src: "/images/portfolio/commerce.png",
    titleEn: "Multi-Channel Architecture",
    titleMy: "Multi-Channel စနစ်ဒီဇိုင်း",
    captionEn:
      "Unified storefront connecting Telegram, Viber, and Messenger with automated order workflows.",
    captionMy:
      "Telegram, Viber နှင့် Messenger တို့ကို တစ်နေရာတည်းတွင် ချိတ်ဆက်ပေးသော စနစ်။",
    spanClass: "sm:col-span-2",
  },
];

const COMPETENCIES = [
  "Multi-Channel System Design",
  "Telegram · Viber · Messenger",
  "Order Automation",
  "Next.js & Supabase",
  "Business Strategy & Pitch",
];

const QUICK_COMMANDS = [
  "help",
  "skills",
  "projects",
  "experience",
  "awards",
  "contact",
  "lang",
  "clear",
] as const;

export default function InteractiveStudio() {
  const { lang, toggleLang, t } = useLanguage();
  const prefersReduced = useReducedMotion();

  const [activeApp, setActiveApp] = useState<StudioApp>("showcase");
  const [clockText, setClockText] = useState<string>("--:--");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  // Terminal state
  const lineIdRef = useRef(10);
  const nextId = () => {
    lineIdRef.current += 1;
    return lineIdRef.current;
  };

  const [history, setHistory] = useState<TerminalLine[]>([
    { id: 1, kind: "accent", text: "__WELCOME_1__" },
    { id: 2, kind: "muted", text: "__WELCOME_2__" },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [cmdCursor, setCmdCursor] = useState<number>(-1);
  const terminalScrollRef = useRef<HTMLDivElement>(null);
  const terminalInputRef = useRef<HTMLInputElement>(null);

  // Live Yangon clock — hydrated safely in useEffect
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const formatted = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Yangon",
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }).format(now);
      setClockText(formatted);
    };
    updateClock();
    const timer = window.setInterval(updateClock, 15000);
    return () => window.clearInterval(timer);
  }, []);

  // Auto-scroll terminal container when history changes
  useEffect(() => {
    const el = terminalScrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [history, activeApp]);

  // Lightbox keyboard support
  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIdx(null);
      } else if (e.key === "ArrowRight") {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % AWARD_PHOTOS.length
        );
      } else if (e.key === "ArrowLeft") {
        setLightboxIdx((prev) =>
          prev === null
            ? null
            : (prev - 1 + AWARD_PHOTOS.length) % AWARD_PHOTOS.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIdx]);

  const executeCommand = useCallback(
    (raw: string) => {
      const trimmed = raw.trim();
      if (!trimmed) return;
      const cmd = trimmed.toLowerCase();

      setCmdHistory((prev) => [trimmed, ...prev.slice(0, 24)]);
      setCmdCursor(-1);

      if (cmd === "clear") {
        setHistory([
          { id: nextId(), kind: "accent", text: "__WELCOME_1__" },
          { id: nextId(), kind: "muted", text: "__WELCOME_2__" },
        ]);
        return;
      }

      const newLines: TerminalLine[] = [
        { id: nextId(), kind: "command", text: trimmed },
      ];

      switch (cmd) {
        case "help":
          newLines.push(
            { id: nextId(), kind: "accent", text: "Available commands:" },
            { id: nextId(), kind: "info", text: "  help        — Show this command list" },
            { id: nextId(), kind: "info", text: "  skills      — Core frontend, 3D & full-stack stack" },
            { id: nextId(), kind: "info", text: "  projects    — Flagship real-world products" },
            { id: nextId(), kind: "info", text: "  experience  — Leadership & engineering milestones" },
            { id: nextId(), kind: "info", text: "  awards      — UCSTGO competition recognition" },
            { id: nextId(), kind: "info", text: "  contact     — Direct channels & socials" },
            { id: nextId(), kind: "info", text: "  lang        — Toggle English / Myanmar (EN ↔ MY)" },
            { id: nextId(), kind: "info", text: "  clear       — Clear terminal screen" }
          );
          break;

        case "whoami":
          newLines.push(
            {
              id: nextId(),
              kind: "success",
              text: "xennus (Soe Moe Kyaw) — Creative Full-Stack & 3D Web Developer · Yangon, Myanmar",
            }
          );
          break;

        case "skills":
          newLines.push(
            { id: nextId(), kind: "accent", text: "[Frontend & UI]   Next.js 16 · React 19 · TypeScript · Tailwind CSS v4" },
            { id: nextId(), kind: "accent", text: "[3D & Motion]     Three.js · React Three Fiber · Framer Motion · GSAP" },
            { id: nextId(), kind: "success", text: "[Backend & Data]  Node.js · PostgreSQL · Supabase · REST & Bot APIs" },
            { id: nextId(), kind: "info", text: "[Mobile & Bots]   React Native · Telegram · Viber · Messenger Relays" }
          );
          break;

        case "projects":
          t.studio.flagship.items.forEach((item, idx) => {
            newLines.push({
              id: nextId(),
              kind: "success",
              text: `0${idx + 1}. ${item.title} — ${item.subtitle}`,
            });
            newLines.push({
              id: nextId(),
              kind: "muted",
              text: `    ${item.liveUrl}`,
            });
          });
          break;

        case "experience":
          t.about.experiences.forEach((exp) => {
            newLines.push({
              id: nextId(),
              kind: "accent",
              text: `▸ ${exp.role} @ ${exp.org} (${exp.period})`,
            });
            newLines.push({
              id: nextId(),
              kind: "info",
              text: `  ${exp.detail}`,
            });
          });
          break;

        case "awards":
          newLines.push(
            {
              id: nextId(),
              kind: "success",
              text: `★ ${t.studio.awards.badge} — ${t.studio.awards.title}`,
            },
            {
              id: nextId(),
              kind: "info",
              text: `  ${t.studio.awards.institution} (${t.studio.awards.session})`,
            },
            {
              id: nextId(),
              kind: "muted",
              text: "  Focus: Multi-Channel E-Commerce (Telegram, Viber, Messenger)",
            }
          );
          break;

        case "contact":
          newLines.push(
            { id: nextId(), kind: "accent", text: "Direct Channels:" },
            { id: nextId(), kind: "info", text: "  GitHub   → https://github.com/Xennus352" },
            { id: nextId(), kind: "info", text: "  Location → Yangon / Taungoo, Myanmar (UTC+6:30)" },
            { id: nextId(), kind: "success", text: "  Tip: Click the Contact icon in the Dock to jump to #contact." }
          );
          break;

        case "lang": {
          const nextLabel = lang === "en" ? "Myanmar (MY)" : "English (EN)";
          toggleLang();
          newLines.push({
            id: nextId(),
            kind: "success",
            text: `✓ Language switched to ${nextLabel}.`,
          });
          break;
        }

        default:
          newLines.push(
            {
              id: nextId(),
              kind: "error",
              text: `${t.studio.terminal.notFound} "${trimmed}"`,
            },
            {
              id: nextId(),
              kind: "muted",
              text: t.studio.terminal.helpHint,
            }
          );
          break;
      }

      setHistory((prev) => [...prev, ...newLines]);
    },
    [lang, toggleLang, t]
  );

  const handleTerminalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeCommand(inputValue);
    setInputValue("");
  };

  const handleTerminalKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const nextIdx = Math.min(cmdCursor + 1, cmdHistory.length - 1);
      setCmdCursor(nextIdx);
      setInputValue(cmdHistory[nextIdx]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (cmdCursor <= 0) {
        setCmdCursor(-1);
        setInputValue("");
      } else {
        const nextIdx = cmdCursor - 1;
        setCmdCursor(nextIdx);
        setInputValue(cmdHistory[nextIdx]);
      }
    }
  };

  const scrollToContact = () => {
    const el = document.getElementById("contact");
    if (el) {
      el.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" });
    }
  };

  const appMeta: Record<
    StudioApp,
    { label: string; path: string; badge: string }
  > = {
    showcase: {
      label: t.studio.tabs.showcase,
      path: "safari://studio.xennus/flagship",
      badge: "3 Live Builds",
    },
    awards: {
      label: t.studio.tabs.awards,
      path: "finder://UCSTGO/Awards/2024-2025",
      badge: "2nd Prize",
    },
    terminal: {
      label: t.studio.tabs.terminal,
      path: "xennus@studio-os — zsh — 80×24",
      badge: "Interactive",
    },
  };

  const dockApps: {
    id: StudioApp;
    label: string;
    icon: string;
  }[] = [
    {
      id: "showcase",
      label: t.studio.tabs.showcase,
      icon: "/images/portfolio/safari.png",
    },
    {
      id: "awards",
      label: t.studio.tabs.awards,
      icon: "/images/portfolio/finder.png",
    },
    {
      id: "terminal",
      label: t.studio.tabs.terminal,
      icon: "/images/portfolio/terminal.png",
    },
  ];

  const activePhoto = lightboxIdx !== null ? AWARD_PHOTOS[lightboxIdx] : null;

  return (
    <section id="studio" className="relative py-24 md:py-36">
      {/* Ambient Obsidian Aurora Backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute left-1/2 top-16 h-[520px] w-[860px] -translate-x-1/2 rounded-full opacity-20 blur-[140px]"
          style={{
            background:
              "radial-gradient(circle at 50% 40%, #22D3EE 0%, rgba(167, 139, 250, 0.42) 52%, transparent 76%)",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          index="OS"
          kicker={t.studio.kicker}
          title={t.studio.title}
          description={t.studio.description}
        />

        {/* macOS Obsidian Glass Desktop Frame */}
        <motion.div
          initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.72, ease: EASE }}
          className="relative overflow-hidden rounded-[26px] border border-white/15 bg-[#070B16] shadow-[0_32px_100px_-24px_rgba(0,0,0,0.92),0_0_0_1px_rgba(255,255,255,0.06),0_0_64px_-24px_rgba(34,211,238,0.22)] sm:rounded-[32px]"
        >
          {/* Specular Top Display Edge Highlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 z-30 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent"
          />

          {/* Realistic Blurred Wallpaper + Obsidian Aurora Lighting */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
          >
            <img
              src="/images/portfolio/wallpaper.png"
              alt=""
              className="h-full w-full scale-105 object-cover opacity-30 blur-[3px] saturate-125"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(110% 80% at 15% 10%, rgba(34, 211, 238, 0.16) 0%, transparent 55%), radial-gradient(90% 80% at 88% 85%, rgba(167, 139, 250, 0.18) 0%, transparent 55%), linear-gradient(180deg, rgba(6, 9, 17, 0.68) 0%, rgba(6, 9, 17, 0.84) 100%)",
              }}
            />
          </div>

          {/* Authentic Top macOS Menu Bar */}
          <div className="relative z-20 flex items-center justify-between gap-2 border-b border-white/10 bg-[#060911]/75 px-3.5 py-2 text-[11px] text-foreground/90 backdrop-blur-xl sm:px-5">
            <div className="flex min-w-0 items-center gap-3">
              {/* Studio OS Mark */}
              <span
                aria-hidden="true"
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-accent-cyan/25 to-accent-violet/25 text-accent-cyan ring-1 ring-white/15"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-3.5 w-3.5 fill-current"
                  aria-hidden="true"
                >
                  <path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z" />
                </svg>
              </span>

              <span className="truncate font-semibold tracking-tight text-white">
                {appMeta[activeApp].label}
              </span>

              <div className="hidden items-center gap-3.5 text-foreground-secondary md:flex">
                <span className="cursor-default transition-colors hover:text-white">
                  File
                </span>
                <span className="cursor-default transition-colors hover:text-white">
                  Edit
                </span>
                <span className="cursor-default transition-colors hover:text-white">
                  View
                </span>
                <span className="cursor-default transition-colors hover:text-white">
                  Window
                </span>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              {/* Live Status Pill */}
              <span className="hidden items-center gap-1.5 rounded-full border border-accent-emerald/30 bg-accent-emerald/10 px-2.5 py-0.5 font-mono text-[10px] text-accent-emerald sm:inline-flex">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-emerald opacity-75" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent-emerald" />
                </span>
                Yangon · Online
              </span>

              {/* Quick Language Toggle in Menu Bar */}
              <button
                type="button"
                onClick={toggleLang}
                aria-label={t.nav.langLabel}
                className="rounded-md border border-white/10 bg-white/[0.06] px-2 py-0.5 font-mono text-[10px] font-medium text-foreground transition-colors hover:border-accent-cyan/40 hover:text-accent-cyan"
              >
                {lang === "en" ? "EN" : "MY"}
              </button>

              {/* Live Yangon Clock */}
              <span className="font-mono text-[11px] tabular-nums text-foreground/90">
                {clockText}
              </span>
            </div>
          </div>

          {/* Desktop Workspace Area */}
          <div className="relative z-10 px-3 pb-5 pt-4 sm:px-6 sm:pb-7 sm:pt-6">
            {/* Active Frosted Glass Application Window */}
            <div className="relative overflow-hidden rounded-2xl border border-white/12 bg-[#0B1120]/82 shadow-[0_24px_64px_-20px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.09)] backdrop-blur-2xl">
              {/* Window Specular Top Highlight */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
              />

              {/* Window Chrome Title Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-white/[0.03] px-3.5 py-2.5 sm:px-5">
                {/* Traffic Lights */}
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="h-3 w-3 rounded-full bg-[#FF5F56] shadow-[inset_0_1px_1px_rgba(255,255,255,0.45)] ring-1 ring-black/25"
                  />
                  <span
                    aria-hidden="true"
                    className="h-3 w-3 rounded-full bg-[#FFBD2E] shadow-[inset_0_1px_1px_rgba(255,255,255,0.45)] ring-1 ring-black/25"
                  />
                  <span
                    aria-hidden="true"
                    className="h-3 w-3 rounded-full bg-[#27C93F] shadow-[inset_0_1px_1px_rgba(255,255,255,0.45)] ring-1 ring-black/25"
                  />
                  <span className="ml-2 hidden font-mono text-[11px] text-foreground-muted lg:inline">
                    {appMeta[activeApp].path}
                  </span>
                </div>

                {/* Window App Switcher Tabs */}
                <div
                  role="tablist"
                  aria-label="Studio OS applications"
                  className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#060911]/70 p-1"
                >
                  {(["showcase", "awards", "terminal"] as StudioApp[]).map(
                    (appId) => {
                      const isActive = activeApp === appId;
                      return (
                        <button
                          key={appId}
                          role="tab"
                          type="button"
                          aria-selected={isActive}
                          onClick={() => setActiveApp(appId)}
                          className={`relative rounded-lg px-2.5 py-1 font-mono text-[10px] font-medium transition-colors sm:px-3 sm:text-[11px] ${
                            isActive
                              ? "text-white"
                              : "text-foreground-secondary hover:text-white"
                          }`}
                        >
                          {isActive && (
                            <motion.span
                              layoutId="studio-window-tab"
                              transition={{
                                type: "spring",
                                stiffness: 420,
                                damping: 32,
                              }}
                              className="absolute inset-0 rounded-lg border border-accent-cyan/35 bg-gradient-to-r from-accent-cyan/20 to-accent-violet/20"
                            />
                          )}
                          <span className="relative z-10">
                            {appId === "showcase"
                              ? "Showcase"
                              : appId === "awards"
                              ? "Awards"
                              : "Terminal"}
                          </span>
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              {/* Window Viewport Body */}
              <div className="min-h-[470px] p-4 sm:p-6 md:p-7">
                <AnimatePresence mode="wait">
                  {/* APP 1: FLAGSHIP SHOWCASE */}
                  {activeApp === "showcase" && (
                    <motion.div
                      key="showcase"
                      initial={
                        prefersReduced
                          ? { opacity: 1 }
                          : { opacity: 0, y: 12, scale: 0.99 }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={
                        prefersReduced
                          ? { opacity: 0 }
                          : { opacity: 0, y: -10, scale: 0.99 }
                      }
                      transition={{ duration: 0.28, ease: EASE }}
                      className="space-y-6"
                    >
                      <div className="flex flex-wrap items-end justify-between gap-3">
                        <div>
                          <span className="inline-flex items-center gap-2 rounded-full border border-accent-cyan/30 bg-accent-cyan/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-accent-cyan">
                            Safari · {appMeta.showcase.badge}
                          </span>
                          <h3 className="mt-3 font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
                            {t.studio.flagship.heading}
                          </h3>
                          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-foreground-secondary sm:text-sm">
                            {t.studio.flagship.subheading}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                        {t.studio.flagship.items.map((item, idx) => (
                          <motion.article
                            key={item.id}
                            initial={
                              prefersReduced
                                ? { opacity: 1 }
                                : { opacity: 0, y: 16 }
                            }
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              duration: 0.4,
                              delay: idx * 0.07,
                              ease: EASE,
                            }}
                            whileHover={
                              prefersReduced
                                ? undefined
                                : {
                                    y: -6,
                                    rotateX: 1.5,
                                    rotateY: -1.5,
                                    transition: { duration: 0.25, ease: EASE },
                                  }
                            }
                            style={{ transformPerspective: 900 }}
                            className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0D1426]/85 shadow-[0_14px_34px_-16px_rgba(0,0,0,0.8)] transition-colors hover:border-accent-cyan/40"
                          >
                            {/* Preview Image */}
                            <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/10 bg-[#060911]">
                              <img
                                src={item.image}
                                alt={item.title}
                                loading="lazy"
                                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                              />
                              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D1426]/85 via-transparent to-transparent" />
                              <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-[#060911]/75 px-2.5 py-0.5 font-mono text-[10px] text-accent-cyan backdrop-blur-md">
                                0{idx + 1}
                              </span>
                            </div>

                            {/* Card Content */}
                            <div className="flex flex-1 flex-col justify-between gap-4 p-4 sm:p-5">
                              <div>
                                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent-emerald">
                                  {item.subtitle}
                                </p>
                                <h4 className="mt-1.5 font-display text-lg font-bold text-white">
                                  {item.title}
                                </h4>
                                <p className="mt-2 text-xs leading-relaxed text-foreground-secondary">
                                  {item.description}
                                </p>
                              </div>

                              <div className="space-y-4">
                                {/* Glowing Tag Pills */}
                                <div className="flex flex-wrap gap-1.5">
                                  {item.tags.map((tag) => (
                                    <span
                                      key={tag}
                                      className="rounded-full border border-accent-cyan/20 bg-accent-cyan/[0.08] px-2.5 py-0.5 font-mono text-[10px] text-accent-cyan/95 shadow-[0_0_12px_rgba(34,211,238,0.12)]"
                                    >
                                      {tag}
                                    </span>
                                  ))}
                                </div>

                                {/* Action Buttons */}
                                <div className="flex items-center gap-2 pt-1">
                                  <a
                                    href={item.liveUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-accent-cyan to-accent-emerald px-3 py-2 text-xs font-semibold text-[#060911] shadow-[0_0_24px_-8px_rgba(34,211,238,0.6)] transition-transform hover:scale-[1.02]"
                                  >
                                    <span>{t.studio.flagship.liveDemo}</span>
                                    <svg
                                      viewBox="0 0 20 20"
                                      fill="currentColor"
                                      className="h-3.5 w-3.5"
                                      aria-hidden="true"
                                    >
                                      <path
                                        fillRule="evenodd"
                                        d="M5.22 14.78a.75.75 0 001.06 0l7.22-7.22v5.69a.75.75 0 001.5 0v-7.5a.75.75 0 00-.75-.75h-7.5a.75.75 0 000 1.5h5.69l-7.22 7.22a.75.75 0 000 1.06z"
                                        clipRule="evenodd"
                                      />
                                    </svg>
                                  </a>
                                  <a
                                    href={item.githubUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.05] px-3 py-2 text-xs font-medium text-foreground transition-colors hover:border-white/30 hover:bg-white/[0.1] hover:text-white"
                                  >
                                    <svg
                                      viewBox="0 0 24 24"
                                      fill="currentColor"
                                      className="h-3.5 w-3.5"
                                      aria-hidden="true"
                                    >
                                      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.18 1.18a11.06 11.06 0 015.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.77.11 3.06.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.67.8.56A11.51 11.51 0 0023.5 12C23.5 5.65 18.35.5 12 .5z" />
                                    </svg>
                                    <span>{t.studio.flagship.sourceCode}</span>
                                  </a>
                                </div>
                              </div>
                            </div>
                          </motion.article>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {/* APP 2: AWARDS & RECOGNITION */}
                  {activeApp === "awards" && (
                    <motion.div
                      key="awards"
                      initial={
                        prefersReduced
                          ? { opacity: 1 }
                          : { opacity: 0, y: 12, scale: 0.99 }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={
                        prefersReduced
                          ? { opacity: 0 }
                          : { opacity: 0, y: -10, scale: 0.99 }
                      }
                      transition={{ duration: 0.28, ease: EASE }}
                      className="grid grid-cols-1 gap-6 lg:grid-cols-12"
                    >
                      {/* Left Column: Award Narrative & Metadata */}
                      <div className="flex flex-col justify-between gap-5 lg:col-span-5">
                        <div className="space-y-4">
                          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-400/10 px-3.5 py-1 font-mono text-[11px] font-semibold text-amber-300 shadow-[0_0_24px_-6px_rgba(251,191,36,0.45)]">
                            <span aria-hidden="true">🏆</span>
                            <span>{t.studio.awards.badge}</span>
                          </div>

                          <div>
                            <h3 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                              {t.studio.awards.title}
                            </h3>
                            <p className="mt-1.5 text-sm font-medium text-accent-cyan">
                              {t.studio.awards.institution}
                            </p>
                          </div>

                          <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#060911]/65 px-3.5 py-2 text-xs">
                            <span className="font-mono uppercase tracking-[0.18em] text-foreground-muted">
                              {t.studio.awards.sessionLabel}:
                            </span>
                            <span className="font-mono font-semibold text-white">
                              {t.studio.awards.session}
                            </span>
                          </div>

                          <div className="rounded-2xl border border-white/10 bg-[#060911]/60 p-4">
                            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-accent-violet">
                              {t.studio.awards.narrativeLabel}
                            </p>
                            <p className="mt-2 text-xs leading-relaxed text-foreground-secondary sm:text-sm">
                              {t.studio.awards.narrative}
                            </p>
                          </div>
                        </div>

                        <div>
                          <p className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.22em] text-foreground-muted">
                            {t.studio.awards.competenciesLabel}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {COMPETENCIES.map((skill) => (
                              <span
                                key={skill}
                                className="rounded-full border border-accent-violet/25 bg-accent-violet/10 px-3 py-1 font-mono text-[11px] text-accent-violet"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Right Column: Bento Photo Gallery */}
                      <div className="flex flex-col gap-3 lg:col-span-7">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-foreground-muted">
                            UCSTGO Gallery · 4 Photos
                          </span>
                          <span className="font-mono text-[10px] text-accent-cyan">
                            {t.studio.awards.galleryHint}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {AWARD_PHOTOS.map((photo, idx) => {
                            const title =
                              lang === "my" ? photo.titleMy : photo.titleEn;
                            return (
                              <motion.button
                                key={photo.src}
                                type="button"
                                onClick={() => setLightboxIdx(idx)}
                                whileHover={
                                  prefersReduced ? undefined : { scale: 1.015 }
                                }
                                transition={{ duration: 0.22, ease: EASE }}
                                className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-[#060911] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan ${
                                  idx === 0
                                    ? "aspect-[16/10] sm:col-span-2"
                                    : idx === 3
                                    ? "aspect-[16/9] sm:col-span-2"
                                    : "aspect-[4/3]"
                                }`}
                              >
                                <img
                                  src={photo.src}
                                  alt={title}
                                  loading="lazy"
                                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#060911]/90 via-[#060911]/20 to-transparent opacity-80 transition-opacity group-hover:opacity-95" />
                                <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
                                  <div>
                                    <p className="text-xs font-semibold text-white sm:text-sm">
                                      {title}
                                    </p>
                                  </div>
                                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur-md transition-transform group-hover:scale-110">
                                    <svg
                                      viewBox="0 0 20 20"
                                      fill="currentColor"
                                      className="h-3.5 w-3.5"
                                      aria-hidden="true"
                                    >
                                      <path d="M13.28 7.78l3.22-3.22v2.69a.75.75 0 001.5 0v-4.5a.75.75 0 00-.75-.75h-4.5a.75.75 0 000 1.5h2.69l-3.22 3.22a.75.75 0 001.06 1.06zM2 17.25v-4.5a.75.75 0 011.5 0v2.69l3.22-3.22a.75.75 0 011.06 1.06L4.56 16.5h2.69a.75.75 0 010 1.5h-4.5a.75.75 0 01-.75-.75z" />
                                    </svg>
                                  </span>
                                </div>
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* APP 3: INTERACTIVE DEVELOPER TERMINAL */}
                  {activeApp === "terminal" && (
                    <motion.div
                      key="terminal"
                      initial={
                        prefersReduced
                          ? { opacity: 1 }
                          : { opacity: 0, y: 12, scale: 0.99 }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={
                        prefersReduced
                          ? { opacity: 0 }
                          : { opacity: 0, y: -10, scale: 0.99 }
                      }
                      transition={{ duration: 0.28, ease: EASE }}
                      className="flex flex-col gap-4"
                    >
                      {/* Terminal Output Container */}
                      <div
                        onClick={() => terminalInputRef.current?.focus()}
                        className="flex h-[350px] flex-col justify-between rounded-2xl border border-white/10 bg-[#050810]/95 p-4 font-mono text-xs shadow-inner sm:h-[380px] sm:p-5 sm:text-[13px]"
                      >
                        <div
                          ref={terminalScrollRef}
                          className="custom-scrollbar flex-1 space-y-1.5 overflow-y-auto pr-1"
                        >
                          {history.map((line) => {
                            const resolvedText =
                              line.text === "__WELCOME_1__"
                                ? t.studio.terminal.welcome1
                                : line.text === "__WELCOME_2__"
                                ? t.studio.terminal.welcome2
                                : line.text;

                            const colorClass =
                              line.kind === "command"
                                ? "text-white"
                                : line.kind === "accent"
                                ? "text-accent-cyan"
                                : line.kind === "success"
                                ? "text-accent-emerald"
                                : line.kind === "error"
                                ? "text-accent-coral"
                                : line.kind === "muted"
                                ? "text-foreground-muted"
                                : "text-foreground/90";

                            return (
                              <motion.div
                                key={line.id}
                                initial={
                                  prefersReduced
                                    ? { opacity: 1 }
                                    : { opacity: 0, x: -4 }
                                }
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.16 }}
                                className={`break-words leading-relaxed whitespace-pre-wrap ${colorClass}`}
                              >
                                {line.kind === "command" ? (
                                  <span>
                                    <span className="text-accent-emerald">
                                      xennus@studio-os
                                    </span>{" "}
                                    <span className="text-accent-violet">~</span>{" "}
                                    <span className="text-accent-cyan">%</span>{" "}
                                    {resolvedText}
                                  </span>
                                ) : (
                                  resolvedText
                                )}
                              </motion.div>
                            );
                          })}
                        </div>

                        {/* Interactive Command Prompt */}
                        <form
                          onSubmit={handleTerminalSubmit}
                          className="mt-3 flex items-center gap-2 border-t border-white/10 pt-3"
                        >
                          <span className="hidden shrink-0 text-accent-emerald sm:inline">
                            xennus
                          </span>
                          <span className="shrink-0 text-accent-cyan">%</span>
                          <input
                            ref={terminalInputRef}
                            type="text"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyDown={handleTerminalKeyDown}
                            placeholder={t.studio.terminal.placeholder}
                            spellCheck={false}
                            autoComplete="off"
                            aria-label="Developer terminal command input"
                            className="min-w-0 flex-1 bg-transparent font-mono text-xs text-white placeholder:text-foreground-muted focus:outline-none sm:text-[13px]"
                          />
                          <button
                            type="submit"
                            className="shrink-0 rounded-lg border border-accent-cyan/35 bg-accent-cyan/15 px-2.5 py-1 text-[11px] font-semibold text-accent-cyan transition-colors hover:bg-accent-cyan/25"
                          >
                            Run ↵
                          </button>
                        </form>
                      </div>

                      {/* Clickable Quick-Command Chips */}
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[11px] text-foreground-muted">
                          {t.studio.terminal.quickRun}
                        </span>
                        {QUICK_COMMANDS.map((cmd) => (
                          <button
                            key={cmd}
                            type="button"
                            onClick={() => executeCommand(cmd)}
                            className="rounded-full border border-white/12 bg-white/[0.05] px-3 py-1 font-mono text-[11px] text-foreground-secondary transition-all hover:border-accent-cyan/45 hover:bg-accent-cyan/12 hover:text-accent-cyan active:scale-95"
                          >
                            {cmd}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* OS Hint */}
            <p className="mt-4 text-center font-mono text-[11px] text-foreground-muted">
              {t.studio.osHint}
            </p>

            {/* Animated macOS Magnification Dock */}
            <div className="mt-3 flex justify-center">
              <div className="inline-flex items-end gap-2 rounded-2xl border border-white/15 bg-white/[0.08] px-3 py-2 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-2xl sm:gap-3 sm:px-4">
                {dockApps.map((app) => {
                  const isActive = activeApp === app.id;
                  return (
                    <div
                      key={app.id}
                      className="group relative flex flex-col items-center"
                    >
                      {/* Hover Tooltip */}
                      <span className="pointer-events-none absolute -top-9 whitespace-nowrap rounded-lg border border-white/15 bg-[#060911]/95 px-2.5 py-1 font-mono text-[10px] text-white opacity-0 shadow-lg transition-all duration-150 group-hover:-translate-y-0.5 group-hover:opacity-100">
                        {app.label}
                      </span>

                      <motion.button
                        type="button"
                        onClick={() => setActiveApp(app.id)}
                        aria-label={app.label}
                        aria-pressed={isActive}
                        whileHover={
                          prefersReduced
                            ? undefined
                            : { scale: 1.24, y: -8 }
                        }
                        whileTap={prefersReduced ? undefined : { scale: 0.94 }}
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 22,
                        }}
                        className={`relative flex h-11 w-11 items-center justify-center rounded-xl border transition-colors sm:h-12 sm:w-12 ${
                          isActive
                            ? "border-accent-cyan/50 bg-white/15 shadow-[0_0_24px_-4px_rgba(34,211,238,0.55)]"
                            : "border-white/10 bg-white/[0.06] hover:border-white/25 hover:bg-white/12"
                        }`}
                      >
                        <img
                          src={app.icon}
                          alt={app.label}
                          className="h-8 w-8 object-contain drop-shadow-md sm:h-9 sm:w-9"
                        />
                      </motion.button>

                      {/* Active Indicator Dot */}
                      <span
                        aria-hidden="true"
                        className={`mt-1.5 h-1 w-1 rounded-full transition-all ${
                          isActive
                            ? "scale-100 bg-accent-cyan shadow-[0_0_8px_#22D3EE]"
                            : "scale-0 bg-transparent"
                        }`}
                      />
                    </div>
                  );
                })}

                {/* Dock Divider */}
                <span
                  aria-hidden="true"
                  className="mx-0.5 mb-2 h-8 w-px bg-white/15"
                />

                {/* Contact Dock Shortcut */}
                <div className="group relative flex flex-col items-center">
                  <span className="pointer-events-none absolute -top-9 whitespace-nowrap rounded-lg border border-white/15 bg-[#060911]/95 px-2.5 py-1 font-mono text-[10px] text-white opacity-0 shadow-lg transition-all duration-150 group-hover:-translate-y-0.5 group-hover:opacity-100">
                    {t.nav.contact}
                  </span>
                  <motion.button
                    type="button"
                    onClick={scrollToContact}
                    aria-label={t.nav.contact}
                    whileHover={
                      prefersReduced ? undefined : { scale: 1.24, y: -8 }
                    }
                    whileTap={prefersReduced ? undefined : { scale: 0.94 }}
                    transition={{
                      type: "spring",
                      stiffness: 420,
                      damping: 22,
                    }}
                    className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] transition-colors hover:border-accent-emerald/50 hover:bg-white/12 sm:h-12 sm:w-12"
                  >
                    <img
                      src="/images/portfolio/contact.png"
                      alt={t.nav.contact}
                      className="h-8 w-8 object-contain drop-shadow-md sm:h-9 sm:w-9"
                    />
                  </motion.button>
                  <span aria-hidden="true" className="mt-1.5 h-1 w-1" />
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Animated Fullscreen Awards Lightbox Modal */}
      <AnimatePresence>
        {activePhoto && lightboxIdx !== null && (
          <motion.div
            key="awards-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setLightboxIdx(null)}
            role="dialog"
            aria-modal="true"
            aria-label={lang === "my" ? activePhoto.titleMy : activePhoto.titleEn}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xl sm:p-8"
          >
            <motion.div
              initial={
                prefersReduced
                  ? { opacity: 1 }
                  : { opacity: 0, scale: 0.94, y: 14 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={
                prefersReduced
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.95, y: 10 }
              }
              transition={{ duration: 0.24, ease: EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-white/15 bg-[#0B1120]/95 shadow-[0_32px_90px_rgba(0,0,0,0.9)]"
            >
              {/* Lightbox Top Bar */}
              <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-6">
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-bold text-white sm:text-base">
                    {lang === "my" ? activePhoto.titleMy : activePhoto.titleEn}
                  </p>
                  <p className="font-mono text-[11px] text-foreground-muted">
                    {lightboxIdx + 1} / {AWARD_PHOTOS.length} · UCSTGO 2024–2025
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxIdx(null)}
                  aria-label="Close lightbox"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-foreground transition-colors hover:border-white/30 hover:bg-white/15 hover:text-white"
                >
                  ✕
                </button>
              </div>

              {/* Lightbox Image */}
              <div className="relative flex max-h-[68vh] items-center justify-center bg-[#050810]">
                <img
                  src={activePhoto.src}
                  alt={lang === "my" ? activePhoto.titleMy : activePhoto.titleEn}
                  className="max-h-[68vh] w-full object-contain"
                />

                {/* Prev / Next Controls */}
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx(
                      (lightboxIdx - 1 + AWARD_PHOTOS.length) %
                        AWARD_PHOTOS.length
                    )
                  }
                  aria-label="Previous photo"
                  className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-md transition-colors hover:border-accent-cyan/60 hover:bg-black/80"
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((lightboxIdx + 1) % AWARD_PHOTOS.length)
                  }
                  aria-label="Next photo"
                  className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-md transition-colors hover:border-accent-cyan/60 hover:bg-black/80"
                >
                  ›
                </button>
              </div>

              {/* Lightbox Caption */}
              <div className="border-t border-white/10 px-4 py-3.5 sm:px-6">
                <p className="text-xs leading-relaxed text-foreground-secondary sm:text-sm">
                  {lang === "my" ? activePhoto.captionMy : activePhoto.captionEn}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
