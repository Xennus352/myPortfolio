"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLanguage } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";

const EMAIL = "xennus.dev@gmail.com";
const PHONE_DISPLAY = "+95 9672712095";
const PHONE_HREF = "tel:+959672712095";
const METHODS = ["Telegram", "Gmail", "Phone", "Other"] as const;
type ContactMethod = (typeof METHODS)[number];
type Status = "idle" | "sending" | "ok" | "error";

const PLACEHOLDERS: Record<ContactMethod, string> = {
  Telegram: "@your_username",
  Gmail: "you@gmail.com",
  Phone: "+959 123 456 789",
  Other: "discord / linkedin / url",
};

type FieldErrors = {
  name?: string;
  handle?: string;
  message?: string;
};

export default function ContactApp() {
  const { lang, t } = useLanguage();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const isMyanmar = lang === "my";

  const [name, setName] = useState("");
  const [method, setMethod] = useState<ContactMethod>("Telegram");
  const [handle, setHandle] = useState("");
  const [role, setRole] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [copied, setCopied] = useState(false);

  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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
      copyTimerRef.current = setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  const validate = (): boolean => {
    const next: FieldErrors = {};
    if (!name.trim()) {
      next.name = isMyanmar ? "အမည်ထည့်ပါ" : "Name required";
    }
    if (!handle.trim()) {
      next.handle = isMyanmar ? "ဆက်သွယ်ရန်ထည့်ပါ" : `${method} handle required`;
    }
    if (!message.trim()) {
      next.message = isMyanmar ? "မက်ဆေ့ချ်ရေးပါ" : "Message required";
    } else if (message.trim().length < 6) {
      next.message = isMyanmar ? "အနည်းငယ်ပိုရေးပါ" : "Too short (min 6 chars)";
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
          : isMyanmar
          ? "ပေးပို့၍မရပါ။ ထပ်စမ်းပါ။"
          : "Delivery failed. Please retry."
      );
    }
  };

  const inputBase = isDark
    ? "border-white/10 bg-[#080D18] text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/60"
    : "border-slate-900/12 bg-[#EEF3F9] text-slate-900 placeholder:text-slate-400 focus:border-sky-600/55";

  const tileBase = isDark
    ? "border-white/10 bg-white/[0.03] hover:border-cyan-400/35 hover:bg-white/[0.07]"
    : "border-slate-900/10 bg-[#E6EEF7]/85 hover:border-sky-600/35 hover:bg-[#DCE7F4]";

  return (
    <div
      className={`flex h-full min-h-0 w-full flex-col overflow-hidden ${
        isDark
          ? "bg-[#0A101E] text-slate-100"
          : "bg-[#EBF0F6] text-[#141E30]"
      }`}
    >
      {/* macOS Mail Toolbar */}
      <div
        className={`flex shrink-0 flex-wrap items-center justify-between gap-2 border-b px-3.5 py-2.5 sm:px-5 ${
          isDark
            ? "border-white/10 bg-[#0F172A]/95"
            : "border-slate-900/10 bg-[#E2EAF4]/95"
        }`}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
              isDark
                ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                : "border-emerald-700/25 bg-emerald-500/12 text-emerald-800"
            }`}
          >
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            {t.contact.availablePill}
          </span>

          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
              isDark
                ? "border-cyan-400/25 bg-cyan-400/10 text-cyan-200"
                : "border-sky-700/20 bg-sky-500/10 text-sky-900"
            }`}
          >
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.6}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-3 w-3 shrink-0"
              aria-hidden="true"
            >
              <path d="M8 14s4.5-3.8 4.5-7.5a4.5 4.5 0 1 0-9 0C3.5 10.2 8 14 8 14Z" />
              <circle cx="8" cy="6.5" r="1.5" />
            </svg>
            <span>{isMyanmar ? "တောင်ငူ" : "Taungoo"}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={handleCopyEmail}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px] transition-colors ${
            copied
              ? isDark
                ? "border-emerald-400/50 bg-emerald-400/15 text-emerald-300"
                : "border-emerald-600/45 bg-emerald-500/15 text-emerald-800"
              : isDark
              ? "border-white/12 bg-white/[0.05] text-slate-200 hover:border-cyan-400/40"
              : "border-slate-900/12 bg-[#DCE5F0] text-slate-700 hover:border-sky-600/40"
          }`}
        >
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-3 w-3 shrink-0"
            aria-hidden="true"
          >
            {copied ? (
              <path d="m3.5 8.5 3 3 6-6.5" />
            ) : (
              <>
                <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
                <path d="M3.5 10.5h-.75A1.25 1.25 0 0 1 1.5 9.25v-6.5A1.25 1.25 0 0 1 2.75 1.5h6.5a1.25 1.25 0 0 1 1.25 1.25v.75" />
              </>
            )}
          </svg>
          <span>{copied ? t.contact.copied : EMAIL}</span>
        </button>
      </div>

      {/* Main Split Mail Workspace */}
      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-3.5 sm:p-5">
        <div className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Left Column: Visual SVG Channel Tiles */}
          <aside className="flex flex-col gap-3 lg:col-span-5">
            {/* Compact Identity Card */}
            <div
              className={`rounded-2xl border p-4 ${
                isDark
                  ? "border-white/10 bg-[#0F172A]/85"
                  : "border-slate-900/10 bg-[#F3F7FC] shadow-xs"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold tracking-tight sm:text-xl">
                  {t.contact.headlineBefore}{" "}
                  <span
                    className={`bg-gradient-to-r bg-clip-text text-transparent ${
                      isDark
                        ? "from-[#22D3EE] via-[#34D399] to-[#A78BFA]"
                        : "from-[#0284C7] via-[#059669] to-[#4F46E5]"
                    }`}
                  >
                    {t.contact.headlineAccent}
                  </span>
                </h2>
              </div>
              <div
                className={`mt-2 flex flex-wrap items-center gap-2 font-mono text-[11px] ${
                  isDark ? "text-slate-400" : "text-slate-600"
                }`}
              >
                <span className="inline-flex items-center gap-1">
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-3.5 w-3.5 text-cyan-500"
                    aria-hidden="true"
                  >
                    <path d="M8 14s4.5-3.8 4.5-7.5a4.5 4.5 0 1 0-9 0C3.5 10.2 8 14 8 14Z" />
                    <circle cx="8" cy="6.5" r="1.5" />
                  </svg>
                  {isMyanmar ? "တောင်ငူ၊ မြန်မာ (UTC+6:30)" : "Taungoo, MM · UTC+6:30"}
                </span>
              </div>
            </div>

            {/* 4 Crisp SVG Channel Tiles */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
              {/* Email — One-Click Copy Tile */}
              <button
                type="button"
                onClick={handleCopyEmail}
                className={`group flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border p-3 text-left transition-all ${
                  copied
                    ? isDark
                      ? "border-emerald-400/50 bg-emerald-400/12"
                      : "border-emerald-600/45 bg-emerald-500/12"
                    : tileBase
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                      isDark
                        ? "border-emerald-400/25 bg-emerald-400/12 text-emerald-300"
                        : "border-emerald-700/20 bg-emerald-500/12 text-emerald-700"
                    }`}
                  >
                    <svg
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4.5 w-4.5"
                      aria-hidden="true"
                    >
                      <rect x="2.5" y="4.5" width="15" height="11" rx="2" />
                      <path d="m3.5 6 6.5 4.8L16.5 6" />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold">
                      {isMyanmar ? "အီးမေးလ်" : "Email"}
                    </p>
                    <p
                      className={`truncate font-mono text-[11px] ${
                        isDark ? "text-slate-400" : "text-slate-600"
                      }`}
                    >
                      {EMAIL}
                    </p>
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-md px-2 py-0.5 font-mono text-[10px] font-medium ${
                    copied
                      ? isDark
                        ? "bg-emerald-400/20 text-emerald-300"
                        : "bg-emerald-600/15 text-emerald-800"
                      : isDark
                      ? "bg-white/[0.06] text-slate-300"
                      : "bg-slate-900/[0.06] text-slate-600"
                  }`}
                >
                  {copied ? (isMyanmar ? "ကူးပြီး ✓" : "Copied ✓") : t.contact.copy}
                </span>
              </button>

              {/* Telegram Tile */}
              <a
                href="https://t.me/kazue352"
                target="_blank"
                rel="noreferrer"
                className={`group flex items-center justify-between gap-3 rounded-2xl border p-3 transition-all ${tileBase}`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                      isDark
                        ? "border-cyan-400/25 bg-cyan-400/12 text-cyan-300"
                        : "border-sky-700/20 bg-sky-500/12 text-sky-700"
                    }`}
                  >
                    <svg
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4.5 w-4.5"
                      aria-hidden="true"
                    >
                      <path d="M17.2 3.4 2.8 9.2l5.1 2 2 5.1 7.3-12.9Z" />
                      <path d="M7.9 11.2 17.2 3.4" />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold">Telegram</p>
                    <p
                      className={`truncate font-mono text-[11px] ${
                        isDark ? "text-slate-400" : "text-slate-600"
                      }`}
                    >
                      @kazue352
                    </p>
                  </div>
                </div>
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-3.5 w-3.5 shrink-0 opacity-50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                  aria-hidden="true"
                >
                  <path d="M5 11 11 5M6 5h5v5" />
                </svg>
              </a>

              {/* Phone Tile */}
              <a
                href={PHONE_HREF}
                className={`group flex items-center justify-between gap-3 rounded-2xl border p-3 transition-all ${tileBase}`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                      isDark
                        ? "border-rose-400/25 bg-rose-400/12 text-rose-300"
                        : "border-rose-700/20 bg-rose-500/12 text-rose-700"
                    }`}
                  >
                    <svg
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4.5 w-4.5"
                      aria-hidden="true"
                    >
                      <path d="M4.5 3.5h3l1.4 3.6-1.8 1.4a10.2 10.2 0 0 0 4.4 4.4l1.4-1.8 3.6 1.4v3A1.5 1.5 0 0 1 15 17C8.4 17 3 11.6 3 5a1.5 1.5 0 0 1 1.5-1.5Z" />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold">{t.contact.phoneLabel}</p>
                    <p
                      className={`truncate font-mono text-[11px] ${
                        isDark ? "text-slate-400" : "text-slate-600"
                      }`}
                    >
                      {PHONE_DISPLAY}
                    </p>
                  </div>
                </div>
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-3.5 w-3.5 shrink-0 opacity-50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                  aria-hidden="true"
                >
                  <path d="M5 11 11 5M6 5h5v5" />
                </svg>
              </a>

              {/* GitHub Tile */}
              <a
                href="https://github.com/Xennus352"
                target="_blank"
                rel="noreferrer"
                className={`group flex items-center justify-between gap-3 rounded-2xl border p-3 transition-all ${tileBase}`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                      isDark
                        ? "border-violet-400/25 bg-violet-400/12 text-violet-300"
                        : "border-indigo-700/20 bg-indigo-500/12 text-indigo-700"
                    }`}
                  >
                    <svg
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      className="h-4.5 w-4.5"
                      aria-hidden="true"
                    >
                      <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M10 2a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.36c-2.23.48-2.7-1.08-2.7-1.08-.36-.93-.9-1.18-.9-1.18-.73-.5.06-.49.06-.49.81.06 1.23.83 1.23.83.72 1.23 1.88.87 2.34.67.07-.52.28-.87.51-1.07-1.78-.2-3.65-.89-3.65-3.96 0-.88.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.22 2.2.82a7.65 7.65 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.08-1.87 3.75-3.66 3.95.29.25.54.73.54 1.48v2.2c0 .21.14.46.55.38A8 8 0 0 0 10 2Z"
                      />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold">GitHub</p>
                    <p
                      className={`truncate font-mono text-[11px] ${
                        isDark ? "text-slate-400" : "text-slate-600"
                      }`}
                    >
                      Xennus352
                    </p>
                  </div>
                </div>
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-3.5 w-3.5 shrink-0 opacity-50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                  aria-hidden="true"
                >
                  <path d="M5 11 11 5M6 5h5v5" />
                </svg>
              </a>
            </div>
          </aside>

          {/* Right Column: Focused Compose Form */}
          <form
            onSubmit={submit}
            noValidate
            className={`flex flex-col gap-3 rounded-2xl border p-4 sm:p-5 lg:col-span-7 ${
              isDark
                ? "border-white/10 bg-[#0F172A]/85"
                : "border-slate-900/10 bg-[#F3F7FC] shadow-xs"
            }`}
          >
            {/* Mail Compose Header */}
            <div
              className={`flex flex-wrap items-center justify-between gap-2 border-b pb-3 ${
                isDark ? "border-white/10" : "border-slate-900/10"
              }`}
            >
              <div className="flex items-center gap-2 text-xs">
                <span className={isDark ? "text-slate-400" : "text-slate-500"}>
                  To:
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] ${
                    isDark
                      ? "bg-cyan-400/15 text-cyan-200"
                      : "bg-sky-600/12 text-sky-900"
                  }`}
                >
                  Soe Moe Kyaw &lt;{EMAIL}&gt;
                </span>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 font-mono text-[10px] ${
                  isDark ? "text-emerald-300/90" : "text-emerald-700"
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Telegram Relay
              </span>
            </div>

            {/* Name + Role */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium">
                  {t.contact.nameLabel}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (fieldErrors.name) {
                      setFieldErrors((p) => ({ ...p, name: undefined }));
                    }
                  }}
                  placeholder={t.contact.namePlaceholder}
                  className={`w-full rounded-xl border px-3 py-2 text-xs outline-none transition-colors sm:text-sm ${inputBase}`}
                />
                {fieldErrors.name && (
                  <p className="mt-1 text-[11px] text-rose-400">
                    {fieldErrors.name}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">
                  {t.contact.roleLabel}
                </label>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder={t.contact.rolePlaceholder}
                  className={`w-full rounded-xl border px-3 py-2 text-xs outline-none transition-colors sm:text-sm ${inputBase}`}
                />
              </div>
            </div>

            {/* Preferred Contact Method + Handle */}
            <div className="space-y-2">
              <label className="block text-xs font-medium">
                {t.contact.methodLabel}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {METHODS.map((m) => {
                  const active = method === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMethod(m)}
                      className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                        active
                          ? isDark
                            ? "border-cyan-400/50 bg-cyan-400/15 text-cyan-200"
                            : "border-sky-600/50 bg-sky-600 text-white"
                          : isDark
                          ? "border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]"
                          : "border-slate-900/10 bg-[#E2EAF4] text-slate-700 hover:bg-[#D5E1EF]"
                      }`}
                    >
                      {m}
                    </button>
                  );
                })}
              </div>

              <input
                type="text"
                value={handle}
                onChange={(e) => {
                  setHandle(e.target.value);
                  if (fieldErrors.handle) {
                    setFieldErrors((p) => ({ ...p, handle: undefined }));
                  }
                }}
                placeholder={PLACEHOLDERS[method]}
                aria-label={t.contact.handleLabel}
                className={`w-full rounded-xl border px-3 py-2 text-xs outline-none transition-colors sm:text-sm ${inputBase}`}
              />
              {fieldErrors.handle && (
                <p className="text-[11px] text-rose-400">
                  {fieldErrors.handle}
                </p>
              )}
            </div>

            {/* Message */}
            <div>
              <label className="mb-1 block text-xs font-medium">
                {t.contact.messageLabel}
              </label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (fieldErrors.message) {
                    setFieldErrors((p) => ({ ...p, message: undefined }));
                  }
                }}
                placeholder={t.contact.messagePlaceholder}
                className={`w-full resize-none rounded-xl border px-3 py-2 text-xs outline-none transition-colors sm:text-sm ${inputBase}`}
              />
              {fieldErrors.message && (
                <p className="mt-1 text-[11px] text-rose-400">
                  {fieldErrors.message}
                </p>
              )}
            </div>

            {/* Status Banner */}
            <AnimatePresence mode="wait">
              {status === "ok" && (
                <motion.div
                  key="ok"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`rounded-xl border px-3 py-2 text-xs ${
                    isDark
                      ? "border-emerald-400/40 bg-emerald-400/12 text-emerald-200"
                      : "border-emerald-600/40 bg-emerald-500/12 text-emerald-900"
                  }`}
                >
                  <p className="font-semibold">{t.contact.successTitle}</p>
                  <p className="mt-0.5 opacity-85">{t.contact.successBody}</p>
                </motion.div>
              )}
              {status === "error" && (
                <motion.div
                  key="err"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`rounded-xl border px-3 py-2 text-xs ${
                    isDark
                      ? "border-rose-400/40 bg-rose-400/12 text-rose-200"
                      : "border-rose-600/40 bg-rose-500/12 text-rose-900"
                  }`}
                >
                  <p className="font-semibold">{t.contact.errorTitle}</p>
                  <p className="mt-0.5 opacity-85">{error}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Submit Button */}
            <div className="flex items-center justify-end pt-1">
              <button
                type="submit"
                disabled={status === "sending"}
                className={`inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold transition-transform hover:scale-[1.01] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-65 sm:w-auto sm:text-sm ${
                  isDark
                    ? "bg-gradient-to-r from-[#22D3EE] via-[#34D399] to-[#A78BFA] text-slate-950 shadow-[0_8px_24px_-6px_rgba(34,211,238,0.45)]"
                    : "bg-gradient-to-r from-[#0284C7] via-[#059669] to-[#4F46E5] text-white shadow-[0_8px_20px_-6px_rgba(2,132,199,0.4)]"
                }`}
              >
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.7}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                >
                  <path d="M14 2 2.5 6.8l4.2 1.7 1.7 4.2L14 2Z" />
                  <path d="M6.7 8.5 14 2" />
                </svg>
                <span>
                  {status === "sending" ? t.contact.sending : t.contact.submit}
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
