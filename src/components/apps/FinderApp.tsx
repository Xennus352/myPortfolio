"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { formatDate, langColor, type Profile, type Repo } from "@/lib/github";
import { useLanguage } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";

type FolderId = "awards" | "repos" | "stack";
type SortMode = "recent" | "stars";
type RepoViewMode = "grid" | "list";
type BadgeIconKind = "trophy" | "star" | "sparkles" | "shield" | "medal" | "users";

interface AwardItem {
  id: string;
  src: string;
  icon: BadgeIconKind;
  badgeEn: string;
  badgeMy: string;
  accent: string;
  year: string;
  titleEn: string;
  titleMy: string;
  orgEn: string;
  orgMy: string;
  captionEn: string;
  captionMy: string;
  tags: string[];
}

interface StackItem {
  id: string;
  filename: string;
  name: string;
  category: string;
  badge: string;
  accent: string;
  summaryEn: string;
  summaryMy: string;
}

const AWARD_ITEMS: AwardItem[] = [
  {
    id: "unitech-hackathon-champion",
    src: "/images/awards/hackathon-champion-trophy.jpg",
    icon: "trophy",
    badgeEn: "CHAMPION",
    badgeMy: "ချန်ပီယံ",
    accent: "#F59E0B",
    year: "2026",
    titleEn: "UNITECH Hackathon 2026 Champion",
    titleMy: "UNITECH Hackathon 2026 ချန်ပီယံဆု",
    orgEn: 'Team 8 "Digital Companion" · UCSTGO',
    orgMy: 'Team 8 "Digital Companion" · UCSTGO',
    captionEn:
      '1st Place Champion Trophy at UNITECH Hackathon 2026 during UCSTGO Science Fair 2026 with Team 8 "Digital Companion".',
    captionMy:
      'UCSTGO သိပ္ပံပွဲတော် ၂၀၂၆ UNITECH Hackathon တွင် Team 8 "Digital Companion" ဖြင့် ပထမ ချန်ပီယံဆုဖလား ရရှိခဲ့သည်။',
    tags: ["Champion", "Team 8", "Digital Companion"],
  },
  {
    id: "edu-connect-best-project",
    src: "/images/awards/edu-connect-best-project.jpg",
    icon: "star",
    badgeEn: "BEST PROJECT",
    badgeMy: "အကောင်းဆုံး",
    accent: "#22D3EE",
    year: "Dec 2026",
    titleEn: 'Best Project · "EDU Connect"',
    titleMy: 'အကောင်းဆုံး ပရောဂျက် · "EDU Connect"',
    orgEn: "UCSTGO Science Fair 2026 · Web App",
    orgMy: "UCSTGO သိပ္ပံပွဲတော် ၂၀၂၆ · Web App",
    captionEn:
      'Awarded The Best Project Award for "EDU Connect", a full-stack smart campus and education web platform at Science Fair 2026.',
    captionMy:
      'သိပ္ပံပွဲတော် ၂၀၂၆ တွင် "EDU Connect" ပညာရေး Web Application ဖြင့် The Best Project Award ရရှိခဲ့သည်။',
    tags: ["Best Project", "EDU Connect", "Web App"],
  },
  {
    id: "x-vision-people-choice",
    src: "/images/awards/x-vision-people-choice.jpg",
    icon: "sparkles",
    badgeEn: "PEOPLE CHOICE",
    badgeMy: "လူကြိုက်များ",
    accent: "#A78BFA",
    year: "Dec 2026",
    titleEn: 'People Choice · "X-Vision" AI',
    titleMy: 'လူကြိုက်အများဆုံး · "X-Vision" AI',
    orgEn: "UCSTGO Science Fair 2026 · AI Vision",
    orgMy: "UCSTGO သိပ္ပံပွဲတော် ၂၀၂၆ · AI Vision",
    captionEn:
      'People Choice Award for "X-Vision" AI Application, showcasing real-time computer vision and intelligent analysis at UCSTGO.',
    captionMy:
      'သိပ္ပံပွဲတော် ၂၀၂၆ တွင် "X-Vision" AI Application ဖြင့် People Choice Award လူကြိုက်အများဆုံးဆု ရရှိခဲ့သည်။',
    tags: ["People Choice", "X-Vision", "AI Vision"],
  },
  {
    id: "livestock-census-collection",
    src: "/images/awards/awards-collection-trophy.jpg",
    icon: "shield",
    badgeEn: "MINISTRY",
    badgeMy: "ဝန်ကြီးဌာန",
    accent: "#10B981",
    year: "2026",
    titleEn: "Livestock Census · Ministry Honor",
    titleMy: "Livestock Census · ဝန်ကြီးဌာန ဂုဏ်ပြုလွှာ",
    orgEn: "Ministry of Science & Tech · UCSTGO-3587",
    orgMy: "သိပ္ပံနှင့် နည်းပညာဝန်ကြီးဌာန · UCSTGO-3587",
    captionEn:
      'Certificate of Appreciation for the "Livestock Census System" Web & Mobile platform for the Ministry of Science & Technology, alongside the Hackathon Champion Trophy.',
    captionMy:
      'သိပ္ပံနှင့် နည်းပညာဝန်ကြီးဌာနအတွက် "Livestock Census System" (Web & Mobile) တည်ဆောက်မှု ဂုဏ်ပြုမှတ်တမ်းလွှာနှင့် Hackathon ချန်ပီယံဆုဖလား။',
    tags: ["Livestock Census", "Web & Mobile", "Ministry"],
  },
  {
    id: "tech-innovation-waste-to-wealth",
    src: "/images/awards/science-fair-certificates.jpg",
    icon: "sparkles",
    badgeEn: "INNOVATION",
    badgeMy: "တီထွင်မှုဆု",
    accent: "#38BDF8",
    year: "2026",
    titleEn: "Tech Innovation & Waste2Wealth",
    titleMy: "နည်းပညာတီထွင်မှု & Waste2Wealth",
    orgEn: "Face Recognition AI · Circular Economy",
    orgMy: "Face Recognition AI · Circular Economy",
    captionEn:
      'Dual certificates: Technological Innovation Award for "Face Recognition Surveillance & Log System" AI and People Choice Award for "Waste to Wealth".',
    captionMy:
      '"Face Recognition Surveillance & Log System" AI နည်းပညာတီထွင်မှုဆု နှင့် "Waste to Wealth" လူကြိုက်အများဆုံးဆု ဂုဏ်ပြုလွှာများ။',
    tags: ["Face AI", "Waste to Wealth", "Innovation"],
  },
  {
    id: "business-plan-2nd-prize",
    src: "/images/portfolio/business_plan_price.jpg",
    icon: "medal",
    badgeEn: "2ND PRIZE",
    badgeMy: "ဒုတိယဆု",
    accent: "#FB7185",
    year: "2024–25",
    titleEn: "IT Business Plan · 2nd Prize",
    titleMy: "IT Business Plan · ဒုတိယဆု",
    orgEn: "Senior Level · Multi-Channel Commerce",
    orgMy: "Senior Level · Multi-Channel Commerce",
    captionEn:
      "2nd Prize (Senior Level) for Multi-Channel E-Commerce System connecting Telegram, Viber, and Messenger with automated order workflows.",
    captionMy:
      "Telegram, Viber နှင့် Messenger ချိတ်ဆက်သော Multi-Channel E-Commerce System ဖြင့် Senior Level ဒုတိယဆု ရရှိစဉ်။",
    tags: ["2nd Prize", "E-Commerce", "Senior"],
  },
  {
    id: "business-plan-team",
    src: "/images/portfolio/business_plan_group.jpg",
    icon: "users",
    badgeEn: "PITCH TEAM",
    badgeMy: "အဖွဲ့မှတ်တမ်း",
    accent: "#F472B6",
    year: "2024–25",
    titleEn: "Business Plan Team & Mentors",
    titleMy: "Business Plan အဖွဲ့နှင့် ဆရာများ",
    orgEn: "UCSTGO · Omnichannel Pitch Showcase",
    orgMy: "UCSTGO · Omnichannel တင်ပြမှု",
    captionEn:
      "Celebrating with our project team and mentors after pitching the Multi-Channel E-Commerce System architecture at UCSTGO.",
    captionMy:
      "Multi-Channel E-Commerce စနစ်ဗိသုကာ တင်ပြအပြီး အဖွဲ့သားများနှင့် ဆရာများနှင့်အတူ အမှတ်တရ။",
    tags: ["Team", "UCSTGO", "Pitch"],
  },
];

const CHAMPION_STATS = [
  { label: "Hackathon", valueEn: "1st Place", valueMy: "ပထမဆု", accent: "#F59E0B" },
  { label: "Science Fair", valueEn: "5× Honors", valueMy: "ဆု ၅ ခု", accent: "#22D3EE" },
  { label: "Ministry", valueEn: "Census App", valueMy: "Census App", accent: "#10B981" },
  { label: "Business Plan", valueEn: "2nd Senior", valueMy: "ဒုတိယဆု", accent: "#A78BFA" },
];

const STACK_ITEMS: StackItem[] = [
  {
    id: "nextjs",
    filename: "next-react.tsx",
    name: "Next.js 16 & React 19",
    category: "Frontend",
    badge: "App Router",
    accent: "#22D3EE",
    summaryEn: "SSR apps, Server Components, TypeScript & Tailwind v4.",
    summaryMy: "SSR ဝဘ်အက်ပ်၊ TypeScript နှင့် Tailwind v4 စနစ်။",
  },
  {
    id: "threejs",
    filename: "aurora-3d.glsl",
    name: "Three.js & R3F",
    category: "3D WebGL",
    badge: "WebGL 2",
    accent: "#A78BFA",
    summaryEn: "Interactive 3D scenes, PBR shaders & smooth lighting.",
    summaryMy: "Interactive 3D မြင်ကွင်းနှင့် WebGL အလင်းအမှောင်။",
  },
  {
    id: "vision",
    filename: "vision-ai.py",
    name: "AI & Computer Vision",
    category: "AI / ML",
    badge: "Python",
    accent: "#F59E0B",
    summaryEn: "Face recognition logs, X-Vision detection & smart tools.",
    summaryMy: "Face Recognition AI နှင့် X-Vision ကွန်ပျူတာအမြင်စနစ်။",
  },
  {
    id: "motion",
    filename: "motion-springs.ts",
    name: "GSAP & Framer Motion",
    category: "Motion",
    badge: "60 FPS",
    accent: "#FB7185",
    summaryEn: "Choreographed timelines & tactile macOS window springs.",
    summaryMy: "ချောမွေ့သော animation timeline နှင့် spring UI။",
  },
  {
    id: "supabase",
    filename: "supabase-schema.sql",
    name: "PostgreSQL & Supabase",
    category: "Backend",
    badge: "Realtime",
    accent: "#10B981",
    summaryEn: "Row-level security, live sync, auth & relational schemas.",
    summaryMy: "Realtime sync, Auth နှင့် relational database စနစ်။",
  },
  {
    id: "nodejs",
    filename: "omnichannel-bot.ts",
    name: "Node.js & Bot Relays",
    category: "Automation",
    badge: "Webhooks",
    accent: "#38BDF8",
    summaryEn: "Telegram, Viber & Messenger automated order workflows.",
    summaryMy: "Telegram, Viber နှင့် Messenger အော်ဒါ automation။",
  },
  {
    id: "mobile",
    filename: "connect-mobile.tsx",
    name: "React Native",
    category: "Mobile",
    badge: "iOS / And",
    accent: "#0EA5E9",
    summaryEn: "Cross-platform mobile apps for Census & EDU Connect.",
    summaryMy: "Livestock Census နှင့် EDU Connect မိုဘိုင်းအက်ပ်။",
  },
  {
    id: "devops",
    filename: "compose.docker.yml",
    name: "Docker & Git CI/CD",
    category: "DevOps",
    badge: "Edge",
    accent: "#EC4899",
    summaryEn: "Containerized APIs, clean Git flows & Vercel edge deploy.",
    summaryMy: "Container ဝန်ဆောင်မှုနှင့် Vercel edge deployment။",
  },
];

const ALL_LANG = "__ALL__";
const EASE = [0.22, 1, 0.36, 1] as const;

function getProjectCover(repoName: string): string | null {
  const lower = repoName.toLowerCase();
  if (lower.includes("connected") || lower.includes("edu")) {
    return "/images/portfolio/connectEd.jpg";
  }
  if (lower.includes("waste2wealth") || lower.includes("waste")) {
    return "/images/portfolio/waste2wealth.jpg";
  }
  if (lower.includes("commerce") || lower.includes("ecommerce")) {
    return "/images/portfolio/commerce.png";
  }
  return null;
}

function byPushedDesc(a: Repo, b: Repo) {
  return b.pushed_at > a.pushed_at ? 1 : b.pushed_at < a.pushed_at ? -1 : 0;
}

function byStarsDesc(a: Repo, b: Repo) {
  if (b.stargazers_count !== a.stargazers_count) {
    return b.stargazers_count - a.stargazers_count;
  }
  return byPushedDesc(a, b);
}

function AwardBadgeSvg({ kind, className = "h-3.5 w-3.5" }: { kind: BadgeIconKind; className?: string }) {
  switch (kind) {
    case "trophy":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className={className}>
          <path
            d="M8 21h8m-4-4v4M7 4h10v6a5 5 0 0 1-10 0V4Zm-3 2h3m10 0h3"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "star":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className={className}>
          <path
            d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9L12 3Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "sparkles":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className={className}>
          <path
            d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "shield":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className={className}>
          <path
            d="M12 3 5 6v6c0 4.5 3 7.7 7 9 4-1.3 7-4.5 7-9V6l-7-3Zm-2.5 9.2 1.8 1.8 3.7-3.8"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "medal":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className={className}>
          <path
            d="M8.5 3h7l-2.2 6h-2.6L8.5 3ZM12 21a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "users":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className={className}>
          <path
            d="M16 19a4 4 0 0 0-8 0m11 0a3 3 0 0 0-2.5-2.95M7.5 16.05A3 3 0 0 0 5 19m7-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm5.5 1a2.25 2.25 0 1 0 0-4.5M6.5 11a2.25 2.25 0 1 1 0-4.5"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

function StackSvgIcon({ id, color }: { id: string; color: string }) {
  switch (id) {
    case "nextjs":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-4 w-4" style={{ color }}>
          <path d="m8 9-4 3 4 3m8-6 4 3-4 3m-5 3 2-12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "threejs":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-4 w-4" style={{ color }}>
          <path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Zm0 0v9m0 0 8-4.5M12 12 4 7.5" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
        </svg>
      );
    case "vision":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-4 w-4" style={{ color }}>
          <path d="M2.5 12S6 6.5 12 6.5 21.5 12 21.5 12 18 17.5 12 17.5 2.5 12 2.5 12Z" stroke="currentColor" strokeWidth="1.7" />
          <circle cx="12" cy="12" r="2.6" stroke="currentColor" strokeWidth="1.7" />
        </svg>
      );
    case "motion":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-4 w-4" style={{ color }}>
          <path d="M4 17c4-10 12-10 16 0M6 12c3-5 9-5 12 0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case "supabase":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-4 w-4" style={{ color }}>
          <ellipse cx="12" cy="6" rx="7" ry="3" stroke="currentColor" strokeWidth="1.7" />
          <path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6" stroke="currentColor" strokeWidth="1.7" />
        </svg>
      );
    case "nodejs":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-4 w-4" style={{ color }}>
          <path d="M13 3 4.5 13.5H12L11 21l8.5-10.5H12L13 3Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
        </svg>
      );
    case "mobile":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-4 w-4" style={{ color }}>
          <rect x="7" y="3" width="10" height="18" rx="2.2" stroke="currentColor" strokeWidth="1.7" />
          <path d="M11 17.5h2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-4 w-4" style={{ color }}>
          <path d="M4 13.5h16a6 6 0 0 1-6 6H9a5 5 0 0 1-5-5v-1Zm3-3h3v3H7v-3Zm4 0h3v3h-3v-3Zm4 0h3v3h-3v-3Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      );
  }
}

export default function FinderApp({
  repos,
  profile,
  initialFolder = "awards",
}: {
  repos: Repo[];
  profile: Profile | null;
  initialFolder?: "awards" | "repos" | "stack";
}) {
  const { lang, t } = useLanguage();
  const { theme } = useTheme();
  const prefersReduced = useReducedMotion();

  const isLight = theme === "light";
  const isMy = lang === "my";

  const [activeFolder, setActiveFolder] = useState<FolderId>(initialFolder);
  const [prevInitialFolder, setPrevInitialFolder] = useState<FolderId>(initialFolder);
  const [selectedLang, setSelectedLang] = useState<string>(ALL_LANG);
  const [sortMode, setSortMode] = useState<SortMode>("recent");
  const [repoViewMode, setRepoViewMode] = useState<RepoViewMode>("grid");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  if (initialFolder !== prevInitialFolder) {
    setPrevInitialFolder(initialFolder);
    setActiveFolder(initialFolder);
  }

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % AWARD_ITEMS.length
        );
      }
      if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + AWARD_ITEMS.length) % AWARD_ITEMS.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex]);

  const folders: {
    id: FolderId;
    labelEn: string;
    labelMy: string;
    count: number;
    pathName: string;
    color: string;
  }[] = [
    {
      id: "awards",
      labelEn: "Awards & Trophies",
      labelMy: "ဆုတံဆိပ်များ",
      count: AWARD_ITEMS.length,
      pathName: "Awards & Trophies",
      color: "#F59E0B",
    },
    {
      id: "repos",
      labelEn: "GitHub Projects",
      labelMy: "GitHub ပရောဂျက်",
      count: repos.length,
      pathName: "GitHub Projects",
      color: "#8B5CF6",
    },
    {
      id: "stack",
      labelEn: "Tech & Tools",
      labelMy: "နည်းပညာများ",
      count: STACK_ITEMS.length,
      pathName: "Tech & Tools",
      color: "#10B981",
    },
  ];

  const activeFolderMeta =
    folders.find((f) => f.id === activeFolder) ?? folders[0];

  const languageCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of repos) {
      if (r.language) {
        counts.set(r.language, (counts.get(r.language) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [repos]);

  const filteredAwards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return AWARD_ITEMS;
    return AWARD_ITEMS.filter(
      (item) =>
        item.titleEn.toLowerCase().includes(q) ||
        item.titleMy.toLowerCase().includes(q) ||
        item.orgEn.toLowerCase().includes(q) ||
        item.tags.some((tag) => tag.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  const filteredRepos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = repos.filter((r) => {
      if (selectedLang !== ALL_LANG && r.language !== selectedLang) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        (r.description ?? "").toLowerCase().includes(q) ||
        (r.language ?? "").toLowerCase().includes(q)
      );
    });
    return [...list].sort(sortMode === "stars" ? byStarsDesc : byPushedDesc);
  }, [repos, selectedLang, sortMode, searchQuery]);

  const totalStars = useMemo(
    () => repos.reduce((sum, r) => sum + r.stargazers_count, 0),
    [repos]
  );

  const filteredStack = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return STACK_ITEMS;
    return STACK_ITEMS.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.filename.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.summaryEn.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const currentItemCount =
    activeFolder === "awards"
      ? filteredAwards.length
      : activeFolder === "repos"
      ? filteredRepos.length
      : filteredStack.length;

  const headingText = isLight ? "text-[#131C2E]" : "text-slate-100";
  const bodyText = isLight ? "text-[#334155]" : "text-slate-300";
  const mutedText = isLight ? "text-[#526077]" : "text-slate-400";
  const borderCol = isLight ? "border-slate-900/12" : "border-white/10";
  const cardBg = isLight
    ? "bg-[#E7EDF5]/82 border-slate-900/12 hover:border-slate-900/22 shadow-[0_6px_20px_-12px_rgba(15,23,42,0.16)]"
    : "bg-slate-900/55 border-white/10 hover:border-white/20";
  const insetBg = isLight
    ? "bg-[#DCE5F0]/75 border-slate-900/10"
    : "bg-white/[0.04] border-white/10";

  const activeLightboxItem =
    lightboxIndex !== null ? AWARD_ITEMS[lightboxIndex] : null;

  return (
    <div
      className={`flex h-full w-full min-w-0 flex-col overflow-hidden ${
        isLight
          ? "bg-[#E1E8F2]/92 text-[#131C2E]"
          : "bg-[#080d18]/92 text-slate-100"
      }`}
    >
      {/* Top macOS Finder Toolbar */}
      <div
        className={`flex shrink-0 flex-wrap items-center justify-between gap-2 border-b px-3 py-2 sm:px-4 backdrop-blur-xl ${borderCol} ${
          isLight ? "bg-[#DCE5F0]/80" : "bg-slate-950/55"
        }`}
      >
        <div className="flex items-center gap-1.5 min-w-0 text-xs">
          <div className="hidden sm:flex items-center gap-1 font-mono text-[11px]">
            <span className={mutedText}>Macintosh HD</span>
            <span className={`opacity-50 ${mutedText}`}>&gt;</span>
            <span className={mutedText}>xennus</span>
            <span className={`opacity-50 ${mutedText}`}>&gt;</span>
          </div>
          <span
            className="inline-block h-2.5 w-2.5 shrink-0 rounded-sm shadow-sm"
            style={{ backgroundColor: activeFolderMeta.color }}
          />
          <span className={`truncate font-semibold ${headingText}`}>
            {isMy ? activeFolderMeta.labelMy : activeFolderMeta.labelEn}
          </span>
          <span
            className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] ${
              isLight
                ? "bg-[#CFD9E7]/90 text-[#334155]"
                : "bg-white/10 text-slate-300"
            }`}
          >
            {currentItemCount}
          </span>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-52">
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            className={`pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 ${mutedText}`}
          >
            <path
              d="M9 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12Zm8 2-4.35-4.35"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </svg>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isMy ? "ရှာဖွေရန်..." : "Search..."}
            className={`w-full rounded-lg border py-1 pl-8 pr-2.5 text-xs outline-none transition-colors ${
              isLight
                ? "border-slate-900/12 bg-[#E7EDF5]/90 text-[#131C2E] placeholder:text-[#64748B] focus:border-cyan-600/50 focus:bg-[#EDF2F8]"
                : "border-white/10 bg-white/[0.06] text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/50 focus:bg-white/10"
            }`}
          />
        </div>
      </div>

      {/* Mobile Folder Tabs (< md) */}
      <div
        className={`flex shrink-0 gap-1.5 overflow-x-auto border-b px-3 py-2 md:hidden ${borderCol} ${
          isLight ? "bg-[#DCE5F0]/70" : "bg-slate-950/35"
        }`}
      >
        {folders.map((folder) => {
          const active = folder.id === activeFolder;
          return (
            <button
              key={folder.id}
              type="button"
              onClick={() => {
                setActiveFolder(folder.id);
                setSearchQuery("");
              }}
              className={`flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? isLight
                    ? "bg-[#E7EDF5] text-[#131C2E] shadow-sm ring-1 ring-slate-900/10"
                    : "bg-white/15 text-white"
                  : isLight
                  ? "text-[#475569] hover:bg-[#E7EDF5]/60"
                  : "text-slate-400 hover:bg-white/5"
              }`}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: folder.color }}
              />
              <span>{isMy ? folder.labelMy : folder.labelEn}</span>
              <span className={`font-mono text-[10px] ${mutedText}`}>
                {folder.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Split Pane */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <aside
          className={`hidden w-52 shrink-0 flex-col justify-between border-r p-3 backdrop-blur-xl md:flex ${borderCol} ${
            isLight ? "bg-[#DCE5F0]/75" : "bg-slate-950/48"
          }`}
        >
          <div>
            <div
              className={`px-2 pb-2 font-mono text-[10px] font-semibold uppercase tracking-wider ${mutedText}`}
            >
              {isMy ? "ဖိုင်တွဲများ" : "Favorites"}
            </div>
            <nav className="space-y-1" aria-label="Finder favorites">
              {folders.map((folder) => {
                const active = folder.id === activeFolder;
                return (
                  <button
                    key={folder.id}
                    type="button"
                    onClick={() => {
                      setActiveFolder(folder.id);
                      setSearchQuery("");
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-all cursor-pointer ${
                      active
                        ? isLight
                          ? "bg-[#CBD7E8]/85 text-[#131C2E] shadow-xs ring-1 ring-slate-900/10"
                          : "bg-white/12 text-white shadow-xs"
                        : isLight
                        ? "text-[#334155] hover:bg-[#CFD9E7]/55"
                        : "text-slate-300 hover:bg-white/[0.06]"
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        className="h-4 w-4 shrink-0"
                        style={{ color: folder.color }}
                      >
                        <path d="M2 5.5A1.5 1.5 0 0 1 3.5 4h4.172a1.5 1.5 0 0 1 1.06.44l1.122 1.12a.5.5 0 0 0 .353.147H16.5A1.5 1.5 0 0 1 18 7.207V14.5A1.5 1.5 0 0 1 16.5 16h-13A1.5 1.5 0 0 1 2 14.5v-9Z" />
                      </svg>
                      <span className="truncate">
                        {isMy ? folder.labelMy : folder.labelEn}
                      </span>
                    </span>
                    <span
                      className={`shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[10px] ${
                        active
                          ? isLight
                            ? "bg-[#E7EDF5]/90 text-[#131C2E]"
                            : "bg-white/15 text-white"
                          : mutedText
                      }`}
                    >
                      {folder.count}
                    </span>
                  </button>
                );
              })}
            </nav>

            <div
              className={`mt-5 px-2 pb-2 font-mono text-[10px] font-semibold uppercase tracking-wider ${mutedText}`}
            >
              {isMy ? "တည်နေရာ" : "Locations"}
            </div>
            <div className="space-y-1 px-2 text-xs">
              <div className={`flex items-center justify-between py-1 ${bodyText}`}>
                <span className="truncate font-medium">Taungoo · UCSTGO</span>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              </div>
              <a
                href={profile?.html_url ?? "https://github.com/Xennus352"}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center justify-between py-1 transition-colors hover:text-cyan-600 dark:hover:text-cyan-400 ${bodyText}`}
              >
                <span className="truncate">github.com/Xennus352</span>
                <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3 w-3 shrink-0">
                  <path d="M5 11 11 5m0 0H6.5M11 5v4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
            </div>
          </div>

          <div className={`rounded-xl border p-2.5 text-[11px] ${cardBg}`}>
            <div className="flex items-center justify-between">
              <span className={`font-semibold ${headingText}`}>Xennus Cloud</span>
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
            </div>
            <div className={`mt-1 font-mono text-[10px] ${mutedText}`}>
              {AWARD_ITEMS.length} awards · {repos.length} repos · {totalStars}★
            </div>
          </div>
        </aside>

        {/* Active Folder Content Area */}
        <div className="min-w-0 flex-1 overflow-y-auto overflow-x-hidden mac-scroll p-3.5 sm:p-4">
          <AnimatePresence mode="wait">
            {/* 1. AWARDS & TROPHIES — Photo-First & Compact */}
            {activeFolder === "awards" && (
              <motion.div
                key="awards"
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: EASE }}
                className="space-y-4"
              >
                {/* Compact Champion Banner (Zero Long Paragraph) */}
                <section
                  className={`relative overflow-hidden rounded-2xl border p-3.5 sm:p-4 ${cardBg}`}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full opacity-30 blur-3xl"
                    style={{
                      background:
                        "radial-gradient(circle, rgba(245,158,11,0.55) 0%, rgba(34,211,238,0.22) 60%, transparent 80%)",
                    }}
                  />

                  <div className="relative flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 flex-1 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                            isLight
                              ? "border-amber-600/30 bg-amber-500/15 text-amber-900"
                              : "border-amber-400/35 bg-amber-400/15 text-amber-300"
                          }`}
                        >
                          <AwardBadgeSvg kind="trophy" className="h-3.5 w-3.5" />
                          <span>UNITECH HACKATHON 2026</span>
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 font-mono text-[10px] ${insetBg} ${mutedText}`}
                        >
                          UCSTGO · Taungoo
                        </span>
                      </div>

                      <h2
                        className={`font-display text-base sm:text-lg font-bold tracking-tight ${headingText}`}
                      >
                        {isMy
                          ? 'Team 8 "Digital Companion" ချန်ပီယံ & ဆုတံဆိပ်များ'
                          : 'Team 8 "Digital Companion" Champion & Science Fair Sweep'}
                      </h2>

                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {CHAMPION_STATS.map((stat) => (
                          <div
                            key={stat.label}
                            className={`rounded-xl border px-2.5 py-1.5 ${insetBg}`}
                          >
                            <div className={`truncate font-mono text-[9px] uppercase ${mutedText}`}>
                              {stat.label}
                            </div>
                            <div className="mt-0.5 flex items-center gap-1.5">
                              <span
                                className="h-1.5 w-1.5 shrink-0 rounded-full"
                                style={{ backgroundColor: stat.accent }}
                              />
                              <span className={`truncate text-[11px] font-semibold ${headingText}`}>
                                {isMy ? stat.valueMy : stat.valueEn}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Clickable Champion Trophy Thumbnail */}
                    <button
                      type="button"
                      onClick={() => setLightboxIndex(0)}
                      className="group relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl border border-amber-500/30 bg-slate-950 shadow-md sm:h-28 sm:w-44 cursor-pointer"
                    >
                      <img
                        src={AWARD_ITEMS[0].src}
                        alt={isMy ? AWARD_ITEMS[0].titleMy : AWARD_ITEMS[0].titleEn}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
                      <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-md border border-white/20 bg-slate-950/70 px-1.5 py-0.5 font-mono text-[10px] text-white backdrop-blur-md">
                        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3 w-3">
                          <path d="M9.5 2.5h4v4m-4 0 4-4M6.5 13.5h-4v-4m4 0-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <span>{isMy ? "ကြည့်" : "Zoom"}</span>
                      </span>
                    </button>
                  </div>
                </section>

                {/* Photo-First Gallery Grid */}
                {filteredAwards.length === 0 ? (
                  <div className={`rounded-2xl border p-8 text-center ${cardBg}`}>
                    <div className={`text-sm font-semibold ${headingText}`}>
                      {isMy ? "ရှာဖွေမှု မတွေ့ရှိပါ" : "No matching awards"}
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredAwards.map((award) => {
                      const originalIdx = AWARD_ITEMS.findIndex(
                        (item) => item.id === award.id
                      );
                      return (
                        <button
                          key={award.id}
                          type="button"
                          onClick={() =>
                            setLightboxIndex(originalIdx >= 0 ? originalIdx : 0)
                          }
                          className={`group flex flex-col overflow-hidden rounded-2xl border text-left transition-all cursor-pointer ${cardBg}`}
                        >
                          {/* Large Crisp Trophy / Certificate Photo */}
                          <div className="relative aspect-[16/11] w-full overflow-hidden bg-slate-950">
                            <img
                              src={award.src}
                              alt={isMy ? award.titleMy : award.titleEn}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-slate-950/15" />

                            {/* SVG Badge Pill */}
                            <span
                              className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold backdrop-blur-md"
                              style={{
                                color: "#F8FAFC",
                                borderColor: `${award.accent}88`,
                                backgroundColor: "rgba(15, 23, 42, 0.74)",
                              }}
                            >
                              <span style={{ color: award.accent }}>
                                <AwardBadgeSvg kind={award.icon} className="h-3 w-3" />
                              </span>
                              <span>{isMy ? award.badgeMy : award.badgeEn}</span>
                            </span>

                            {/* Hover Expand Icon */}
                            <span className="absolute bottom-2 right-2 flex h-7 w-7 items-center justify-center rounded-lg border border-white/20 bg-slate-950/70 text-white opacity-85 backdrop-blur-md transition-opacity group-hover:opacity-100">
                              <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
                                <path d="M9.5 2.5h4v4m-4 0 4-4M6.5 13.5h-4v-4m4 0-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                            </span>
                          </div>

                          {/* Minimal Footer: Short Title + Year Pill */}
                          <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                            <div className="min-w-0">
                              <h3 className={`truncate text-xs font-semibold ${headingText}`}>
                                {isMy ? award.titleMy : award.titleEn}
                              </h3>
                              <p className={`truncate text-[10px] ${mutedText}`}>
                                {isMy ? award.orgMy : award.orgEn}
                              </p>
                            </div>
                            <span
                              className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px] ${insetBg} ${mutedText}`}
                            >
                              {award.year}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            )}

            {/* 2. GITHUB PROJECTS — Crisp SVG Icons + 1-Line Truncated Summaries */}
            {activeFolder === "repos" && (
              <motion.div
                key="repos"
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: EASE }}
                className="space-y-3.5"
              >
                {/* Live Sync Profile Header */}
                <div
                  className={`flex flex-col gap-3 rounded-2xl border p-3 sm:flex-row sm:items-center sm:justify-between ${cardBg}`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 text-slate-950">
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
                        <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.18-3.37-1.18-.45-1.15-1.11-1.46-1.11-1.46-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.56 9.56 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
                      </svg>
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`truncate text-sm font-semibold ${headingText}`}>
                          @{profile?.login ?? "Xennus352"}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] ${
                            isLight
                              ? "bg-emerald-500/15 text-emerald-800"
                              : "bg-emerald-400/15 text-emerald-300"
                          }`}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          {t.projects.liveSync}
                        </span>
                      </div>
                      <div className={`font-mono text-[11px] ${mutedText}`}>
                        {profile?.public_repos ?? repos.length} {t.projects.repos} · {totalStars}{" "}
                        {t.projects.stars}
                      </div>
                    </div>
                  </div>

                  {/* Sort & View Controls */}
                  <div className="flex flex-wrap items-center gap-2">
                    <div className={`flex w-fit items-center gap-1 rounded-xl border p-1 ${insetBg}`}>
                      <button
                        type="button"
                        onClick={() => setSortMode("recent")}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                          sortMode === "recent"
                            ? isLight
                              ? "bg-[#E7EDF5] text-[#131C2E] shadow-xs ring-1 ring-slate-900/10"
                              : "bg-white/15 text-white"
                            : mutedText
                        }`}
                      >
                        {t.projects.recent}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSortMode("stars")}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                          sortMode === "stars"
                            ? isLight
                              ? "bg-[#E7EDF5] text-[#131C2E] shadow-xs ring-1 ring-slate-900/10"
                              : "bg-white/15 text-white"
                            : mutedText
                        }`}
                      >
                        <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" className="h-3 w-3 text-amber-400">
                          <path d="m8 1.8 1.9 3.9 4.3.6-3.1 3 .7 4.3L8 11.6l-3.8 2 .7-4.3-3.1-3 4.3-.6L8 1.8Z" />
                        </svg>
                        <span>{t.projects.topStars}</span>
                      </button>
                    </div>

                    <div className={`flex w-fit items-center gap-1 rounded-xl border p-1 ${insetBg}`}>
                      <button
                        type="button"
                        onClick={() => setRepoViewMode("grid")}
                        aria-label="Grid view"
                        className={`rounded-lg p-1.5 transition-colors cursor-pointer ${
                          repoViewMode === "grid"
                            ? isLight
                              ? "bg-[#E7EDF5] text-[#131C2E] shadow-xs ring-1 ring-slate-900/10"
                              : "bg-white/15 text-white"
                            : mutedText
                        }`}
                      >
                        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
                          <rect x="2" y="2" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4" />
                          <rect x="9" y="2" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4" />
                          <rect x="2" y="9" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4" />
                          <rect x="9" y="9" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        onClick={() => setRepoViewMode("list")}
                        aria-label="List view"
                        className={`rounded-lg p-1.5 transition-colors cursor-pointer ${
                          repoViewMode === "list"
                            ? isLight
                              ? "bg-[#E7EDF5] text-[#131C2E] shadow-xs ring-1 ring-slate-900/10"
                              : "bg-white/15 text-white"
                            : mutedText
                        }`}
                      >
                        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
                          <path d="M2.5 4h11M2.5 8h11M2.5 12h11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Language Filter Pills */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedLang(ALL_LANG)}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                      selectedLang === ALL_LANG
                        ? isLight
                          ? "border-cyan-600/40 bg-cyan-500/15 text-cyan-900"
                          : "border-cyan-400/50 bg-cyan-400/15 text-cyan-300"
                        : `${borderCol} ${bodyText}`
                    }`}
                  >
                    {t.projects.all} ({repos.length})
                  </button>
                  {languageCounts.map(([language, count]) => {
                    const active = selectedLang === language;
                    return (
                      <button
                        key={language}
                        type="button"
                        onClick={() => setSelectedLang(language)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                          active
                            ? isLight
                              ? "border-cyan-600/40 bg-cyan-500/15 text-cyan-900"
                              : "border-cyan-400/50 bg-cyan-400/15 text-cyan-300"
                            : `${borderCol} ${bodyText}`
                        }`}
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: langColor(language) }}
                        />
                        <span>{language}</span>
                        <span className={`font-mono text-[10px] ${mutedText}`}>{count}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Repo Grid or List */}
                {filteredRepos.length === 0 ? (
                  <div className={`rounded-2xl border p-8 text-center ${cardBg}`}>
                    <div className={`text-sm font-semibold ${headingText}`}>
                      {t.projects.emptyTitle}
                    </div>
                  </div>
                ) : repoViewMode === "list" ? (
                  <div
                    className={`divide-y overflow-hidden rounded-2xl border ${borderCol} ${
                      isLight
                        ? "divide-slate-900/10 bg-[#E7EDF5]/80"
                        : "divide-white/10 bg-slate-900/55"
                    }`}
                  >
                    {filteredRepos.map((repo) => (
                      <a
                        key={repo.id}
                        href={repo.html_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex items-center justify-between gap-3 px-3.5 py-2.5 transition-colors ${
                          isLight ? "hover:bg-[#DCE5F0]/80" : "hover:bg-white/[0.04]"
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span
                              className="h-2 w-2 shrink-0 rounded-full"
                              style={{ backgroundColor: langColor(repo.language) }}
                            />
                            <span className={`truncate text-xs font-semibold ${headingText}`}>
                              {repo.name}
                            </span>
                            {repo.fork && (
                              <span className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 font-mono text-[9px] ${insetBg} ${mutedText}`}>
                                <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-2.5 w-2.5">
                                  <circle cx="4.5" cy="3.5" r="1.5" stroke="currentColor" strokeWidth="1.4" />
                                  <circle cx="11.5" cy="3.5" r="1.5" stroke="currentColor" strokeWidth="1.4" />
                                  <circle cx="8" cy="12.5" r="1.5" stroke="currentColor" strokeWidth="1.4" />
                                  <path d="M4.5 5v1.5c0 1.2 1 2 3.5 2s3.5-.8 3.5-2V5M8 8.5V11" stroke="currentColor" strokeWidth="1.3" />
                                </svg>
                                Fork
                              </span>
                            )}
                          </div>
                          {repo.description && (
                            <p className={`mt-0.5 truncate text-[11px] ${mutedText}`}>
                              {repo.description}
                            </p>
                          )}
                        </div>
                        <div className="flex shrink-0 items-center gap-3 font-mono text-[11px]">
                          <span className={`inline-flex items-center gap-1 ${mutedText}`}>
                            <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" className="h-3 w-3 text-amber-400">
                              <path d="m8 1.8 1.9 3.9 4.3.6-3.1 3 .7 4.3L8 11.6l-3.8 2 .7-4.3-3.1-3 4.3-.6L8 1.8Z" />
                            </svg>
                            {repo.stargazers_count}
                          </span>
                          <span className={`hidden sm:inline text-[10px] ${mutedText}`}>
                            {formatDate(repo.pushed_at)}
                          </span>
                          <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className={`h-3.5 w-3.5 ${mutedText}`}>
                            <path d="M5 11 11 5m0 0H6.5M11 5v4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </div>
                      </a>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {filteredRepos.map((repo) => {
                      const cover = getProjectCover(repo.name);
                      return (
                        <a
                          key={repo.id}
                          href={repo.html_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`group flex flex-col overflow-hidden rounded-2xl border transition-all ${cardBg}`}
                        >
                          {cover && (
                            <div className="relative h-24 w-full overflow-hidden bg-slate-950">
                              <img
                                src={cover}
                                alt={repo.name}
                                loading="lazy"
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                              <span className="absolute right-2 top-2 rounded-full bg-cyan-400/90 px-2 py-0.5 font-mono text-[9px] font-bold text-slate-950">
                                {t.projects.featuredBadge}
                              </span>
                            </div>
                          )}
                          <div className="flex flex-1 flex-col justify-between gap-2 p-3">
                            <div>
                              <div className="flex items-center justify-between gap-2">
                                <h3
                                  className={`truncate font-display text-xs sm:text-sm font-semibold group-hover:text-cyan-600 dark:group-hover:text-cyan-400 ${headingText}`}
                                >
                                  {repo.name}
                                </h3>
                                <div className="flex shrink-0 items-center gap-2 font-mono text-[11px]">
                                  {repo.fork && (
                                    <span title="Forked repository" className={mutedText}>
                                      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
                                        <circle cx="4.5" cy="3.5" r="1.5" stroke="currentColor" strokeWidth="1.4" />
                                        <circle cx="11.5" cy="3.5" r="1.5" stroke="currentColor" strokeWidth="1.4" />
                                        <circle cx="8" cy="12.5" r="1.5" stroke="currentColor" strokeWidth="1.4" />
                                        <path d="M4.5 5v1.5c0 1.2 1 2 3.5 2s3.5-.8 3.5-2V5M8 8.5V11" stroke="currentColor" strokeWidth="1.3" />
                                      </svg>
                                    </span>
                                  )}
                                  <span className={`inline-flex items-center gap-1 ${mutedText}`}>
                                    <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" className="h-3 w-3 text-amber-400">
                                      <path d="m8 1.8 1.9 3.9 4.3.6-3.1 3 .7 4.3L8 11.6l-3.8 2 .7-4.3-3.1-3 4.3-.6L8 1.8Z" />
                                    </svg>
                                    {repo.stargazers_count}
                                  </span>
                                </div>
                              </div>
                              <p className={`mt-1 truncate text-xs ${bodyText}`}>
                                {repo.description ||
                                  (isMy ? "GitHub ပရောဂျက်" : "Inspect source on GitHub")}
                              </p>
                            </div>

                            <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px]">
                              <span className={`inline-flex items-center gap-1.5 ${mutedText}`}>
                                <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3 w-3" style={{ color: langColor(repo.language) }}>
                                  <path d="M5.5 5 2.5 8l3 3m5-6 3 3-3 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                                <span>{repo.language ?? "Code"}</span>
                              </span>
                              <span className={`font-mono text-[10px] ${mutedText}`}>
                                {formatDate(repo.pushed_at)}
                              </span>
                            </div>
                          </div>
                        </a>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            )}

            {/* 3. TECH & TOOLS — Crisp Visual Icon Cards + 1-Line Truncated Summary */}
            {activeFolder === "stack" && (
              <motion.div
                key="stack"
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: EASE }}
                className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
              >
                {filteredStack.map((item) => (
                  <div
                    key={item.id}
                    className={`flex flex-col justify-between gap-2.5 rounded-2xl border p-3.5 transition-all ${cardBg}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border"
                        style={{
                          borderColor: `${item.accent}44`,
                          backgroundColor: `${item.accent}18`,
                        }}
                      >
                        <StackSvgIcon id={item.id} color={item.accent} />
                      </div>
                      <span
                        className="rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold"
                        style={{
                          color: isLight ? "#131C2E" : item.accent,
                          backgroundColor: `${item.accent}20`,
                        }}
                      >
                        {item.badge}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <h3 className={`truncate text-xs sm:text-sm font-semibold ${headingText}`}>
                        {item.name}
                      </h3>
                      <p className={`mt-0.5 truncate text-[11px] ${bodyText}`}>
                        {isMy ? item.summaryMy : item.summaryEn}
                      </p>
                    </div>

                    <div className={`flex items-center justify-between border-t pt-2 font-mono text-[10px] ${borderCol} ${mutedText}`}>
                      <span>{item.category}</span>
                      <span className="truncate opacity-75">{item.filename}</span>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom macOS Finder Status Bar */}
      <div
        className={`flex shrink-0 items-center justify-between gap-2 border-t px-3.5 py-1.5 font-mono text-[10px] backdrop-blur-xl ${borderCol} ${
          isLight
            ? "bg-[#DCE5F0]/80 text-[#475569]"
            : "bg-slate-950/60 text-slate-400"
        }`}
      >
        <span>
          {currentItemCount}{" "}
          {isMy ? "ခု" : currentItemCount === 1 ? "item" : "items"}
        </span>
        <span className="truncate">
          Macintosh HD &gt; xennus &gt; {activeFolderMeta.pathName}
        </span>
      </div>

      {/* Fullscreen Interactive Award Photo Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && activeLightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIndex(null)}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/88 p-4 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-label="Award photo preview"
          >
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={prefersReduced ? { opacity: 1 } : { scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2, ease: EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0b1220] shadow-2xl"
            >
              <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold"
                    style={{
                      color: activeLightboxItem.accent,
                      borderColor: `${activeLightboxItem.accent}55`,
                      backgroundColor: `${activeLightboxItem.accent}18`,
                    }}
                  >
                    <AwardBadgeSvg kind={activeLightboxItem.icon} className="h-3 w-3" />
                    <span>{isMy ? activeLightboxItem.badgeMy : activeLightboxItem.badgeEn}</span>
                  </span>
                  <span className="truncate text-xs sm:text-sm font-semibold text-white">
                    {isMy ? activeLightboxItem.titleMy : activeLightboxItem.titleEn}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + AWARD_ITEMS.length) %
                          AWARD_ITEMS.length
                      )
                    }
                    className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs text-slate-200 hover:bg-white/15 cursor-pointer"
                    aria-label="Previous photo"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex + 1) % AWARD_ITEMS.length)
                    }
                    className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs text-slate-200 hover:bg-white/15 cursor-pointer"
                    aria-label="Next photo"
                  >
                    →
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(null)}
                    className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 text-xs font-medium text-white hover:bg-rose-500/80 cursor-pointer"
                    aria-label="Close lightbox"
                  >
                    ✕
                  </button>
                </div>
              </div>

              <div className="flex max-h-[66vh] items-center justify-center bg-black/65 p-2.5">
                <img
                  src={activeLightboxItem.src}
                  alt={isMy ? activeLightboxItem.titleMy : activeLightboxItem.titleEn}
                  className="max-h-[62vh] w-auto max-w-full rounded-lg object-contain"
                />
              </div>

              <div className="flex flex-col gap-1.5 border-t border-white/10 px-4 py-3 text-xs text-slate-300 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="text-[11px] font-medium text-cyan-300">
                    {isMy ? activeLightboxItem.orgMy : activeLightboxItem.orgEn} ·{" "}
                    {activeLightboxItem.year}
                  </div>
                  <p className="mt-0.5 leading-relaxed text-slate-200">
                    {isMy ? activeLightboxItem.captionMy : activeLightboxItem.captionEn}
                  </p>
                </div>
                <span className="shrink-0 font-mono text-[11px] text-slate-400">
                  {lightboxIndex + 1} / {AWARD_ITEMS.length} · ESC
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
