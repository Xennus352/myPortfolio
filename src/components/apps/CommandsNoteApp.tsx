"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLanguage } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";

type CategoryId = "filesystem" | "portfolio" | "system";

interface CommandEntry {
  cmd: string;
  hintEn: string;
  hintMy: string;
}

interface CommandSection {
  id: CategoryId;
  titleEn: string;
  titleMy: string;
  accentDark: string;
  accentLight: string;
  iconBgDark: string;
  iconBgLight: string;
  commands: CommandEntry[];
}

const COMMAND_SECTIONS: CommandSection[] = [
  {
    id: "filesystem",
    titleEn: "Filesystem",
    titleMy: "ဖိုင်စနစ်",
    accentDark: "text-cyan-300",
    accentLight: "text-sky-700",
    iconBgDark: "border-cyan-400/20 bg-cyan-400/10 text-cyan-300",
    iconBgLight: "border-sky-700/15 bg-sky-500/10 text-sky-700",
    commands: [
      { cmd: "ls", hintEn: "List files", hintMy: "ဖိုင်များကြည့်ရန်" },
      { cmd: "cd awards", hintEn: "Open awards/", hintMy: "awards/ ဖွင့်ရန်" },
      { cmd: "cd projects", hintEn: "Open projects/", hintMy: "projects/ ဖွင့်ရန်" },
      { cmd: "cd ..", hintEn: "Parent folder", hintMy: "အပေါ်ဖိုလ်ဒါ" },
      { cmd: "pwd", hintEn: "Current path", hintMy: "လက်ရှိလမ်းကြောင်း" },
      { cmd: "cat about.md", hintEn: "Read bio", hintMy: "ကိုယ်ရေးဖတ်ရန်" },
      { cmd: "cat skills.json", hintEn: "View tech stack", hintMy: "နည်းပညာစာရင်း" },
      { cmd: "clear", hintEn: "Clear screen", hintMy: "မျက်နှာပြင်ရှင်း" },
      { cmd: "exit", hintEn: "Close terminal", hintMy: "Terminal ပိတ်ရန်" },
    ],
  },
  {
    id: "portfolio",
    titleEn: "Portfolio & Awards",
    titleMy: "ပရိုဖိုင်နှင့် ဆုများ",
    accentDark: "text-amber-300",
    accentLight: "text-amber-700",
    iconBgDark: "border-amber-400/20 bg-amber-400/10 text-amber-300",
    iconBgLight: "border-amber-700/15 bg-amber-500/10 text-amber-700",
    commands: [
      { cmd: "neofetch", hintEn: "XennusOS sysinfo", hintMy: "XennusOS အချက်အလက်" },
      { cmd: "whoami", hintEn: "Developer identity", hintMy: "Developer အမည်" },
      { cmd: "awards", hintEn: "Hackathon honors", hintMy: "ဆုတံဆိပ်များ" },
      { cmd: "skills", hintEn: "Skills overview", hintMy: "ကျွမ်းကျင်မှုများ" },
      { cmd: "projects", hintEn: "Flagship builds", hintMy: "အဓိကပရောဂျက်များ" },
      { cmd: "contact", hintEn: "Direct links", hintMy: "ဆက်သွယ်ရန်လင့်ခ်" },
    ],
  },
  {
    id: "system",
    titleEn: "System Controls",
    titleMy: "စနစ်ထိန်းချုပ်မှု",
    accentDark: "text-emerald-300",
    accentLight: "text-emerald-700",
    iconBgDark: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
    iconBgLight: "border-emerald-700/15 bg-emerald-500/10 text-emerald-700",
    commands: [
      { cmd: "theme", hintEn: "Toggle Dark/Light", hintMy: "Dark/Light ပြောင်း" },
      { cmd: "lang", hintEn: "Switch EN / မြန်မာ", hintMy: "EN / မြန်မာ ပြောင်း" },
      { cmd: "open about", hintEn: "Launch About", hintMy: "About ဖွင့်ရန်" },
      { cmd: "open finder", hintEn: "Launch Finder", hintMy: "Finder ဖွင့်ရန်" },
      { cmd: "open safari", hintEn: "Launch Safari", hintMy: "Safari ဖွင့်ရန်" },
      { cmd: "open contact", hintEn: "Launch Contact", hintMy: "Contact ဖွင့်ရန်" },
      { cmd: "reboot", hintEn: "Restart session", hintMy: "စနစ်ပြန်စတင်" },
    ],
  },
];

function CategoryIcon({
  category,
  className = "h-3.5 w-3.5",
}: {
  category: CategoryId;
  className?: string;
}) {
  if (category === "filesystem") {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <path d="M2 4.5a1.5 1.5 0 0 1 1.5-1.5h3l1.4 1.5h4.6A1.5 1.5 0 0 1 14 6v5.5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 11.5v-7Z" />
      </svg>
    );
  }
  if (category === "portfolio") {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <path d="M5 2.5h6v3.5a3 3 0 0 1-6 0V2.5Z" />
        <path d="M5 4H3a1.5 1.5 0 0 0 1.5 2.5H5M11 4h2a1.5 1.5 0 0 1-1.5 2.5H11" />
        <path d="M8 9v3M5.5 13.5h5" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" />
      <circle cx="5.5" cy="4.5" r="1.25" fill="currentColor" />
      <circle cx="10.5" cy="8" r="1.25" fill="currentColor" />
      <circle cx="7" cy="11.5" r="1.25" fill="currentColor" />
    </svg>
  );
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    textarea.style.pointerEvents = "none";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export default function CommandsNoteApp({
  onOpenTerminal,
}: {
  onOpenTerminal?: () => void;
}) {
  const { lang } = useLanguage();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const isMyanmar = lang === "my";

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  const rowTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const allTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (rowTimerRef.current) clearTimeout(rowTimerRef.current);
      if (allTimerRef.current) clearTimeout(allTimerRef.current);
    };
  }, []);

  const totalCommands = useMemo(
    () => COMMAND_SECTIONS.reduce((sum, s) => sum + s.commands.length, 0),
    []
  );

  const plainTextDocument = useMemo(() => {
    const body = COMMAND_SECTIONS.flatMap((section) => [
      `## ${section.titleEn}`,
      ...section.commands.map((item) => `${item.cmd.padEnd(16, " ")} # ${item.hintEn}`),
      "",
    ]);
    return ["# commands.txt — XennusOS", "", ...body].join("\n").trimEnd();
  }, []);

  const handleCopyCommand = useCallback(async (cmd: string) => {
    const ok = await copyTextToClipboard(cmd);
    if (!ok) return;
    setCopiedId(cmd);
    if (rowTimerRef.current) clearTimeout(rowTimerRef.current);
    rowTimerRef.current = setTimeout(() => {
      setCopiedId((prev) => (prev === cmd ? null : prev));
    }, 1800);
  }, []);

  const handleCopyAll = useCallback(async () => {
    const ok = await copyTextToClipboard(plainTextDocument);
    if (!ok) return;
    setCopiedAll(true);
    if (allTimerRef.current) clearTimeout(allTimerRef.current);
    allTimerRef.current = setTimeout(() => setCopiedAll(false), 2200);
  }, [plainTextDocument]);

  return (
    <div
      className={`flex h-full min-h-0 w-full flex-col overflow-hidden ${
        isDark
          ? "bg-[#0B1120] text-slate-100"
          : "bg-[#E7EDF5] text-slate-900"
      }`}
    >
      {/* TextEdit Toolbar */}
      <div
        className={`flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-b px-3.5 py-2.5 sm:px-5 ${
          isDark
            ? "border-white/10 bg-[#111A2E]/95"
            : "border-slate-900/10 bg-[#DCE5F0]/95"
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${
              isDark
                ? "border-white/12 bg-white/[0.06] text-amber-300"
                : "border-slate-900/12 bg-[#E7EDF5] text-slate-700"
            }`}
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 20 20"
              fill="none"
              className="h-4 w-4"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5.5 3.5h6.25L15.5 7.25V16.5a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1v-12a1 1 0 0 1 1-1Z" />
              <path d="M11.5 3.5v4h4" />
              <path d="M7.5 10.5h5M7.5 13.5h3.5" />
            </svg>
          </div>
          <div className="min-w-0">
            <p
              className={`truncate font-mono text-[12px] font-semibold tracking-tight ${
                isDark ? "text-slate-100" : "text-slate-800"
              }`}
            >
              commands.txt
            </p>
            <p
              className={`truncate font-mono text-[10.5px] ${
                isDark ? "text-slate-400" : "text-slate-600"
              }`}
            >
              {totalCommands} cmds · UTF-8
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handleCopyAll}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11.5px] font-medium transition-colors ${
              copiedAll
                ? isDark
                  ? "border-emerald-400/45 bg-emerald-400/15 text-emerald-300"
                  : "border-emerald-600/35 bg-emerald-500/15 text-emerald-800"
                : isDark
                ? "border-white/12 bg-white/[0.06] text-slate-200 hover:border-cyan-400/40 hover:bg-white/[0.1]"
                : "border-slate-900/12 bg-[#E7EDF5] text-slate-800 hover:border-slate-900/25 hover:bg-white/75"
            }`}
          >
            <AnimatePresence mode="wait" initial={false}>
              {copiedAll ? (
                <motion.span
                  key="all-copied"
                  initial={{ opacity: 0, y: 2 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -2 }}
                  transition={{ duration: 0.14 }}
                >
                  {isMyanmar ? "ကူးပြီး ✓" : "Copied ✓"}
                </motion.span>
              ) : (
                <motion.span
                  key="all-copy"
                  initial={{ opacity: 0, y: 2 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -2 }}
                  transition={{ duration: 0.14 }}
                  className="inline-flex items-center gap-1.5"
                >
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    className="h-3.5 w-3.5 shrink-0 opacity-80"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
                    <path d="M3.5 10.5h-.75A1.25 1.25 0 0 1 1.5 9.25v-6.5A1.25 1.25 0 0 1 2.75 1.5h6.5a1.25 1.25 0 0 1 1.25 1.25v.75" />
                  </svg>
                  <span>{isMyanmar ? "အားလုံးကူး" : "Copy All"}</span>
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          <button
            type="button"
            onClick={() => onOpenTerminal?.()}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11.5px] font-medium transition-colors ${
              isDark
                ? "border-cyan-400/35 bg-cyan-400/15 text-cyan-200 hover:border-cyan-300/55 hover:bg-cyan-400/25"
                : "border-slate-900/15 bg-slate-900 text-slate-50 hover:bg-slate-800"
            }`}
          >
            <svg
              viewBox="0 0 16 16"
              fill="none"
              className="h-3.5 w-3.5 shrink-0"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M2.5 4.25 6.25 8 2.5 11.75" />
              <path d="M8 11.75h5.5" />
            </svg>
            <span>{isMyanmar ? "Terminal ဖွင့်" : "Terminal"}</span>
          </button>
        </div>
      </div>

      {/* Scrollable Scannable Command List */}
      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3 py-3.5 sm:px-5 sm:py-4">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-3.5">
          {COMMAND_SECTIONS.map((section) => (
            <section
              key={section.id}
              className={`overflow-hidden rounded-xl border ${
                isDark
                  ? "border-white/10 bg-[#0F172A]/80"
                  : "border-slate-900/10 bg-[#F2F6FB]/90"
              }`}
            >
              {/* Compact Section Header */}
              <div
                className={`flex items-center justify-between gap-2 border-b px-3.5 py-2 sm:px-4 ${
                  isDark
                    ? "border-white/[0.08] bg-white/[0.03]"
                    : "border-slate-900/8 bg-[#DCE5F0]/80"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                      isDark ? section.iconBgDark : section.iconBgLight
                    }`}
                  >
                    <CategoryIcon category={section.id} className="h-3 w-3" />
                  </span>
                  <h2
                    className={`text-xs font-semibold tracking-tight ${
                      isDark ? "text-slate-100" : "text-slate-900"
                    }`}
                  >
                    {isMyanmar ? section.titleMy : section.titleEn}
                  </h2>
                </div>
                <span
                  className={`font-mono text-[10px] ${
                    isDark ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  {section.commands.length}
                </span>
              </div>

              {/* Ultra-Scannable Command Rows */}
              <ul
                className={`divide-y ${
                  isDark ? "divide-white/[0.06]" : "divide-slate-900/[0.07]"
                }`}
              >
                {section.commands.map((item) => {
                  const isCopied = copiedId === item.cmd;
                  return (
                    <li
                      key={item.cmd}
                      className={`flex items-center justify-between gap-2.5 px-3 py-2 transition-colors sm:px-4 ${
                        isDark
                          ? "hover:bg-white/[0.04]"
                          : "hover:bg-[#E7EDF5]/90"
                      }`}
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-2.5">
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${
                            isDark ? section.iconBgDark : section.iconBgLight
                          }`}
                        >
                          <CategoryIcon category={section.id} className="h-3 w-3" />
                        </span>

                        <code
                          className={`inline-flex shrink-0 items-center rounded-md border px-2 py-0.5 font-mono text-[12px] font-bold tracking-tight ${
                            isDark
                              ? `border-white/10 bg-[#080E1B] ${section.accentDark}`
                              : `border-slate-900/10 bg-[#E7EDF5] ${section.accentLight}`
                          }`}
                        >
                          <span className="mr-1 select-none opacity-45">$</span>
                          <span>{item.cmd}</span>
                        </code>

                        <span
                          className={`truncate text-xs ${
                            isDark ? "text-slate-400" : "text-slate-600"
                          }`}
                        >
                          {isMyanmar ? item.hintMy : item.hintEn}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleCopyCommand(item.cmd)}
                        aria-label={`Copy ${item.cmd}`}
                        className={`inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md border px-2 py-1 font-mono text-[11px] font-medium transition-colors ${
                          isCopied
                            ? isDark
                              ? "border-emerald-400/50 bg-emerald-400/15 text-emerald-300"
                              : "border-emerald-600/40 bg-emerald-500/15 text-emerald-800"
                            : isDark
                            ? "border-white/10 bg-white/[0.04] text-slate-300 hover:border-cyan-400/40 hover:bg-white/[0.09] hover:text-white"
                            : "border-slate-900/12 bg-[#E7EDF5] text-slate-700 hover:border-slate-900/25 hover:bg-white hover:text-slate-950"
                        }`}
                      >
                        <AnimatePresence mode="wait" initial={false}>
                          {isCopied ? (
                            <motion.span
                              key="copied"
                              initial={{ opacity: 0, scale: 0.92 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.92 }}
                              transition={{ duration: 0.12 }}
                              className="whitespace-nowrap"
                            >
                              {isMyanmar ? "ပြီး ✓" : "Copied ✓"}
                            </motion.span>
                          ) : (
                            <motion.span
                              key="copy"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.12 }}
                              className="inline-flex items-center gap-1 whitespace-nowrap"
                            >
                              <svg
                                viewBox="0 0 16 16"
                                fill="none"
                                className="h-3 w-3 shrink-0 opacity-75"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                              >
                                <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
                                <path d="M3.5 10.5h-.75A1.25 1.25 0 0 1 1.5 9.25v-6.5A1.25 1.25 0 0 1 2.75 1.5h6.5a1.25 1.25 0 0 1 1.25 1.25v.75" />
                              </svg>
                              <span>{isMyanmar ? "ကူး" : "Copy"}</span>
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
