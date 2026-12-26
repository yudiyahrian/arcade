/** What the games know about a project. Its whole story is on its page in the portfolio. */
export interface Project {
  slug: string;
  title: string;
  tagline: string;
  tech: string[];
  year: number;
}

export const projects: Project[] = [
  {
    slug: "quilla",
    title: "Quilla — HR Management Platform",
    tagline: "Integrated Employee, Attendance & Payroll System",
    tech: ["Next.js", "Laravel", "Flutter", "MySQL", "Tailwind CSS", "Figma", "REST API"],
    year: 2025,
  },
  {
    slug: "media-center",
    title: "Media Center",
    tagline: "Real-Time Remote Content Management System",
    tech: ["Next.js", "Socket.io", "TypeScript", "Tailwind CSS", "Figma"],
    year: 2025,
  },
  {
    slug: "audify",
    title: "Audify — Audit Management System",
    tagline: "Quality Audit, Quality Result",
    tech: ["Dart", "Flutter", "Firebase", "Sqlite"],
    year: 2025,
  },
  {
    slug: "filenta",
    title: "Filenta — AI Document Management",
    tagline: "Structured, Fast, and Secure Digital Archive with AI",
    tech: ["Flutter", "Pocketbase", "AI Integration", "Sqlite", "Go", "Python", "Ollama", "FastAPI"],
    year: 2025,
  },
  {
    slug: "breadit",
    title: "Breadit — Social Media Platform",
    tagline: "A Reddit-Inspired Community Web App",
    tech: ["Next.js", "Tailwind CSS", "Prisma", "MySQL", "TypeScript", "Figma"],
    year: 2024,
  },
  {
    slug: "smoos",
    title: "SMOOS — School Monitoring System",
    tagline: "Mobile-First Student Payment & Attendance Tracker",
    tech: ["Flutter", "Dart", "Firebase", "Midtrans"],
    year: 2024,
  },
  {
    slug: "e-starby",
    title: "E-Starby — Digital Library App",
    tagline: "A New Way to Reading",
    tech: ["Flutter", "Dart", "Firebase", "Firestore", "Firebase Auth", "Google Sign-In"],
    year: 2023,
  },
  {
    slug: "dac-education-center",
    title: "DAC Education Center (DEC)",
    tagline: "Online Programming Course Platform",
    tech: ["Flutter Web", "Dart", "Firebase", "Firestore", "Firebase Storage", "Firebase Auth"],
    year: 2023,
  },
  {
    slug: "weathery",
    title: "Weathery — Flutter Weather App",
    tagline: "Clean and Accurate Weather Forecasts",
    tech: ["Flutter", "Dart", "OpenWeatherMap API", "Geolocator", "Clean Architecture"],
    year: 2023,
  },
  {
    slug: "counseling-web-app",
    title: "Counseling Web App",
    tagline: "Landing Page & Dashboard for Student Counseling",
    tech: ["Laravel", "PHP", "MySQL", "Blade", "Tailwind CSS"],
    year: 2024,
  },
  {
    slug: "web-fighting-game",
    title: "Web Fighting Game",
    tagline: "JavaScript Beyond the Basics",
    tech: ["JavaScript", "HTML5 Canvas", "CSS", "Sprite Animation", "Game Loop"],
    year: 2024,
  },
  {
    slug: "light-code-digital-website",
    title: "Light Code Digital Website",
    tagline: "Company Profile Website in React JS",
    tech: ["React JS", "JavaScript", "CSS", "HTML"],
    year: 2024,
  },
  {
    slug: "spart",
    title: "Spart — Workshop Management System",
    tagline: "Invoices, Stock & Service Reminders for Repair Workshops",
    tech: [
      "Next.js",
      "TypeScript",
      "MySQL",
      "Drizzle ORM",
      "Better Auth",
      "Tailwind CSS",
      "Recharts",
      "Xendit",
      "Docker",
    ],
    year: 2026,
  },
  {
    slug: "mergeboard",
    title: "Mergeboard — Multiplayer Whiteboard",
    tagline: "Draw Together, Even Offline",
    tech: ["Flutter", "Dart", "Rust", "WebAssembly", "CRDT", "WebSockets", "axum"],
    year: 2026,
  },
  {
    slug: "shader-loom",
    title: "Shader Loom — Visual Shader Editor",
    tagline: "Connect Nodes, Watch the Picture Change",
    tech: ["Rust", "egui", "WebAssembly", "WebGL", "GLSL"],
    year: 2026,
  },
  {
    slug: "stepwave",
    title: "Stepwave — Browser Music Studio",
    tagline: "Step Sequencer and Synth With Live Waveforms",
    tech: ["Rust", "egui", "WebAssembly", "Web Audio API"],
    year: 2026,
  },
  {
    slug: "grainbox",
    title: "Grainbox — Physics Sandbox",
    tagline: "Pour Sand, Water, Fire and Lava",
    tech: ["Rust", "egui", "WebAssembly"],
    year: 2026,
  },
  {
    slug: "maze-race",
    title: "Maze Race — Algorithm Visualizer",
    tagline: "A*, Dijkstra and BFS, Side by Side",
    tech: ["Rust", "egui", "WebAssembly"],
    year: 2026,
  },
  {
    slug: "dimeboard",
    title: "Dimeboard — One Million Pixels for Sale",
    tagline: "Ten Pixels for Every Coin You Win in the Arcade",
    tech: ["React JS", "TypeScript", "WebGL", "Cloudflare Workers", "SQLite", "WebSockets"],
    year: 2026,
  },
  {
    slug: "arcade",
    title: "Arcade — Nine Browser Games",
    tagline: "Win Coins, Grab Plushies, Buy Snacks",
    tech: ["Next.js", "React JS", "TypeScript", "Tailwind CSS", "Canvas", "Web Audio"],
    year: 2026,
  },
];

/** The page of a project */
export const projectPage = (slug: string) => `https://www.yudiya.my.id/projects/${slug}`;

export const getProjectBySlug = (slug: string) => projects.find((p) => p.slug === slug);
