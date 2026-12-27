/**
 * Configurable timeline milestones for JOURNEY.exe.
 * Missing dates are intentionally left null/configurable rather than fabricated.
 * GitHub repository dates are read dynamically from github.snapshot.json.
 */
export interface JourneyMilestone {
  id: string;
  category: "education" | "leadership" | "hackathon" | "rnd" | "learning";
  title: string;
  organization: string;
  /** Optional ISO date or year string when verified; null keeps date configurable. */
  date: string | null;
  /** Explicit label shown on the timeline when no verified date is supplied. */
  dateLabel: string;
  description: string;
  relatedProjects?: string[];
}

export const journeyMilestones: JourneyMilestone[] = [
  {
    id: "btech-ece",
    category: "education",
    title: "B.Tech in Electronics and Communication Engineering",
    organization: "College of Engineering Kidangoor",
    date: null,
    dateLabel: "Ongoing (dates configurable)",
    description:
      "Pursuing undergraduate studies in Electronics and Communication Engineering with focus across analog/digital circuits, signal processing, control systems, embedded platforms, and applied AI.",
  },
  {
    id: "ieee-ias-vice-chair",
    category: "leadership",
    title: "IEEE IAS Vice Chair",
    organization: "IEEE Student Branch, College of Engineering Kidangoor",
    date: null,
    dateLabel: "Leadership term (dates configurable)",
    description:
      "Serving as Vice Chair of the IEEE Industry Applications Society student chapter, coordinating technical sessions, student competitions, and engineering community builds like ElectraQuest.",
    relatedProjects: ["electraquest"],
  },
  {
    id: "iedc-ipr-research",
    category: "leadership",
    title: "IEDC IPR & Research Lead",
    organization: "IEDC College of Engineering Kidangoor",
    date: null,
    dateLabel: "Leadership term (dates configurable)",
    description:
      "Leading intellectual property rights awareness, research ideation, and student innovation prototyping within the campus Innovation and Entrepreneurship Development Centre.",
  },
  {
    id: "vaza-hackathons",
    category: "hackathon",
    title: "Hackathon Prototyping & Team Collaboration",
    organization: "VAZA & Campus/National Engineering Events",
    date: null,
    dateLabel: "Milestone (dates configurable)",
    description:
      "Collaborating in rapid hardware-and-software builds — combining ESP32 sensor telemetry, edge dashboards, and AI inference under real-world problem constraints.",
    relatedProjects: ["cattle-health", "farmguard-ai", "vegapilot", "evathone"],
  },
  {
    id: "rnd-systems",
    category: "rnd",
    title: "Research & Development Prototypes",
    organization: "Independent & Interdisciplinary R&D",
    date: null,
    dateLabel: "Active R&D (dates configurable)",
    description:
      "Designing and prototyping intelligent systems across Sentinel CI, context-aware mobility (FlowRoute), dermoscopic vision screening (DermaAI), FMCW radar DSP, bioelectric tissue modeling, pose coaching (FormFit AI), visual speech recognition (SilentLipReader), and livestock telemetry.",
    relatedProjects: [
      "sentinel-ci",
      "flowroute",
      "dermaai",
      "fmcw-radar-lab",
      "bioelectric-research",
      "formfit-ai",
      "silent-lip-reader",
      "cattle-health",
    ],
  },
  {
    id: "technical-learning",
    category: "learning",
    title: "Technical Learning Milestones",
    organization: "Embedded · AI/ML · Signal Processing · VLSI",
    date: null,
    dateLabel: "Continuous (dates configurable)",
    description:
      "Building fluency across ESP32/Arduino hardware interfacing, PyTorch & Hugging Face computer vision, React/Next.js TypeScript software, and MATLAB/Simulink + Python DSP simulation.",
    relatedProjects: ["fmcw-radar-lab", "silent-lip-reader", "vlsi-watertank"],
  },
];
