/**
 * STACK.exe — interactive map showing how technologies relate across Adwaith's projects.
 * Every leaf links only to slugs defined in src/data/projects.ts.
 */
export interface StackLeaf {
  name: string;
  projects: string[];
}

export interface StackBranch {
  name: string;
  tone: "embedded" | "ai" | "web" | "ece";
  leaves: StackLeaf[];
}

export const stackTree: StackBranch[] = [
  {
    name: "Embedded & IoT",
    tone: "embedded",
    leaves: [
      { name: "ESP32", projects: ["cattle-health", "farmguard-ai", "agriguard", "galea-x"] },
      { name: "C / C++ / C99", projects: ["cattle-health", "vegapilot", "agriguard", "galea-x"] },
      { name: "Sensors & IMU", projects: ["cattle-health", "agriguard", "galea-x", "anchor"] },
      { name: "Firebase IoT / Wokwi", projects: ["cattle-health", "farmguard-ai"] },
    ],
  },
  {
    name: "AI & Vision",
    tone: "ai",
    leaves: [
      { name: "Python", projects: ["dermaai", "fmcw-radar-lab", "bioelectric-research", "formfit-ai", "silent-lip-reader", "jarvis-ai-assistant"] },
      { name: "PyTorch", projects: ["dermaai"] },
      { name: "OpenCV / Pose / MediaPipe", projects: ["formfit-ai", "silent-lip-reader", "rise-of-the-repborn"] },
      { name: "Pretrained / AI APIs", projects: ["silent-lip-reader", "flowroute", "jarvis-ai-assistant"] },
      { name: "scikit-learn", projects: ["phishing-email-detector"] },
    ],
  },
  {
    name: "Software & Web",
    tone: "web",
    leaves: [
      { name: "Next.js", projects: ["flowroute", "dermaai", "remindsync"] },
      { name: "React", projects: ["flowroute", "dermaai", "electraquest", "smartspend", "vlsi-watertank"] },
      { name: "TypeScript", projects: ["flowroute", "dermaai", "remindsync", "vlsi-watertank"] },
      { name: "JavaScript / Vue", projects: ["electraquest", "farmguard-ai", "educircuit", "evathone"] },
      { name: "FastAPI / Streamlit", projects: ["dermaai", "fmcw-radar-lab", "bioelectric-research", "silent-lip-reader"] },
    ],
  },
  {
    name: "ECE & Engineering",
    tone: "ece",
    leaves: [
      { name: "Signal Processing & Modeling", projects: ["fmcw-radar-lab", "bioelectric-research", "anchor"] },
      { name: "Control & Digital Logic", projects: ["vlsi-watertank", "vegapilot", "galea-x"] },
      { name: "Circuit Integration", projects: ["cattle-health", "agriguard"] },
    ],
  },
];
