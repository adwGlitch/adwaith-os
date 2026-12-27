import { profile } from "./profile";

/**
 * Résumé data generated from verified owner identity and project facts.
 * No fabricated grades, graduation years, work history, phone numbers, or awards.
 */
export const resume = {
  name: profile.name,
  headline: "Electronics & Communication Engineering Student · AI, Embedded Systems & Intelligent Hardware",
  contact: [
    profile.institution,
    `github.com/${profile.github.user}`,
    "LinkedIn (pending profile link)",
    "Email pending verification",
  ],
  /**
   * Set to e.g. "/Adwaith_Krishna_S_Resume.pdf" once a genuine verified PDF exists in /public.
   * Keep null until a genuine PDF is configured so no broken or fabricated download is served.
   */
  pdfPath: null as string | null,
  summary:
    "Electronics and Communication Engineering student at College of Engineering Kidangoor building intelligent systems at the intersection of embedded electronics, IoT telemetry, AI/ML models, signal processing, and modern web software. Active technology builder and student leader across VAZA, IEEE SB CEK, and IEDC CEK.",
  education: [
    {
      title: "B.Tech in Electronics and Communication Engineering",
      place: "College of Engineering Kidangoor",
      years: "Undergraduate (dates configurable)",
    },
  ],
  leadership: [
    {
      role: "IEDC IPR & Research Lead",
      org: "IEDC College of Engineering Kidangoor",
      detail: "Supporting student research, innovation mentoring, and intellectual property awareness.",
    },
    {
      role: "IEEE IAS Vice Chair",
      org: "IEEE Student Branch, College of Engineering Kidangoor",
      detail: "Co-leading IEEE Industry Applications Society chapter initiatives and technical events.",
    },
    {
      role: "Member / Builder",
      org: "VAZA",
      detail: "Collaborative prototyping across IoT hardware, telemetry dashboards, and AI systems.",
    },
  ],
  skills: [
    { label: "Embedded Systems", items: "ESP32, Arduino, Sensors, IoT, Electronics" },
    { label: "AI / ML", items: "Python, PyTorch, Transformers, Hugging Face, Computer Vision" },
    { label: "Software", items: "Python, JavaScript, TypeScript, React, Next.js" },
    { label: "Engineering", items: "Signal Processing, Control Systems, Circuit Design, MATLAB/Simulink" },
  ],
  projects: [
    {
      name: "AgriGuard — AI-Powered Animal Health Monitoring Wearable",
      meta: "ESP32 · Arduino · Sensors · IoT · Python · AI/ML · In Development",
      bullets: [
        "Wearable livestock telemetry architecture combining physiological, motion, and environmental sensors on microcontroller nodes.",
        "Designed for continuous anomaly monitoring and early caretaker alerting.",
      ],
    },
    {
      name: "FlowRoute — AI-Assisted Travel Planning & Route Optimisation",
      meta: "Next.js · React · TypeScript · Leaflet · OSRM · Open-Meteo · github.com/adwGlitch/FlowRoute",
      bullets: [
        "Combines live maps, geocoding, routing, and weather intelligence with deterministic multi-factor scoring.",
        "Generates transparent AI explanations detailing why a journey option is recommended.",
      ],
    },
    {
      name: "DermaAI — Preliminary Dermoscopic Image Classifier",
      meta: "Python · PyTorch · Computer Vision · FastAPI · Next.js 16 · Prototype (github.com/adwGlitch/skin-care)",
      bullets: [
        "Connects a Next.js 16 upload workflow to a FastAPI service running PyTorch visual classification.",
        "Framed strictly as an educational preliminary dermoscopic classifier rather than clinical diagnosis.",
      ],
    },
    {
      name: "FMCW Radar Laboratory — 77 GHz Radar DSP Simulation",
      meta: "Python · NumPy · SciPy · Streamlit · Pytest · Local Research Workbench (github.com/adwGlitch/dsp_project)",
      bullets: [
        "Models 77 GHz automotive FMCW chirps, 2D Range-Doppler FFT processing, and 2D CA-CFAR target detection.",
        "Includes Monte-Carlo SNR sweeps and 12 automated pytest verification checks.",
      ],
    },
    {
      name: "ANCHOR — Phone-First GPS Spoofing Detection & Digital Trust",
      meta: "GNSS Observables · IMU Sensor Fusion · Signal Processing · Concept",
      bullets: [
        "Concept architecture cross-checking GNSS metrics against smartphone inertial and barometric sensors.",
        "Computes interpretable digital location-trust scores without specialized RF hardware.",
      ],
    },
    {
      name: "GALEA-X — Smart Helmet Concept",
      meta: "ESP32 · Embedded C/C++ · IMU / Impact Sensing · BLE · Concept",
      bullets: [
        "Smart two-wheeler helmet concept integrating impact detection, wear checks, and BLE companion alerts.",
        "Designed around low-power edge filtering and false-alarm cancellation windows.",
      ],
    },
  ],
  note:
    "Generated from ADWAITH.OS verified profile data. Missing dates, employment history, and personal phone/email are intentionally omitted or marked pending verification.",
};
