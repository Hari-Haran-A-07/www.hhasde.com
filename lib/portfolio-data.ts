export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  location: string;
  type: string;
  bullets: string[];
  stack: string[];
}

export interface ProjectItem {
  number: string;
  slug: string;
  title: string;
  year: string;
  category: string;
  description: string;
  architectureNote: string;
  stack: string[];
  image: string;
  imageAlt: string;
  liveUrl?: string;
  repoUrl?: string;
}

export type HostingTarget = "vercel" | "github-pages" | "github";

export interface GitHubRepoProject {
  name: string;
  title: string;
  description: string;
  language: string;
  stack: string[];
  repoUrl: string;
  liveUrl?: string;
  hosting: HostingTarget;
  pushedAt: string;
}

export interface TechCategory {
  id: string;
  title: string;
  subtitle: string;
  iconName: "Layout" | "Server" | "Database" | "Wrench";
  skills: string[];
}

export interface CertificationItem {
  title: string;
  issuer: string;
  year?: string;
}

export interface StatMetric {
  label: string;
  value: string;
  detail: string;
}

export const PORTFOLIO_DATA = {
  identity: {
    name: "Hari Haran A",
    monogram: "HHA//SYS",
    role: "Full-Stack Engineer",
    eyebrow: "HARI HARAN A // FULL-STACK ENGINEER",
    headline: "Engineering systems with their own gravity.",
    subtext:
      "B.Tech CSBS graduate crafting resilient React & Next.js interfaces, Node.js & Python APIs, and cloud-deployed systems across AWS, Vercel, and Render.",
    location: "Dindigul, Tamil Nadu, India",
    email: "suryahari971@gmail.com",
    phone: "+91 73733 99937",
    availability: "AVAILABLE FOR FULL-STACK ROLES",
    githubUsername: "Hari-Haran-A-07",
    links: {
      github: "https://github.com/Hari-Haran-A-07",
      linkedin: "https://linkedin.com",
      twitter: "https://x.com",
      resumePath: "/resume.pdf",
    },
  },
  about: {
    heading: "Architecture from schema to pixel.",
    paragraphs: [
      "I am a Full Stack Developer and B.Tech Computer Science and Business Systems graduate (8.4 / 10 CGPA) from Dindigul, India, focused on building fast, accessible web software from database schema design to production cloud deployment.",
      "Across full-stack engineering roles at Kieyverse, freelance system builds at Techzon Wide, frontend API integration at Dot Com Infoways, and UI/UX engineering at Mita IT Automations, I ship end-to-end applications backed by PostgreSQL, MongoDB, MySQL, Node.js, and Python.",
      "My workflow prioritizes clean client-server boundaries, strict TypeScript contracts, resilient form validation and auth, and automated Docker + CI/CD pipelines across AWS, Vercel, and Render.",
    ],
    metrics: [
      {
        label: "EXPERIENCE",
        value: "4 ROLES",
        detail: "2024 – Present · Full-Stack & UI/UX",
      },
      {
        label: "GITHUB & VERCEL",
        value: "39 REPOS",
        detail: "15 Vercel Live Demos · 8 GH Pages",
      },
      {
        label: "ACADEMIC STANDING",
        value: "8.4 / 10",
        detail: "B.Tech CSBS · SSM Institute",
      },
      {
        label: "CORE FOCUS",
        value: "FULL-STACK",
        detail: "Next.js · Node.js · SQL/NoSQL · AWS",
      },
    ] satisfies StatMetric[],
    education: {
      institution: "SSM Institute of Engineering and Technology",
      degree: "B.Tech in Computer Science and Business Systems",
      period: "2022 – 2026",
      cgpa: "8.4 / 10",
      location: "Dindigul, India",
    },
    certifications: [
      { title: "AI Tool Workshop", issuer: "10bx", year: "2026" },
      { title: "Applied Generative AI", issuer: "Infosys Springboard" },
      {
        title: "Data Structures with Python Programming",
        issuer: "CodeTantra",
        year: "2024",
      },
      {
        title: "Microsoft Excel Certification",
        issuer: "Microsoft Office Specialist",
        year: "2023",
      },
      { title: "Zoho Young Creator Program", issuer: "Zoho Corporation" },
      {
        title: "Language Certification (Hindi)",
        issuer: "Dakshina Bharat Hindi Prachar Sabha",
        year: "2021",
      },
    ] satisfies CertificationItem[],
  },
  techStack: [
    {
      id: "frontend",
      title: "Frontend",
      subtitle: "INTERFACES & RENDERING",
      iconName: "Layout",
      skills: [
        "HTML5",
        "CSS3",
        "JavaScript (ES6+)",
        "TypeScript",
        "React",
        "Next.js",
        "Tailwind CSS",
        "Responsive UI",
      ],
    },
    {
      id: "backend",
      title: "Backend & APIs",
      subtitle: "SERVICES & PROTOCOLS",
      iconName: "Server",
      skills: [
        "Node.js",
        "Python",
        "Java (Core)",
        "HTTP",
        "REST APIs",
        "JSON",
        "Client-Server Architecture",
        "WebSockets",
      ],
    },
    {
      id: "databases-cloud",
      title: "Databases & Cloud",
      subtitle: "STORAGE & INFRASTRUCTURE",
      iconName: "Database",
      skills: [
        "MySQL",
        "PostgreSQL",
        "MongoDB",
        "SQL Queries",
        "Caching Basics",
        "System Design",
        "AWS",
        "Vercel",
        "Render",
      ],
    },
    {
      id: "tools-design",
      title: "Tools & Design",
      subtitle: "WORKFLOWS & SECURITY",
      iconName: "Wrench",
      skills: [
        "Git",
        "GitHub",
        "Docker",
        "CI/CD",
        "Payments & Email APIs",
        "Authentication",
        "Form Validation",
        "Web Security",
        "Code Reviews",
      ],
    },
  ] satisfies TechCategory[],
  projects: [
    {
      number: "01",
      slug: "luxury-raw-ecommerce",
      title: "Luxury.raw E-Commerce",
      year: "2026",
      category: "COMMERCE // FULL-STACK",
      description:
        "High-end fashion commerce storefront featuring Prisma persistence, JWT/bcrypt authentication, cart workflows, and Next.js production deployment on Vercel.",
      architectureNote: "Next.js App Router + Prisma + JWT/bcryptjs + Vercel",
      stack: ["Next.js", "TypeScript", "Prisma", "JWT", "Vercel"],
      image: "/projects/luxury-raw.jpg",
      imageAlt: "Luxury.raw E-Commerce brutalist monochrome interface preview",
      liveUrl: "https://lux-raw-8g3b.vercel.app",
      repoUrl: "https://github.com/Hari-Haran-A-07/Lux.raw",
    },
    {
      number: "02",
      slug: "hypermind-ai",
      title: "HYPERMIND AI",
      year: "2026",
      category: "AI PLATFORM // CLIENT-SERVER",
      description:
        "Interactive AI chatbot platform built with strict TypeScript client-server contracts, structured JSON payload handling, and response caching.",
      architectureNote: "TypeScript + React + Node.js + Cached API Pipeline",
      stack: ["TypeScript", "React", "Node.js", "API Integration"],
      image: "/projects/hypermind-ai.jpg",
      imageAlt: "HYPERMIND AI neural prompt interface preview",
      repoUrl: "https://github.com/Hari-Haran-A-07/HYPERMIND.AI-",
    },
    {
      number: "03",
      slug: "hire-my-driver",
      title: "HMD (Hire My Driver)",
      year: "2026",
      category: "DISPATCH PORTAL // MERN",
      description:
        "Full-stack driver dispatch portal built with REST APIs, multi-role access control, and tuned SQL/NoSQL query patterns deployed on Render.",
      architectureNote: "MERN Stack + Role-Based REST Dispatch + Render",
      stack: ["MERN Stack", "Tailwind CSS", "REST APIs", "Render"],
      image: "/projects/hmd-dispatch.jpg",
      imageAlt: "HMD Hire My Driver dispatch routing dashboard preview",
      repoUrl: "https://github.com/Hari-Haran-A-07",
    },
    {
      number: "04",
      slug: "sambaleaf-cloud-kitchen",
      title: "SAMBALEAF Cloud Kitchen",
      year: "2026",
      category: "FOOD TECH // CLOUD DEPLOY",
      description:
        "Dindigul-style Seeraga Samba Biryani cloud kitchen ordering web app engineered with Next.js, TypeScript, Framer Motion, and Vercel production hosting.",
      architectureNote: "Next.js + TypeScript + Framer Motion + Vercel",
      stack: ["Next.js", "TypeScript", "React", "Vercel"],
      image: "/projects/sambaleaf.jpg",
      imageAlt: "SAMBALEAF Cloud Kitchen order matrix preview",
      liveUrl: "https://www-sambaleaf-com.vercel.app",
      repoUrl: "https://github.com/Hari-Haran-A-07/www.sambaleaf.com",
    },
    {
      number: "05",
      slug: "learning-management-system",
      title: "Learning Management System",
      year: "2026",
      category: "EDTECH // STORAGE & ANALYTICS",
      description:
        "Structured learning portal (Tech.lms) built with Next.js, Recharts analytics, token authentication, and secure file storage integration.",
      architectureNote: "Next.js + TypeScript + Recharts + Auth & Storage",
      stack: ["Next.js", "TypeScript", "Recharts", "MongoDB"],
      image: "/projects/lms-portal.jpg",
      imageAlt: "Learning Management System course vault interface preview",
      repoUrl: "https://github.com/Hari-Haran-A-07/Tech.lms",
    },
    {
      number: "06",
      slug: "v2v-telemetry-pipeline",
      title: "V2V Telemetry Pipeline",
      year: "2026",
      category: "REAL-TIME // WEBSOCKETS",
      description:
        "Vehicle-to-vehicle telemetry monitor streaming live kinematic data packets over WebSockets between Python ingestion services and React dashboards.",
      architectureNote: "React + Python Services + Full-Duplex WebSockets",
      stack: ["React", "Python", "WebSockets", "Real-Time Streams"],
      image: "/projects/v2v-telemetry.jpg",
      imageAlt: "V2V Telemetry Pipeline live signal waveform preview",
      repoUrl: "https://github.com/Hari-Haran-A-07",
    },
  ] as ProjectItem[],
  githubRepositories: [
    {
      name: "www.sambaleaf.com",
      title: "SAMBALEAF — Seeraga Samba Biryani",
      description:
        "Food-tech storefront & ordering platform for Dindigul-style Seeraga Samba Biryani in Karur.",
      language: "TypeScript",
      stack: ["Next.js", "React", "Framer Motion", "Tailwind"],
      repoUrl: "https://github.com/Hari-Haran-A-07/www.sambaleaf.com",
      liveUrl: "https://www-sambaleaf-com.vercel.app",
      hosting: "vercel",
      pushedAt: "2026-12-12",
    },
    {
      name: "www.gitf-ow.cpm",
      title: "GIT FLOW — GitHub Productivity Suite",
      description:
        "Autonomous GitHub productivity & workflow ecosystem with interactive timelines and analytics.",
      language: "TypeScript",
      stack: ["Next.js", "TypeScript", "date-fns", "Framer Motion"],
      repoUrl: "https://github.com/Hari-Haran-A-07/www.gitf-ow.cpm",
      liveUrl: "https://www-gitf-ow-cpm.vercel.app",
      hosting: "vercel",
      pushedAt: "2026-12-13",
    },
    {
      name: "Lux.raw",
      title: "luxury.Raw — Fashion Maison",
      description:
        "Full-stack luxury fashion e-commerce platform with Prisma, JWT auth, and cart workflows.",
      language: "TypeScript",
      stack: ["Next.js", "Prisma", "JWT", "bcryptjs"],
      repoUrl: "https://github.com/Hari-Haran-A-07/Lux.raw",
      liveUrl: "https://lux-raw-8g3b.vercel.app",
      hosting: "vercel",
      pushedAt: "2026-12-11",
    },
    {
      name: "www.ajazeemjabberchickenstall.com",
      title: "AJ Azeem Jabber Chicken & Mutton Stall",
      description:
        "Full-stack butcher storefront with Prisma database schema, GSAP motion, and Next.js App Router.",
      language: "TypeScript",
      stack: ["Next.js", "Prisma", "GSAP", "Framer Motion"],
      repoUrl: "https://github.com/Hari-Haran-A-07/www.ajazeemjabberchickenstall.com",
      liveUrl: "https://www-ajazeemjabberchickenstall-com.vercel.app",
      hosting: "vercel",
      pushedAt: "2026-12-08",
    },
    {
      name: "kiey-verse.in",
      title: "KIEY VERSE — Digital Growth Partner",
      description:
        "Official production agency & manpower digital partner platform built with Next.js.",
      language: "TypeScript",
      stack: ["Next.js", "TypeScript", "Framer Motion"],
      repoUrl: "https://github.com/Hari-Haran-A-07/kiey-verse.in",
      liveUrl: "https://kiey-verse-in.vercel.app",
      hosting: "vercel",
      pushedAt: "2026-09-08",
    },
    {
      name: "akracing.com",
      title: "Ajith Kumar Racing — Performance & Precision",
      description:
        "High-contrast motorsport showcase delivering interactive team telemetry and racing media.",
      language: "JavaScript",
      stack: ["JavaScript", "Web UI", "Vercel"],
      repoUrl: "https://github.com/Hari-Haran-A-07/akracing.com",
      liveUrl: "https://akracingcom.vercel.app",
      hosting: "vercel",
      pushedAt: "2026-12-11",
    },
    {
      name: "AK-RACING-",
      title: "Ajith Kumar Racing — Le Mans Telemetry",
      description:
        "Le Mans Hypercar & live telemetry concept UI engineered for motorsport data presentation.",
      language: "JavaScript",
      stack: ["JavaScript", "Telemetry UI", "Vercel"],
      repoUrl: "https://github.com/Hari-Haran-A-07/AK-RACING-",
      liveUrl: "https://racing-three-flax.vercel.app",
      hosting: "vercel",
      pushedAt: "2026-10-30",
    },
    {
      name: "hotcoolshake.in",
      title: "Hot Cool Shake — Custom Coffee Studio",
      description:
        "Full-stack café and custom coffee builder backed by Express, Mongoose, and JWT authentication.",
      language: "JavaScript",
      stack: ["Express", "MongoDB", "JWT", "bcrypt"],
      repoUrl: "https://github.com/Hari-Haran-A-07/hotcoolshake.in",
      liveUrl: "https://hotcoolshake-in.vercel.app",
      hosting: "vercel",
      pushedAt: "2026-11-01",
    },
    {
      name: "FFC",
      title: "FFC — Friends Fried Chicken",
      description:
        "Interactive quick-service restaurant menu and custom ordering interface built on Next.js.",
      language: "TypeScript",
      stack: ["Next.js", "React", "Tailwind CSS"],
      repoUrl: "https://github.com/Hari-Haran-A-07/FFC",
      liveUrl: "https://ffc-indol.vercel.app",
      hosting: "vercel",
      pushedAt: "2026-10-01",
    },
    {
      name: "SNC.IN",
      title: "Sri Neya Crane Services — 24/7 Lifting",
      description:
        "Industrial crane rental & heavy lifting service website deployed on Vercel.",
      language: "HTML",
      stack: ["HTML5", "CSS3", "JavaScript", "Vercel"],
      repoUrl: "https://github.com/Hari-Haran-A-07/SNC.IN",
      liveUrl: "https://wwwsncin.vercel.app",
      hosting: "vercel",
      pushedAt: "2026-11-13",
    },
    {
      name: "sss",
      title: "SocialPulse Frontend",
      description:
        "Social strategy and analytics client interface deployed as a standalone Vercel frontend.",
      language: "JavaScript",
      stack: ["JavaScript", "Frontend UI", "Vercel"],
      repoUrl: "https://github.com/Hari-Haran-A-07/sss",
      liveUrl: "https://sss-frontend-zeta.vercel.app",
      hosting: "vercel",
      pushedAt: "2026-10-20",
    },
    {
      name: "HARIHARAN.A-FULL-STACK-WEBDEVELOPER",
      title: "Full-Stack Developer Showcase",
      description:
        "Interactive 3D developer portfolio built with Next.js, Three.js, OGL shaders, and Framer Motion.",
      language: "TypeScript",
      stack: ["Next.js", "Three.js", "OGL", "Framer Motion"],
      repoUrl:
        "https://github.com/Hari-Haran-A-07/HARIHARAN.A-FULL-STACK-WEBDEVELOPER",
      liveUrl: "https://hariharan-a-full-stack-webdeveloper.vercel.app",
      hosting: "vercel",
      pushedAt: "2026-10-02",
    },
    {
      name: "hariharan-a-dma",
      title: "Digital Marketing & SEO Analytics Portfolio",
      description:
        "SEO & marketing analytics portfolio combining Next.js with Three.js and OGL WebGL visuals.",
      language: "TypeScript",
      stack: ["Next.js", "Three.js", "OGL", "Framer Motion"],
      repoUrl: "https://github.com/Hari-Haran-A-07/hariharan-a-dma",
      liveUrl: "https://hariharan-a-dma.vercel.app",
      hosting: "vercel",
      pushedAt: "2026-10-15",
    },
    {
      name: "www.hariharan-graphic.com",
      title: "Graphic & Visual Design Portfolio",
      description:
        "Visual design & video editing showcase powered by React, OGL graphics, and Framer Motion.",
      language: "TypeScript",
      stack: ["React", "TypeScript", "OGL", "Tailwind"],
      repoUrl: "https://github.com/Hari-Haran-A-07/www.hariharan-graphic.com",
      liveUrl: "https://www-hariharan-graphic-com.vercel.app",
      hosting: "vercel",
      pushedAt: "2026-10-14",
    },
    {
      name: "Hari-Haran-A-.-Portfolio",
      title: "Developer Portfolio Edition",
      description:
        "Minimalist full-stack developer portfolio deployed on Vercel with Next.js and Framer Motion.",
      language: "TypeScript",
      stack: ["Next.js", "TypeScript", "Framer Motion"],
      repoUrl: "https://github.com/Hari-Haran-A-07/Hari-Haran-A-.-Portfolio",
      liveUrl: "https://hari-haran-a-portfolio.vercel.app",
      hosting: "vercel",
      pushedAt: "2026-09-09",
    },
    {
      name: "HYPERMIND.AI-",
      title: "HYPERMIND AI Platform",
      description:
        "Interactive AI chatbot client-server architecture handling JSON payloads and response caching.",
      language: "TypeScript",
      stack: ["TypeScript", "React", "Node.js", "AI API"],
      repoUrl: "https://github.com/Hari-Haran-A-07/HYPERMIND.AI-",
      hosting: "github",
      pushedAt: "2026-11-25",
    },
    {
      name: "hypermide.AI",
      title: "Hypermind AI — Core Iteration",
      description:
        "TypeScript AI assistant workspace exploring prompt pipelines and client-server orchestration.",
      language: "TypeScript",
      stack: ["TypeScript", "API Integration"],
      repoUrl: "https://github.com/Hari-Haran-A-07/hypermide.AI",
      hosting: "github",
      pushedAt: "2026-12-01",
    },
    {
      name: "Tech.lms",
      title: "Tech.lms — Learning Management System",
      description:
        "Learning portal featuring Next.js UI, Recharts analytics dashboards, auth, and storage flows.",
      language: "TypeScript",
      stack: ["Next.js", "React", "Recharts", "Framer Motion"],
      repoUrl: "https://github.com/Hari-Haran-A-07/Tech.lms",
      hosting: "github",
      pushedAt: "2026-09-01",
    },
    {
      name: "clothyy.com",
      title: "Clothyy — Apparel Storefront",
      description:
        "React and TypeScript apparel e-commerce storefront with interactive Framer Motion transitions.",
      language: "TypeScript",
      stack: ["React", "TypeScript", "Framer Motion", "Tailwind"],
      repoUrl: "https://github.com/Hari-Haran-A-07/clothyy.com",
      hosting: "github",
      pushedAt: "2026-11-10",
    },
    {
      name: "js-ecommerce",
      title: "JS E-Commerce Engine",
      description:
        "Vanilla JavaScript modular e-commerce storefront with dynamic cart state and catalog filtering.",
      language: "JavaScript",
      stack: ["JavaScript", "DOM State", "CSS3"],
      repoUrl: "https://github.com/Hari-Haran-A-07/js-ecommerce",
      hosting: "github",
      pushedAt: "2026-10-02",
    },
    {
      name: "SOCIALMEDIA-STRATEGY-SYSTEM-",
      title: "Social Media Strategy System",
      description:
        "Campaign planning and social media workflow automation application in JavaScript.",
      language: "JavaScript",
      stack: ["JavaScript", "Strategy Tooling"],
      repoUrl:
        "https://github.com/Hari-Haran-A-07/SOCIALMEDIA-STRATEGY-SYSTEM-",
      hosting: "github",
      pushedAt: "2026-09-27",
    },
    {
      name: "lastguardian",
      title: "Last Guardian (C++)",
      description: "Systems and algorithmic problem-solving project written in C++.",
      language: "C++",
      stack: ["C++", "Algorithms"],
      repoUrl: "https://github.com/Hari-Haran-A-07/lastguardian",
      hosting: "github",
      pushedAt: "2026-10-05",
    },
    {
      name: "round-3-mega-auction",
      title: "IPL Round 3 — Auction Command Centre",
      description:
        "Live auction command center interface built for round-based player bidding workflows.",
      language: "HTML",
      stack: ["HTML5", "JavaScript", "GitHub Pages"],
      repoUrl: "https://github.com/Hari-Haran-A-07/round-3-mega-auction",
      liveUrl: "https://hari-haran-a-07.github.io/round-3-mega-auction/",
      hosting: "github-pages",
      pushedAt: "2026-03-28",
    },
    {
      name: "IPLAUCTION2026",
      title: "IPL Auction Command Center",
      description:
        "Interactive cricket auction scoreboard and team purse management web app.",
      language: "HTML",
      stack: ["HTML5", "JavaScript", "GitHub Pages"],
      repoUrl: "https://github.com/Hari-Haran-A-07/IPLAUCTION2026",
      liveUrl: "https://hari-haran-a-07.github.io/IPLAUCTION2026/",
      hosting: "github-pages",
      pushedAt: "2026-03-28",
    },
    {
      name: "IPL-AUCTION-CREDIT",
      title: "IPL Round 3 — Credit Checker",
      description:
        "Squad credit validator and balance tracker for mega auction simulations.",
      language: "HTML",
      stack: ["HTML5", "JavaScript", "GitHub Pages"],
      repoUrl: "https://github.com/Hari-Haran-A-07/IPL-AUCTION-CREDIT",
      liveUrl: "https://hari-haran-a-07.github.io/IPL-AUCTION-CREDIT/",
      hosting: "github-pages",
      pushedAt: "2026-03-27",
    },
    {
      name: "NOVITAS-2K26-HONG-KONG-",
      title: "NOVITAS 2K26 — Hong Kong Cricket",
      description:
        "Symposium tournament & event microsite built for NOVITAS 2K26.",
      language: "HTML",
      stack: ["HTML5", "CSS3", "GitHub Pages"],
      repoUrl: "https://github.com/Hari-Haran-A-07/NOVITAS-2K26-HONG-KONG-",
      liveUrl: "https://hari-haran-a-07.github.io/NOVITAS-2K26-HONG-KONG-/",
      hosting: "github-pages",
      pushedAt: "2026-03-25",
    },
    {
      name: "novitos",
      title: "NOVITAS 2026 — SSMIET Computing",
      description:
        "School of Computing symposium portal created for SSM Institute of Engineering and Technology.",
      language: "HTML",
      stack: ["HTML5", "CSS3", "GitHub Pages"],
      repoUrl: "https://github.com/Hari-Haran-A-07/novitos",
      liveUrl: "https://hari-haran-a-07.github.io/novitos/",
      hosting: "github-pages",
      pushedAt: "2026-03-17",
    },
    {
      name: "SNC",
      title: "Sri Neya Crane Services (Classic)",
      description:
        "Initial responsive web presence for 24/7 crane rental & industrial lifting in Dindigul.",
      language: "HTML",
      stack: ["HTML5", "CSS3", "GitHub Pages"],
      repoUrl: "https://github.com/Hari-Haran-A-07/SNC",
      liveUrl: "https://hari-haran-a-07.github.io/SNC/",
      hosting: "github-pages",
      pushedAt: "2026-03-10",
    },
    {
      name: "kieyverse",
      title: "KIEYVERSE — Digital Universe v1",
      description:
        "Early web portal prototype for Kieyverse digital services and agency showcase.",
      language: "HTML",
      stack: ["HTML5", "CSS3", "GitHub Pages"],
      repoUrl: "https://github.com/Hari-Haran-A-07/kieyverse",
      liveUrl: "https://hari-haran-a-07.github.io/kieyverse/",
      hosting: "github-pages",
      pushedAt: "2026-03-09",
    },
    {
      name: "kieyverse3",
      title: "KIEYVERSE — Digital Universe v3",
      description:
        "Iterated static layout exploration for Kieyverse web experience.",
      language: "HTML",
      stack: ["HTML5", "CSS3", "GitHub Pages"],
      repoUrl: "https://github.com/Hari-Haran-A-07/kieyverse3",
      liveUrl: "https://hari-haran-a-07.github.io/kieyverse3/",
      hosting: "github-pages",
      pushedAt: "2026-03-09",
    },
  ] as GitHubRepoProject[],
  experience: [
    {
      id: "kieyverse",
      role: "Software Engineer – Full Stack Developer",
      company: "Kieyverse",
      period: "Oct 2025 – Present",
      location: "Remote",
      type: "FULL-TIME / ONGOING",
      bullets: [
        "Build responsive, accessible user interfaces using React, HTML5, CSS3, and JavaScript (ES6+).",
        "Develop backend services and REST APIs with Node.js, connecting frontend and backend with secure authentication.",
        "Deploy features to Vercel and AWS while integrating 3rd-party email and storage services.",
        "Write tests, resolve bugs, participate in code reviews, and monitor runtime performance and code quality.",
      ],
      stack: ["React", "Node.js", "REST APIs", "Vercel", "AWS"],
    },
    {
      id: "techzon-wide",
      role: "Full Stack Web Developer",
      company: "Techzon Wide",
      period: "Jun 2026 – Oct 2026",
      location: "Dindigul, India",
      type: "INTERNSHIP / FREELANCE",
      bullets: [
        "Designed normalized database tables and wrote efficient queries across MongoDB and PostgreSQL.",
        "Engineered complex multi-step forms, strict validation, and error-resilient client-server flows.",
        "Automated containerized builds and releases using Docker and CI/CD pipelines to Render and AWS.",
      ],
      stack: ["MongoDB", "PostgreSQL", "Docker", "CI/CD", "Render", "AWS"],
    },
    {
      id: "dot-com-infoways",
      role: "React.js Frontend Intern",
      company: "Dot Com Infoways",
      period: "Jul 2025 – Oct 2025",
      location: "Madurai, India",
      type: "INTERNSHIP",
      bullets: [
        "Connected production React views with backend REST APIs, optimizing JSON payload parsing and HTTP lifecycle handling.",
      ],
      stack: ["React.js", "REST APIs", "JSON", "HTTP"],
    },
    {
      id: "mita-it-automations",
      role: "UI/UX Intern",
      company: "Mita IT Automations Pvt. Ltd.",
      period: "2024",
      location: "Dindigul, India",
      type: "INTERNSHIP",
      bullets: [
        "Designed structured user interface layouts and collaborated closely with engineers to ensure accessible frontend translations.",
      ],
      stack: ["UI/UX Design", "Wireframing", "Accessibility"],
    },
  ] satisfies ExperienceItem[],
};
