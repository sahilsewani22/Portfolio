export type CategoryId = "frontend" | "ai" | "security" | "product";

export const person = {
  name: "Sahil Sewani",
  firstName: "Sahil",
  role: "Frontend Developer & AI-Focused Product Builder",
  tagline: "Frontend, AI and learning by building.",
  intro:
    "First-year B.Tech CSE (AI) student at Newton School of Technology, Rishihood University. I build web interfaces, try out AI apps and take part in hackathons.",
  shortBio:
    "I'm studying Computer Science with a specialisation in AI at Newton School of Technology, Rishihood University. Most of what I know I've picked up by building: frontend work, small AI projects and product ideas for real problems.",
  email: "sahilsewani22@gmail.com",
  resumeUrl: "/resume",
  github: "https://github.com/sahilsewani22",
  linkedin: "https://www.linkedin.com/in/sahil-sewani-04171843b/",
  codeforces: "https://codeforces.com/profile/sahil_sewani",
  leetcode: "https://leetcode.com/u/DvEUNtip1Q/",
  location: "Sonipat, India",
  timeZone: "Asia/Kolkata",
  /** Hero portrait (public/images/portrait.jpg). A vector placeholder shows if the file is missing. */
  portrait: "/images/portrait.jpg",
};

export const roles = ["Frontend Developer", "Open Source Enthusiast", "AI Enthusiast", "Product Builder", "Hackathon Builder"];

/* ── Live coding profiles ──
   Put your handles between the quotes. The Coding section (and its menu link) stays hidden until
   at least one is filled in. Handles are the public names in your profile URLs:
   codeforces.com/profile/<handle>  ·  leetcode.com/u/<username>
   No password or API key is needed. Once connected, solving a problem there updates it here within about a minute. */
export const coding = {
  codeforces: { handle: "sahil_sewani" },
  leetcode: { username: "DvEUNtip1Q" },
};
export const codingConnected = Boolean(coding.codeforces.handle.trim() || coding.leetcode.username.trim());
/* While you work locally (npm run dev) the section shows sample data so you can see the design; on the live site it stays hidden until a handle is set. */
export const codingDemo = !codingConnected && process.env.NODE_ENV !== "production";
export const codingOn = codingConnected || codingDemo;

export const navigation = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Portfolio", href: "#work" },
  ...(codingOn ? [{ label: "Coding", href: "#coding" }] : []),
  { label: "Contact", href: "#contact" },
];

/* Self-reported learning status — deliberately not proficiency percentages. */
export const skills = [
  { name: "Python", status: "Learning" },
  { name: "HTML & CSS", status: "Revising" },
  { name: "JavaScript", status: "Revising" },
  { name: "jQuery", status: "Learning" },
  { name: "React", status: "Learning" },
  { name: "Bootstrap", status: "Learning" },
  { name: "Tailwind CSS", status: "Explored in projects" },
  { name: "FastAPI & REST APIs", status: "Explored in projects" },
  { name: "Git & GitHub", status: "Using" },
  { name: "Figma & Google Stitch", status: "Design tools" },
];

/* Achievements — every line below is a real event/outcome; only the wording is polished. */
export type AchievementIcon = "flag" | "rocket" | "medal" | "seal";
export interface Achievement {
  event: string;
  year: string;
  badge: string;
  headline: string;
  detail: string;
  tags: string[];
  icon: AchievementIcon;
  color: string;
}

export const achievements: Achievement[] = [
  {
    event: "Smart India Hackathon 2026",
    year: "2026",
    badge: "National level",
    headline: "Took on a national-scale problem statement and turned it into NIRMAAN",
    detail:
      "Researched the problem, shaped the product concept, planned the features and designed the UI direction for a trilingual civil & interior services marketplace with escrow payments and an AI cost-estimator.",
    tags: ["Product concept", "UI/UX", "Trilingual"],
    icon: "flag",
    color: "#e8741c",
  },
  {
    event: "Hack in Hills ’26",
    year: "2026",
    badge: "Team of four",
    headline: "Shipped IsolatedEval, an AI-safety workspace with a tamper-evident ledger",
    detail:
      "Built the multi-page frontend for a commit → reveal red-team/blue-team protocol: five role-based workspaces, a hash-linked evidence ledger and live verify / simulate-tamper actions, wired end to end.",
    tags: ["Frontend lead", "AI safety", "Tailwind"],
    icon: "rocket",
    color: "#6ee7a0",
  },
  {
    event: "Vivekananda Innovation Hackathon 2026 · DTU",
    year: "2026",
    badge: "Shortlisted",
    headline: "Made the shortlist at Delhi Technological University’s innovation hackathon",
    detail: "Selected from the registered entries to move forward in the Vivekananda Innovation Hackathon hosted at DTU.",
    tags: ["DTU", "Innovation", "Shortlisted"],
    icon: "medal",
    color: "#d8b45e",
  },
  {
    event: "Tata Imagination Challenge 2026",
    year: "2026",
    badge: "Registration confirmed",
    headline: "Confirmed a place in the Tata Imagination Challenge 2026",
    detail: "Registered and confirmed for Tata’s national case-study challenge — the next stop on a streak of back-to-back competitions.",
    tags: ["Tata", "Case study", "National"],
    icon: "seal",
    color: "#4f8cf0",
  },
];

export const services: {
  id: CategoryId;
  title: string;
  plate: string;
  label: string;
  kicker: string;
  blurb: string;
  items: string[];
  color: string;
  deep: string;
}[] = [
  {
    id: "frontend",
    title: "Frontend Development",
    plate: "FRONTEND",
    label: "Frontend",
    kicker: "Pages that work end to end",
    blurb:
      "I turn designs into responsive pages and wire up the navigation and buttons, so a prototype behaves like the real product.",
    items: [
      "HTML, CSS, JavaScript & jQuery",
      "Bootstrap, Tailwind CSS & responsive layouts",
      "Page-to-page navigation & interaction wiring",
      "Learning React for component-based UIs",
    ],
    color: "#2c4a9a",
    deep: "#16254f",
  },
  {
    id: "ai",
    title: "AI & Data",
    plate: "AI & DATA",
    label: "AI & Data",
    kicker: "Data in, answers out",
    blurb:
      "I'm exploring AI apps and data pipelines, from LLM-backed APIs to processing satellite imagery with Spark.",
    items: [
      "Python, FastAPI & REST APIs",
      "LLM integration (Groq API)",
      "Apache Spark & PySpark processing",
      "Sentinel-2 & geospatial analysis",
    ],
    color: "#4c4a63",
    deep: "#25243a",
  },
  {
    id: "security",
    title: "Security",
    plate: "SECURITY",
    label: "Security",
    kicker: "Can you trust it?",
    blurb:
      "I'm curious about AI safety, audit trails and how you can tell that a piece of software is what it claims to be.",
    items: [
      "AI safety evaluation workflows",
      "Audit trails & policy management",
      "Software provenance & build verification",
      "Source-to-artifact integrity",
    ],
    color: "#7da58a",
    deep: "#2f4a39",
  },
  {
    id: "product",
    title: "Product & UI/UX",
    plate: "PRODUCT",
    label: "Product",
    kicker: "Problem first, screens later",
    blurb:
      "I take real problem statements and work them into product concepts, feature plans and interface ideas.",
    items: [
      "Problem & audience research",
      "Feature planning & product concepts",
      "UI/UX exploration with Figma & Google Stitch",
      "Branding & visual direction",
    ],
    color: "#c2602b",
    deep: "#60290f",
  },
];

export interface ProjectImage {
  src: string;
  alt: string;
  caption: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  status: string;
  accent: string;
  categories: CategoryId[];
  description: string;
  stackLabel: string;
  stack: string[];
  role: string;
  overview: string;
  challenge: string;
  solution: string;
  contributions: string[];
  /** real screenshots — `cover` is the one shown in the monitor mockup */
  images: ProjectImage[];
  cover: number;
  coverPosition?: string;
  video?: { src: string; poster: string; caption: string };
  liveUrl?: string;
  githubUrl?: string;
}

export const projects: ProjectItem[] = [
  {
    id: "isolated-eval",
    title: "IsolatedEval",
    category: "AI Safety & Security Operations",
    status: "Frontend prototype",
    accent: "#6ee7a0",
    categories: ["frontend", "security"],
    description:
      "A workspace for testing AI safety. The Red Team commits its attack payload as a hash, the Blue Team can't see it until the reveal, and every event goes into a tamper-evident ledger.",
    stackLabel: "Stack & tools",
    stack: ["HTML", "CSS", "JavaScript", "Tailwind CSS", "Google Stitch"],
    role: "Frontend development, UI design & integration",
    overview:
      "IsolatedEval brings AI model evaluation, adversarial testing, defensive monitoring and auditing into one product, built at Hack in Hills ’26 with a team of four. An access gate lets you choose your vantage point — Client, Red Team, Blue Team, Admin or Auditor — and each role loads its own workspace. The interface makes isolation visible through locked panels, separate counters and a reveal animation, and clearly labels demo mode.",
    challenge:
      "As AI models grow more powerful, organizations need dependable ways to test their security and behaviour. Adversarial testing only works if the attacker’s payload stays hidden from the defenders until the run concludes — and if the record of what happened can be trusted afterwards.",
    solution:
      "A commit → reveal protocol in which the Red Team commits only a hash of its payload while the Blue Team sees counters and defence configuration, plus an append-only, hash-linked evidence ledger with a chain-integrity monitor — including a ‘verify’ action and a ‘simulate tamper’ demonstration.",
    contributions: [
      "Explored the product idea and functional requirements.",
      "Generated the initial multi-page UI with Google Stitch and moved it into VS Code.",
      "Connected the Audit Trails and Evaluations pages and wired navigation and buttons across all pages.",
      "Worked with existing JavaScript components while preserving the original visual design.",
    ],
    images: [
      { src: "/images/projects/isolated-eval-1.jpg", alt: "IsolatedEval commit-reveal protocol preview", caption: "Commit → Reveal: the Red Team’s payload is committed as a hash while the Blue Team sees it sealed." },
      { src: "/images/projects/isolated-eval-2.jpg", alt: "IsolatedEval evidence ledger and chain integrity monitor", caption: "Evidence ledger: an append-only, hash-linked chain with verify and simulate-tamper actions." },
      { src: "/images/projects/isolated-eval-3.jpg", alt: "IsolatedEval access gate with five roles", caption: "Access gate: choose a vantage point — Client, Red Team, Blue Team, Admin or Auditor." },
    ],
    cover: 2,
  },
  {
    id: "vanrakshak",
    title: "VanRakshak / TerraGuard",
    category: "AI-Assisted Forest Monitoring",
    status: "Implementation work",
    accent: "#4fb286",
    categories: ["ai"],
    description:
      "Uses Sentinel-2 satellite imagery to watch forests. You can browse monitored areas, see where loss might be happening and check the spectral evidence behind each flag.",
    stackLabel: "Stack & tools",
    stack: ["Python", "Apache Spark", "PySpark", "FastAPI", "Sentinel-2", "Google Earth Engine", "STAC"],
    role: "Data processing & implementation",
    overview:
      "TerraGuard is an environmental monitoring application that identifies and analyses forest-loss patterns using satellite imagery and geospatial technologies. The interface offers Explore, Change Lab, Alerts and Methodology sections. In Explore, monitored landscapes (‘corridors’) are listed beside a satellite map with a date-range filter, and detected patches are outlined as candidate disturbances with area, ΔNDVI and a screening score — each marked as requiring ground verification.",
    challenge:
      "Forest loss is difficult to track continuously at scale. Satellite imagery can reveal it, but the raw data has to be found, filtered and processed — and seasonal change separated from genuine disturbance — before it becomes useful.",
    solution:
      "A pipeline that ingests satellite metadata through STAC, processes Sentinel-2 data, screens clouds and removes duplicate metadata, and feeds change detection through Spark. An evidence view compares spectral bands (red, near-infrared) and ΔNDVI before and after, so every alert can be explained rather than just trusted.",
    contributions: [
      "Satellite metadata ingestion through STAC.",
      "Sentinel-2 data processing.",
      "Cloud screening and metadata deduplication.",
      "Spark-based data-processing integration.",
      "Forest monitoring and change-detection functionality.",
    ],
    images: [
      { src: "/images/projects/vanrakshak-1.jpg", alt: "TerraGuard Explore view: satellite map with candidate disturbance polygons", caption: "Explore: monitored corridors, a date-range filter and candidate disturbances outlined on satellite imagery." },
      { src: "/images/projects/vanrakshak-2.jpg", alt: "TerraGuard landing page", caption: "Landing: “The changing forest, seen from above.”" },
      { src: "/images/projects/vanrakshak-3.jpg", alt: "TerraGuard evidence and interpretation page", caption: "Evidence & interpretation: band reflectance, ΔNDVI and a plain-language reading of the change." },
    ],
    cover: 0,
  },
  {
    id: "nirmaan",
    title: "NIRMAAN",
    category: "Civil & Interior Services Hub",
    status: "UI prototype",
    accent: "#e8741c",
    categories: ["product", "frontend"],
    description:
      "A marketplace where homeowners hire verified tradespeople, one at a time or as a full crew, with fixed day wages and payment held in escrow until the work is done.",
    stackLabel: "Proposed areas (not final)",
    stack: ["Web / mobile frontend", "Backend services", "Geolocation", "AI/ML forecasting"],
    role: "Product concept, UI/UX direction & feature planning",
    overview:
      "NIRMAAN is a digital service marketplace built around cooperatives and skilled workers. The interface is trilingual (English, Hindi, Kannada) and location-aware, and includes a squad builder for hiring a whole crew, verified professional profiles with ratings and fixed day wages, an AI cost-estimator copilot and a hands-free audio execution guide. It began as a Smart India Hackathon 2026 problem-statement exploration; the final implementation stack has not been confirmed.",
    challenge:
      "India has a large number of skilled and semi-skilled workers, but many struggle to find customers, receive fair wages and build trust. Customers, in turn, struggle to find reliable, verified service professionals and to predict what a job will cost.",
    solution:
      "Verified worker profiles, location-based discovery, booking, a crew ‘squad builder’ with a live escrow summary so payment is released only when work is marked complete, an AI estimator for labour cost and duration, and multilingual access.",
    contributions: [
      "Explored the problem and target audiences.",
      "Developed the product concept and solution direction.",
      "Planned the major product features.",
      "Worked on branding and logo direction.",
      "Explored the UI/UX direction and opportunities for AI and geolocation.",
    ],
    images: [
      { src: "/images/projects/nirmaan-1.jpg", alt: "NIRMAAN squad builder with crew escrow summary", caption: "Squad builder: configure a crew and duration, with a live escrow summary." },
      { src: "/images/projects/nirmaan-2.jpg", alt: "NIRMAAN AI copilot, audio guide and verified professionals", caption: "AI cost-estimator copilot, hands-free audio guide and verified professionals ready to book." },
    ],
    cover: 0,
    coverPosition: "center top",
  },
  {
    id: "repoguard",
    title: "RepoGuard",
    category: "Evidence-Based Pull-Request Triage",
    status: "Working prototype",
    accent: "#4f8cf0",
    categories: ["security"],
    description:
      "A browser extension and local dashboard that check what a GitHub pull request says against the repository itself, and flag claims the code doesn't back up.",
    stackLabel: "Format",
    stack: ["Browser extension", "Local dashboard", "GitHub", "Evidence checking"],
    role: "Team project",
    overview:
      "RepoGuard sits on top of a repository’s pull-request list. For each PR it extracts technical claims — that a file exists, that a symbol is defined — and checks them against the source, then gives a verdict: Supported, Contradicted or Insufficient evidence. A popup on GitHub shows which PRs deserve review (for example, ‘2 of 3 claims contradicted by evidence’), and a local dashboard offers a Triage Queue, Claims & Evidence, an Evaluation Benchmark and Contributor Signals, with an Evidence Inspector showing exactly what was found or not found.",
    challenge:
      "Maintainers receive a steady stream of pull requests, and what a PR says it does doesn’t always hold up — a test file it mentions may not exist, or a function it references may not be there. Checking every claim by hand doesn’t scale.",
    solution:
      "Make the check mechanical and transparent: verify each claim against the repository, show the supporting or contradicting evidence next to it, and recommend review only where claims are contradicted — rather than asking reviewers to trust a score.",
    contributions: [
      "Recorded an end-to-end demo on a test repository: extension on the GitHub PR list → local dashboard → Evidence Inspector.",
      "Exercised the tool with sample pull requests to see supported, contradicted and unverifiable claims.",
    ],
    images: [
      { src: "/images/projects/repoguard-1.jpg", alt: "RepoGuard dashboard with triage queue and evidence inspector", caption: "Dashboard: claim verdict distribution, triage queue and the Evidence Inspector." },
      { src: "/images/projects/repoguard-2.jpg", alt: "RepoGuard extension popup on a GitHub pull-request list", caption: "Extension: PRs flagged ‘Review recommended’ directly on GitHub, with claims contradicted by evidence." },
    ],
    cover: 0,
    coverPosition: "left top",
    video: {
      src: "/media/repoguard-demo.mp4",
      poster: "/images/projects/repoguard-poster.jpg",
      caption: "Demo recording: the extension on GitHub, then the dashboard and Evidence Inspector.",
    },
  },
];

export const marquee = [
  "Frontend development", "React", "Bootstrap", "jQuery", "Python", "AI apps", "UI/UX", "Cybersecurity",
  "Geospatial data", "Product building", "Open source", "Hackathons",
];

export const stats = [
  { value: "4", label: "Projects" },
  { value: "4", label: "Hackathons" },
  { value: "6", label: "Web technologies" },
];
