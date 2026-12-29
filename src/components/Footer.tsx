"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/lib/i18n";
import { Magnetic } from "./MotionPrimitives";

const SOCIALS = [
  {
    label: "GitHub",
    href: "https://github.com/Xennus352",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
        <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-2.17c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.7 1.25 3.35.96.1-.75.4-1.25.72-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.24 2.76.12 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.26 5.68.41.35.78 1.05.78 2.12v3.14c0 .3.2.66.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
      </svg>
    ),
  },
  {
    label: "Telegram",
    href: "https://t.me/kazue352",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
        <path d="M21.94 2.4 19 20.6c-.17 1.02-.84 1.27-1.7.79l-4.7-3.47-2.27 2.18c-.25.25-.46.46-.94.46l.34-4.78L18.1 5.6c.38-.34-.08-.53-.59-.19L6.2 12.67l-4.63-1.45c-1-.31-1.03-1.01.22-1.49L20.45 1c.83-.31 1.56.19 1.49 1.4Z" />
      </svg>
    ),
  },
] as const;

export default function Footer() {
  const { lang, t } = useLanguage();
  const prefersReduced = useReducedMotion();
  const isMy = lang === "my";

  const quickLinks = [
    { label: t.nav.about, href: "#about" },
    { label: t.nav.skills, href: "#skills" },
    { label: t.nav.studio, href: "#studio" },
    { label: t.nav.projects, href: "#projects" },
    { label: t.nav.activity, href: "#activity" },
    { label: t.nav.contact, href: "#contact" },
  ] as const;

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? "auto" : "smooth",
    });
  };

  return (
    <footer className="relative overflow-hidden pt-20">
      {/* Subtle Aurora Gradient Divider */}
      <div className="relative mx-auto max-w-6xl px-6">
        <div
          aria-hidden="true"
          className="h-px w-full bg-gradient-to-r from-transparent via-accent-cyan/60 to-transparent"
        />
        <div
          aria-hidden="true"
          className="mx-auto -mt-px h-[2px] w-48 bg-gradient-to-r from-accent-cyan via-accent-emerald to-accent-violet blur-[2px]"
        />
      </div>

      {/* Ambient Footer Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 flex justify-center overflow-hidden"
      >
        <div
          className="h-[280px] w-[720px] translate-y-1/2 rounded-full opacity-20 blur-[120px]"
          style={{
            background:
              "radial-gradient(circle, rgba(34,211,238,0.6) 0%, rgba(167,139,250,0.45) 55%, transparent 80%)",
          }}
        />
      </div>

      <div className="relative mx-auto max-w-6xl px-6 pt-12 pb-8">
        <div className="grid grid-cols-1 items-start gap-10 md:grid-cols-12 md:items-center">
          {/* Brand Column */}
          <div className="md:col-span-4">
            <a href="#top" className="inline-flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-surface-elevated font-display text-xs font-bold tracking-wider text-foreground">
                SM
              </span>
              <span className="flex flex-col leading-tight">
                <span className="font-display text-lg font-semibold tracking-tight text-foreground">
                  Soe Moe Kyaw
                </span>
                <span className="text-[11px] text-foreground-muted">
                  {t.nav.brandRole}
                </span>
              </span>
            </a>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-foreground-secondary">
              {t.footer.tagline}
            </p>
          </div>

          {/* Quick Navigation */}
          <div className="md:col-span-5">
            <p
              className={`mb-2.5 text-foreground-muted md:text-center ${
                isMy
                  ? "text-xs font-medium tracking-normal"
                  : "font-mono text-[10px] uppercase tracking-[0.24em]"
              }`}
            >
              {t.footer.navTitle}
            </p>
            <nav
              aria-label={t.footer.navTitle}
              className="flex flex-wrap items-center gap-x-5 gap-y-2.5 md:justify-center"
            >
              {quickLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className={`text-foreground-secondary transition-colors duration-200 hover:text-accent-cyan ${
                    isMy
                      ? "text-xs font-medium tracking-normal"
                      : "font-mono text-[11px] uppercase tracking-[0.2em]"
                  }`}
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          {/* Socials & Back to Top */}
          <div className="flex flex-col gap-2.5 md:col-span-3 md:items-end">
            <p
              className={`text-foreground-muted ${
                isMy
                  ? "text-xs font-medium tracking-normal"
                  : "font-mono text-[10px] uppercase tracking-[0.24em]"
              }`}
            >
              {t.footer.connectTitle}
            </p>
            <div className="flex items-center justify-between gap-3 md:justify-end">
              <div className="flex items-center gap-2.5">
                {SOCIALS.map((social) => (
                  <Magnetic key={social.label} strength={0.28}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      aria-label={social.label}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-surface/80 text-foreground-secondary transition-all duration-300 hover:border-accent-cyan/60 hover:bg-accent-cyan/10 hover:text-accent-cyan hover:shadow-[0_0_20px_-4px_rgba(34,211,238,0.5)]"
                    >
                      {social.icon}
                    </a>
                  </Magnetic>
                ))}
              </div>

              <Magnetic strength={0.25}>
                <motion.button
                  type="button"
                  onClick={scrollToTop}
                  aria-label={t.footer.backToTop}
                  whileHover={prefersReduced ? undefined : { y: -2 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.95 }}
                  className={`group inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-white/12 bg-surface-elevated/80 px-4 text-foreground-secondary transition-all duration-300 hover:border-accent-emerald/55 hover:text-foreground hover:shadow-[0_0_24px_-6px_rgba(52,211,153,0.55)] ${
                    isMy
                      ? "text-xs font-medium tracking-normal"
                      : "font-mono text-[11px] uppercase tracking-[0.2em]"
                  }`}
                >
                  <span>{t.footer.backToTop}</span>
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    className="h-3.5 w-3.5 text-accent-emerald transition-transform duration-300 group-hover:-translate-y-0.5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8 12.5V3.5M4 7.5L8 3.5L12 7.5"
                    />
                  </svg>
                </motion.button>
              </Magnetic>
            </div>
          </div>
        </div>

        {/* Legal & Tech Credit Bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/[0.08] pt-6 text-center md:flex-row md:text-left">
          <p
            className={`text-foreground-muted ${
              isMy
                ? "text-xs tracking-normal"
                : "font-mono text-[11px] uppercase tracking-[0.2em]"
            }`}
          >
            © 2026 Soe Moe Kyaw — {t.footer.rights}
          </p>
          <p
            className={`text-foreground-muted ${
              isMy
                ? "text-xs tracking-normal"
                : "font-mono text-[11px] uppercase tracking-[0.2em]"
            }`}
          >
            {t.footer.builtWith}
          </p>
        </div>
      </div>

      {/* Oversized Responsive Watermark Typography */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative mt-2 select-none overflow-hidden"
      >
        <motion.div
          initial={prefersReduced ? { opacity: 0.1 } : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 0.1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="text-outline whitespace-nowrap text-center font-display text-[clamp(3.1rem,13.8vw,13.5rem)] font-bold leading-[0.82] tracking-tighter"
        >
          SOE MOE KYAW
        </motion.div>
      </div>
    </footer>
  );
}
