"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import SectionHeading from "./SectionHeading";
import { useLanguage } from "@/lib/i18n";

const EMAIL = "xennus.dev@gmail.com";
const PHONE_DISPLAY = "+95 9672712095";
const PHONE_HREF = "tel:+959672712095";
const METHODS = ["Telegram", "Gmail", "Phone", "Other"] as const;
type ContactMethod = (typeof METHODS)[number];

const PLACEHOLDERS: Record<ContactMethod, string> = {
  Telegram: "@your_username",
  Gmail: "you@gmail.com",
  Phone: "+959 123 456 789",
  Other: "discord / linkedin / website…",
};

type Status = "idle" | "sending" | "ok" | "error";

type FieldErrors = {
  name?: string;
  handle?: string;
  message?: string;
};

export default function Contact() {
  const { t, lang } = useLanguage();
  const [name, setName] = useState("");
  const [method, setMethod] = useState<ContactMethod>("Telegram");
  const [handle, setHandle] = useState("");
  const [role, setRole] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const channels = useMemo(
    () => [
      {
        id: "telegram",
        label: "Telegram",
        value: "@kazue352",
        href: "https://t.me/kazue352",
        hint: lang === "my" ? "အမြန်ဆုံး" : "Fastest reply",
        accentHover: "hover:border-[#22D3EE]/50 hover:bg-[#22D3EE]/[0.07]",
        iconColor: "text-[#22D3EE]",
        icon: (
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
            <path d="M21.94 2.4 19 20.6c-.17 1.02-.84 1.27-1.7.79l-4.7-3.47-2.27 2.18c-.25.25-.46.46-.94.46l.34-4.78L18.1 5.6c.38-.34-.08-.53-.59-.19L6.2 12.67l-4.63-1.45c-1-.31-1.03-1.01.22-1.49L20.45 1c.83-.31 1.56.19 1.49 1.4Z" />
          </svg>
        ),
      },
      {
        id: "phone",
        label: t.contact.phoneLabel,
        value: PHONE_DISPLAY,
        href: PHONE_HREF,
        hint: lang === "my" ? "တိုက်ရိုက်ခေါ်ရန်" : "Call direct",
        accentHover: "hover:border-[#FB7185]/50 hover:bg-[#FB7185]/[0.07]",
        iconColor: "text-[#FB7185]",
        icon: (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5"
            aria-hidden="true"
          >
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
          </svg>
        ),
      },
      {
        id: "email",
        label: lang === "my" ? "အီးမေးလ်" : "Email",
        value: EMAIL,
        href: `mailto:${EMAIL}`,
        hint: lang === "my" ? "မေးလ်ပို့ရန်" : "Open mail app",
        accentHover: "hover:border-[#34D399]/50 hover:bg-[#34D399]/[0.07]",
        iconColor: "text-[#34D399]",
        icon: (
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
            <path d="M22 7.1v9.9c0 1.66-1.34 3-3 3H5c-1.66 0-3-1.34-3-3V7.1c.16.2.35.38.56.55l8.02 6.7c.84.7 2 .7 2.84 0l8.02-6.7c.21-.17.4-.35.56-.55ZM24 5.6c0-.23-.03-.46-.1-.68-.33-1.37-1.72-2.21-2.58-1.66l-9.12 7.62c-.12.1-.3.1-.42 0L2.6 3.26C1.86 2.7.39 3.42.09 4.86c-.06.22-.09.45-.09.67v.34l10.82 8.28c.72.56 1.73.56 2.45 0L24 5.94v-.34Z" />
          </svg>
        ),
      },
      {
        id: "github",
        label: "GitHub",
        value: "github.com/Xennus352",
        href: "https://github.com/Xennus352",
        hint: "Open source",
        accentHover: "hover:border-[#A78BFA]/50 hover:bg-[#A78BFA]/[0.07]",
        iconColor: "text-[#A78BFA]",
        icon: (
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
            <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-2.17c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.7 1.25 3.35.96.1-.75.4-1.25.72-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.24 2.76.12 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.26 5.68.41.35.78 1.05.78 2.12v3.14c0 .3.2.66.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
          </svg>
        ),
      },
    ],
    [lang, t.contact.phoneLabel]
  );

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(EMAIL);
      } else {
        const el = document.createElement("textarea");
        el.value = EMAIL;
        el.style.position = "fixed";
        el.style.opacity = "0";
        document.body.appendChild(el);
        el.select();
        document.execCommand("copy");
        document.body.removeChild(el);
      }
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2400);
    } catch {
      // Fallback: open mailto if clipboard is blocked
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  const validate = (): boolean => {
    const next: FieldErrors = {};
    if (!name.trim()) {
      next.name =
        lang === "my"
          ? "သင့်အမည် သို့မဟုတ် ကုမ္ပဏီအမည် ထည့်သွင်းပေးပါ။"
          : "Please share your name or company.";
    }
    if (!handle.trim()) {
      next.handle =
        lang === "my"
          ? `သင့် ${method} ဆက်သွယ်ရန်အချက်အလက် ထည့်သွင်းပေးပါ။`
          : `Please provide your ${method.toLowerCase()} handle.`;
    }
    if (!message.trim()) {
      next.message =
        lang === "my"
          ? "သင်တည်ဆောက်လိုသည့်အကြောင်းအရာ အနည်းငယ်ရေးပေးပါ။"
          : "Tell me a bit about what you'd like to build.";
    } else if (message.trim().length < 6) {
      next.message =
        lang === "my"
          ? "မက်ဆေ့ချ်တိုလွန်းနေပါသည် — အသေးစိတ်အနည်းငယ် ထပ်ထည့်ပေးပါ။"
          : "Message is a bit short — add a few more details.";
    }
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;
    if (!validate()) return;

    setStatus("sending");
    setError("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          method,
          handle: handle.trim(),
          role: role.trim(),
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || t.contact.errorTitle);
      }

      setStatus("ok");
      setName("");
      setHandle("");
      setRole("");
      setMessage("");
      setFieldErrors({});

      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      resetTimerRef.current = setTimeout(() => setStatus("idle"), 7000);
    } catch (err) {
      setStatus("error");
      setError(
        err instanceof Error
          ? err.message
          : lang === "my"
          ? "မက်ဆေ့ချ်ပေးပို့၍မရပါ။ ထပ်မံကြိုးစားကြည့်ပါ။"
          : "Could not deliver your message. Please try again."
      );
    }
  };

  return (
    <section id="contact" className="relative py-24 md:py-36 overflow-x-clip">
      {/* Ambient Aurora Backdrop */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute right-0 top-1/5 h-[440px] w-[440px] rounded-full bg-[#A78BFA]/[0.08] blur-[120px]" />
        <div className="absolute -left-24 bottom-0 h-[480px] w-[480px] rounded-full bg-[#22D3EE]/[0.07] blur-[130px]" />
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[320px] w-[320px] rounded-full bg-[#34D399]/[0.05] blur-[110px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          index="05"
          kicker={t.contact.kicker}
          title={t.contact.title}
          description={t.contact.description}
        />

        {/* Responsive 1-col mobile -> 2-col desktop split */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Left Column: Kinetic Statement + Copy Email + Direct Channels */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 flex flex-col"
          >
            <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-[#0D1322]/75 p-6 sm:p-8 backdrop-blur-xl shadow-[0_20px_60px_-24px_rgba(0,0,0,0.75)]">
              {/* Top hairline aurora accent */}
              <div
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#22D3EE]/60 to-transparent"
                aria-hidden="true"
              />

              <div>
                {/* Status Badge */}
                <div className="inline-flex items-center gap-2 rounded-full border border-[#34D399]/25 bg-[#34D399]/10 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#34D399]">
                  <span className="relative flex h-2 w-2 shrink-0">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#34D399] opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#34D399]" />
                  </span>
                  <span>{t.contact.availablePill}</span>
                </div>

                {/* Kinetic Oversized Typography */}
                <motion.h3
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: 0.08 }}
                  className="mt-6 font-display text-3xl font-bold leading-[1.15] tracking-tight text-[#F1F5F9] sm:text-4xl"
                >
                  {t.contact.headlineBefore}{" "}
                  <span className="bg-gradient-to-r from-[#22D3EE] via-[#34D399] to-[#A78BFA] bg-clip-text text-transparent">
                    {t.contact.headlineAccent}
                  </span>{" "}
                  {t.contact.headlineAfter}
                </motion.h3>

                <p className="mt-4 text-sm leading-relaxed text-[#94A3B8]">
                  {t.contact.lead}
                </p>

                {/* One-Click Copy Email Button */}
                <div className="mt-6">
                  <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#64748B]">
                    {t.contact.quickCopy}
                  </p>
                  <motion.button
                    type="button"
                    onClick={handleCopyEmail}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.985 }}
                    className={`group relative flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all duration-300 cursor-pointer ${
                      copied
                        ? "border-[#34D399]/60 bg-[#34D399]/10 shadow-[0_0_28px_-8px_rgba(52,211,153,0.45)]"
                        : "border-white/10 bg-white/[0.03] hover:border-[#22D3EE]/50 hover:bg-[#22D3EE]/[0.06]"
                    }`}
                    aria-label={`${t.contact.copy} ${EMAIL}`}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                          copied
                            ? "border-[#34D399]/40 bg-[#34D399]/20 text-[#34D399]"
                            : "border-white/10 bg-[#060911]/60 text-[#22D3EE] group-hover:border-[#22D3EE]/40"
                        }`}
                      >
                        <AnimatePresence mode="wait" initial={false}>
                          {copied ? (
                            <motion.svg
                              key="check"
                              initial={{ scale: 0.5, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0.5, opacity: 0 }}
                              transition={{ duration: 0.18 }}
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={2.5}
                              className="h-4 w-4"
                              aria-hidden="true"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M5 13l4 4L19 7"
                              />
                            </motion.svg>
                          ) : (
                            <motion.svg
                              key="copy"
                              initial={{ scale: 0.8, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0.8, opacity: 0 }}
                              transition={{ duration: 0.18 }}
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={2}
                              className="h-4 w-4"
                              aria-hidden="true"
                            >
                              <rect
                                x="9"
                                y="9"
                                width="13"
                                height="13"
                                rx="2"
                                ry="2"
                              />
                              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                            </motion.svg>
                          )}
                        </AnimatePresence>
                      </span>
                      <span className="truncate font-mono text-xs sm:text-sm text-[#F1F5F9]">
                        {EMAIL}
                      </span>
                    </span>

                    <span className="shrink-0">
                      <AnimatePresence mode="wait" initial={false}>
                        {copied ? (
                          <motion.span
                            key="copied-pill"
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            className="inline-flex items-center rounded-full bg-[#34D399]/20 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#34D399]"
                          >
                            {t.contact.copied}
                          </motion.span>
                        ) : (
                          <motion.span
                            key="copy-pill"
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#94A3B8] group-hover:border-[#22D3EE]/35 group-hover:text-[#22D3EE]"
                          >
                            {t.contact.copy}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </span>
                  </motion.button>
                </div>
              </div>

              {/* Direct Social & Phone Channels */}
              <div className="mt-7 space-y-2.5 border-t border-white/10 pt-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#64748B]">
                  {t.contact.directChannels}
                </p>
                {channels.map((c, i) => (
                  <motion.a
                    key={c.id}
                    href={c.href}
                    target={c.href.startsWith("http") ? "_blank" : undefined}
                    rel={c.href.startsWith("http") ? "noreferrer noopener" : undefined}
                    initial={{ opacity: 0, x: -12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: 0.08 + i * 0.06 }}
                    whileHover={{ x: 4 }}
                    className={`group flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/[0.02] p-3.5 transition-all duration-300 ${c.accentHover}`}
                  >
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#060911]/70 ${c.iconColor} transition-transform duration-300 group-hover:scale-105`}
                    >
                      {c.icon}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-sm font-semibold text-[#F1F5F9]">
                        {c.label}
                      </span>
                      <span className="block truncate font-mono text-xs text-[#64748B] group-hover:text-[#94A3B8]">
                        {c.value}
                      </span>
                    </span>
                    <span className="hidden shrink-0 rounded-full border border-white/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#64748B] transition-colors group-hover:border-white/20 group-hover:text-[#F1F5F9] sm:inline-block">
                      {c.hint}
                    </span>
                  </motion.a>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Right Column: Glassmorphic Contact Form */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 flex flex-col"
          >
            <form
              onSubmit={submit}
              noValidate
              className="relative flex h-full flex-col gap-5 overflow-hidden rounded-3xl border border-white/10 bg-[#0D1322]/75 p-6 sm:p-8 backdrop-blur-xl shadow-[0_20px_60px_-24px_rgba(0,0,0,0.75)]"
            >
              {/* Top hairline aurora accent */}
              <div
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#A78BFA]/60 to-transparent"
                aria-hidden="true"
              />

              {/* Form Header */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#94A3B8]">
                    {t.contact.formTitle}
                  </p>
                  <p className="mt-0.5 text-xs text-[#64748B]">
                    {lang === "my"
                      ? "များသောအားဖြင့် နာရီပိုင်းအတွင်း ပြန်လည်ဖြေကြားပေးပါသည်။"
                      : "Usually responds within a few hours."}
                  </p>
                </div>

                <span
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors ${
                    status === "ok"
                      ? "border-[#34D399]/40 bg-[#34D399]/15 text-[#34D399]"
                      : status === "error"
                      ? "border-[#FB7185]/40 bg-[#FB7185]/15 text-[#FB7185]"
                      : "border-white/10 bg-white/[0.04] text-[#94A3B8]"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      status === "ok"
                        ? "bg-[#34D399]"
                        : status === "error"
                        ? "bg-[#FB7185]"
                        : "bg-[#22D3EE]"
                    }`}
                  />
                  {status === "ok"
                    ? t.contact.successTitle
                    : status === "error"
                    ? t.contact.errorTitle
                    : "Telegram relay"}
                </span>
              </div>

              {/* Row 1: Name + Method */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <FormField
                  label={t.contact.nameLabel}
                  error={fieldErrors.name}
                  focused={focusedField === "name"}
                >
                  <input
                    required
                    type="text"
                    value={name}
                    onFocus={() => setFocusedField("name")}
                    onBlur={() => setFocusedField(null)}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (fieldErrors.name) {
                        setFieldErrors((prev) => ({ ...prev, name: undefined }));
                      }
                    }}
                    placeholder={t.contact.namePlaceholder}
                    className={inputClass(Boolean(fieldErrors.name))}
                  />
                </FormField>

                <div className="flex w-full flex-col gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#94A3B8]">
                    {t.contact.methodLabel}
                  </span>
                  <div
                    className="flex flex-wrap gap-1 rounded-xl border border-white/10 bg-[#060911]/70 p-1"
                    role="radiogroup"
                    aria-label={t.contact.methodLabel}
                  >
                    {METHODS.map((m) => {
                      const active = method === m;
                      return (
                        <button
                          key={m}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setMethod(m)}
                          className={`relative flex-1 min-w-fit whitespace-nowrap rounded-lg px-2.5 py-2.5 font-mono text-[10px] sm:text-[11px] uppercase tracking-normal transition-colors cursor-pointer ${
                            active
                              ? "text-[#060911] font-semibold"
                              : "text-[#94A3B8] hover:text-[#F1F5F9]"
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="contact-method-pill"
                              transition={{
                                type: "spring",
                                stiffness: 420,
                                damping: 32,
                              }}
                              className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#22D3EE] to-[#34D399]"
                            />
                          )}
                          <span className="relative z-10">{m}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Row 2: Handle + Role */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <FormField
                  label={t.contact.handleLabel}
                  error={fieldErrors.handle}
                  focused={focusedField === "handle"}
                >
                  <input
                    required
                    type="text"
                    value={handle}
                    onFocus={() => setFocusedField("handle")}
                    onBlur={() => setFocusedField(null)}
                    onChange={(e) => {
                      setHandle(e.target.value);
                      if (fieldErrors.handle) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          handle: undefined,
                        }));
                      }
                    }}
                    placeholder={PLACEHOLDERS[method]}
                    className={inputClass(Boolean(fieldErrors.handle))}
                  />
                </FormField>

                <FormField
                  label={t.contact.roleLabel}
                  focused={focusedField === "role"}
                >
                  <input
                    type="text"
                    value={role}
                    onFocus={() => setFocusedField("role")}
                    onBlur={() => setFocusedField(null)}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder={t.contact.rolePlaceholder}
                    className={inputClass(false)}
                  />
                </FormField>
              </div>

              {/* Message */}
              <FormField
                label={t.contact.messageLabel}
                error={fieldErrors.message}
                focused={focusedField === "message"}
              >
                <textarea
                  required
                  value={message}
                  onFocus={() => setFocusedField("message")}
                  onBlur={() => setFocusedField(null)}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (fieldErrors.message) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        message: undefined,
                      }));
                    }
                  }}
                  placeholder={t.contact.messagePlaceholder}
                  rows={5}
                  className={`${inputClass(
                    Boolean(fieldErrors.message)
                  )} min-h-[136px] resize-y`}
                />
              </FormField>

              {/* Status Banners (Success / Error) */}
              <AnimatePresence mode="wait">
                {status === "ok" && (
                  <motion.div
                    key="success-banner"
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.98 }}
                    transition={{ duration: 0.3 }}
                    role="status"
                    className="flex items-start gap-3 rounded-2xl border border-[#34D399]/35 bg-[#34D399]/10 px-4 py-3.5 text-sm text-[#34D399]"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#34D399]/20">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2.5}
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    </span>
                    <div className="flex-1">
                      <p className="font-semibold text-[#F1F5F9]">
                        {t.contact.successTitle}
                      </p>
                      <p className="mt-0.5 text-xs text-[#94A3B8]">
                        {t.contact.successBody}
                      </p>
                    </div>
                  </motion.div>
                )}

                {status === "error" && (
                  <motion.div
                    key="error-banner"
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.98 }}
                    transition={{ duration: 0.3 }}
                    role="alert"
                    className="flex items-start gap-3 rounded-2xl border border-[#FB7185]/40 bg-[#FB7185]/10 px-4 py-3.5 text-sm text-[#FB7185]"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      className="mt-0.5 h-5 w-5 shrink-0"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <path strokeLinecap="round" d="M12 8v4m0 4h.01" />
                    </svg>
                    <div>
                      <p className="font-medium text-[#F1F5F9]">
                        {t.contact.errorTitle}
                      </p>
                      <p className="mt-0.5 text-xs text-[#FB7185]/90">
                        {error}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Animated Submit Button */}
              <motion.button
                type="submit"
                disabled={status === "sending"}
                whileHover={status === "sending" ? undefined : { scale: 1.015 }}
                whileTap={status === "sending" ? undefined : { scale: 0.985 }}
                className="group relative mt-1 flex w-full items-center justify-center gap-3 overflow-hidden rounded-full bg-gradient-to-r from-[#22D3EE] via-[#34D399] to-[#A78BFA] px-8 py-4 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#060911] shadow-[0_12px_36px_-10px_rgba(34,211,238,0.5)] transition-all duration-300 hover:shadow-[0_16px_44px_-10px_rgba(52,211,153,0.6)] disabled:cursor-not-allowed disabled:opacity-75 cursor-pointer"
              >
                {/* Hover shimmer sheen */}
                <span
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                  aria-hidden="true"
                />

                {status === "sending" ? (
                  <>
                    <svg
                      className="relative z-10 h-4 w-4 animate-spin text-[#060911]"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="3.5"
                      />
                      <path
                        className="opacity-90"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v3.5a4.5 4.5 0 00-4.5 4.5H4z"
                      />
                    </svg>
                    <span className="relative z-10">{t.contact.sending}</span>
                  </>
                ) : status === "ok" ? (
                  <>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.5}
                      className="relative z-10 h-4 w-4"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    <span className="relative z-10">{t.contact.successTitle}</span>
                  </>
                ) : (
                  <>
                    <span className="relative z-10">{t.contact.submit}</span>
                    <svg
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    >
                      <path d="M21.94 2.4 19 20.6c-.17 1.02-.84 1.27-1.7.79l-4.7-3.47-2.27 2.18c-.25.25-.46.46-.94.46l.34-4.78L18.1 5.6c.38-.34-.08-.53-.59-.19L6.2 12.67l-4.63-1.45c-1-.31-1.03-1.01.22-1.49L20.45 1c.83-.31 1.56.19 1.49 1.4Z" />
                    </svg>
                  </>
                )}
              </motion.button>

              <p className="text-center font-mono text-[10px] uppercase tracking-[0.22em] text-[#64748B]">
                Direct encrypted relay · @kazue352
              </p>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function inputClass(hasError: boolean) {
  return `w-full rounded-xl border px-4 py-3.5 text-sm text-[#F1F5F9] placeholder:text-[#64748B] bg-[#060911]/75 outline-none transition-all duration-200 ${
    hasError
      ? "border-[#FB7185]/65 focus:border-[#FB7185] focus:shadow-[0_0_0_3px_rgba(251,113,133,0.2)]"
      : "border-white/10 hover:border-white/20 focus:border-[#22D3EE]/70 focus:bg-[#060911]/95 focus:shadow-[0_0_0_3px_rgba(34,211,238,0.18)]"
  }`;
}

function FormField({
  label,
  error,
  focused,
  children,
}: {
  label: string;
  error?: string;
  focused?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="flex w-full flex-col gap-2">
      <span
        className={`font-mono text-[11px] uppercase tracking-[0.2em] transition-colors duration-200 ${
          error
            ? "text-[#FB7185]"
            : focused
            ? "text-[#22D3EE]"
            : "text-[#94A3B8]"
        }`}
      >
        {label}
      </span>
      {children}
      <AnimatePresence>
        {error && (
          <motion.span
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="font-mono text-[11px] text-[#FB7185]"
          >
            {error}
          </motion.span>
        )}
      </AnimatePresence>
    </label>
  );
}
