/**
 * Skills organized strictly around Adwaith Krishna S's actual engineering areas.
 * No fabricated proficiency percentages or skill meters are shown anywhere.
 */
export interface Skill {
  name: string;
  focus: "core" | "active" | "exploring";
  evidence: string[];
  note?: string;
}

export interface SkillGroup {
  group: string;
  summary: string;
  skills: Skill[];
}

const skill = (
  name: string,
  focus: Skill["focus"],
  evidence: string[],
  note?: string,
): Skill => ({ name, focus, evidence, note });

export const skillGroups: SkillGroup[] = [
  {
    group: "Embedded Systems",
    summary: "Microcontroller hardware, physical sensors, IoT telemetry, and electronics prototyping.",
    skills: [
      skill("ESP32", "core", ["cattle-health", "farmguard-ai", "agriguard", "galea-x"]),
      skill("Arduino", "core", ["agriguard", "farmguard-ai"]),
      skill("Sensors & Interfacing (IMU, Environmental, Vitals)", "core", ["cattle-health", "agriguard", "galea-x"]),
      skill("IoT Telemetry & Wireless Nodes", "active", ["cattle-health", "farmguard-ai", "agriguard", "galea-x"]),
      skill("Electronics & Embedded C/C++", "core", ["cattle-health", "vegapilot", "agriguard", "galea-x"]),
    ],
  },
  {
    group: "AI / ML",
    summary: "Applied machine learning, deep learning frameworks, transformers, and visual intelligence.",
    skills: [
      skill("Python", "core", ["dermaai", "fmcw-radar-lab", "bioelectric-research", "formfit-ai", "silent-lip-reader"]),
      skill("PyTorch", "active", ["dermaai"]),
      skill("Transformers", "exploring", [], "Model architectures and modern NLP/multimodal workflows"),
      skill("Hugging Face", "active", ["silent-lip-reader"], "Pretrained VSR space integration & ecosystem"),
      skill("Computer Vision", "core", ["dermaai", "formfit-ai", "silent-lip-reader", "rise-of-the-repborn"], "OpenCV preprocessing & pose/vision inference"),
    ],
  },
  {
    group: "Software",
    summary: "Full-stack web applications, APIs, and interactive developer tooling.",
    skills: [
      skill("Python", "core", ["dermaai", "silent-lip-reader", "jarvis-ai-assistant", "fmcw-radar-lab"]),
      skill("JavaScript", "core", ["electraquest", "farmguard-ai", "smartspend", "password-strength-analyzer"]),
      skill("TypeScript", "active", ["flowroute", "dermaai", "remindsync", "vlsi-watertank"]),
      skill("React", "active", ["flowroute", "dermaai", "electraquest", "smartspend", "vlsi-watertank"]),
      skill("Next.js", "active", ["flowroute", "dermaai", "remindsync"]),
    ],
  },
  {
    group: "Engineering",
    summary: "Core Electronics & Communication Engineering foundations across signals, circuits, and control.",
    skills: [
      skill("Signal Processing", "core", ["fmcw-radar-lab", "bioelectric-research", "anchor"], "FFT, Doppler, CFAR & sensor signal pipelines"),
      skill("Control Systems", "active", ["vlsi-watertank", "vegapilot", "galea-x"], "Feedback logic & system stability concepts"),
      skill("Circuit Design", "core", ["cattle-health", "bioelectric-research", "agriguard"], "Sensor pinouts, schematic design & hardware integration"),
      skill("MATLAB / Simulink", "active", [], "Academic ECE modeling, signal analysis & control simulation"),
    ],
  },
];

export const skillCount = () =>
  skillGroups.reduce((n, g) => n + g.skills.length, 0);
