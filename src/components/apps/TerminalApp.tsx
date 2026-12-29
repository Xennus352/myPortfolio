"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";

type LaunchableApp = "safari" | "about" | "finder" | "contact" | "commands";
type Cwd = "~" | "~/awards" | "~/projects";
type TextTone = "info" | "success" | "accent" | "warning" | "error" | "muted";
type FsItemType = "file" | "dir" | "json" | "exec";

interface FsItem {
  name: string;
  type: FsItemType;
  perms: string;
  size: string;
  date: string;
  desc: string;
}

interface TypewriterLine {
  tone: TextTone;
  text: string;
}

type TerminalEntry =
  | { id: number; kind: "neofetch" }
  | { id: number; kind: "command"; cwd: Cwd; text: string }
  | { id: number; kind: "ls"; cwd: Cwd; detailed?: boolean }
  | { id: number; kind: "awards" }
  | { id: number; kind: "text"; tone: TextTone; text: string }
  | {
      id: number;
      kind: "typewriter";
      lines: TypewriterLine[];
      revealedLines: string[];
      activeLineIndex: number;
      done: boolean;
    };

function splitGraphemes(text: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const SegmenterCtor = (
      Intl as typeof Intl & {
        Segmenter: new (
          locale?: string,
          options?: { granularity: "grapheme" }
        ) => { segment(input: string): Iterable<{ segment: string }> };
      }
    ).Segmenter;
    const segmenter = new SegmenterCtor(undefined, { granularity: "grapheme" });
    return Array.from(segmenter.segment(text), (s) => s.segment);
  }
  return Array.from(text);
}

const SMK_ASCII = [
  " ██████╗ ███╗   ███╗ ██╗  ██╗",
  "██╔════╝ ████╗ ████║ ██║ ██╔╝",
  "███████╗ ██╔████╔██║ █████╔╝ ",
  "╚════██║ ██║╚██╔╝██║ ██╔═██╗ ",
  "███████║ ██║ ╚═╝ ██║ ██║  ██╗",
  "╚══════╝ ╚═╝     ╚═╝ ╚═╝  ╚═╝",
];

const FS_TREE: Record<Cwd, FsItem[]> = {
  "~": [
    {
      name: "about.md",
      type: "file",
      perms: "-rw-r--r--",
      size: "2.4K",
      date: "Dec 29 09:41",
      desc: "Developer profile & UCSTGO-3587 bio",
    },
    {
      name: "awards/",
      type: "dir",
      perms: "drwxr-xr-x",
      size: "6 items",
      date: "Dec 29 09:41",
      desc: "Hackathon & Science Fair honors",
    },
    {
      name: "projects/",
      type: "dir",
      perms: "drwxr-xr-x",
      size: "4 items",
      date: "Dec 29 09:41",
      desc: "Flagship full-stack & AI builds",
    },
    {
      name: "skills.json",
      type: "json",
      perms: "-rw-r--r--",
      size: "1.8K",
      date: "Dec 29 09:41",
      desc: "Frontend, 3D, Backend & AI stack",
    },
    {
      name: "contact.sh",
      type: "exec",
      perms: "-rwxr-xr-x",
      size: "0.9K",
      date: "Dec 29 09:41",
      desc: "Direct channels & Mail launcher",
    },
    {
      name: "commands.txt",
      type: "file",
      perms: "-rw-r--r--",
      size: "1.1K",
      date: "Dec 29 09:41",
      desc: "Quick terminal command reference",
    },
  ],
  "~/awards": [
    {
      name: "hackathon-champion-2026.txt",
      type: "file",
      perms: "-rw-r--r--",
      size: "1.4K",
      date: "Dec 29 09:41",
      desc: "UNITECH Hackathon 2026 Champion (1st Place)",
    },
    {
      name: "edu-connect-best-project.txt",
      type: "file",
      perms: "-rw-r--r--",
      size: "1.2K",
      date: "Dec 29 09:41",
      desc: 'Best Project — "EDU Connect" Campus Suite',
    },
    {
      name: "x-vision-people-choice.txt",
      type: "file",
      perms: "-rw-r--r--",
      size: "1.1K",
      date: "Dec 29 09:41",
      desc: 'People Choice — "X-Vision" AI & "Waste to Wealth"',
    },
    {
      name: "face-recog-tech-innovation.txt",
      type: "file",
      perms: "-rw-r--r--",
      size: "1.3K",
      date: "Dec 29 09:41",
      desc: "Technological Innovation — AI Face Recognition",
    },
    {
      name: "livestock-census-cert.txt",
      type: "file",
      perms: "-rw-r--r--",
      size: "0.9K",
      date: "Dec 29 09:41",
      desc: "Livestock Census System Official Certificate",
    },
    {
      name: "it-business-plan-2nd.txt",
      type: "file",
      perms: "-rw-r--r--",
      size: "1.0K",
      date: "Dec 29 09:41",
      desc: "IT Business Plan 2nd Prize (UCSTGO Senior)",
    },
  ],
  "~/projects": [
    {
      name: "connect-ed/",
      type: "dir",
      perms: "drwxr-xr-x",
      size: "42 files",
      date: "Dec 29 09:41",
      desc: "EDU Connect campus academic & collaboration suite",
    },
    {
      name: "waste-to-wealth/",
      type: "dir",
      perms: "drwxr-xr-x",
      size: "31 files",
      date: "Dec 29 09:41",
      desc: "Sustainable recycling & community reward platform",
    },
    {
      name: "x-vision-ai/",
      type: "dir",
      perms: "drwxr-xr-x",
      size: "28 files",
      date: "Dec 29 09:41",
      desc: "Real-time face recognition & smart vision pipeline",
    },
    {
      name: "livestock-census/",
      type: "dir",
      perms: "drwxr-xr-x",
      size: "24 files",
      date: "Dec 29 09:41",
      desc: "Data collection & regional analytics engineering",
    },
  ],
};

const AWARD_FILES: Record<string, { title: string; lines: string[] }> = {
  "hackathon-champion-2026.txt": {
    title: "UNITECH Hackathon 2026 — Champion (1st Place Overall)",
    lines: [
      "Recipient : Soe Moe Kyaw (UCSTGO-3587)",
      "Category  : Rapid Full-Stack & AI System Engineering",
      "Summary   : Built an end-to-end production-grade AI & web solution under hackathon time constraints, winning 1st Place overall.",
    ],
  },
  "edu-connect-best-project.txt": {
    title: 'Science Fair — Best Project ("EDU Connect")',
    lines: [
      "Recipient : Soe Moe Kyaw (UCSTGO-3587)",
      "Category  : Campus Academic & Collaboration Platform",
      "Summary   : Awarded Best Project for unifying course materials, peer collaboration, and student workflows.",
    ],
  },
  "x-vision-people-choice.txt": {
    title: 'Science Fair — People Choice ("X-Vision" AI & "Waste to Wealth")',
    lines: [
      "Recipient : Soe Moe Kyaw (UCSTGO-3587)",
      "Category  : Applied AI & Sustainability",
      "Summary   : Voted audience favorite across dual applied-technology showcases.",
    ],
  },
  "face-recog-tech-innovation.txt": {
    title: "Science Fair — Technological Innovation (AI Face Recognition)",
    lines: [
      "Recipient : Soe Moe Kyaw (UCSTGO-3587)",
      "Category  : Real-Time Computer Vision Security Pipeline",
      "Summary   : Recognized for innovative real-time facial recognition and intelligent surveillance telemetry.",
    ],
  },
  "livestock-census-cert.txt": {
    title: "Official Recognition — Livestock Census System Certificate",
    lines: [
      "Recipient : Soe Moe Kyaw (UCSTGO-3587)",
      "Category  : Data Collection & Analytics Engineering",
      "Summary   : Certified for designing and engineering a structured census collection and reporting system.",
    ],
  },
  "it-business-plan-2nd.txt": {
    title: "UCSTGO Senior Level — IT Business Plan 2nd Prize",
    lines: [
      "Recipient : Soe Moe Kyaw (UCSTGO-3587)",
      "Category  : Multi-Channel E-Commerce Architecture",
      "Summary   : Awarded 2nd Prize for a unified Telegram/Viber/Messenger commerce business & technical blueprint.",
    ],
  },
};

const AWARDS_LIST = [
  {
    badge: "CHAMPION",
    title: "UNITECH Hackathon 2026 Champion",
    detail: "1st Place Overall · Rapid Full-Stack & AI System Engineering",
  },
  {
    badge: "BEST PROJECT",
    title: 'Best Project ("EDU Connect")',
    detail: "Science Fair Honor · Campus Academic & Collaboration Platform",
  },
  {
    badge: "INNOVATION",
    title: "Technological Innovation (AI Face Recognition Surveillance)",
    detail: "Science Fair Honor · Real-Time Computer Vision Security Pipeline",
  },
  {
    badge: "PEOPLE CHOICE",
    title: 'People Choice ("X-Vision" AI & "Waste to Wealth")',
    detail: "Science Fair Honor · Dual Audience-Favorite Applied Tech Builds",
  },
  {
    badge: "CERTIFICATE",
    title: "Livestock Census System Certificate",
    detail: "Official Recognition · Data Collection & Analytics Engineering",
  },
  {
    badge: "2ND PRIZE",
    title: "IT Business Plan 2nd Prize",
    detail: "UCSTGO Senior Level · Multi-Channel E-Commerce Architecture",
  },
];

const AUTOCOMPLETE_COMMANDS = [
  "neofetch",
  "fastfetch",
  "help",
  "ls",
  "ls -la",
  "pwd",
  "cd awards",
  "cd projects",
  "cd ..",
  "cd ~",
  "cat about.md",
  "cat skills.json",
  "cat commands.txt",
  "cat contact.sh",
  "./contact.sh",
  "whoami",
  "awards",
  "skills",
  "projects",
  "contact",
  "theme",
  "lang",
  "open safari",
  "open about",
  "open finder",
  "open contact",
  "open commands",
  "uname -a",
  "reboot",
  "clear",
  "exit",
] as const;

function cwdToFullPath(cwd: Cwd): string {
  if (cwd === "~/awards") return "/Users/smk/awards";
  if (cwd === "~/projects") return "/Users/smk/projects";
  return "/Users/smk";
}

function FastfetchBlock({ isDark }: { isDark: boolean }) {
  const dots = isDark
    ? [
        "bg-[#45475A]",
        "bg-[#F38BA8]",
        "bg-[#A6E3A1]",
        "bg-[#F9E2AF]",
        "bg-[#89B4FA]",
        "bg-[#CBA6F7]",
        "bg-[#94E2D5]",
        "bg-[#CDD6F4]",
      ]
    : [
        "bg-[#334155]",
        "bg-[#E11D48]",
        "bg-[#059669]",
        "bg-[#D97706]",
        "bg-[#2563EB]",
        "bg-[#7C3AED]",
        "bg-[#0891B2]",
        "bg-[#64748B]",
      ];

  const rows = [
    { label: "os", value: "macOS PortfolioOS 26 (M6 Max)" },
    { label: "host", value: "UCSTGO-3587 · Computer Science" },
    { label: "awards", value: "UNITECH Hackathon 2026 Champion + 5x Awards" },
    { label: "sh", value: "zsh 5.9" },
  ];

  return (
    <div className="my-1 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
      <pre
        aria-label="SMK ASCII emblem"
        className={`shrink-0 overflow-x-auto text-[10px] leading-[1.15] font-bold select-none sm:text-[11px] ${
          isDark ? "text-[#B4BEFE]" : "text-[#4F46E5]"
        }`}
      >
        {SMK_ASCII.join("\n")}
      </pre>

      <div className="min-w-0 flex-1 space-y-1 text-[11px] sm:text-xs">
        <div
          className={`font-bold tracking-wide ${
            isDark ? "text-[#CBA6F7]" : "text-[#4F46E5]"
          }`}
        >
          smk
        </div>

        <dl className="space-y-0.5">
          {rows.map((row) => (
            <div key={row.label} className="flex flex-wrap gap-x-2">
              <dt
                className={`w-[54px] shrink-0 font-semibold ${
                  isDark ? "text-[#89B4FA]" : "text-[#2563EB]"
                }`}
              >
                {row.label}
              </dt>
              <dd
                className={`min-w-0 flex-1 ${
                  isDark ? "text-[#CDD6F4]" : "text-[#1B2436]"
                }`}
              >
                {row.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="flex items-center gap-1.5 pt-1.5" aria-hidden="true">
          {dots.map((bg, idx) => (
            <span key={idx} className={`h-2.5 w-2.5 rounded-full ${bg}`} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function TerminalApp({
  onReboot,
  onClose,
  onOpenApp,
}: {
  onReboot?: () => void;
  onClose?: () => void;
  onOpenApp?: (app: LaunchableApp) => void;
}) {
  const { lang, toggleLang, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const isMyanmar = lang === "my";

  // Start lineIdRef at 20 to guarantee zero duplicate React keys with initial entries
  const lineIdRef = useRef(20);
  const nextId = useCallback(() => {
    lineIdRef.current += 1;
    return lineIdRef.current;
  }, []);

  const [cwd, setCwd] = useState<Cwd>("~");
  const [lines, setLines] = useState<TerminalEntry[]>([
    { id: 1, kind: "neofetch" },
    { id: 2, kind: "text", tone: "muted", text: "__BOOT_HINT__" },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [cmdCursor, setCmdCursor] = useState(-1);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const activeTypewriterRef = useRef<{
    entryId: number;
    lines: TypewriterLine[];
    timerId: number | null;
  } | null>(null);

  const stopTypewriter = useCallback((mode: "complete" | "abort") => {
    const active = activeTypewriterRef.current;
    if (!active) return;

    if (active.timerId !== null) {
      window.clearTimeout(active.timerId);
    }
    activeTypewriterRef.current = null;

    setLines((prev) =>
      prev.map((entry) => {
        if (entry.id !== active.entryId || entry.kind !== "typewriter") {
          return entry;
        }
        if (mode === "complete") {
          return {
            ...entry,
            revealedLines: active.lines.map((line) => line.text),
            activeLineIndex: Math.max(0, active.lines.length - 1),
            done: true,
          };
        }
        return { ...entry, done: true };
      })
    );
  }, []);

  const startTypewriter = useCallback(
    (entryId: number, targetLines: TypewriterLine[]) => {
      const segmented = targetLines.map((line) => splitGraphemes(line.text));
      let lineIdx = 0;
      let charIdx = 0;
      const revealed: string[] = [""];

      activeTypewriterRef.current = {
        entryId,
        lines: targetLines,
        timerId: null,
      };

      const scheduleNext = (delayMs: number) => {
        const timerId = window.setTimeout(step, delayMs);
        if (activeTypewriterRef.current?.entryId === entryId) {
          activeTypewriterRef.current.timerId = timerId;
        }
      };

      const step = () => {
        if (activeTypewriterRef.current?.entryId !== entryId) return;

        const currentChars = segmented[lineIdx] ?? [];
        if (charIdx < currentChars.length) {
          const ch = currentChars[charIdx];
          revealed[lineIdx] = (revealed[lineIdx] ?? "") + ch;
          charIdx += 1;

          const snapshot = [...revealed];
          const currentLineIdx = lineIdx;
          setLines((prev) =>
            prev.map((entry) =>
              entry.id === entryId && entry.kind === "typewriter"
                ? {
                    ...entry,
                    revealedLines: snapshot,
                    activeLineIndex: currentLineIdx,
                  }
                : entry
            )
          );

          const delayMs =
            ch.trim() === ""
              ? 8
              : 16 + ((charIdx * 3 + lineIdx * 5) % 7);
          scheduleNext(delayMs);
        } else if (lineIdx + 1 < segmented.length) {
          lineIdx += 1;
          charIdx = 0;
          revealed.push("");

          const snapshot = [...revealed];
          const nextLineIdx = lineIdx;
          setLines((prev) =>
            prev.map((entry) =>
              entry.id === entryId && entry.kind === "typewriter"
                ? {
                    ...entry,
                    revealedLines: snapshot,
                    activeLineIndex: nextLineIdx,
                  }
                : entry
            )
          );

          scheduleNext(85);
        } else {
          activeTypewriterRef.current = null;
          setLines((prev) =>
            prev.map((entry) =>
              entry.id === entryId && entry.kind === "typewriter"
                ? { ...entry, done: true }
                : entry
            )
          );
        }
      };

      scheduleNext(18);
    },
    []
  );

  useEffect(() => {
    return () => {
      const active = activeTypewriterRef.current;
      if (active?.timerId !== null && active?.timerId !== undefined) {
        window.clearTimeout(active.timerId);
      }
      activeTypewriterRef.current = null;
    };
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [lines]);

  const clearTerminal = useCallback(() => {
    const active = activeTypewriterRef.current;
    if (active?.timerId !== null && active?.timerId !== undefined) {
      window.clearTimeout(active.timerId);
    }
    activeTypewriterRef.current = null;
    setLines([]);
  }, []);

  const resolveCdTarget = useCallback(
    (rawArg: string, currentCwd: Cwd): Cwd | null => {
      const cleaned = rawArg.replace(/\/+$/, "");
      if (!cleaned || cleaned === "~" || cleaned === "/Users/smk") return "~";
      if (cleaned === ".") return currentCwd;
      if (cleaned === "..") return "~";

      if (cleaned === "~/awards" || cleaned === "/Users/smk/awards") {
        return "~/awards";
      }
      if (cleaned === "~/projects" || cleaned === "/Users/smk/projects") {
        return "~/projects";
      }

      if (currentCwd === "~") {
        if (cleaned === "awards" || cleaned === "./awards") return "~/awards";
        if (cleaned === "projects" || cleaned === "./projects") {
          return "~/projects";
        }
      } else {
        if (cleaned === "../awards") return "~/awards";
        if (cleaned === "../projects") return "~/projects";
      }

      return null;
    },
    []
  );

  const executeCommand = useCallback(
    (raw: string) => {
      const trimmed = raw.trim();
      if (!trimmed) return;
      const cmd = trimmed.toLowerCase();

      stopTypewriter("complete");

      setCmdHistory((prev) => [trimmed, ...prev.slice(0, 39)]);
      setCmdCursor(-1);

      if (cmd === "clear") {
        clearTerminal();
        return;
      }

      if (cmd === "exit") {
        onClose?.();
        return;
      }

      const out: TerminalEntry[] = [
        { id: nextId(), kind: "command", cwd, text: trimmed },
      ];

      if (cmd === "neofetch" || cmd === "fastfetch") {
        out.push({ id: nextId(), kind: "neofetch" });
      } else if (cmd === "pwd") {
        out.push({
          id: nextId(),
          kind: "text",
          tone: "info",
          text: cwdToFullPath(cwd),
        });
      } else if (cmd === "cd" || cmd.startsWith("cd ")) {
        const arg = trimmed.slice(2).trim();
        const nextCwd = resolveCdTarget(arg, cwd);
        if (nextCwd) {
          setCwd(nextCwd);
        } else {
          out.push({
            id: nextId(),
            kind: "text",
            tone: "error",
            text: `zsh: cd: no such file or directory: ${arg}`,
          });
        }
      } else if (cmd === "ls" || cmd === "ll" || cmd.startsWith("ls ")) {
        const tokens = trimmed.split(/\s+/).slice(1);
        const detailed =
          cmd === "ll" ||
          tokens.some((tok) => tok.startsWith("-") && (tok.includes("l") || tok.includes("a")));
        const pathArg = tokens.find((tok) => !tok.startsWith("-"));
        if (pathArg) {
          const targetDir = resolveCdTarget(pathArg, cwd);
          if (targetDir) {
            out.push({ id: nextId(), kind: "ls", cwd: targetDir, detailed });
          } else {
            out.push({
              id: nextId(),
              kind: "text",
              tone: "error",
              text: `ls: ${pathArg}: No such file or directory`,
            });
          }
        } else {
          out.push({ id: nextId(), kind: "ls", cwd, detailed });
        }
      } else if (cmd === "help") {
        out.push(
          {
            id: nextId(),
            kind: "text",
            tone: "accent",
            text: isMyanmar
              ? "အသုံးပြုနိုင်သော zsh Command များ:"
              : "zsh commands (Tab autocomplete · Ctrl+L clear · exit close):",
          },
          {
            id: nextId(),
            kind: "text",
            tone: "info",
            text: "  neofetch / fastfetch   Display SMK system overview",
          },
          {
            id: nextId(),
            kind: "text",
            tone: "info",
            text: "  ls [-la] | cd | pwd    Navigate ~, ~/awards, ~/projects",
          },
          {
            id: nextId(),
            kind: "text",
            tone: "info",
            text: "  cat <file>             Read about.md, skills.json, commands.txt",
          },
          {
            id: nextId(),
            kind: "text",
            tone: "info",
            text: "  whoami | awards        Profile & UNITECH Hackathon honors",
          },
          {
            id: nextId(),
            kind: "text",
            tone: "info",
            text: "  skills | projects      Core tech stack & flagship builds",
          },
          {
            id: nextId(),
            kind: "text",
            tone: "info",
            text: "  contact | ./contact.sh Direct channels & Mail launcher",
          },
          {
            id: nextId(),
            kind: "text",
            tone: "info",
            text: "  theme | lang           Toggle Dark/Light or EN ↔ MY",
          },
          {
            id: nextId(),
            kind: "text",
            tone: "info",
            text: "  open <app>             safari | about | finder | contact | commands",
          },
          {
            id: nextId(),
            kind: "text",
            tone: "info",
            text: "  reboot | clear | exit  Reboot OS, clear buffer, or close window",
          }
        );
      } else if (cmd === "whoami" || cmd === "cat about.md" || cmd === "cat ~/about.md") {
        const aboutLines: TypewriterLine[] = [
          {
            tone: "success",
            text: "Soe Moe Kyaw (smk) — UCSTGO-3587",
          },
          {
            tone: "accent",
            text: isMyanmar
              ? "Fourth Year Computer Science · Full-Stack & 3D Creative Developer"
              : "Fourth Year CS · Full-Stack & 3D Creative Developer",
          },
          {
            tone: "info",
            text: isMyanmar
              ? "တောင်ငူကွန်ပျူတာတက္ကသိုလ် (UCSTGO) · မြန်မာ (UTC+6:30)"
              : "University of Computer Studies, Taungoo (UCSTGO) · Myanmar (UTC+6:30)",
          },
          {
            tone: "muted",
            text: isMyanmar
              ? "UNITECH Hackathon 2026 Champion နှင့် Science Fair ဆု ၅ ခုရရှိထားသော Web, Mobile, AI & 3D Engineer။"
              : "UNITECH Hackathon 2026 Champion & 5x Science Fair awardee crafting web, mobile, AI & 3D systems.",
          },
        ];

        const typewriterId = nextId();
        out.push({
          id: typewriterId,
          kind: "typewriter",
          lines: aboutLines,
          revealedLines: [""],
          activeLineIndex: 0,
          done: false,
        });
        setLines((prev) => [...prev, ...out]);
        startTypewriter(typewriterId, aboutLines);
        return;
      } else if (cmd === "awards") {
        out.push({ id: nextId(), kind: "awards" });
      } else if (cmd === "skills" || cmd === "cat skills.json" || cmd === "cat ~/skills.json") {
        out.push(
          {
            id: nextId(),
            kind: "text",
            tone: "accent",
            text: "{",
          },
          {
            id: nextId(),
            kind: "text",
            tone: "info",
            text: '  "frontend" : ["React 19", "Next.js 16", "TypeScript", "Tailwind CSS v4"],',
          },
          {
            id: nextId(),
            kind: "text",
            tone: "info",
            text: '  "3d_fx"    : ["Three.js", "React Three Fiber", "Framer Motion", "GSAP"],',
          },
          {
            id: nextId(),
            kind: "text",
            tone: "info",
            text: '  "backend"  : ["Node.js", "PostgreSQL", "Supabase", "Telegram Bots"],',
          },
          {
            id: nextId(),
            kind: "text",
            tone: "info",
            text: '  "ai_mobile": ["Computer Vision (Face Rec)", "React Native", "Flutter"]',
          },
          {
            id: nextId(),
            kind: "text",
            tone: "accent",
            text: "}",
          }
        );
      } else if (cmd === "cat commands.txt" || cmd === "cat ~/commands.txt") {
        out.push(
          {
            id: nextId(),
            kind: "text",
            tone: "accent",
            text: "# commands.txt — PortfolioOS Terminal Reference",
          },
          {
            id: nextId(),
            kind: "text",
            tone: "info",
            text: "  neofetch / fastfetch   System specs & SMK banner",
          },
          {
            id: nextId(),
            kind: "text",
            tone: "info",
            text: "  ls / ls -la / cd / pwd Browse ~, ~/awards, ~/projects",
          },
          {
            id: nextId(),
            kind: "text",
            tone: "info",
            text: "  cat about.md           Developer bio",
          },
          {
            id: nextId(),
            kind: "text",
            tone: "info",
            text: "  cat skills.json        Tech stack JSON",
          },
          {
            id: nextId(),
            kind: "text",
            tone: "info",
            text: "  ./contact.sh           Direct links & launch Mail",
          },
          {
            id: nextId(),
            kind: "text",
            tone: "info",
            text: "  awards | projects      Honors & flagship builds",
          },
          {
            id: nextId(),
            kind: "text",
            tone: "info",
            text: "  theme | lang           Switch appearance or language",
          },
          {
            id: nextId(),
            kind: "text",
            tone: "info",
            text: "  open <app>             safari, about, finder, contact, commands",
          },
          {
            id: nextId(),
            kind: "text",
            tone: "info",
            text: "  clear | reboot | exit  Buffer clear, OS reboot, close window",
          }
        );
      } else if (cmd === "projects") {
        out.push(
          {
            id: nextId(),
            kind: "text",
            tone: "accent",
            text: isMyanmar ? "အဓိက ပရောဂျက်များ (~/projects):" : "Flagship builds (~/projects):",
          },
          {
            id: nextId(),
            kind: "text",
            tone: "success",
            text: "  01  connect-ed/        EDU Connect — Best Project campus collaboration suite",
          },
          {
            id: nextId(),
            kind: "text",
            tone: "success",
            text: "  02  waste-to-wealth/   Sustainable recycling & community reward ecosystem",
          },
          {
            id: nextId(),
            kind: "text",
            tone: "success",
            text: "  03  x-vision-ai/       Real-time face recognition & smart vision platform",
          },
          {
            id: nextId(),
            kind: "text",
            tone: "success",
            text: "  04  livestock-census/  Regional data collection & analytics platform",
          },
          {
            id: nextId(),
            kind: "text",
            tone: "muted",
            text: isMyanmar
              ? "Safari တွင်ကြည့်ရန် `open safari` ဟုရိုက်ထည့်ပါ။"
              : "hint: run `open safari` to inspect live repositories.",
          }
        );
      } else if (
        cmd === "contact" ||
        cmd === "cat contact.sh" ||
        cmd === "cat ~/contact.sh" ||
        cmd === "./contact.sh"
      ) {
        out.push(
          {
            id: nextId(),
            kind: "text",
            tone: "accent",
            text: isMyanmar ? "တိုက်ရိုက်ဆက်သွယ်ရန် (contact.sh):" : "Direct channels (contact.sh):",
          },
          {
            id: nextId(),
            kind: "text",
            tone: "info",
            text: "  email     xennus.dev@gmail.com",
          },
          {
            id: nextId(),
            kind: "text",
            tone: "info",
            text: "  phone     +95 9672712095",
          },
          {
            id: nextId(),
            kind: "text",
            tone: "info",
            text: "  github    github.com/Xennus352",
          },
          {
            id: nextId(),
            kind: "text",
            tone: "info",
            text: "  telegram  @kazue352 (t.me/kazue352)",
          }
        );
        if (cmd === "./contact.sh") {
          onOpenApp?.("contact");
          out.push({
            id: nextId(),
            kind: "text",
            tone: "success",
            text: isMyanmar
              ? "contact.app ကို ဖွင့်လိုက်ပါပြီ။"
              : "launching contact.app...",
          });
        } else {
          out.push({
            id: nextId(),
            kind: "text",
            tone: "muted",
            text: isMyanmar
              ? "မေးလ်တိုက်ရိုက်ပို့ရန် `./contact.sh` သို့မဟုတ် `open contact` ဟုရိုက်ထည့်ပါ။"
              : "hint: run `./contact.sh` or `open contact` to compose a message.",
          });
        }
      } else if (cmd.startsWith("cat ")) {
        const rawTarget = trimmed.slice(4).trim();
        const fileName = rawTarget.replace(/^(\.\/|~\/awards\/|awards\/)/, "");
        const awardDoc = AWARD_FILES[fileName];
        if (awardDoc) {
          out.push(
            {
              id: nextId(),
              kind: "text",
              tone: "accent",
              text: awardDoc.title,
            },
            ...awardDoc.lines.map((line) => ({
              id: nextId(),
              kind: "text" as const,
              tone: "info" as const,
              text: `  ${line}`,
            }))
          );
        } else {
          out.push({
            id: nextId(),
            kind: "text",
            tone: "error",
            text: `cat: ${rawTarget}: No such file or directory`,
          });
        }
      } else if (cmd === "theme") {
        const nextTheme = theme === "dark" ? "light" : "dark";
        toggleTheme();
        out.push({
          id: nextId(),
          kind: "text",
          tone: "success",
          text: isMyanmar
            ? `အသွင်အပြင်ကို ${
                nextTheme === "dark" ? "Dark (Catppuccin Mocha)" : "Light (Slate Mist)"
              } သို့ ပြောင်းလဲပြီးပါပြီ။`
            : `theme → ${
                nextTheme === "dark" ? "dark (catppuccin mocha)" : "light (slate mist)"
              }`,
        });
      } else if (cmd === "lang") {
        const nextLang = lang === "en" ? "my" : "en";
        toggleLang();
        out.push({
          id: nextId(),
          kind: "text",
          tone: "success",
          text:
            nextLang === "my"
              ? "ဘာသာစကားကို မြန်မာဘာသာ (MY) သို့ ပြောင်းလဲပြီးပါပြီ။"
              : "lang → en",
        });
      } else if (cmd === "reboot") {
        out.push({
          id: nextId(),
          kind: "text",
          tone: "warning",
          text: isMyanmar
            ? "MacBook Pro M6 Max စနစ်ကို ပြန်လည်စတင်နေသည်..."
            : "rebooting PortfolioOS 26 (M6 Max)...",
        });
        setLines((prev) => [...prev, ...out]);
        if (onReboot) {
          window.setTimeout(() => onReboot(), 360);
        }
        return;
      } else if (cmd.startsWith("open ")) {
        const target = cmd.slice(5).trim();
        const validApps: LaunchableApp[] = [
          "safari",
          "about",
          "finder",
          "contact",
          "commands",
        ];
        if (validApps.includes(target as LaunchableApp)) {
          const app = target as LaunchableApp;
          onOpenApp?.(app);
          out.push({
            id: nextId(),
            kind: "text",
            tone: "success",
            text: isMyanmar
              ? `${app}.app ကို ဖွင့်လိုက်ပါပြီ။`
              : `opened ${app}`,
          });
        } else {
          out.push({
            id: nextId(),
            kind: "text",
            tone: "error",
            text: isMyanmar
              ? `open: "${target}" အက်ပ်မတွေ့ပါ။ (safari, about, finder, contact, commands)`
              : `open: app "${target}" not found (safari, about, finder, contact, commands)`,
          });
        }
      } else if (cmd === "uname" || cmd === "uname -a") {
        out.push({
          id: nextId(),
          kind: "text",
          tone: "info",
          text: "Darwin smk-m6-max 26.0.0 arm64 Apple-M6-Max PortfolioOS",
        });
      } else {
        out.push({
          id: nextId(),
          kind: "text",
          tone: "error",
          text: `zsh: ${t.studio.terminal.notFound}: ${trimmed}`,
        });
      }

      setLines((prev) => [...prev, ...out]);
    },
    [
      clearTerminal,
      cwd,
      isMyanmar,
      lang,
      nextId,
      onClose,
      onOpenApp,
      onReboot,
      resolveCdTarget,
      startTypewriter,
      stopTypewriter,
      t.studio.terminal.notFound,
      theme,
      toggleLang,
      toggleTheme,
    ]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() && activeTypewriterRef.current) {
      stopTypewriter("complete");
      return;
    }
    executeCommand(inputValue);
    setInputValue("");
  };

  const autocompleteSuggestion = inputValue.trim()
    ? AUTOCOMPLETE_COMMANDS.find(
        (c) =>
          c.startsWith(inputValue.toLowerCase()) &&
          c !== inputValue.toLowerCase()
      ) ?? ""
    : "";

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "l") {
      e.preventDefault();
      clearTerminal();
      return;
    }

    if (e.key === "Escape" && activeTypewriterRef.current) {
      e.preventDefault();
      stopTypewriter("complete");
      return;
    }

    if (e.ctrlKey && e.key.toLowerCase() === "c") {
      e.preventDefault();
      if (activeTypewriterRef.current) {
        stopTypewriter("abort");
      }
      setLines((prev) => [
        ...prev,
        { id: nextId(), kind: "command", cwd, text: `${inputValue}^C` },
      ]);
      setInputValue("");
      setCmdCursor(-1);
      return;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const nextIdx = Math.min(cmdCursor + 1, cmdHistory.length - 1);
      setCmdCursor(nextIdx);
      setInputValue(cmdHistory[nextIdx] ?? "");
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (cmdCursor <= 0) {
        setCmdCursor(-1);
        setInputValue("");
      } else {
        const nextIdx = cmdCursor - 1;
        setCmdCursor(nextIdx);
        setInputValue(cmdHistory[nextIdx] ?? "");
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const q = inputValue.trim().toLowerCase();
      if (!q) return;
      const match = AUTOCOMPLETE_COMMANDS.find((c) => c.startsWith(q));
      if (match) setInputValue(match);
    }
  };

  const resolveText = (text: string) => {
    if (text === "__BOOT_HINT__") {
      return isMyanmar
        ? "help, ls, cd awards, cat commands.txt ဟုရိုက်ထည့်ပါ · Tab ဖြင့် autocomplete"
        : "type 'help', 'ls', or 'cat commands.txt' · tab to complete · ctrl+l to clear";
    }
    return text;
  };

  const toneClass = (tone: TextTone) => {
    if (isDark) {
      switch (tone) {
        case "accent":
          return "text-[#CBA6F7] font-medium";
        case "success":
          return "text-[#A6E3A1]";
        case "warning":
          return "text-[#F9E2AF]";
        case "error":
          return "text-[#F38BA8]";
        case "muted":
          return "text-[#6C7086]";
        default:
          return "text-[#CDD6F4]";
      }
    }
    switch (tone) {
      case "accent":
        return "text-[#4F46E5] font-medium";
      case "success":
        return "text-[#0F766E]";
      case "warning":
        return "text-[#B45309]";
      case "error":
        return "text-[#BE123C]";
      case "muted":
        return "text-[#5B6B82]";
      default:
        return "text-[#1B2436]";
    }
  };

  const fsItemColor = (type: FsItemType) => {
    if (type === "dir") return isDark ? "text-[#89B4FA]" : "text-[#2563EB]";
    if (type === "exec") return isDark ? "text-[#A6E3A1]" : "text-[#0F766E]";
    if (type === "json") return isDark ? "text-[#F9E2AF]" : "text-[#B45309]";
    return isDark ? "text-[#CDD6F4]" : "text-[#1B2436]";
  };

  const handleContainerClick = () => {
    const selection = window.getSelection()?.toString();
    if (!selection) {
      inputRef.current?.focus();
    }
  };

  return (
    <div
      onClick={handleContainerClick}
      className={`flex h-full min-h-0 w-full cursor-text flex-col overflow-hidden font-mono transition-colors duration-200 ${
        isDark
          ? "bg-[#181A24] text-[#CDD6F4]"
          : "bg-[#E4EAF2] text-[#1B2436]"
      }`}
    >
      <div
        ref={scrollRef}
        className="min-h-0 flex-1 space-y-1.5 overflow-y-auto overflow-x-hidden p-4 text-xs leading-relaxed sm:p-5 sm:text-[13px]"
      >
        {lines.map((entry) => {
          if (entry.kind === "neofetch") {
            return <FastfetchBlock key={entry.id} isDark={isDark} />;
          }

          if (entry.kind === "command") {
            return (
              <div key={entry.id} className="pt-1.5">
                <div
                  className={`text-[11px] font-medium select-none ${
                    isDark ? "text-[#9399B2]" : "text-[#52607A]"
                  }`}
                >
                  {entry.cwd}
                </div>
                <div className="flex items-baseline gap-2">
                  <span
                    className={`select-none font-bold ${
                      isDark ? "text-[#B4BEFE]" : "text-[#4F46E5]"
                    }`}
                  >
                    ❯
                  </span>
                  <span
                    className={`break-all ${
                      isDark ? "text-[#CDD6F4]" : "text-[#1B2436]"
                    }`}
                  >
                    {entry.text}
                  </span>
                </div>
              </div>
            );
          }

          if (entry.kind === "ls") {
            const items = FS_TREE[entry.cwd];
            if (entry.detailed) {
              return (
                <div key={entry.id} className="space-y-0.5 pl-0.5">
                  <div
                    className={`text-[11px] ${
                      isDark ? "text-[#6C7086]" : "text-[#5B6B82]"
                    }`}
                  >
                    total {items.length * 8}
                  </div>
                  {items.map((item) => (
                    <div
                      key={item.name}
                      className="flex flex-wrap items-baseline gap-x-3 text-[11px] sm:text-xs"
                    >
                      <span
                        className={isDark ? "text-[#6C7086]" : "text-[#64748B]"}
                      >
                        {item.perms}
                      </span>
                      <span
                        className={`w-14 text-right ${
                          isDark ? "text-[#9399B2]" : "text-[#52607A]"
                        }`}
                      >
                        {item.size}
                      </span>
                      <span
                        className={isDark ? "text-[#6C7086]" : "text-[#64748B]"}
                      >
                        {item.date}
                      </span>
                      <span
                        className={`min-w-[120px] font-medium ${fsItemColor(item.type)}`}
                      >
                        {item.name}
                      </span>
                      <span
                        className={isDark ? "text-[#6C7086]" : "text-[#5B6B82]"}
                      >
                        # {item.desc}
                      </span>
                    </div>
                  ))}
                </div>
              );
            }

            return (
              <div
                key={entry.id}
                className="flex flex-wrap items-center gap-x-5 gap-y-1 py-0.5 pl-0.5"
              >
                {items.map((item) => (
                  <button
                    key={item.name}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (item.type === "dir") {
                        const clean = item.name.replace(/\/$/, "");
                        if (clean === "awards" || clean === "projects") {
                          executeCommand(`cd ${clean}`);
                        } else {
                          executeCommand("projects");
                        }
                      } else if (item.name === "contact.sh") {
                        executeCommand("./contact.sh");
                      } else {
                        executeCommand(`cat ${item.name}`);
                      }
                      inputRef.current?.focus();
                    }}
                    style={{ outline: "none", boxShadow: "none", border: "none" }}
                    className={`cursor-pointer bg-transparent p-0 font-medium underline-offset-4 hover:underline ${fsItemColor(
                      item.type
                    )}`}
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            );
          }

          if (entry.kind === "awards") {
            return (
              <div key={entry.id} className="space-y-1.5 py-0.5 pl-0.5">
                <div
                  className={`font-semibold ${
                    isDark ? "text-[#CBA6F7]" : "text-[#4F46E5]"
                  }`}
                >
                  {isMyanmar
                    ? "ဆုတံဆိပ်နှင့် ဂုဏ်ပြုမှတ်တမ်းများ — UCSTGO-3587"
                    : "honors & recognition — Soe Moe Kyaw (UCSTGO-3587)"}
                </div>
                <div className="space-y-1">
                  {AWARDS_LIST.map((award, idx) => (
                    <div key={award.title} className="space-y-0.5">
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <span
                          className={`text-[10px] font-bold tracking-wider ${
                            idx === 0
                              ? isDark
                                ? "text-[#F9E2AF]"
                                : "text-[#B45309]"
                              : isDark
                                ? "text-[#A6E3A1]"
                                : "text-[#0F766E]"
                          }`}
                        >
                          [{award.badge}]
                        </span>
                        <span
                          className={`font-medium ${
                            isDark ? "text-[#CDD6F4]" : "text-[#1B2436]"
                          }`}
                        >
                          {award.title}
                        </span>
                      </div>
                      <p
                        className={`pl-2 text-[11px] ${
                          isDark ? "text-[#9399B2]" : "text-[#52607A]"
                        }`}
                      >
                        {award.detail}
                      </p>
                    </div>
                  ))}
                </div>
                <p
                  className={`text-[11px] ${
                    isDark ? "text-[#6C7086]" : "text-[#5B6B82]"
                  }`}
                >
                  {isMyanmar
                    ? "ဓာတ်ပုံမှတ်တမ်းများကြည့်ရန် `open finder` ဟုရိုက်ထည့်ပါ။"
                    : "hint: run `open finder` to browse certificates & photos."}
                </p>
              </div>
            );
          }

          if (entry.kind === "typewriter") {
            return (
              <div key={entry.id} className="space-y-1.5">
                {entry.revealedLines.map((text, idx) => {
                  const lineMeta = entry.lines[idx];
                  if (!lineMeta) return null;
                  const isTypingHere =
                    !entry.done && idx === entry.activeLineIndex;
                  return (
                    <div key={idx} className="break-words whitespace-pre-wrap">
                      <p className={toneClass(lineMeta.tone)}>
                        {text}
                        {isTypingHere && (
                          <span
                            aria-hidden="true"
                            className={`ml-[1px] inline-block h-[14px] w-[7px] translate-y-[2px] animate-pulse rounded-[1px] ${
                              isDark ? "bg-[#B4BEFE]" : "bg-[#4F46E5]"
                            }`}
                          />
                        )}
                      </p>
                    </div>
                  );
                })}
              </div>
            );
          }

          return (
            <div key={entry.id} className="break-words whitespace-pre-wrap">
              <p className={toneClass(entry.tone)}>{resolveText(entry.text)}</p>
            </div>
          );
        })}

        {/* Minimalist 2-Line Starship / Catppuccin Prompt */}
        <form onSubmit={handleSubmit} className="pt-2">
          <div
            className={`text-[11px] font-medium select-none ${
              isDark ? "text-[#9399B2]" : "text-[#52607A]"
            }`}
          >
            {cwd}
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`select-none font-bold ${
                isDark ? "text-[#B4BEFE]" : "text-[#4F46E5]"
              }`}
            >
              ❯
            </span>

            <div className="relative flex min-w-0 flex-1 items-center">
              {/* Blinking block cursor + ghost autocomplete */}
              <div
                aria-hidden="true"
                className="pointer-events-none flex min-h-[20px] items-center whitespace-pre text-xs sm:text-[13px]"
              >
                <span className="invisible">{inputValue}</span>
                <span
                  className={`inline-block h-[15px] w-[7px] shrink-0 rounded-[1px] ${
                    isFocused ? "animate-pulse" : "opacity-35"
                  } ${isDark ? "bg-[#B4BEFE]" : "bg-[#4F46E5]"}`}
                />
                {autocompleteSuggestion && (
                  <span
                    className={
                      isDark ? "text-[#6C7086]/80" : "text-[#64748B]/75"
                    }
                  >
                    {autocompleteSuggestion.slice(inputValue.length)}
                  </span>
                )}
              </div>

              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                onKeyDown={handleKeyDown}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                aria-label="Terminal command input"
                style={{ outline: "none", boxShadow: "none", border: "none" }}
                className={`absolute inset-0 w-full border-0 bg-transparent text-xs shadow-none outline-none ring-0 focus:border-0 focus:outline-none focus:ring-0 focus-visible:outline-none sm:text-[13px] ${
                  isDark
                    ? "text-[#CDD6F4] caret-transparent"
                    : "text-[#1B2436] caret-transparent"
                }`}
              />
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
