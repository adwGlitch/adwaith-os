/**
 * Owner identity and profile configuration for ADWAITH.OS.
 * Only factual information provided for Adwaith Krishna S and verified from his
 * public GitHub profile (@adwGlitch) is included here. Nothing is fabricated.
 */
export const profile = {
  name: "Adwaith Krishna S",
  displayName: "Adwaith Krishna S",
  shortName: "Adwaith",
  monogram: "AK",
  role: "ECE Student · AI & Embedded Systems Developer",
  roles: [
    "Electronics and Communication Engineering student",
    "AI and Machine Learning developer",
    "Embedded systems and IoT enthusiast",
    "Robotics and intelligent hardware builder",
    "Research enthusiast",
    "Technology innovator",
  ],
  institution: "College of Engineering Kidangoor",
  status: "B.Tech Electronics and Communication Engineering student",
  location: "College of Engineering Kidangoor",
  introQuote:
    "Hey, I'm Adwaith. I build intelligent systems at the intersection of electronics, AI and emerging technologies.",
  summary:
    "Electronics and Communication Engineering student building intelligent systems across embedded hardware, IoT telemetry, AI/ML models, signal processing and modern web software.",
  /**
   * Optional portrait. Set { src, alt } after placing an image inside /public.
   * When null, ADWAITH.OS cleanly renders the pixel monogram fallback ("AK").
   */
  photo: null as null | { src: string; alt: string },
  /**
   * Verified email address, or null until verified.
   * Never expose unverified personal addresses or phone numbers.
   */
  email: null as string | null,
  emailPlaceholder: "contact@adwaith-krishna.example (placeholder until verified)",
  github: {
    user: "adwGlitch",
    url: "https://github.com/adwGlitch",
  },
  linkedin: "https://www.linkedin.com/",
  interests: [
    "Embedded Systems & IoT",
    "AI & Machine Learning",
    "Robotics & Intelligent Hardware",
    "Signal Processing & VLSI",
    "Computer Vision",
    "Applied Research & Prototyping",
  ],
  affiliations: [
    {
      name: "VAZA",
      detail: "Collaborative engineering and hackathon team building IoT and AI-driven prototypes.",
    },
    {
      name: "IEEE Student Branch, College of Engineering Kidangoor",
      detail: "Active student member and technical chapter organizer within the campus IEEE community.",
    },
    {
      name: "IEDC College of Engineering Kidangoor",
      detail: "Innovation and Entrepreneurship Development Centre contributor fostering research and early-stage technical builds.",
    },
  ],
  leadership: [
    {
      title: "IEDC IPR & Research Lead",
      org: "IEDC College of Engineering Kidangoor",
      detail: "Supporting student research, intellectual property awareness, and technical innovation initiatives.",
    },
    {
      title: "IEEE IAS Vice Chair",
      org: "IEEE Student Branch, College of Engineering Kidangoor",
      detail: "Co-leading Industry Applications Society student chapter activities, technical events, and engineering engagement.",
    },
  ],
  learningGoals: [
    "Deepening TinyML and edge-AI deployment on microcontroller hardware (ESP32 / embedded targets).",
    "Exploring VLSI digital design, HDL workflows, and FPGA-backed hardware architectures.",
    "Advancing computer vision, multimodal transformers, and DSP signal-processing pipelines.",
    "Connecting physical sensors with trustworthy software verification and research-grade evaluation.",
  ],
  philosophy:
    "Good engineering treats hardware, algorithms, and user interfaces as one continuous system — starting from physical constraints and real problem statements rather than isolated demos.",
  aboutJourney:
    "My path in Electronics and Communication Engineering at College of Engineering Kidangoor naturally pulled me toward both ends of the stack: soldering and programming microcontrollers like ESP32 and Arduino on one side, and training Python/PyTorch models or shipping TypeScript web interfaces on the other. Through VAZA, IEEE SB CEK, and IEDC CEK, I work on projects where sensing, intelligence, and usability meet.",
} as const;

export const exploring = [
  {
    key: "embedded",
    label: "Embedded & IoT",
    blurb: "Sensor telemetry, microcontroller nodes, and hardware wearables (AgriGuard, GALEA-X).",
  },
  {
    key: "ai-ml",
    label: "AI & ML",
    blurb: "Applied computer vision, screening prototypes, and reasoning pipelines (DermaAI, FlowRoute).",
  },
  {
    key: "robotics",
    label: "Hardware & Safety",
    blurb: "Intelligent hardware concepts and rider/wearable sensing (GALEA-X, AgriGuard).",
  },
  {
    key: "security",
    label: "Digital Trust",
    blurb: "Phone-first GNSS spoofing detection and location integrity (ANCHOR).",
  },
  {
    key: "web",
    label: "Full-Stack Systems",
    blurb: "React, Next.js, TypeScript, and real-time platforms connecting models to people (FlowRoute, DermaAI).",
  },
] as const;

export const workflow: ReadonlyArray<{ step: string; text: string; evidence?: string }> = [
  {
    step: "SENSE",
    text: "Start from physical signals or real user friction — vitals, routes, skin screening cues, or GNSS trust.",
    evidence: "AgriGuard models sensor telemetry around real livestock health signals; ANCHOR starts from smartphone GNSS/IMU observables.",
  },
  {
    step: "FRAME",
    text: "Define the problem boundary, failure modes, and what the system must never pretend to guarantee.",
    evidence: "DermaAI explicitly scopes outputs as preliminary dermoscopic classification rather than medical diagnosis.",
  },
  {
    step: "ARCHITECT",
    text: "Map how hardware nodes, inference backends, APIs, and interfaces communicate cleanly.",
    evidence: "FlowRoute separates Nominatim/OSRM/Open-Meteo providers from its deterministic scoring engine and AI explainer.",
  },
  {
    step: "PROTOTYPE",
    text: "Build modular firmware, simulation scripts, or web apps to test assumptions early.",
  },
  {
    step: "MEASURE",
    text: "Evaluate behavior against mathematical models, edge cases, and reproducible tests.",
    evidence: "DSP FMCW radar simulations and SilentLipReader WER evaluations include automated unit checks.",
  },
  {
    step: "ITERATE",
    text: "Refine hardware ergonomics, latency, and interface clarity based on real constraints.",
  },
];

export type Profile = typeof profile;
