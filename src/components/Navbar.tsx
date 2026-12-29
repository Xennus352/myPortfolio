"use client";

import { AnimatePresence, motion, useScroll } from "framer-motion";
import { useEffect, useState } from "react";
import { useLanguage, type Language } from "@/lib/i18n";
import { Magnetic, ScrollProgressBar } from "./MotionPrimitives";

const SECTION_IDS = [
  "about",
  "skills",
  "studio",
  "projects",
  "activity",
  "contact",
] as const;

function LanguageToggle({
  lang,
  setLang,
  ariaLabel,
  layoutId = "lang-pill",
  compact = false,
}: {
  lang: Language;
  setLang: (next: Language) => void;
  ariaLabel: string;
  layoutId?: string;
  compact?: boolean;
}) {
  const options: { value: Language; label: string }[] = [
    { value: "en", label: "EN" },
    { value: "my", label: "မြန်မာ" },
  ];

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`relative inline-flex items-center rounded-full border border-white/12 bg-surface-elevated/80 p-0.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-md ${
        compact ? "text-[11px]" : "text-[11px]"
      }`}
    >
      {options.map((opt) => {
        const active = lang === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => setLang(opt.value)}
            className={`relative z-10 cursor-pointer rounded-full px-2.5 py-1.5 leading-snug font-medium transition-colors duration-200 ${
              opt.value === "en"
                ? "font-mono tracking-[0.12em]"
                : "tracking-normal"
            } ${
              active
                ? "text-foreground"
                : "text-foreground-muted hover:text-foreground-secondary"
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{
                  type: "spring",
                  stiffness: 420,
                  damping: 32,
                }}
                className="absolute inset-0 -z-10 rounded-full border border-accent-cyan/45 bg-gradient-to-r from-accent-cyan/25 via-accent-emerald/20 to-accent-cyan/20 shadow-[0_0_16px_-3px_rgba(34,211,238,0.65),inset_0_1px_0_rgba(255,255,255,0.2)]"
              />
            )}
            <span className="relative whitespace-nowrap">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default function Navbar() {
  const { lang, setLang, t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>("");
  const { scrollY } = useScroll();

  const isMy = lang === "my";

  const navLinks = [
    { label: t.nav.about, href: "#about", id: "about" },
    { label: t.nav.skills, href: "#skills", id: "skills" },
    { label: t.nav.studio, href: "#studio", id: "studio" },
    { label: t.nav.projects, href: "#projects", id: "projects" },
    { label: t.nav.activity, href: "#activity", id: "activity" },
    { label: t.nav.contact, href: "#contact", id: "contact" },
  ] as const;

  useEffect(() => {
    const updateScrolled = (y: number) => {
      setScrolled(y > 32);
      if (y < 140) {
        setActiveId("");
      }
    };

    updateScrolled(scrollY.get());
    return scrollY.on("change", updateScrolled);
  }, [scrollY]);

  useEffect(() => {
    const sections = SECTION_IDS.map((id) =>
      document.getElementById(id)
    ).filter((el): el is HTMLElement => el !== null);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-25% 0px -55% 0px",
        threshold: [0.1, 0.3, 0.6],
      }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  return (
    <>
      <ScrollProgressBar />

      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
        <div
          className={`pointer-events-auto mx-auto transition-all duration-500 ease-out ${
            scrolled ? "max-w-5xl" : "max-w-6xl"
          }`}
        >
          <nav
            aria-label="Primary"
            className={`relative flex items-center justify-between gap-2 rounded-full px-3 py-2 transition-all duration-500 sm:px-4 ${
              scrolled
                ? "border border-white/14 bg-surface/85 shadow-[0_14px_42px_-12px_rgba(2,6,23,0.9),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl"
                : "border border-white/[0.08] bg-surface/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md"
            }`}
          >
            {/* Subtle top aurora hairline when scrolled */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-8 -top-px h-px bg-gradient-to-r from-transparent via-accent-cyan/60 to-transparent transition-opacity duration-500 ${
                scrolled ? "opacity-100" : "opacity-0"
              }`}
            />

            {/* Brand Monogram */}
            <Magnetic strength={0.18}>
              <a
                href="#top"
                onClick={() => setMobileOpen(false)}
                className="group flex shrink-0 items-center gap-2.5 rounded-full py-0.5 pr-1 focus-visible:outline-none"
              >
                <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-surface-elevated font-display text-xs font-bold tracking-wider text-foreground shadow-inner">
                  <span className="absolute inset-0 -translate-x-full bg-gradient-to-br from-accent-cyan via-accent-emerald to-accent-violet transition-transform duration-500 ease-out group-hover:translate-x-0" />
                  <span className="relative transition-colors duration-300 group-hover:text-background">
                    SM
                  </span>
                </span>
                <span className="flex flex-col leading-tight">
                  <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-foreground transition-colors group-hover:text-accent-cyan">
                    <span className="hidden sm:inline">Soe Moe Kyaw</span>
                    <span className="sm:hidden">SMK</span>
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-accent-emerald shadow-[0_0_8px_rgba(52,211,153,0.9)]"
                    />
                  </span>
                  <span
                    className={`hidden text-[10px] text-foreground-muted xl:inline ${
                      isMy ? "tracking-normal" : "tracking-[0.06em]"
                    }`}
                  >
                    {t.nav.brandRole}
                  </span>
                </span>
              </a>
            </Magnetic>

            {/* Desktop Pill Links */}
            <div className="hidden items-center gap-0.5 lg:flex">
              {navLinks.map((link) => {
                const isActive = activeId === link.id;
                return (
                  <Magnetic key={link.href} strength={0.2}>
                    <a
                      href={link.href}
                      aria-current={isActive ? "page" : undefined}
                      className={`relative whitespace-nowrap rounded-full px-3 py-2 transition-colors duration-200 ${
                        isMy
                          ? "text-[12px] font-medium tracking-normal"
                          : "font-mono text-[11px] uppercase tracking-[0.16em]"
                      } ${
                        isActive
                          ? "text-foreground"
                          : "text-foreground-secondary hover:text-foreground"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="navbar-active-pill"
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 32,
                          }}
                          className="absolute inset-0 -z-10 rounded-full border border-accent-cyan/30 bg-accent-cyan/10 shadow-[0_0_20px_-4px_rgba(34,211,238,0.35)]"
                        />
                      )}
                      {link.label}
                    </a>
                  </Magnetic>
                );
              })}
            </div>

            {/* Desktop Language Switcher & CTA */}
            <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
              <LanguageToggle
                lang={lang}
                setLang={setLang}
                ariaLabel={t.nav.langLabel}
                layoutId="lang-pill"
              />

              <Magnetic strength={0.22}>
                <a
                  href="#contact"
                  className={`group relative inline-flex items-center gap-2 overflow-hidden whitespace-nowrap rounded-full border border-accent-cyan/35 bg-gradient-to-r from-accent-cyan/15 via-accent-emerald/15 to-accent-violet/15 px-4 py-2 font-medium text-foreground transition-all duration-300 hover:border-accent-cyan/70 hover:shadow-[0_0_24px_-4px_rgba(34,211,238,0.5)] ${
                    isMy
                      ? "text-[12px] tracking-normal"
                      : "font-mono text-[11px] uppercase tracking-[0.16em]"
                  }`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-accent-cyan transition-transform duration-300 group-hover:scale-125" />
                  <span>{t.nav.cta}</span>
                </a>
              </Magnetic>
            </div>

            {/* Mobile Controls: Compact Menu Toggle */}
            <div className="flex items-center gap-2 lg:hidden">
              <button
                type="button"
                aria-label={mobileOpen ? t.nav.closeMenu : t.nav.openMenu}
                aria-expanded={mobileOpen}
                aria-controls="mobile-nav-drawer"
                onClick={() => setMobileOpen((prev) => !prev)}
                className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-surface-elevated/70 text-foreground transition-colors hover:border-accent-cyan/40"
              >
                <span className="flex w-4 flex-col items-center justify-center gap-[5px]">
                  <motion.span
                    animate={{
                      rotate: mobileOpen ? 45 : 0,
                      y: mobileOpen ? 3 : 0,
                    }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="h-[1.5px] w-4 rounded-full bg-foreground"
                  />
                  <motion.span
                    animate={{
                      rotate: mobileOpen ? -45 : 0,
                      y: mobileOpen ? -3 : 0,
                    }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="h-[1.5px] w-4 rounded-full bg-foreground"
                  />
                </span>
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* Animated Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              key="mobile-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-background/75 backdrop-blur-md lg:hidden"
            />

            <motion.aside
              id="mobile-nav-drawer"
              key="mobile-drawer"
              aria-label="Mobile Navigation"
              initial={{ opacity: 0, y: -18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -14, scale: 0.98 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="realistic-glass fixed inset-x-4 top-20 z-50 overflow-hidden rounded-3xl p-5 lg:hidden"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-accent-cyan/60 to-transparent"
              />

              {/* Mobile Drawer Header: Role + Language Toggle */}
              <div className="mb-4 flex items-center justify-between gap-3 border-b border-white/10 pb-3.5">
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-semibold text-foreground">
                    Soe Moe Kyaw
                  </p>
                  <p
                    className={`truncate text-xs text-foreground-muted ${
                      isMy ? "tracking-normal" : "tracking-wide"
                    }`}
                  >
                    {t.nav.brandRole}
                  </p>
                </div>

                <LanguageToggle
                  lang={lang}
                  setLang={setLang}
                  ariaLabel={t.nav.langLabel}
                  layoutId="lang-pill-mobile"
                  compact
                />
              </div>

              <div className="flex flex-col gap-1.5">
                {navLinks.map((link, idx) => {
                  const isActive = activeId === link.id;
                  return (
                    <motion.a
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      initial={{ opacity: 0, x: -14 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      transition={{
                        duration: 0.24,
                        delay: idx * 0.04,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className={`flex items-center justify-between rounded-2xl px-4 py-3 transition-colors ${
                        isMy
                          ? "text-sm font-medium tracking-normal"
                          : "font-mono text-xs uppercase tracking-[0.2em]"
                      } ${
                        isActive
                          ? "border border-accent-cyan/30 bg-accent-cyan/10 text-foreground"
                          : "border border-transparent text-foreground-secondary hover:bg-white/[0.04] hover:text-foreground"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span className="font-mono text-[10px] text-foreground-muted">
                          0{idx + 1}
                        </span>
                        <span>{link.label}</span>
                      </span>
                      <span
                        className={`h-1.5 w-1.5 rounded-full transition-opacity ${
                          isActive
                            ? "bg-accent-cyan opacity-100 shadow-[0_0_8px_rgba(34,211,238,0.9)]"
                            : "bg-foreground-muted opacity-30"
                        }`}
                      />
                    </motion.a>
                  );
                })}
              </div>

              <div className="mt-4 border-t border-white/10 pt-4">
                <a
                  href="#contact"
                  onClick={() => setMobileOpen(false)}
                  className={`flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-accent-cyan via-accent-emerald to-accent-violet px-5 py-3 font-semibold text-background shadow-[0_0_30px_-6px_rgba(34,211,238,0.6)] transition-transform active:scale-[0.98] ${
                    isMy
                      ? "text-sm tracking-normal"
                      : "font-mono text-xs uppercase tracking-[0.2em]"
                  }`}
                >
                  <span>{t.nav.cta}</span>
                  <span aria-hidden="true">→</span>
                </a>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
