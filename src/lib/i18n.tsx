"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export type Language = "en" | "my";

export interface Translations {
  nav: {
    brandRole: string;
    about: string;
    skills: string;
    studio: string;
    projects: string;
    activity: string;
    contact: string;
    cta: string;
    openMenu: string;
    closeMenu: string;
    langLabel: string;
  };
  hero: {
    availability: string;
    kicker: string;
    headlineLine1: string;
    headlineAccent: string;
    subheadline: string;
    primaryCta: string;
    secondaryCta: string;
    studioCta: string;
    scrollCue: string;
    badge1Label: string;
    badge1Value: string;
    badge2Label: string;
    badge2Value: string;
    badge3Label: string;
    badge3Value: string;
  };
  marquee: {
    label: string;
  };
  about: {
    kicker: string;
    title: string;
    description: string;
    bio1: string;
    bio2: string;
    quote: string;
    quoteBy: string;
    stats: {
      yearsLabel: string;
      projectsLabel: string;
      awardLabel: string;
      awardValue: string;
    };
    tabs: {
      frontend: { label: string; headline: string; body: string; highlights: string[] };
      motion: { label: string; headline: string; body: string; highlights: string[] };
      fullstack: { label: string; headline: string; body: string; highlights: string[] };
    };
    experienceTitle: string;
    experiences: {
      role: string;
      org: string;
      period: string;
      detail: string;
    }[];
  };
  bento: {
    kicker: string;
    title: string;
    description: string;
    coreStackTitle: string;
    coreStackSub: string;
    clockLabel: string;
    clockLocation: string;
    clockStatus: string;
    workflowTitle: string;
    workflowSteps: { title: string; detail: string }[];
    motionTitle: string;
    motionSub: string;
    motionTrigger: string;
    aiTitle: string;
    aiSub: string;
    philosophyTitle: string;
    philosophyQuote: string;
  };
  studio: {
    kicker: string;
    title: string;
    description: string;
    osHint: string;
    tabs: {
      terminal: string;
      showcase: string;
      awards: string;
    };
    terminal: {
      welcome1: string;
      welcome2: string;
      placeholder: string;
      quickRun: string;
      notFound: string;
      helpHint: string;
    };
    awards: {
      badge: string;
      title: string;
      institution: string;
      sessionLabel: string;
      session: string;
      narrativeLabel: string;
      narrative: string;
      competenciesLabel: string;
      galleryHint: string;
    };
    flagship: {
      heading: string;
      subheading: string;
      liveDemo: string;
      sourceCode: string;
      items: {
        id: string;
        title: string;
        subtitle: string;
        description: string;
        image: string;
        tags: string[];
        liveUrl: string;
        githubUrl: string;
      }[];
    };
  };
  projects: {
    kicker: string;
    title: string;
    description: string;
    liveSync: string;
    lastPush: string;
    repos: string;
    stars: string;
    followers: string;
    profile: string;
    all: string;
    recent: string;
    topStars: string;
    showMore: string;
    showLess: string;
    sourceCode: string;
    liveDemo: string;
    overview: string;
    emptyTitle: string;
    emptyDesc: string;
    featuredBadge: string;
  };
  heatmap: {
    kicker: string;
    title: string;
    description: string;
    totalCommits: string;
    longestStreak: string;
    bestDay: string;
    activeDays: string;
    less: string;
    more: string;
    commitsOn: string;
    hoverPrompt: string;
    daysSuffix: string;
    commitsSuffix: string;
  };
  contact: {
    kicker: string;
    title: string;
    description: string;
    availablePill: string;
    headlineBefore: string;
    headlineAccent: string;
    headlineAfter: string;
    lead: string;
    quickCopy: string;
    copy: string;
    copied: string;
    directChannels: string;
    formTitle: string;
    nameLabel: string;
    namePlaceholder: string;
    methodLabel: string;
    handleLabel: string;
    roleLabel: string;
    rolePlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    submit: string;
    sending: string;
    successTitle: string;
    successBody: string;
    errorTitle: string;
    phoneLabel: string;
  };
  footer: {
    tagline: string;
    navTitle: string;
    connectTitle: string;
    backToTop: string;
    rights: string;
    builtWith: string;
  };
  macbook: {
    chip: string;
    osName: string;
    booting: string;
    bootStage1: string;
    bootStage2: string;
    bootStage3: string;
    skipBoot: string;
    reboot: string;
    aboutMac: string;
    spotlight: string;
    spotlightPlaceholder: string;
    fullscreen: string;
    hardwareFrame: string;
    dockSafari: string;
    dockShowcase: string;
    dockAwards: string;
    dockTerminal: string;
    dockContact: string;
    memory: string;
    display: string;
    owner: string;
    close: string;
  };
}

export const translations: Record<Language, Translations> = {
  en: {
    nav: {
      brandRole: "Creative Developer",
      about: "About",
      skills: "Skills",
      studio: "Studio OS",
      projects: "Projects",
      activity: "Activity",
      contact: "Contact",
      cta: "Let's Talk",
      openMenu: "Open navigation menu",
      closeMenu: "Close navigation menu",
      langLabel: "Switch language",
    },
    hero: {
      availability: "Available for creative builds",
      kicker: "Creative Full-Stack & 3D Web Developer",
      headlineLine1: "SOE MOE",
      headlineAccent: "KYAW",
      subheadline:
        "Crafting realistic, high-motion web experiences, interactive 3D interfaces, and scalable full-stack products from Taungoo to the world.",
      primaryCta: "Explore Projects",
      secondaryCta: "Start a Conversation",
      studioCta: "Launch Studio OS",
      scrollCue: "Scroll",
      badge1Label: "Craft",
      badge1Value: "3D · Motion · Full-Stack",
      badge2Label: "Recognition",
      badge2Value: "2nd Prize IT Business Plan",
      badge3Label: "Base",
      badge3Value: "Taungoo · UCSTGO",
    },
    marquee: {
      label: "Core Technologies & Creative Stack",
    },
    about: {
      kicker: "About",
      title: "Engineering with studio-grade craft.",
      description:
        "Blending creative frontend engineering, fluid 3D motion, and dependable full-stack architecture.",
      bio1: "I'm Soe Moe Kyaw (Xennus) — a full-stack and creative developer from University of Computer Studies, Taungoo (UCSTGO). I specialize in turning ambitious ideas into tactile, cinematic web apps with React, Next.js, TypeScript, Supabase, and WebGL.",
      bio2: "From multi-channel e-commerce architectures to real-time school networks and sustainability marketplaces, I obsess over micro-interactions, realistic depth, and rock-solid engineering.",
      quote: "Good software works. Great software feels effortless, alive, and unforgettable.",
      quoteBy: "Soe Moe Kyaw · Creative Developer",
      stats: {
        yearsLabel: "Years Building",
        projectsLabel: "Shipped Projects",
        awardLabel: "UCSTGO IT Plan",
        awardValue: "2nd Prize",
      },
      tabs: {
        frontend: {
          label: "Creative Frontend",
          headline: "Interfaces with clarity, speed, and unmistakable polish.",
          body: "Responsive design systems in Next.js, React 19, TypeScript, and Tailwind CSS — engineered for 60fps interactions and pixel-sharp layouts on every screen.",
          highlights: ["Next.js & React 19", "Design Systems", "Responsive Architecture", "Accessible UI"],
        },
        motion: {
          label: "3D & Motion",
          headline: "Choreographed motion that makes software feel alive.",
          body: "Interactive Three.js scenes, GSAP timelines, and Framer Motion spring choreography with tactile glass depth, lighting, and reduced-motion respect.",
          highlights: ["Three.js & R3F", "GSAP & ScrollTrigger", "Framer Motion Springs", "Realistic Glass & Light"],
        },
        fullstack: {
          label: "Full-Stack & AI",
          headline: "Durable backends paired with practical AI pipelines.",
          body: "Production APIs, Supabase/PostgreSQL schemas, multi-channel messaging relays (Telegram, Viber, Messenger), and mobile apps with React Native.",
          highlights: ["Node.js & PostgreSQL", "Supabase & Auth", "React Native", "Multi-Channel Bots"],
        },
      },
      experienceTitle: "Journey & Milestones",
      experiences: [
        {
          role: "Developer & Project Lead",
          org: "University of Computer Studies, Taungoo (UCSTGO)",
          period: "2024 — Present",
          detail: "Led 5+ full-stack projects from concept to production, mentored junior builders, and won 2nd Prize in the Senior IT Business Plan Competition.",
        },
        {
          role: "Full-Stack Developer",
          org: "Startup & Freelance Studio",
          period: "2025 — 2026",
          detail: "Architected production web & mobile applications (Connect Ed, Waste To Wealth), improving user performance and responsiveness by 40%.",
        },
      ],
    },
    bento: {
      kicker: "Capabilities",
      title: "Interactive craft bento.",
      description:
        "A living snapshot of my stack, real-time studio pulse, design-to-code pipeline, and motion systems.",
      coreStackTitle: "Core Engineering Stack",
      coreStackSub: "Production-tested tools across web, 3D, mobile, and cloud.",
      clockLabel: "Local Studio Time",
      clockLocation: "Taungoo, Myanmar · UTC+6:30",
      clockStatus: "Open for collaborations",
      workflowTitle: "Design → Code Pipeline",
      workflowSteps: [
        { title: "Discover", detail: "User flows, system architecture & strategy" },
        { title: "Prototype", detail: "Interactive glass UI, 3D scenes & motion timing" },
        { title: "Engineer", detail: "Type-safe Next.js, Supabase & real-time APIs" },
        { title: "Launch", detail: "Perf tuning, responsive QA & edge deployment" },
      ],
      motionTitle: "Motion & 3D Craft",
      motionSub: "Spring physics tuned for realistic tactile feedback.",
      motionTrigger: "Pulse Spring",
      aiTitle: "Multi-Channel & AI Systems",
      aiSub: "Telegram, Viber, Messenger integrations & smart automation.",
      philosophyTitle: "Craft Philosophy",
      philosophyQuote: "Every pixel should earn its place; every transition should guide the eye.",
    },
    studio: {
      kicker: "Interactive Studio OS",
      title: "macOS workspace, terminal & awards.",
      description:
        "Inspired by my interactive desktop portfolio — explore flagship case studies with real previews, run live developer commands, and browse my UCSTGO competition award gallery.",
      osHint: "Click any dock icon or tab below to switch windows live",
      tabs: {
        showcase: "Flagship Showcase",
        awards: "Awards & Recognition",
        terminal: "Developer Terminal",
      },
      terminal: {
        welcome1: "Welcome to Soe Moe Kyaw's Interactive Developer Terminal",
        welcome2: "Type a command (help, skills, projects, experience, awards, contact, clear) or click a chip below.",
        placeholder: "Type command (e.g. help)...",
        quickRun: "Quick commands:",
        notFound: "Command not found:",
        helpHint: 'Type "help" to see all available commands.',
      },
      awards: {
        badge: "2nd Prize (Senior Level)",
        title: "IT Business Plan Competition",
        institution: "University of Computer Studies, Taungoo (UCSTGO)",
        sessionLabel: "Academic Session",
        session: "2024 — 2025",
        narrativeLabel: "Project Narrative",
        narrative:
          'Our team developed and presented a comprehensive IT Business Plan for a next-generation E-Commerce platform centered on "Multi-Channel System Design" — unifying Telegram, Viber, and Messenger to streamline customer engagement, order automation, and sales.',
        competenciesLabel: "Core Competencies",
        galleryHint: "Click any photo to inspect full view",
      },
      flagship: {
        heading: "Featured Real-World Builds",
        subheading: "Shipped products combining Next.js, React Native, Supabase & real-world impact.",
        liveDemo: "Live Preview",
        sourceCode: "GitHub",
        items: [
          {
            id: "connect-ed",
            title: "Connect Ed",
            subtitle: "Education Ecosystem · Web & Mobile",
            description:
              "Unified real-time communication platform connecting school admins, teachers, parents, students, and bus drivers in one seamless workflow.",
            image: "/images/portfolio/connectEd.jpg",
            tags: ["Next.js", "React Native", "TypeScript", "Tailwind", "Supabase"],
            liveUrl: "https://connect-ed-eight.vercel.app/",
            githubUrl: "https://github.com/Xennus352/connectED",
          },
          {
            id: "waste-to-wealth",
            title: "Waste To Wealth",
            subtitle: "Circular Economy Marketplace",
            description:
              "Sustainability platform empowering makers to transform recycled materials into products, list them online, and compare live market pricing.",
            image: "/images/portfolio/waste2wealth.jpg",
            tags: ["Next.js", "React Native", "TypeScript", "Tailwind", "Supabase"],
            liveUrl: "https://waste2wealth-beta.vercel.app/",
            githubUrl: "https://github.com/Xennus352/waste2wealth",
          },
          {
            id: "multi-commerce",
            title: "Multi-Channel E-Commerce",
            subtitle: "2nd Prize Award · System Architecture",
            description:
              "Award-winning omnichannel commerce architecture integrating Telegram, Viber, and Messenger storefronts with centralized inventory and customer automation.",
            image: "/images/portfolio/commerce.png",
            tags: ["System Design", "Telegram API", "Viber", "Messenger", "Next.js"],
            liveUrl: "https://github.com/Xennus352",
            githubUrl: "https://github.com/Xennus352",
          },
        ],
      },
    },
    projects: {
      kicker: "Open Source & Repositories",
      title: "Live GitHub projects.",
      description:
        "Synced directly from GitHub with interactive language filtering, star sorting, and realistic glass previews.",
      liveSync: "Live Sync",
      lastPush: "Last push",
      repos: "Repos",
      stars: "Stars",
      followers: "Followers",
      profile: "Profile",
      all: "All",
      recent: "Recent",
      topStars: "Top Stars",
      showMore: "Show More Repositories",
      showLess: "Show Fewer",
      sourceCode: "Source",
      liveDemo: "Live Demo",
      overview: "Overview",
      emptyTitle: "Repositories syncing",
      emptyDesc: "Visit GitHub directly to browse all public repositories.",
      featuredBadge: "Flagship",
    },
    heatmap: {
      kicker: "Consistency",
      title: "GitHub contribution pulse.",
      description:
        "A real-time rolling year of commits, streaks, and daily engineering momentum.",
      totalCommits: "Total Commits",
      longestStreak: "Longest Streak",
      bestDay: "Best Day",
      activeDays: "Active Days",
      less: "Less",
      more: "More",
      commitsOn: "contributions on",
      hoverPrompt: "Hover or focus any day cell to inspect commits",
      daysSuffix: "d",
      commitsSuffix: "commits",
    },
    contact: {
      kicker: "Get in Touch",
      title: "Let's build something extraordinary.",
      description:
        "Have an ambitious product, 3D web experience, or team role in mind? Drop a note directly to my Telegram relay.",
      availablePill: "Available for freelance & full-time roles",
      headlineBefore: "Ready to turn a bold",
      headlineAccent: "concept",
      headlineAfter: "into shipped reality?",
      lead: "Whether it's an interactive web experience, a full-stack product, or a creative engineering role — pick the channel that fits you best.",
      quickCopy: "Quick copy email",
      copy: "Copy",
      copied: "Copied!",
      directChannels: "Direct channels",
      formTitle: "Send a direct message",
      nameLabel: "Your name *",
      namePlaceholder: "Alex from Studio X",
      methodLabel: "Preferred contact *",
      handleLabel: "Handle / Email / Phone *",
      roleLabel: "Project or role (optional)",
      rolePlaceholder: "Creative web app, full-stack product, startup role...",
      messageLabel: "Message *",
      messagePlaceholder: "Tell me about what you're building, timeline, or goals...",
      submit: "Send Message",
      sending: "Transmitting...",
      successTitle: "Message delivered!",
      successBody: "Thanks for reaching out — I'll reply shortly via your chosen channel.",
      errorTitle: "Couldn't send message",
      phoneLabel: "Phone",
    },
    footer: {
      tagline: "Designing & engineering realistic, interactive web experiences from Myanmar.",
      navTitle: "Navigation",
      connectTitle: "Connect",
      backToTop: "Top",
      rights: "All rights reserved.",
      builtWith: "Crafted with Next.js, Three.js, Framer Motion & GSAP.",
    },
    macbook: {
      chip: "Apple M6 Max · Neural Graphics",
      osName: "macOS PortfolioOS 26",
      booting: "Initializing Studio Environment...",
      bootStage1: "Mounting M6 Neural Graphics & 3D Canvas...",
      bootStage2: "Syncing Live GitHub Repositories & Activity...",
      bootStage3: "Launching Soe Moe Kyaw Studio OS...",
      skipBoot: "Skip Boot →",
      reboot: "Reboot MacBook M6",
      aboutMac: "About This MacBook M6",
      spotlight: "Spotlight",
      spotlightPlaceholder: "Jump to section, open app, or run action...",
      fullscreen: "Cinema Mode",
      hardwareFrame: "MacBook Frame",
      dockSafari: "Portfolio",
      dockShowcase: "Showcase",
      dockAwards: "Awards",
      dockTerminal: "Terminal",
      dockContact: "Contact",
      memory: "128 GB Unified Memory",
      display: "16.2-inch Liquid Retina XDR · 120Hz",
      owner: "Soe Moe Kyaw (Xennus)",
      close: "Close",
    },
  },
  my: {
    nav: {
      brandRole: "ဖန်တီးမှုဆော့ဖ်ဝဲအင်ဂျင်နီယာ",
      about: "အကြောင်း",
      skills: "ကျွမ်းကျင်မှု",
      studio: "စတူဒီယို OS",
      projects: "ပရောဂျက်များ",
      activity: "လှုပ်ရှားမှု",
      contact: "ဆက်သွယ်ရန်",
      cta: "စကားပြောမယ်",
      openMenu: "မီနူးဖွင့်ရန်",
      closeMenu: "မီနူးပိတ်ရန်",
      langLabel: "ဘာသာစကားပြောင်းရန်",
    },
    hero: {
      availability: "ပရောဂျက်အသစ်များ လက်ခံနေပါသည်",
      kicker: "Creative Full-Stack နှင့် 3D Web Developer",
      headlineLine1: "စိုးမိုး",
      headlineAccent: "ကျော်",
      subheadline:
        "တောင်ငူမြို့မှတစ်ဆင့် လက်တွေ့ဆန်သော 3D အန်နီမေးရှင်းများ၊ ခေတ်မီအပြန်အလှန်တုံ့ပြန်နိုင်သည့် ဝဘ်ဒီဇိုင်းများနှင့် အရည်အသွေးမြင့် Full-Stack စနစ်များကို ဖန်တီးတည်ဆောက်နေပါသည်။",
      primaryCta: "ပရောဂျက်များ ကြည့်ရန်",
      secondaryCta: "ဆက်သွယ်စကားပြောရန်",
      studioCta: "Studio OS ဖွင့်ကြည့်ရန်",
      scrollCue: "အောက်သို့ဆွဲပါ",
      badge1Label: "ကျွမ်းကျင်မှု",
      badge1Value: "3D · Motion · Full-Stack",
      badge2Label: "ဆုတံဆိပ်",
      badge2Value: "IT Business Plan ဒုတိယဆု",
      badge3Label: "အခြေစိုက်ရာ",
      badge3Value: "တောင်ငူ · UCSTGO",
    },
    marquee: {
      label: "အသုံးပြုသည့် နည်းပညာများနှင့် ဖန်တီးမှုကိရိယာများ",
    },
    about: {
      kicker: "ကျွန်ုပ်အကြောင်း",
      title: "အနုပညာဆန်သော ဆော့ဖ်ဝဲဖန်တီးမှု။",
      description:
        "ခေတ်မီ Frontend အင်ဂျင်နီယာပညာ၊ ချောမွေ့သော 3D လှုပ်ရှားမှုများနှင့် ခိုင်မာသော Full-Stack စနစ်များကို ပေါင်းစပ်ဖန်တီးပါသည်။",
      bio1: "ကျွန်တော်ကတော့ စိုးမိုးကျော် (Xennus) ဖြစ်ပြီး တောင်ငူကွန်ပျူတာတက္ကသိုလ် (UCSTGO) မှ Full-Stack နှင့် Creative Developer တစ်ဦးဖြစ်ပါသည်။ React, Next.js, TypeScript, Supabase နှင့် WebGL တို့ကို အသုံးပြု၍ စိတ်ကူးကောင်းများကို လက်တွေ့ကျပြီး ဆွဲဆောင်မှုရှိသော ဝဘ်အက်ပ်များအဖြစ် ဖန်တီးပါသည်။",
      bio2: "Multi-Channel E-Commerce စနစ်များမှသည် ကျောင်းသား/မိဘချိတ်ဆက်မှု ပလက်ဖောင်းများနှင့် ပြန်လည်အသုံးပြုစျေးကွက်များအထိ အသေးစိတ်အန်နီမေးရှင်းနှင့် စွမ်းဆောင်ရည်မြင့်မားမှုကို အဓိကထား တည်ဆောက်ပါသည်။",
      quote: "ကောင်းမွန်တဲ့ဆော့ဖ်ဝဲက အလုပ်ဖြစ်ရုံတင်မကဘူး — အသုံးပြုရတာ သက်သောင့်သက်သာရှိပြီး အသက်ဝင်နေရမယ်။",
      quoteBy: "စိုးမိုးကျော် · Creative Developer",
      stats: {
        yearsLabel: "နှစ် အတွေ့အကြုံ",
        projectsLabel: "ပြီးစီးခဲ့သော ပရောဂျက်",
        awardLabel: "UCSTGO ပြိုင်ပွဲ",
        awardValue: "ဒုတိယဆု",
      },
      tabs: {
        frontend: {
          label: "Creative Frontend",
          headline: "ကြည်လင်ပြတ်သားပြီး မြန်ဆန်ချောမွေ့သော ဒီဇိုင်းစနစ်များ။",
          body: "Next.js, React 19, TypeScript နှင့် Tailwind CSS တို့ဖြင့် မိုဘိုင်းမှ ဒက်စ်တော့အထိ စက်တိုင်းတွင် အလှပဆုံးနှင့် 60fps မြန်ဆန်မှုရရှိအောင် တည်ဆောက်ပါသည်။",
          highlights: ["Next.js & React 19", "Design Systems", "Responsive UI", "Accessible UX"],
        },
        motion: {
          label: "3D & Motion",
          headline: "ဆော့ဖ်ဝဲကို အသက်ဝင်စေမည့် 3D နှင့် အန်နီမေးရှင်းများ။",
          body: "Three.js 3D မြင်ကွင်းများ၊ GSAP timeline များနှင့် Framer Motion spring physics များဖြင့် လက်တွေ့ဆန်သော အလင်းနှင့် ဖန်သားအနက်ကို ဖန်တီးပါသည်။",
          highlights: ["Three.js & R3F", "GSAP & ScrollTrigger", "Framer Motion Springs", "Glass & Lighting"],
        },
        fullstack: {
          label: "Full-Stack & AI",
          headline: "ခိုင်မာသော Backend နှင့် လက်တွေ့ကျ AI စနစ်များ။",
          body: "Production API များ၊ Supabase/PostgreSQL ဒေတာဘေ့စ်များ၊ Telegram/Viber/Messenger ချိတ်ဆက်မှုများနှင့် React Native မိုဘိုင်းအက်ပ်များကို တည်ဆောက်ပါသည်။",
          highlights: ["Node.js & PostgreSQL", "Supabase & Auth", "React Native", "Multi-Channel Bots"],
        },
      },
      experienceTitle: "အတွေ့အကြုံနှင့် မှတ်တိုင်များ",
      experiences: [
        {
          role: "Developer & Project Lead",
          org: "တောင်ငူကွန်ပျူတာတက္ကသိုလ် (UCSTGO)",
          period: "၂၀၂၄ — လက်ရှိ",
          detail: "Full-Stack ပရောဂျက် ၅ ခုကျော်ကို စိတ်ကူးမှ လက်တွေ့ထုတ်လုပ်မှုအထိ ဦးဆောင်ခဲ့ပြီး IT Business Plan ပြိုင်ပွဲ (Senior Level) တွင် ဒုတိယဆု ရရှိခဲ့သည်။",
        },
        {
          role: "Full-Stack Developer",
          org: "Startup နှင့် Freelance Studio",
          period: "၂၀၂၅ — ၂၀၂၆",
          detail: "Connect Ed နှင့် Waste To Wealth ကဲ့သို့သော ဝဘ်နှင့်မိုဘိုင်းအက်ပ်များကို တည်ဆောက်ခဲ့ပြီး စွမ်းဆောင်ရည်ကို ၄၀% မြှင့်တင်နိုင်ခဲ့သည်။",
        },
      ],
    },
    bento: {
      kicker: "စွမ်းဆောင်ရည်များ",
      title: "အပြန်အလှန်တုံ့ပြန်နိုင်သော Bento ဇယား။",
      description:
        "ကျွန်ုပ်၏ နည်းပညာအစုအဝေး၊ တောင်ငူစတူဒီယို အချိန်နှင့်တစ်ပြေးညီ အခြေအနေနှင့် ဒီဇိုင်းမှကုဒ်သို့ လုပ်ငန်းစဉ်များ။",
      coreStackTitle: "အဓိက နည်းပညာအစုအဝေး",
      coreStackSub: "Web, 3D, Mobile နှင့် Cloud အတွက် လက်တွေ့အသုံးပြုနေသော ကိရိယာများ။",
      clockLabel: "စတူဒီယို ဒေသစံတော်ချိန်",
      clockLocation: "တောင်ငူ၊ မြန်မာ · UTC+6:30",
      clockStatus: "ပူးပေါင်းလုပ်ဆောင်ရန် အသင့်ရှိသည်",
      workflowTitle: "ဒီဇိုင်းမှ ကုဒ်သို့ လုပ်ငန်းစဉ်",
      workflowSteps: [
        { title: "လေ့လာစီမံခြင်း", detail: "အသုံးပြုသူလမ်းကြောင်းနှင့် စနစ်ဗိသုကာ" },
        { title: "နမူနာဖန်တီးခြင်း", detail: "Glass UI, 3D မြင်ကွင်းနှင့် အန်နီမေးရှင်း" },
        { title: "တည်ဆောက်ခြင်း", detail: "Next.js, TypeScript, Supabase & API" },
        { title: "ဖြန့်ချိခြင်း", detail: "စွမ်းဆောင်ရည်စစ်ဆေးခြင်းနှင့် Edge Deploy" },
      ],
      motionTitle: "Motion & 3D ဖန်တီးမှု",
      motionSub: "လက်တွေ့ဆန်သော တုံ့ပြန်မှုအတွက် Spring physics ချိန်ညှိမှု။",
      motionTrigger: "Spring စမ်းကြည့်ရန်",
      aiTitle: "Multi-Channel & AI စနစ်များ",
      aiSub: "Telegram, Viber, Messenger ချိတ်ဆက်မှုနှင့် အလိုအလျောက်စနစ်များ။",
      philosophyTitle: "ဖန်တီးမှု အတွေးအခေါ်",
      philosophyQuote: "ပစ်ဇယ်တိုင်းတွင် အဓိပ္ပာယ်ရှိရမည်၊ လှုပ်ရှားမှုတိုင်းသည် ကြည့်ရှုသူကို လမ်းညွှန်ပေးရမည်။",
    },
    studio: {
      kicker: "Interactive Studio OS",
      title: "macOS စတူဒီယို၊ Terminal နှင့် ဆုတံဆိပ်များ။",
      description:
        "ကျွန်ုပ်၏ Desktop Portfolio ပုံစံကို ပေါင်းစပ်ထားသည် — အဓိကပရောဂျက်များ၏ ပုံရိပ်စစ်များ၊ တိုက်ရိုက်စမ်းသပ်နိုင်သော Terminal နှင့် UCSTGO ဆုတံဆိပ်မှတ်တမ်းများကို ကြည့်ရှုနိုင်ပါသည်။",
      osHint: "အောက်ပါ Dock အိုင်ကွန် သို့မဟုတ် Tab များကိုနှိပ်၍ ဝင်းဒိုးများ ပြောင်းလဲကြည့်ရှုပါ",
      tabs: {
        showcase: "အဓိက ပရောဂျက်များ",
        awards: "ဆုတံဆိပ်နှင့် ဂုဏ်ပြုမှတ်တမ်း",
        terminal: "Developer Terminal",
      },
      terminal: {
        welcome1: "စိုးမိုးကျော်၏ Interactive Developer Terminal မှ ကြိုဆိုပါသည်",
        welcome2: "Command ရိုက်ထည့်ပါ (help, skills, projects, experience, awards, contact, clear) သို့မဟုတ် အောက်ပါခလုတ်များကို နှိပ်ပါ။",
        placeholder: "Command ရိုက်ထည့်ပါ (ဥပမာ help)...",
        quickRun: "အမြန်စမ်းသပ်ရန်:",
        notFound: "Command မတွေ့ပါ:",
        helpHint: 'အသုံးပြုနိုင်သော command များကြည့်ရန် "help" ဟုရိုက်ပါ။',
      },
      awards: {
        badge: "ဒုတိယဆု (Senior Level)",
        title: "IT Business Plan ပြိုင်ပွဲ",
        institution: "တောင်ငူကွန်ပျူတာတက္ကသိုလ် (UCSTGO)",
        sessionLabel: "ပညာသင်နှစ်",
        session: "၂၀၂၄ — ၂၀၂၅",
        narrativeLabel: "ပရောဂျက် အကျဉ်းချုပ်",
        narrative:
          'ကျွန်ုပ်တို့အဖွဲ့သည် "Multi-Channel System Design" ကို အခြေခံသည့် E-Commerce ပလက်ဖောင်းအတွက် IT Business Plan ကို တင်ပြယှဉ်ပြိုင်ခဲ့ပါသည်။ Telegram, Viber နှင့် Messenger တို့ကို တစ်နေရာတည်းတွင် ပေါင်းစပ်ချိတ်ဆက်၍ ဖောက်သည်ဝန်ဆောင်မှုနှင့် အရောင်းစနစ်ကို ပိုမိုမြန်ဆန်စေရန် ဒီဇိုင်းဆွဲခဲ့ပါသည်။',
        competenciesLabel: "အဓိက စွမ်းရည်များ",
        galleryHint: "ပုံကြီးချဲ့ကြည့်ရန် မည်သည့်ဓာတ်ပုံကိုမဆို နှိပ်ပါ",
      },
      flagship: {
        heading: "လက်တွေ့အသုံးပြုနေသော အဓိကပရောဂျက်များ",
        subheading: "Next.js, React Native နှင့် Supabase တို့ဖြင့် တည်ဆောက်ထားသော ထုတ်ကုန်များ။",
        liveDemo: "တိုက်ရိုက်ကြည့်ရန်",
        sourceCode: "GitHub",
        items: [
          {
            id: "connect-ed",
            title: "Connect Ed",
            subtitle: "ပညာရေးချိတ်ဆက်မှုစနစ် · Web & Mobile",
            description:
              "ကျောင်းအုပ်ချုပ်သူ၊ ဆရာ/ဆရာမ၊ မိဘ၊ ကျောင်းသားနှင့် ကျောင်းကားယာဉ်မောင်းများအကြား အချိန်နှင့်တစ်ပြေးညီ ချိတ်ဆက်ပေးသည့် စနစ်။",
            image: "/images/portfolio/connectEd.jpg",
            tags: ["Next.js", "React Native", "TypeScript", "Tailwind", "Supabase"],
            liveUrl: "https://connect-ed-eight.vercel.app/",
            githubUrl: "https://github.com/Xennus352/connectED",
          },
          {
            id: "waste-to-wealth",
            title: "Waste To Wealth",
            subtitle: "ပြန်လည်အသုံးပြု စျေးကွက်ပလက်ဖောင်း",
            description:
              "စွန့်ပစ်ပစ္စည်းများမှ ပြန်လည်ဖန်တီးထားသော ထုတ်ကုန်များကို အွန်လိုင်းတွင် ရောင်းချနိုင်ပြီး စျေးနှုန်းနှိုင်းယှဉ်နိုင်သည့် ပလက်ဖောင်း။",
            image: "/images/portfolio/waste2wealth.jpg",
            tags: ["Next.js", "React Native", "TypeScript", "Tailwind", "Supabase"],
            liveUrl: "https://waste2wealth-beta.vercel.app/",
            githubUrl: "https://github.com/Xennus352/waste2wealth",
          },
          {
            id: "multi-commerce",
            title: "Multi-Channel E-Commerce",
            subtitle: "ဒုတိယဆုရ စနစ်ဗိသုကာဒီဇိုင်း",
            description:
              "Telegram, Viber နှင့် Messenger တို့ကို တစ်ပြိုင်နက်ချိတ်ဆက်ကာ အော်ဒါနှင့် ဖောက်သည်စီမံခန့်ခွဲမှုကို အလိုအလျောက်လုပ်ဆောင်ပေးသော E-Commerce စနစ်။",
            image: "/images/portfolio/commerce.png",
            tags: ["System Design", "Telegram API", "Viber", "Messenger", "Next.js"],
            liveUrl: "https://github.com/Xennus352",
            githubUrl: "https://github.com/Xennus352",
          },
        ],
      },
    },
    projects: {
      kicker: "Open Source နှင့် GitHub",
      title: "တိုက်ရိုက် GitHub ပရောဂျက်များ။",
      description:
        "GitHub မှ တိုက်ရိုက်ချိတ်ဆက်ထားပြီး ဘာသာစကားအလိုက် စစ်ထုတ်ခြင်းနှင့် Star အလိုက် စီစစ်ကြည့်ရှုနိုင်ပါသည်။",
      liveSync: "တိုက်ရိုက်ချိတ်ဆက်မှု",
      lastPush: "နောက်ဆုံးအပ်ဒိတ်",
      repos: "ပရောဂျက်",
      stars: "ကြယ်ပွင့်",
      followers: "နောက်လိုက်",
      profile: "ပရိုဖိုင်",
      all: "အားလုံး",
      recent: "နောက်ဆုံးတင်",
      topStars: "ကြယ်ပွင့်အများဆုံး",
      showMore: "ပရောဂျက်များ ထပ်ကြည့်ရန်",
      showLess: "အနည်းငယ်သာပြရန်",
      sourceCode: "ကုဒ်ကြည့်ရန်",
      liveDemo: "တိုက်ရိုက်ကြည့်ရန်",
      overview: "အသေးစိတ်",
      emptyTitle: "ပရောဂျက်များ ချိတ်ဆက်နေပါသည်",
      emptyDesc: "GitHub ပရိုဖိုင်သို့ တိုက်ရိုက်သွားရောက်ကြည့်ရှုနိုင်ပါသည်။",
      featuredBadge: "အထူးပရောဂျက်",
    },
    heatmap: {
      kicker: "စဉ်ဆက်မပြတ် ဖန်တီးမှု",
      title: "GitHub နေ့စဉ်လှုပ်ရှားမှု မှတ်တမ်း။",
      description:
        "တစ်နှစ်တာအတွင်း ကုဒ်ရေးသားမှုများ၊ ဆက်တိုက်လုပ်ဆောင်မှုရက်များနှင့် နေ့စဉ်တိုးတက်မှုများ။",
      totalCommits: "စုစုပေါင်း Commit",
      longestStreak: "အရှည်ဆုံး Streak",
      bestDay: "အများဆုံးနေ့",
      activeDays: "လှုပ်ရှားရက်များ",
      less: "နည်း",
      more: "များ",
      commitsOn: "ကြိမ် ရေးသားခဲ့သည် —",
      hoverPrompt: "နေ့အလိုက်အသေးစိတ်ကြည့်ရန် အကွက်ပေါ်သို့ မောက်စ်တင်ပါ",
      daysSuffix: "ရက်",
      commitsSuffix: "ကြိမ်",
    },
    contact: {
      kicker: "ဆက်သွယ်ရန်",
      title: "ထူးခြားတဲ့ ပရောဂျက်တစ်ခု အတူတည်ဆောက်ကြမယ်။",
      description:
        "ဝဘ်အက်ပ်အသစ်၊ 3D အတွေ့အကြုံ သို့မဟုတ် အလုပ်ကမ်းလှမ်းမှုအတွက် Telegram သို့ တိုက်ရိုက်မက်ဆေ့ချ်ပို့နိုင်ပါသည်။",
      availablePill: "Freelance နှင့် Full-Time အလုပ်များ လက်ခံနေပါသည်",
      headlineBefore: "စိတ်ကူးကောင်းတစ်ခုကို",
      headlineAccent: "လက်တွေ့",
      headlineAfter: "ထုတ်ကုန်အဖြစ် ပြောင်းလဲဖို့ အသင့်ပဲလား?",
      lead: "Interactive ဝဘ်ဒီဇိုင်း၊ Full-Stack ထုတ်ကုန် သို့မဟုတ် အဖွဲ့လိုက်ပူးပေါင်းမှုအတွက် အဆင်ပြေဆုံးချန်နယ်မှ ဆက်သွယ်နိုင်ပါသည်။",
      quickCopy: "အီးမေးလ် အမြန်ကူးယူရန်",
      copy: "ကူးယူရန်",
      copied: "ကူးယူပြီး!",
      directChannels: "တိုက်ရိုက်ဆက်သွယ်ရန်",
      formTitle: "တိုက်ရိုက် မက်ဆေ့ချ်ပို့ရန်",
      nameLabel: "သင့်အမည် *",
      namePlaceholder: "မောင်မောင် / Studio X",
      methodLabel: "ဆက်သွယ်လိုသောနည်းလမ်း *",
      handleLabel: "အကောင့် / အီးမေးလ် / ဖုန်းနံပါတ် *",
      roleLabel: "ပရောဂျက် သို့မဟုတ် ရာထူး (ရွေးချယ်ရန်)",
      rolePlaceholder: "ဝဘ်အက်ပ်၊ Full-Stack ပရောဂျက်၊ Startup အလုပ်...",
      messageLabel: "မက်ဆေ့ချ် *",
      messagePlaceholder: "သင်တည်ဆောက်လိုသည့် ပရောဂျက်အကြောင်း ရေးသားပေးပါ...",
      submit: "မက်ဆေ့ချ် ပို့မည်",
      sending: "ပေးပို့နေပါသည်...",
      successTitle: "မက်ဆေ့ချ် ပေးပို့ပြီးပါပြီ!",
      successBody: "ဆက်သွယ်ပေးတဲ့အတွက် ကျေးဇူးတင်ပါတယ် — မကြာမီ ပြန်လည်ဆက်သွယ်ပေးပါမယ်။",
      errorTitle: "ပေးပို့၍မရပါ",
      phoneLabel: "ဖုန်းနံပါတ်",
    },
    footer: {
      tagline: "မြန်မာနိုင်ငံမှ လက်တွေ့ဆန်ပြီး ဆွဲဆောင်မှုရှိသော ဝဘ်အတွေ့အကြုံများကို ဖန်တီးတည်ဆောက်နေပါသည်။",
      navTitle: "လမ်းညွှန်",
      connectTitle: "ချိတ်ဆက်ရန်",
      backToTop: "အပေါ်သို့",
      rights: "မူပိုင်ခွင့်အားလုံး လက်ဝယ်ရှိသည်။",
      builtWith: "Next.js, Three.js, Framer Motion နှင့် GSAP တို့ဖြင့် ဖန်တီးထားသည်။",
    },
    macbook: {
      chip: "Apple M6 Max · Neural Graphics",
      osName: "macOS PortfolioOS 26",
      booting: "စတူဒီယိုစနစ် စတင်ဖွင့်နေပါသည်...",
      bootStage1: "M6 Neural Graphics နှင့် 3D စနစ် ချိတ်ဆက်နေသည်...",
      bootStage2: "GitHub ပရောဂျက်များ တိုက်ရိုက်ရယူနေသည်...",
      bootStage3: "စိုးမိုးကျော် Studio OS ဖွင့်လှစ်နေသည်...",
      skipBoot: "ကျော်သွားမည် →",
      reboot: "MacBook M6 ပြန်ဖွင့်ရန်",
      aboutMac: "MacBook M6 အကြောင်း",
      spotlight: "ရှာဖွေရန်",
      spotlightPlaceholder: "အပိုင်းများ၊ အက်ပ်များ သို့မဟုတ် လုပ်ဆောင်ချက်များ ရှာဖွေပါ...",
      fullscreen: "မျက်နှာပြင်အပြည့်",
      hardwareFrame: "MacBook ဘောင်",
      dockSafari: "ပေါ်တိုဖိုလီယို",
      dockShowcase: "ပရောဂျက်",
      dockAwards: "ဆုတံဆိပ်",
      dockTerminal: "Terminal",
      dockContact: "ဆက်သွယ်ရန်",
      memory: "128 GB Unified Memory",
      display: "16.2-inch Liquid Retina XDR · 120Hz",
      owner: "စိုးမိုးကျော် (Xennus)",
      close: "ပိတ်ရန်",
    },
  },
};

interface LanguageContextValue {
  lang: Language;
  setLang: (next: Language) => void;
  toggleLang: () => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => {},
  toggleLang: () => {},
  t: translations.en,
});

const STORAGE_KEY = "portfolio-lang";
const langListeners = new Set<() => void>();

function subscribeLang(callback: () => void) {
  langListeners.add(callback);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    langListeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getClientLangSnapshot(): Language {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved === "my" ? "my" : "en";
  } catch {
    return "en";
  }
}

function getServerLangSnapshot(): Language {
  return "en";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const lang = useSyncExternalStore(
    subscribeLang,
    getClientLangSnapshot,
    getServerLangSnapshot
  );

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Language) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
    document.documentElement.lang = next;
    langListeners.forEach((cb) => cb());
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === "en" ? "my" : "en");
  }, [lang, setLang]);

  const value = useMemo(
    () => ({
      lang,
      setLang,
      toggleLang,
      t: translations[lang],
    }),
    [lang, setLang, toggleLang]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
