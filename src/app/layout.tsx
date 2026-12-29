import type { Metadata, Viewport } from "next";
import {
  Inter,
  Space_Grotesk,
  JetBrains_Mono,
  Noto_Sans_Myanmar,
} from "next/font/google";
import { CursorAura } from "@/components/MotionPrimitives";
import { LanguageProvider } from "@/lib/i18n";
import { ThemeProvider } from "@/lib/theme";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono-jb",
  subsets: ["latin"],
});

const notoMyanmar = Noto_Sans_Myanmar({
  weight: ["400", "500", "600", "700"],
  subsets: ["myanmar"],
  variable: "--font-myanmar",
});

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://soemoekyaw.vercel.app"
).replace(/\/$/, "");

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#060911" },
    { media: "(prefers-color-scheme: light)", color: "#D6E0EB" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Soe Moe Kyaw (soemoekyaw) — Creative Full-Stack & 3D Developer",
    template: "%s | Soe Moe Kyaw (soemoekyaw)",
  },
  description:
    "Official portfolio of Soe Moe Kyaw (soemoekyaw / Xennus) — UNITECH Hackathon 2026 Champion & Creative Full-Stack / 3D Web Developer from University of Computer Studies, Taungoo (UCSTGO), building Next.js, Three.js, GSAP, Supabase & React Native apps.",
  keywords: [
    "Soe Moe Kyaw",
    "soe moe kyaw",
    "soemoekyaw",
    "SoeMoeKyaw",
    "Soe Moe Kyaw portfolio",
    "soemoekyaw.vercel.app",
    "soemoekyaw portfolio",
    "စိုးမိုးကျော်",
    "Xennus",
    "Xennus352",
    "SMK",
    "Creative Developer",
    "Full-Stack Developer Myanmar",
    "3D Web Developer",
    "Next.js Developer",
    "Three.js Portfolio",
    "GSAP Interactive Portfolio",
    "UCSTGO",
    "UNITECH Hackathon 2026 Champion",
    "EDU Connect",
    "Waste to Wealth",
    "X-Vision AI",
  ],
  authors: [{ name: "Soe Moe Kyaw", url: "https://github.com/Xennus352" }],
  creator: "Soe Moe Kyaw (Xennus)",
  publisher: "Soe Moe Kyaw",
  category: "technology",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: "Soe Moe Kyaw (Xennus) — Creative Full-Stack & 3D Developer",
    description:
      "Interactive MacBook Pro M6 portfolio of Soe Moe Kyaw (Xennus) — UNITECH Hackathon 2026 Champion & Creative Full-Stack / 3D Web Developer from UCSTGO, Myanmar.",
    url: siteUrl,
    siteName: "Soe Moe Kyaw — Studio OS",
    locale: "en_US",
    alternateLocale: ["my_MM"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Soe Moe Kyaw (Xennus) — Creative Full-Stack & 3D Developer",
    description:
      "Interactive MacBook Pro M6 portfolio of Soe Moe Kyaw (Xennus) — UNITECH Hackathon 2026 Champion & 3D Web Developer.",
    creator: "@Xennus352",
  },
  verification: {
    google: "UwflXEfrr1YtodzrOwJrlT8zA5daY_DIwbBugWFiIj0",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${siteUrl}/#person`,
      name: "Soe Moe Kyaw",
      alternateName: ["soemoekyaw", "Xennus", "Xennus352", "SMK", "စိုးမိုးကျော်"],
      url: siteUrl,
      email: "mailto:xennus.dev@gmail.com",
      jobTitle: "Creative Full-Stack & 3D Web Developer",
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "University of Computer Studies, Taungoo (UCSTGO)",
      },
      sameAs: ["https://github.com/Xennus352", "https://t.me/kazue352"],
      knowsAbout: [
        "Next.js",
        "React",
        "TypeScript",
        "Three.js",
        "GSAP",
        "Framer Motion",
        "Supabase",
        "Node.js",
        "PostgreSQL",
        "React Native",
        "AI Applications",
      ],
      award: [
        "UNITECH Hackathon 2026 Champion (UCSTGO Science Fair 2026)",
        "The Best Project Award — EDU Connect Web Application (Science Fair 2026)",
        "Technological Innovation Award — Face Recognition Surveillance & Log System AI (Science Fair 2026)",
        "People Choice Award — X-Vision AI Application (Science Fair 2026)",
        "People Choice Award — Waste to Wealth Web Application (Science Fair 2026)",
        "Certificate of Appreciation — Livestock Census System Web & Mobile (Ministry of Science and Technology)",
        "2nd Prize (Senior Level) — IT Business Plan Competition (UCSTGO 2024–2025)",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: "Soe Moe Kyaw (Xennus) — Studio OS Portfolio",
      description:
        "Interactive MacBook Pro M6 portfolio showcasing 3D WebGL craft, live GitHub repositories, Science Fair 2026 awards, and bilingual EN/MY experience.",
      inLanguage: ["en", "my"],
      publisher: { "@id": `${siteUrl}/#person` },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} ${notoMyanmar.variable} dark h-dvh w-screen overflow-hidden antialiased`}
    >
      <body
        suppressHydrationWarning
        className="relative h-dvh w-screen overflow-hidden bg-background text-foreground transition-colors duration-300 selection:bg-accent-cyan/30 selection:text-foreground"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        {/* Fixed Obsidian Aurora ambient canvas */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        >
          <div className="bg-grid-pattern absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_75%_60%_at_50%_20%,#000_45%,transparent_100%)]" />
          <div
            className="absolute -top-48 left-1/4 h-[520px] w-[520px] -translate-x-1/2 rounded-full opacity-[0.12] blur-[130px]"
            style={{
              background:
                "radial-gradient(circle, rgba(34,211,238,0.8) 0%, transparent 70%)",
            }}
          />
          <div
            className="absolute top-1/3 -right-40 h-[480px] w-[480px] rounded-full opacity-[0.1] blur-[130px]"
            style={{
              background:
                "radial-gradient(circle, rgba(167,139,250,0.85) 0%, transparent 70%)",
            }}
          />
          <div
            className="absolute -bottom-56 left-1/2 h-[460px] w-[620px] -translate-x-1/2 rounded-full opacity-[0.09] blur-[140px]"
            style={{
              background:
                "radial-gradient(circle, rgba(52,211,153,0.75) 0%, transparent 72%)",
            }}
          />
          <div className="noise-overlay absolute inset-0" />
        </div>

        <ThemeProvider>
          <LanguageProvider>
            <CursorAura />
            {children}
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
