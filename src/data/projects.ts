import type {
  ExplorerFolderId,
  Project,
  ProjectAttribution,
  ProjectCategoryId,
  ProjectFolderMeta,
  ProjectThumbnail,
  Screenshot,
  Status,
} from "./types";

const GH_BASE = "https://github.com/adwGlitch";

export const PROJECT_FOLDERS: ProjectFolderMeta[] = [
  {
    id: "featured",
    label: "Featured Builds",
    shortLabel: "Featured (8)",
    pathSegment: "Featured Builds",
    description:
      "Prioritized flagship systems spanning agentic CI testing, mobility routing, computer vision, FMCW radar DSP, bioelectrics, lip reading, and livestock telemetry.",
    icon: "rocket",
  },
  {
    id: "ai-systems",
    label: "AI & Intelligent Systems",
    shortLabel: "AI & Systems",
    pathSegment: "AI & Intelligent Systems",
    description:
      "Applied computer vision, routing intelligence, machine-learning security classifiers, voice assistants, and agentic developer tools.",
    icon: "shield",
  },
  {
    id: "embedded-iot",
    label: "Embedded Systems & IoT",
    shortLabel: "Embedded & IoT",
    pathSegment: "Embedded Systems & IoT",
    description:
      "Microcontroller hardware, livestock sensor nodes, autonomous UAV firmware, VLSI control dashboards, and safety wearables.",
    icon: "chip",
  },
  {
    id: "research-dsp",
    label: "Research & Signal Processing",
    shortLabel: "Research & DSP",
    pathSegment: "Research & Signal Processing",
    description:
      "Radar DSP workbenches, mathematical bioelectric models, GNSS signal integrity concepts, and attribution-reviewed research utilities.",
    icon: "radar",
  },
  {
    id: "software-saas",
    label: "Software & SaaS",
    shortLabel: "Software & SaaS",
    pathSegment: "Software & SaaS",
    description:
      "Full-stack web apps, SaaS utilities, collaborative reminder tools, campus backends, and application-security utilities.",
    icon: "layers",
  },
  {
    id: "collaborations-events",
    label: "Collaborations & Events",
    shortLabel: "Events & Teams",
    pathSegment: "Collaborations & Events",
    description:
      "IEEE IAS, IEEE RAS, and IEDC CEK competition platforms alongside grouped Future Interns prompt engineering deliverables.",
    icon: "doc",
  },
  {
    id: "games-creative",
    label: "Games & Creative Experiments",
    shortLabel: "Games & Creative",
    pathSegment: "Games & Creative",
    description:
      "Computer-vision fitness RPGs, HTML5 canvas platformers, interactive profile showcases, and creative UI prototypes.",
    icon: "game",
  },
  {
    id: "learning-archive",
    label: "Learning Archive",
    shortLabel: "Learning Archive",
    pathSegment: "Learning Archive",
    description:
      "Early web utilities, foundational exercises, private/pending audit stubs, and archived empty repositories (hidden by default).",
    icon: "folder",
  },
];

interface SeedProject {
  slug: string;
  name: string;
  exe?: string;
  repo: string | null;
  repoAccessible?: boolean;
  repoPlaceholder?: string;
  tagline: string;
  overview: string;
  category: ProjectCategoryId;
  featured?: boolean;
  featuredRank?: number;
  status: Status;
  statusSummary: string;
  stack: string[];
  tags: string[];
  contribution: string;
  attribution?: ProjectAttribution;
  demoUrl?: string | null;
  screenshots?: Screenshot[];
  screenshotsPlaceholder?: string;
  thumbnail: ProjectThumbnail;
  isEmptyRepo?: boolean;
  reviewReason?: string;
  problem: string;
  solution?: string;
  features?: string[];
  howItWorks?: string[];
  architecture: string[][];
  facts?: Array<{ label: string; value: string }>;
  future?: string[];
  note?: string;
}

function defineProject(s: SeedProject): Project {
  const repoAccessible = s.repo ? s.repoAccessible !== false : false;
  const githubUrl = s.repo && repoAccessible ? `${GH_BASE}/${s.repo}` : null;
  return {
    slug: s.slug,
    name: s.name,
    exe: s.exe ?? `${s.name.replace(/[^A-Za-z0-9._-]+/g, "_")}.exe`,
    repo: s.repo,
    githubUrl,
    repoAccessible,
    repoPlaceholder:
      s.repoPlaceholder ??
      (githubUrl
        ? `Public repository on GitHub: @adwGlitch/${s.repo}`
        : s.repo
          ? `Audit entry "@adwGlitch/${s.repo}" is currently private, renamed, or inaccessible via the public GitHub API.`
          : "System/hardware concept without a public repository yet."),
    tagline: s.tagline,
    overview: s.overview,
    category: s.category,
    featured: Boolean(s.featured),
    featuredRank: s.featuredRank,
    stack: s.stack,
    tags: s.tags,
    status: s.status,
    statusSummary: s.statusSummary,
    contribution: s.contribution,
    attribution: s.attribution,
    demoUrl: s.demoUrl ?? null,
    screenshots: s.screenshots,
    screenshotsPlaceholder:
      s.screenshotsPlaceholder ??
      "No verified runtime screenshots have been added to the portfolio bundle yet.",
    thumbnail: s.thumbnail,
    isEmptyRepo: Boolean(s.isEmptyRepo),
    reviewReason: s.reviewReason,
    problem: s.problem,
    solution: s.solution,
    features: s.features,
    howItWorks: s.howItWorks,
    architecture: s.architecture,
    facts: s.facts,
    future: s.future,
    note: s.note,
  };
}

export const projects: Project[] = [
  // =========================================================================
  // FEATURED BUILDS (Prioritized 8)
  // =========================================================================
  defineProject({
    slug: "sentinel-ci",
    name: "Sentinel CI",
    exe: "SentinelCI.exe",
    repo: "Agent_Tester",
    repoAccessible: false,
    repoPlaceholder:
      "Audited repository Agent_Tester returned 404 on the public GitHub API (private or awaiting visibility confirmation).",
    tagline: "Agentic CI testing initiative (Agent_Tester), flagged for repository verification.",
    overview:
      "Sentinel CI (Agent_Tester) was cataloged during the repository audit as an AI/agentic CI testing build. Because adwGlitch/Agent_Tester is currently not exposed on the public GitHub REST API, its source modules, test metrics, and architecture are withheld rather than fabricated and marked NEEDS REVIEW.",
    category: "ai-systems",
    featured: true,
    featuredRank: 1,
    status: "NEEDS REVIEW",
    statusSummary:
      "Public repository access returned 404 during live verification; technical details await repository visibility.",
    stack: ["Automated Testing", "AI Agents", "CI Workflow"],
    tags: ["ai-ml", "software"],
    contribution:
      "Cataloged as a priority project (Agent_Tester — Sentinel CI); awaiting public repository release and verified code documentation.",
    reviewReason:
      "Public GitHub API returned 404 for adwGlitch/Agent_Tester during live verification. Marked NEEDS REVIEW so no stack details or metrics are invented.",
    thumbnail: { icon: "shield", badge: "CI", tone: "amber" },
    screenshotsPlaceholder:
      "Screenshots will be added once the Agent_Tester repository is publicly accessible and verified.",
    problem:
      "Ensuring automated verification flows reliably catch regressions across software and agentic pipelines.",
    architecture: [
      ["Source / PR Trigger"],
      ["Agent_Tester Runner (Private / Review Pending)"],
      ["Verified Report Output"],
    ],
    facts: [
      { label: "Audit repo", value: "Agent_Tester" },
      { label: "Public GitHub status", value: "Not publicly accessible (NEEDS REVIEW)" },
      { label: "Featured priority", value: "#1 Featured Build" },
    ],
  }),

  defineProject({
    slug: "flowroute",
    name: "FlowRoute",
    exe: "FlowRoute.exe",
    repo: "FlowRoute",
    tagline: "AI-assisted travel planning, deterministic route scoring, and weather-aware mobility OS.",
    overview:
      "FlowRoute combines live geocoding, multi-modal routing, and weather intelligence in a single Next.js mobility workspace. Rather than opaque route rankings, it uses deterministic mathematical scoring alongside AI-generated explanations detailing why an itinerary is recommended.",
    category: "ai-systems",
    featured: true,
    featuredRank: 2,
    status: "LIVE",
    statusSummary: "Public repository and verified live Vercel deployment (https://flow-route.vercel.app).",
    demoUrl: "https://flow-route.vercel.app",
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Leaflet", "Nominatim", "OSRM", "Open-Meteo"],
    tags: ["ai-ml", "web"],
    contribution:
      "Built the full-stack Next.js/TypeScript interface, Leaflet interactive map integration, API orchestration across Nominatim/OSRM/Open-Meteo, deterministic scoring model, and AI explanation layer.",
    thumbnail: { icon: "radar", badge: "ROUTE", tone: "teal" },
    screenshotsPlaceholder:
      "Live deployment available at flow-route.vercel.app; local static screenshot capture is pending.",
    problem:
      "Standard navigation tools optimize solely for distance or travel time without surfacing weather exposure or explaining route trade-offs clearly.",
    solution:
      "Pair deterministic multi-criteria route scoring with weather forecasts along the path and plain-language AI rationales.",
    features: [
      "Interactive Leaflet map with live Nominatim geocoding",
      "OSRM routing geometry and corridor comparison",
      "Open-Meteo weather integration along route points",
      "Deterministic route ranking with transparent AI rationale",
    ],
    howItWorks: [
      "Origin and destination queries resolve through Nominatim.",
      "Candidate routes are fetched from OSRM and paired with Open-Meteo forecasts.",
      "Deterministic scoring ranks candidates and generates explanation text.",
    ],
    architecture: [
      ["Origin / Destination Input"],
      ["Nominatim Geocoder", "OSRM Routing", "Open-Meteo API"],
      ["Deterministic Route Scorer", "AI Explanation Layer"],
      ["Interactive Leaflet Web UI"],
    ],
    facts: [
      { label: "Live URL", value: "https://flow-route.vercel.app (verified HTTP 200)" },
      { label: "Repository", value: "adwGlitch/FlowRoute (TypeScript)" },
    ],
  }),

  defineProject({
    slug: "dermaai",
    name: "DermaAI",
    exe: "DermaAI.exe",
    repo: "skin-care",
    tagline: "Preliminary dermoscopic-image skin lesion classifier built with PyTorch, FastAPI, and Next.js 16.",
    overview:
      "DermaAI (skin-care) connects a Next.js 16 web upload workflow to a Python FastAPI backend powered by PyTorch computer vision. Evaluated around 7 dermoscopic categories from the HAM10000 benchmark, it functions strictly as an educational preliminary classifier and never as a medical diagnostic system.",
    category: "ai-systems",
    featured: true,
    featuredRank: 3,
    status: "PROTOTYPE",
    statusSummary: "Public Python/TypeScript prototype (adwGlitch/skin-care); local/preliminary screening scope only.",
    stack: ["Python", "PyTorch", "FastAPI", "Next.js 16", "TypeScript", "Computer Vision"],
    tags: ["ai-ml", "web"],
    contribution:
      "Built the PyTorch dermoscopic image inference backend in FastAPI and integrated the Next.js 16 upload and screening interface.",
    attribution: {
      kind: "academic",
      label: "Preliminary Classifier Disclaimer",
      detail:
        "DermaAI is a preliminary dermoscopic-image classifier (HAM10000 research context), NOT a certified medical device or clinical diagnosis system.",
    },
    thumbnail: { icon: "shield", badge: "VISION", tone: "navy" },
    screenshotsPlaceholder:
      "No runtime screenshots committed in the portfolio bundle yet.",
    problem:
      "Students and users exploring skin health imagery lack accessible educational screening tools with clear clinical boundary communication.",
    solution:
      "Separate the image preprocessing and PyTorch inference API from a guided Next.js frontend that foregrounds non-diagnostic disclaimers.",
    howItWorks: [
      "User submits a skin lesion image in the Next.js 16 frontend.",
      "FastAPI validates and preprocesses the image tensor for PyTorch inference.",
      "Returned probabilities and educational guidance include explicit non-diagnostic framing.",
    ],
    architecture: [
      ["Next.js 16 Client Upload UI"],
      ["FastAPI REST Service", "Image Preprocessing"],
      ["PyTorch Classifier (HAM10000 classes)"],
      ["Preliminary Screening Output + Disclaimer"],
    ],
    facts: [
      { label: "Repository", value: "adwGlitch/skin-care (Python + Next.js 16)" },
      { label: "Clinical boundary", value: "Preliminary educational classifier only — not medical diagnosis" },
    ],
  }),

  defineProject({
    slug: "fmcw-radar-lab",
    name: "FMCW Radar Laboratory",
    exe: "FMCW_Radar_Lab.exe",
    repo: "dsp_project",
    tagline: "77 GHz automotive FMCW radar DSP simulation with 2D Range-Doppler FFT and CA-CFAR.",
    overview:
      "FMCW Radar Laboratory (dsp_project) is an end-to-end Python digital signal processing simulation of a 77 GHz automotive frequency-modulated continuous-wave radar system. It models beat signals, 2D Range-Doppler FFT processing, 2D Cell-Averaging CFAR detection, Monte-Carlo SNR sweeps, and an interactive Streamlit UI backed by 12 pytest unit tests.",
    category: "research-dsp",
    featured: true,
    featuredRank: 4,
    status: "LOCAL ONLY",
    statusSummary: "Verified public Python DSP repository (adwGlitch/dsp_project) with 12 pytest checks.",
    stack: ["Python", "NumPy", "SciPy", "Streamlit", "Pytest", "DSP / Radar"],
    tags: ["dsp", "ai-ml"],
    contribution:
      "Implemented the 77 GHz chirp synthesis, 2D Range-Doppler FFT pipeline, 2D CA-CFAR detector, Monte-Carlo SNR sweeps, pytest suite, and Streamlit interface.",
    thumbnail: { icon: "radar", badge: "DSP", tone: "teal" },
    screenshotsPlaceholder:
      "Runs locally via Streamlit; Range-Doppler plot captures can be added to the media folder.",
    problem:
      "Understanding 77 GHz radar range/velocity coupling and adaptive CFAR thresholding is difficult without interactive parameter experimentation.",
    solution:
      "Combine mathematically transparent NumPy/SciPy radar synthesis with an interactive Streamlit workbench and automated pytest verification.",
    features: [
      "77 GHz FMCW beat-signal synthesis and windowing",
      "2D Range-Doppler FFT magnitude maps",
      "2D Cell-Averaging CFAR adaptive threshold detector",
      "Monte-Carlo SNR performance sweeps and 12 pytest tests",
    ],
    architecture: [
      ["Chirp & Target Physics Model (77 GHz)"],
      ["Fast-Time Range FFT", "Slow-Time Doppler FFT"],
      ["2D CA-CFAR Detector", "Monte-Carlo SNR Sweep"],
      ["Streamlit Interactive Dashboard"],
    ],
    facts: [
      { label: "Repository", value: "adwGlitch/dsp_project (Python)" },
      { label: "Test suite", value: "12 pytest unit tests in repository" },
    ],
  }),

  defineProject({
    slug: "bioelectric-research",
    name: "Bioelectric Research",
    exe: "Bioelectric_Lab.exe",
    repo: "bio_ele",
    tagline: "Bioelectric Gradient Tissue Regeneration Dashboard with RC membrane potential modeling.",
    overview:
      "Bioelectric Research (bio_ele) explores cellular membrane potential gradients and tissue regeneration hypotheses through an interactive Python/Streamlit dashboard built around an RC-circuit electrical equivalence model.",
    category: "research-dsp",
    featured: true,
    featuredRank: 5,
    status: "LOCAL ONLY",
    statusSummary: "Verified public Python research dashboard (adwGlitch/bio_ele); runs locally.",
    stack: ["Python", "Streamlit", "RC Circuit Modeling", "Scientific Simulation"],
    tags: ["dsp", "embedded"],
    contribution:
      "Formulated the RC membrane potential simulation equations and built the interactive Streamlit visualization dashboard.",
    thumbnail: { icon: "chip", badge: "BIO", tone: "green" },
    screenshotsPlaceholder:
      "Runs locally via Streamlit; simulation curve exports are pending.",
    problem:
      "Visualizing how transmembrane resistance and capacitance govern spatial voltage gradients across simplified cellular tissues.",
    solution:
      "Model cellular membranes as coupled RC circuits in Python and expose parameter sweeps via Streamlit controls.",
    architecture: [
      ["Bioelectric Parameters (R, C, Ion Drive)"],
      ["RC Membrane Potential Solver"],
      ["Gradient Profile Plots & Streamlit UI"],
    ],
    facts: [
      { label: "Repository", value: "adwGlitch/bio_ele (Python)" },
    ],
  }),

  defineProject({
    slug: "formfit-ai",
    name: "FormFit AI",
    exe: "FormFit_AI.exe",
    repo: "Fitness",
    tagline: "Local CPU computer-vision workout assistant powered by RTMPose (COCO-17) with Web & PyQt5 UIs.",
    overview:
      "FormFit AI (Fitness) performs real-time skeletal keypoint tracking locally on CPU using COCO-17 (RTMPose) pose estimation, helping inspect exercise posture and movement angles without streaming video to external servers. Includes both a desktop PyQt5 interface and a browser web UI.",
    category: "ai-systems",
    featured: true,
    featuredRank: 6,
    status: "LOCAL ONLY",
    statusSummary: "Verified public Python computer-vision build (adwGlitch/Fitness); runs locally on CPU.",
    stack: ["Python", "RTMPose", "COCO-17", "OpenCV", "PyQt5", "Web UI"],
    tags: ["ai-ml", "web"],
    contribution:
      "Integrated the CPU RTMPose COCO-17 inference pipeline, posture geometry calculation, PyQt5 desktop GUI, and web UI.",
    thumbnail: { icon: "rocket", badge: "POSE", tone: "navy" },
    screenshotsPlaceholder:
      "Local CPU application; keypoint overlay captures have not been bundled yet.",
    problem:
      "Cloud pose-estimation apps introduce latency and privacy concerns when analyzing exercise form from a personal webcam.",
    solution:
      "Run COCO-17 RTMPose inference strictly on local CPU hardware behind clean desktop PyQt5 and web views.",
    architecture: [
      ["Webcam / Video Stream"],
      ["CPU RTMPose Inference (COCO-17 Keypoints)"],
      ["Joint Angle & Form Geometry"],
      ["PyQt5 Desktop UI", "Web UI"],
    ],
    facts: [
      { label: "Repository", value: "adwGlitch/Fitness (Python)" },
      { label: "Keypoint model", value: "RTMPose (COCO-17 keypoints, local CPU)" },
    ],
  }),

  defineProject({
    slug: "silent-lip-reader",
    name: "SilentLipReader",
    exe: "SilentLipReader.exe",
    repo: "silent-lip-reader",
    tagline: "Visual Speech Recognition pipeline combining OpenCV, Streamlit, WER evaluation, and a pretrained Auto-AVSR API.",
    overview:
      "SilentLipReader processes silent speech videos frame-by-frame in Python and OpenCV, delegates visual speech recognition inference to an external pretrained API (tejas2106/LipReader Auto-AVSR), presents transcripts in Streamlit, and computes Levenshtein Word Error Rate (WER) evaluations against ground-truth references.",
    category: "ai-systems",
    featured: true,
    featuredRank: 7,
    status: "PROTOTYPE",
    statusSummary: "Verified public Python prototype (adwGlitch/silent-lip-reader) with documented evaluation visuals.",
    stack: ["Python", "OpenCV", "Streamlit", "Levenshtein WER", "Pretrained VSR API"],
    tags: ["ai-ml", "web"],
    contribution:
      "Engineered the OpenCV video frame/mouth-region workflow, external Auto-AVSR API client integration, Streamlit app UI, and Levenshtein WER evaluation scripts.",
    attribution: {
      kind: "pretrained",
      label: "Pretrained Inference API (tejas2106/LipReader)",
      detail:
        "Visual speech recognition inference uses the external pretrained tejas2106/LipReader Auto-AVSR model API — not a model trained from scratch by Adwaith.",
      upstreamUrl: "https://huggingface.co/spaces/tejas2106/LipReader",
    },
    screenshots: [
      {
        src: "/projects/silent-lip-reader/comparison.png",
        alt: "SilentLipReader visual speech recognition pipeline evaluation comparison chart",
        caption: "Transcript vs. ground-truth comparison chart verified from adwGlitch/silent-lip-reader",
      },
      {
        src: "/projects/silent-lip-reader/table.png",
        alt: "SilentLipReader Word Error Rate (WER) summary table across sample phrases",
        caption: "Levenshtein Word Error Rate (WER) evaluation table from the repository",
      },
    ],
    thumbnail: { icon: "terminal", badge: "VSR", tone: "purple" },
    screenshotsPlaceholder: "Evaluation charts included in Screenshots tab.",
    problem:
      "Silent speech interfaces need clean video preprocessing and standardized WER benchmarking around pretrained VSR APIs.",
    solution:
      "Combine OpenCV video preparation, Streamlit controls, external Auto-AVSR inference, and automated Levenshtein WER evaluation.",
    architecture: [
      ["Silent Video Input (OpenCV)"],
      ["External Pretrained API (tejas2106/LipReader Auto-AVSR)"],
      ["Transcript Generator", "Levenshtein WER Evaluator"],
      ["Streamlit Interactive Report"],
    ],
    facts: [
      { label: "Repository", value: "adwGlitch/silent-lip-reader (Python)" },
      { label: "Model attribution", value: "External pretrained Auto-AVSR API (tejas2106/LipReader)" },
    ],
  }),

  defineProject({
    slug: "cattle-health",
    name: "Cattle Health Monitoring System",
    exe: "CattleHealth.exe",
    repo: "cattle-health",
    tagline: "ESP32 multi-sensor livestock WSN (DHT11, MAX30102, MPU6050, MQ135), Firebase RTDB, Flutter, and 3D enclosure.",
    overview:
      "A full wireless sensor network (WSN) and enclosure project for livestock health telemetry combining ESP32 microcontroller firmware, DHT11/MAX30102/MPU6050/MQ135 sensor interfacing, Firebase Realtime Database synchronization, a Flutter companion app, and 3D enclosure CAD models (FreeCAD/Blender). The repository README attributes this collaborative build to Muhammad Aitesam & Team.",
    category: "embedded-iot",
    featured: true,
    featuredRank: 8,
    status: "HARDWARE",
    statusSummary: "Verified public C++/Embedded repository (adwGlitch/cattle-health) with 3D CAD and Flutter app assets.",
    stack: ["ESP32", "C++", "DHT11", "MAX30102", "MPU6050", "MQ135", "Firebase RTDB", "Flutter", "FreeCAD / Blender"],
    tags: ["embedded", "robotics"],
    contribution:
      "Maintained and documented the multi-sensor ESP32 WSN codebase, Firebase RTDB schema, Flutter UI reference, and 3D enclosure files in the public repository.",
    attribution: {
      kind: "team",
      label: "Team / Reference Attribution (Muhammad Aitesam & Team)",
      detail:
        "Repository README explicitly credits Muhammad Aitesam & Team for the collaborative FYP/WSN livestock collar architecture.",
    },
    thumbnail: { icon: "leaf", badge: "WSN", tone: "green" },
    screenshotsPlaceholder:
      "Hardware schematics, FreeCAD/Blender files, and Flutter sources are inside the repository.",
    problem:
      "Continuous monitoring of cattle vitals, ambient air quality, temperature, and activity requires rugged wireless hardware and mobile visibility.",
    solution:
      "Pair an ESP32 sensor node housed in a custom FreeCAD/Blender enclosure with Firebase RTDB cloud sync and a Flutter companion interface.",
    architecture: [
      ["Sensors (DHT11, MAX30102, MPU6050, MQ135)"],
      ["ESP32 Microcontroller Node (C++)"],
      ["Firebase Realtime Database"],
      ["Flutter Companion App"],
    ],
    facts: [
      { label: "Repository", value: "adwGlitch/cattle-health (C++ / Hardware)" },
      { label: "Attribution", value: "README credits Muhammad Aitesam & Team" },
    ],
  }),

  // =========================================================================
  // CATEGORY 2: AI & INTELLIGENT SYSTEMS (Additional)
  // =========================================================================
  defineProject({
    slug: "fitcare",
    name: "FitCare",
    exe: "FitCare.exe",
    repo: "FitCare",
    tagline: "Public fork of Kesicode/FitCare — local-first fitness companion web application.",
    overview:
      "FitCare is a public GitHub fork of Kesicode/FitCare hosted under @adwGlitch and deployed for evaluation at fitcare-gym.vercel.app. Fork provenance from Kesicode/FitCare is explicitly preserved.",
    category: "ai-systems",
    status: "FORK",
    statusSummary: "Verified public fork of Kesicode/FitCare; live Vercel mirror verified.",
    demoUrl: "https://fitcare-gym.vercel.app",
    stack: ["Web App", "Local-First Storage", "Vercel"],
    tags: ["ai-ml", "web"],
    contribution: "Forked and deployed the upstream Kesicode/FitCare fitness companion for exploration.",
    attribution: {
      kind: "fork",
      label: "Fork of Kesicode/FitCare",
      detail: "Public GitHub fork originating from upstream Kesicode/FitCare; upstream authorship clearly credited.",
      upstreamUrl: "https://github.com/Kesicode/FitCare",
    },
    thumbnail: { icon: "about", badge: "FORK", tone: "slate" },
    problem: "Exploring local-first workout tracking and intelligent fitness UX patterns.",
    architecture: [["Upstream: Kesicode/FitCare"], ["Fork: adwGlitch/FitCare"], ["Vercel Hosting"]],
    facts: [
      { label: "Upstream", value: "Kesicode/FitCare (GitHub Fork)" },
      { label: "Verified URL", value: "https://fitcare-gym.vercel.app" },
    ],
  }),

  defineProject({
    slug: "jarvis-ai-assistant",
    name: "JARVIS AI Assistant",
    exe: "JARVIS.exe",
    repo: "JARVIS-AI-Assistant",
    tagline: "Python voice and text AI assistant with speech recognition, TTS, Gemini AI, and command logging.",
    overview:
      "A Python-based desktop AI personal assistant combining microphone speech recognition, text-to-speech synthesis, Gemini AI query routing, smart system command execution, and persistent conversation logging.",
    category: "ai-systems",
    status: "LOCAL ONLY",
    statusSummary: "Verified public Python repository (adwGlitch/JARVIS-AI-Assistant); runs locally.",
    stack: ["Python", "Speech Recognition", "Text-to-Speech", "Gemini AI"],
    tags: ["ai-ml"],
    contribution:
      "Implemented voice capture, speech-to-text, Gemini AI integration, smart command dispatch, and conversation logs.",
    thumbnail: { icon: "terminal", badge: "VOICE", tone: "navy" },
    problem: "Running an extensible voice/text desktop assistant with unified logging and LLM responses.",
    architecture: [
      ["Voice / Text Input"],
      ["SpeechRecognition + Command Parser", "Gemini AI Backend"],
      ["TTS Engine + Conversation Log"],
    ],
  }),

  defineProject({
    slug: "phishing-email-detector",
    name: "Phishing Email Detector",
    exe: "PhishingDetector.exe",
    repo: "phishing-email-detector",
    tagline: "Scikit-learn machine-learning classifier flagging phishing vs. safe emails from URL and keyword features.",
    overview:
      "A supervised Python machine-learning utility built with Scikit-learn that inspects raw email bodies, extracts URL and suspicious keyword signals, and classifies messages as Phishing or Safe.",
    category: "ai-systems",
    status: "LOCAL ONLY",
    statusSummary: "Verified public Python repository (adwGlitch/phishing-email-detector); runs locally.",
    stack: ["Python", "Scikit-learn", "NLP Feature Extraction"],
    tags: ["ai-ml", "security"],
    contribution:
      "Engineered the feature extraction rules for URLs/keywords and trained the local Scikit-learn classifier pipeline.",
    thumbnail: { icon: "lock", badge: "ML-SEC", tone: "navy" },
    problem: "Automating triage of suspicious email text using lightweight statistical NLP features.",
    architecture: [
      ["Email Body Input"],
      ["URL & Keyword Feature Extractor"],
      ["Scikit-learn Classifier (Phishing vs. Safe)"],
    ],
  }),

  defineProject({
    slug: "nexus-ai",
    name: "Nexus_ai",
    exe: "Nexus_AI.exe",
    repo: "Nexus_ai",
    repoAccessible: false,
    tagline: "Cataloged AI repository (Nexus_ai), awaiting public GitHub access review.",
    overview:
      "Recorded in the portfolio repository audit under @adwGlitch/Nexus_ai. Currently returns 404 from the public GitHub REST API, so implementation claims are omitted and the card is flagged NEEDS REVIEW.",
    category: "ai-systems",
    status: "NEEDS REVIEW",
    statusSummary: "Private or unlisted repository (404 on public API); details withheld pending verification.",
    stack: ["AI Systems"],
    tags: ["ai-ml"],
    contribution: "Logged from repository audit; awaiting public repository documentation.",
    reviewReason: "adwGlitch/Nexus_ai returned 404 on public GitHub API; awaiting visibility verification.",
    thumbnail: { icon: "rocket", badge: "REVIEW", tone: "amber" },
    problem: "Pending public verification of scope and source tree.",
    architecture: [["Audit Entry: Nexus_ai"], ["Public API Check: 404"], ["Status: NEEDS REVIEW"]],
  }),

  defineProject({
    slug: "aiagent",
    name: "aiagent",
    exe: "AIAgent.exe",
    repo: "aiagent",
    repoAccessible: false,
    tagline: "Cataloged AI agent experiment (aiagent), awaiting public GitHub visibility.",
    overview:
      "Recorded in the repository audit under @adwGlitch/aiagent. Currently returns 404 on the public GitHub API; marked NEEDS REVIEW until source availability is verified.",
    category: "ai-systems",
    status: "NEEDS REVIEW",
    statusSummary: "Private or unlisted repository (404 on public API); details withheld pending verification.",
    stack: ["AI Agents"],
    tags: ["ai-ml"],
    contribution: "Logged from repository audit; awaiting public repository release.",
    reviewReason: "adwGlitch/aiagent returned 404 on public GitHub API; awaiting visibility verification.",
    thumbnail: { icon: "rocket", badge: "REVIEW", tone: "amber" },
    problem: "Pending public verification of scope and source tree.",
    architecture: [["Audit Entry: aiagent"], ["Public API Check: 404"], ["Status: NEEDS REVIEW"]],
  }),

  // =========================================================================
  // CATEGORY 3: EMBEDDED SYSTEMS & IOT
  // =========================================================================
  defineProject({
    slug: "vegapilot",
    name: "VEGAPILOT",
    exe: "VEGAPILOT.exe",
    repo: "VEGAPILOT",
    tagline: "Team VAZA autonomous UAV stack for NIDAR 2026–27: C99 firmware core, Desktop SIL, and Python GCS.",
    overview:
      "VEGAPILOT is Team VAZA's autonomous UAV control architecture targeting NIDAR 2026–27. The repository houses a portable C99 flight control codebase, a Desktop Software-in-the-Loop (SIL) simulator, and a Python Ground Control Station (GCS). Hardware bring-up on ARIES v3 boards is explicitly not yet completed.",
    category: "embedded-iot",
    status: "PROTOTYPE",
    statusSummary: "Verified public C/Python UAV software & SIL prototype (adwGlitch/VEGAPILOT); hardware bring-up pending.",
    stack: ["C99", "Desktop SIL", "Python GCS", "Autonomous UAV"],
    tags: ["embedded", "robotics"],
    contribution:
      "Developed Team VAZA's portable C99 flight-control architecture, Desktop SIL simulation loop, and Python ground-control telemetry interface.",
    attribution: {
      kind: "team",
      label: "Team VAZA · NIDAR 2026–27",
      detail:
        "Built with Team VAZA for NIDAR 2026–27; currently validated in Desktop SIL simulation while ARIES v3 hardware bring-up remains pending.",
    },
    screenshots: [
      {
        src: "/projects/vegapilot/hero.jpg",
        alt: "VEGAPILOT Team VAZA autonomous UAV mission concept and ground-control banner artwork",
        caption: "VEGAPILOT visual graphic bundled in adwGlitch/VEGAPILOT",
      },
    ],
    thumbnail: { icon: "helmet", badge: "UAV", tone: "navy" },
    problem:
      "Flight software bugs are costly on physical airframes; portable control logic must be validated in Desktop SIL before board flashing.",
    solution:
      "Isolate platform-independent C99 flight algorithms behind hardware abstraction hooks and stream telemetry to a Python GCS.",
    architecture: [
      ["Portable C99 Flight Control Core"],
      ["Desktop SIL Simulator", "HAL Abstraction (ARIES v3 Pending)"],
      ["Python Ground Control Station (GCS)"],
    ],
    facts: [
      { label: "Repository", value: "adwGlitch/VEGAPILOT (C / Python)" },
      { label: "Hardware note", value: "ARIES v3 hardware bring-up not yet completed" },
    ],
  }),

  defineProject({
    slug: "farmguard-ai",
    name: "FarmGuard AI",
    exe: "FarmGuardAI.exe",
    repo: "health",
    tagline: "Team VAZA IoT livestock health monitoring platform with Wokwi ESP32 simulation and live web dashboard.",
    overview:
      "FarmGuard AI (adwGlitch/health) is Team VAZA's connected livestock telemetry dashboard pairing simulated ESP32 hardware sensors in Wokwi with an autonomous monitoring web interface hosted live on Vercel.",
    category: "embedded-iot",
    status: "LIVE",
    statusSummary: "Verified public repo (adwGlitch/health) and live Vercel deployment.",
    demoUrl: "https://health-detection-gamma.vercel.app",
    stack: ["JavaScript", "ESP32 (Wokwi)", "IoT Telemetry", "Web Dashboard"],
    tags: ["embedded", "ai-ml", "web"],
    contribution:
      "Built Team VAZA's telemetry dashboard UI and Wokwi ESP32 sensor simulation workflow.",
    attribution: {
      kind: "team",
      label: "Team VAZA Collaboration",
      detail: "Joint Team VAZA hackathon/engineering prototype integrating simulated ESP32 sensor nodes with a web alert console.",
    },
    thumbnail: { icon: "leaf", badge: "IOT", tone: "green" },
    problem:
      "Rapidly validating livestock telemetry alerts and farmer dashboards before deploying field hardware.",
    architecture: [
      ["Wokwi ESP32 Simulated Sensors"],
      ["Telemetry Sync API"],
      ["FarmGuard AI Web Dashboard (Vercel)"],
    ],
    facts: [
      { label: "Live URL", value: "https://health-detection-gamma.vercel.app" },
      { label: "Repository", value: "adwGlitch/health (JavaScript)" },
    ],
  }),

  defineProject({
    slug: "farmguardai-prototype",
    name: "FarmGuard AI Static UI",
    exe: "FarmGuard_UI.exe",
    repo: "farmguardai",
    tagline: "Lightweight HTML/CSS/JS front-end prototype created alongside FarmGuard AI ideation.",
    overview:
      "Early browser front-end exploration (adwGlitch/farmguardai) prototyping livestock status layouts in pure HTML, CSS, and JavaScript prior to the dynamic health deployment.",
    category: "embedded-iot",
    status: "PROTOTYPE",
    statusSummary: "Verified public repo (adwGlitch/farmguardai); static UI prototype.",
    stack: ["HTML", "CSS", "JavaScript"],
    tags: ["embedded", "web"],
    contribution: "Designed static layout mockups for livestock telemetry screens.",
    thumbnail: { icon: "leaf", badge: "UI", tone: "green" },
    problem: "Exploring clear dashboard layouts for farm health alerts prior to live backend integration.",
    architecture: [["HTML / CSS Mockup"], ["FarmGuard Concept Layout"]],
  }),

  defineProject({
    slug: "vlsi-watertank",
    name: "VLSI Water Tank Controller",
    exe: "VLSI_WaterTank.exe",
    repo: "vlsi_watertank",
    tagline: "TypeScript/React digital water-tank control logic simulator and live event logger.",
    overview:
      "Interactive React + TypeScript simulation modeling automated tank-level state transitions, threshold control logic, and live pump event logs — deployed publicly on Vercel.",
    category: "embedded-iot",
    status: "LIVE",
    statusSummary: "Verified public TypeScript repo (adwGlitch/vlsi_watertank) and live Vercel URL.",
    demoUrl: "https://vlsi-watertank.vercel.app",
    stack: ["React", "TypeScript", "Control Logic"],
    tags: ["embedded", "web", "dsp"],
    contribution:
      "Implemented the deterministic state-machine water-level logic, interactive controls, and live event table in React and TypeScript.",
    thumbnail: { icon: "chip", badge: "CTRL", tone: "teal" },
    problem:
      "Demonstrating threshold hysteresis and digital state transitions visually for water-tank automation coursework.",
    architecture: [
      ["Level Sensor Inputs"],
      ["Digital State Control Logic"],
      ["Pump Actuator + React Event Log"],
    ],
    facts: [
      { label: "Live URL", value: "https://vlsi-watertank.vercel.app" },
      { label: "Repository", value: "adwGlitch/vlsi_watertank (TypeScript)" },
    ],
  }),

  defineProject({
    slug: "smart-iot-collar",
    name: "smartiotcollar",
    exe: "SmartIoTCollar.exe",
    repo: "smartiotcollar",
    repoAccessible: false,
    tagline: "Cataloged IoT collar repository (smartiotcollar), awaiting public access verification.",
    overview:
      "Listed in the repository audit under @adwGlitch/smartiotcollar. Currently returns 404 from the public GitHub REST API, so firmware/sensor claims are withheld and the entry is marked NEEDS REVIEW.",
    category: "embedded-iot",
    status: "NEEDS REVIEW",
    statusSummary: "Private or unlisted repository (404 on public API); awaiting public confirmation.",
    stack: ["Embedded / IoT"],
    tags: ["embedded"],
    contribution: "Cataloged from audit list; awaiting public repository release.",
    reviewReason: "adwGlitch/smartiotcollar returned 404 on public GitHub API; awaiting visibility verification.",
    thumbnail: { icon: "chip", badge: "REVIEW", tone: "amber" },
    problem: "Pending public verification of source tree and sensor configuration.",
    architecture: [["Audit Entry: smartiotcollar"], ["Public API Check: 404"], ["Status: NEEDS REVIEW"]],
  }),

  defineProject({
    slug: "agriguard",
    name: "AgriGuard",
    exe: "AgriGuard.exe",
    repo: null,
    repoAccessible: false,
    repoPlaceholder: "Hardware R&D concept (no standalone public repo; related work is in FarmGuard AI & Cattle Health).",
    tagline: "AI-powered animal health monitoring wearable hardware concept (ESP32, Arduino, IoT).",
    overview:
      "AgriGuard is a wearable animal-health R&D concept exploring continuous temperature, heart-rate, and motion acquisition on ESP32/Arduino microcontroller nodes paired with edge anomaly alerts.",
    category: "embedded-iot",
    status: "IN DEVELOPMENT",
    statusSummary: "Hardware architecture & wearable sensor concept; no standalone public repository yet.",
    stack: ["ESP32", "Arduino", "Sensors", "IoT", "Python", "Embedded C/C++"],
    tags: ["embedded", "robotics"],
    contribution:
      "Defined wearable microcontroller pinouts, power-budgeting concepts, and anomaly alerting architecture.",
    thumbnail: { icon: "leaf", badge: "R&D", tone: "green" },
    problem:
      "Subtle behavioural or thermal illness signs in livestock are easy to miss between manual barn inspections.",
    solution:
      "Capture periodic vitals and triaxial motion locally on an ESP32/Arduino node and surface unusual shifts early.",
    architecture: [
      ["Temp / PPG / IMU Sensors"],
      ["ESP32 / Arduino Edge Firmware"],
      ["Wireless Gateway & Caretaker Alerts"],
    ],
  }),

  defineProject({
    slug: "galea-x",
    name: "GALEA-X",
    exe: "GALEA-X.exe",
    repo: null,
    repoAccessible: false,
    repoPlaceholder: "Hardware R&D concept (no public repository yet).",
    tagline: "Smart two-wheeler safety helmet concept integrating wear checks and impact sensing.",
    overview:
      "GALEA-X is a smart helmet hardware concept combining optical/proximity strap verification with multi-axis IMU shock detection and low-power BLE companion alerts with false-drop cancellation.",
    category: "embedded-iot",
    status: "CONCEPT",
    statusSummary: "Hardware and embedded safety concept; PCB/firmware repository not yet published.",
    stack: ["ESP32", "Embedded C/C++", "IMU Sensing", "BLE"],
    tags: ["embedded", "robotics"],
    contribution:
      "Designed sensor fusion gating logic distinguishing worn riding impacts from accidental helmet drops.",
    thumbnail: { icon: "helmet", badge: "CONCEPT", tone: "purple" },
    problem:
      "Accident detection systems often misclassify helmet drops as rider crashes and lack wear verification.",
    architecture: [
      ["Strap & Wear Verification", "Multi-Axis IMU"],
      ["Low-Power MCU Impact State Machine"],
      ["BLE Smartphone Alert Trigger"],
    ],
  }),

  // =========================================================================
  // CATEGORY 4: RESEARCH & SIGNAL PROCESSING (Additional)
  // =========================================================================
  defineProject({
    slug: "adwaith-one",
    name: "Adwaith One (track)",
    exe: "AdwaithOne.exe",
    repo: "track",
    repoAccessible: false,
    tagline: "Repository (track) containing rebranded RuView tools; upstream RuView attribution preserved.",
    overview:
      "Adwaith One (track) was flagged during the repository audit because it contains rebranded RuView tools and currently returns 404 on the public GitHub REST API. Upstream RuView attribution is explicitly preserved and the entry is marked NEEDS REVIEW until provenance and cleanup are completed.",
    category: "research-dsp",
    status: "NEEDS REVIEW",
    statusSummary: "Private/unlisted repo containing rebranded RuView tools; marked NEEDS REVIEW for upstream attribution.",
    stack: ["RuView Tools", "Attribution Review"],
    tags: ["dsp", "embedded"],
    contribution:
      "Cataloged track (Adwaith One) during audit and explicitly credited upstream RuView tools pending repository cleanup.",
    attribution: {
      kind: "upstream",
      label: "Upstream Attribution: RuView",
      detail:
        "Contains rebranded RuView tools. Upstream RuView attribution must remain visible and intact; flagged NEEDS REVIEW.",
    },
    reviewReason:
      "Contains rebranded RuView tools and returned 404 on public GitHub API. Requires preserved RuView attribution and visibility review.",
    thumbnail: { icon: "radar", badge: "RUVIEW", tone: "amber" },
    problem: "Ensuring upstream open-source tools (RuView) are cleanly attributed rather than obscured by rebranding.",
    architecture: [["Upstream: RuView Tools"], ["track / Adwaith One"], ["Attribution Review (NEEDS REVIEW)"]],
  }),

  defineProject({
    slug: "anchor",
    name: "ANCHOR",
    exe: "ANCHOR.exe",
    repo: null,
    repoAccessible: false,
    repoPlaceholder: "Research concept stage (no public repository yet).",
    tagline: "Phone-first GNSS spoofing detection and digital location trust concept.",
    overview:
      "ANCHOR is a signal-processing research concept that cross-checks smartphone raw GNSS observables (C/N0, clock drift, satellite geometry) against onboard IMU and barometric telemetry to detect spoofed coordinates without specialized RF receivers.",
    category: "research-dsp",
    status: "CONCEPT",
    statusSummary: "Signal-integrity research concept; Android/Python prototype not yet open-sourced.",
    stack: ["GNSS Observables", "IMU Sensor Fusion", "Signal Processing", "Digital Trust"],
    tags: ["dsp", "security"],
    contribution:
      "Authored the consistency-check signal architecture comparing RF clock behavior with inertial dead-reckoning.",
    thumbnail: { icon: "lock", badge: "GNSS", tone: "purple" },
    problem:
      "Commodity apps blindly trust OS coordinates even when RF GNSS signals diverge from smartphone motion physics.",
    architecture: [
      ["Raw GNSS (C/N0, Clock Drift)", "Phone IMU & Barometer"],
      ["Cross-Domain Consistency Correlator"],
      ["Location Trust Score"],
    ],
  }),

  // =========================================================================
  // CATEGORY 5: SOFTWARE & SAAS
  // =========================================================================
  defineProject({
    slug: "remindsync",
    name: "RemindSync",
    exe: "RemindSync.exe",
    repo: "Reminderr",
    tagline: "Enterprise-style collaborative reminder platform built with Next.js, TypeScript, Tailwind, and Firebase.",
    overview:
      "RemindSync (adwGlitch/Reminderr) is a shared reminder and coordination web app structured with clean Next.js TypeScript components, Tailwind styling, and Firebase synchronization, deployed live on Vercel.",
    category: "software-saas",
    status: "LIVE",
    statusSummary: "Verified public TypeScript repo (adwGlitch/Reminderr) and live Vercel URL.",
    demoUrl: "https://remindsync.vercel.app",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Firebase"],
    tags: ["web"],
    contribution:
      "Built the collaborative reminder workflows, Firebase data layer, and Next.js/Tailwind web application.",
    thumbnail: { icon: "bell", badge: "SAAS", tone: "navy" },
    problem:
      "Coordinating shared deadlines cleanly across browser clients without heavy enterprise overhead.",
    architecture: [
      ["Next.js / TypeScript Client"],
      ["Firebase Sync & Auth"],
      ["Collaborative Reminder Feeds"],
    ],
    facts: [
      { label: "Live URL", value: "https://remindsync.vercel.app" },
      { label: "Repository", value: "adwGlitch/Reminderr (TypeScript)" },
    ],
  }),

  defineProject({
    slug: "smartspend",
    name: "SmartSpend",
    exe: "SmartSpend.exe",
    repo: "finance-app",
    tagline: "Personal finance and expense tracker built with React, Vite, Tailwind CSS, and Firebase.",
    overview:
      "SmartSpend (adwGlitch/finance-app) is a responsive React + Vite personal budgeting web app backed by Firebase persistence and deployed live at finance-app-ochre-rho.vercel.app.",
    category: "software-saas",
    status: "LIVE",
    statusSummary: "Verified public JS repo (adwGlitch/finance-app) and live Vercel URL.",
    demoUrl: "https://finance-app-ochre-rho.vercel.app",
    stack: ["React", "Vite", "Tailwind CSS", "Firebase"],
    tags: ["web"],
    contribution:
      "Implemented responsive React components, expense categorization UI, and Firebase state sync.",
    thumbnail: { icon: "layers", badge: "FIN", tone: "green" },
    problem: "Tracking day-to-day personal income and categorized expenses in a fast client web app.",
    architecture: [["React + Vite UI"], ["Firebase Storage & Auth"], ["Vercel Deployment"]],
    facts: [{ label: "Live URL", value: "https://finance-app-ochre-rho.vercel.app" }],
  }),

  defineProject({
    slug: "convertpro",
    name: "ConvertPro",
    exe: "ConvertPro.exe",
    repo: "convertpro",
    tagline: "Document conversion SaaS prototype combining React, Node.js, pdf-lib, Firebase Auth, and Razorpay.",
    overview:
      "ConvertPro is a full-stack utility SaaS prototype exploring browser/server document workflows using React, Node.js, pdf-lib, Firebase Authentication, and Razorpay checkout integration.",
    category: "software-saas",
    status: "LOCAL ONLY",
    statusSummary: "Verified public JS repository (adwGlitch/convertpro); runs locally in development mode.",
    stack: ["React", "Node.js", "pdf-lib", "Firebase Auth", "Razorpay"],
    tags: ["web"],
    contribution:
      "Built the React conversion interface, pdf-lib manipulation routes, Firebase Auth gating, and Razorpay test integration.",
    thumbnail: { icon: "doc", badge: "PDF", tone: "slate" },
    problem: "Prototyping gated multi-format PDF utilities inside a modern React + Node SaaS architecture.",
    architecture: [["React Upload UI"], ["Node.js + pdf-lib", "Firebase Auth + Razorpay"]],
  }),

  defineProject({
    slug: "educircuit",
    name: "CIRCUITRON (EduCircuit)",
    exe: "CIRCUITRON.exe",
    repo: "EduCircuit",
    tagline: "Vue 3 + Vite interactive electronics learning web application linked with CIRCUITRON / IEDC CEK.",
    overview:
      "EduCircuit (adwGlitch/EduCircuit) is an educational electronics interface (circuitron-app) built in Vue 3 and Vite alongside campus CIRCUITRON / IEDC CEK workshops.",
    category: "software-saas",
    status: "IN DEVELOPMENT",
    statusSummary: "Verified public Vue 3 repository (adwGlitch/EduCircuit) under active iteration.",
    stack: ["Vue 3", "Vite", "JavaScript"],
    tags: ["embedded", "web"],
    contribution: "Developed Vue 3 interactive modules for student electronics learning sessions.",
    attribution: {
      kind: "event",
      label: "CIRCUITRON · IEDC CEK",
      detail: "Educational companion web app developed alongside CIRCUITRON / IEDC College of Engineering Kidangoor activities.",
    },
    thumbnail: { icon: "chip", badge: "VUE", tone: "teal" },
    problem: "Giving beginner ECE/college learners an interactive sandbox alongside hands-on workshops.",
    architecture: [["Vue 3 + Vite UI"], ["Circuit Learning Modules"]],
  }),

  defineProject({
    slug: "iedc-backend",
    name: "IEDC Website Backend",
    exe: "IEDC_Backend.exe",
    repo: "backend",
    tagline: "Express.js REST backend with Firebase Admin SDK, JWT sessions, and bcryptjs for IEDC CEK.",
    overview:
      "Server-side REST API built for the campus IEDC web platform using Node.js, Express, Firebase Admin SDK, JSON Web Tokens (JWT), and bcryptjs credential hashing.",
    category: "software-saas",
    status: "LOCAL ONLY",
    statusSummary: "Verified public JS repo (adwGlitch/backend); API server runs in backend environment.",
    stack: ["Node.js", "Express", "Firebase Admin", "JWT", "bcryptjs"],
    tags: ["web", "security"],
    contribution: "Architected REST endpoints, JWT authentication middleware, and Firebase Admin persistence.",
    attribution: {
      kind: "team",
      label: "IEDC College of Engineering Kidangoor",
      detail: "Backend service built for IEDC College of Engineering Kidangoor portal workflows.",
    },
    thumbnail: { icon: "terminal", badge: "API", tone: "navy" },
    problem: "Providing authenticated API routes for campus innovation events and member records.",
    architecture: [["Express REST API"], ["JWT + bcryptjs Middleware"], ["Firebase Admin SDK"]],
  }),

  defineProject({
    slug: "secure-login-system",
    name: "Secure Login System",
    exe: "SecureLogin.exe",
    repo: "secure-login-system",
    tagline: "Node.js + Express + MongoDB + bcrypt authentication system with input validation and session security.",
    overview:
      "A hardened Node.js authentication backend utilizing Express, MongoDB, bcrypt salted password hashing, session validation, and defensive guards against common web injection vectors.",
    category: "software-saas",
    status: "LOCAL ONLY",
    statusSummary: "Verified public JS repository (adwGlitch/secure-login-system).",
    stack: ["Node.js", "Express", "MongoDB", "bcrypt", "Web Security"],
    tags: ["security", "web"],
    contribution: "Built salted bcrypt hashing, session management routes, and server-side validation rules.",
    thumbnail: { icon: "lock", badge: "AUTH", tone: "navy" },
    problem: "Implementing foundational authentication security without plaintext credentials or unvalidated inputs.",
    architecture: [["Client Auth Form"], ["Express Input Validator + bcrypt"], ["MongoDB Session Store"]],
  }),

  defineProject({
    slug: "vulnerability-scanner",
    name: "Vulnerability Scanner",
    exe: "VulnScanner.exe",
    repo: "vulnerability-scanner",
    tagline: "Security utility identifying open TCP ports, service banners, and summary assessment reports.",
    overview:
      "Security learning tool designed to scan authorized local/lab hosts for open ports, perform lightweight service banner grabbing, and format basic security report findings.",
    category: "software-saas",
    status: "LOCAL ONLY",
    statusSummary: "Verified public repo (adwGlitch/vulnerability-scanner); local security tooling.",
    stack: ["JavaScript", "Python", "Port Scanning", "Banner Grabbing"],
    tags: ["security"],
    contribution: "Implemented port probing routines, service identification helpers, and report output.",
    thumbnail: { icon: "shield", badge: "SEC", tone: "slate" },
    problem: "Practicing fundamental network surface enumeration and defensive banner auditing.",
    architecture: [["Target Host (Authorized Lab)"], ["Port Probe + Banner Grab"], ["Assessment Report"]],
  }),

  defineProject({
    slug: "password-strength-analyzer",
    name: "Password Strength Analyzer",
    exe: "PasswordAnalyzer.exe",
    repo: "password-strength-analyzer",
    tagline: "Client-side web analyzer evaluating entropy, character diversity, common patterns, and suggestions.",
    overview:
      "Browser-based security utility scoring password length, entropy, character diversity, and predictable keyboard patterns while suggesting actionable hardening improvements locally without transmitting inputs.",
    category: "software-saas",
    status: "LOCAL ONLY",
    statusSummary: "Verified public JS repo (adwGlitch/password-strength-analyzer); static client tool.",
    stack: ["JavaScript", "HTML", "CSS", "Entropy Scoring"],
    tags: ["security", "web"],
    contribution: "Authored entropy checks, pattern rules, and real-time browser feedback UI.",
    thumbnail: { icon: "lock", badge: "PASS", tone: "teal" },
    problem: "Helping users understand entropy weaknesses over naive length-only password rules.",
    architecture: [["Client Input Box"], ["Local Entropy & Pattern Analyzer"], ["Actionable Hardening Tips"]],
  }),

  defineProject({
    slug: "reminder-medtimer",
    name: "Reminder (MedTimer)",
    exe: "Reminder_MedTimer.exe",
    repo: "Reminder",
    repoAccessible: false,
    tagline: "Repository identifying internally as MedTimer; flagged NEEDS REVIEW for upstream attribution review.",
    overview:
      "Recorded in the repository audit under @adwGlitch/Reminder. Internally identifies itself as MedTimer and currently returns 404 from the public GitHub REST API. Marked NEEDS REVIEW pending upstream attribution verification.",
    category: "software-saas",
    status: "NEEDS REVIEW",
    statusSummary: "Identifies internally as MedTimer; requires upstream attribution review and public API verification.",
    stack: ["Upstream Attribution Review"],
    tags: ["web"],
    contribution:
      "Cataloged Reminder (MedTimer) transparently during repository audit for upstream provenance review.",
    attribution: {
      kind: "upstream",
      label: "Upstream Attribution Review: MedTimer",
      detail: "Identifies itself as MedTimer and must undergo upstream attribution review before public showcase.",
    },
    reviewReason:
      "Reminder identifies internally as MedTimer and returned 404 on public GitHub API; awaiting upstream attribution review.",
    thumbnail: { icon: "bell", badge: "REVIEW", tone: "amber" },
    problem: "Ensuring upstream MedTimer provenance is properly reviewed and credited prior to publication.",
    architecture: [["Audit Entry: Reminder (MedTimer)"], ["Upstream Provenance Review (NEEDS REVIEW)"]],
  }),

  // =========================================================================
  // CATEGORY 6: COLLABORATIONS & EVENTS
  // =========================================================================
  defineProject({
    slug: "electraquest",
    name: "ElectraQuest 2026",
    exe: "ElectraQuest.exe",
    repo: "Electra",
    tagline: "Real-time anti-cheat event quiz platform built for IEEE IAS Student Branch CE Kidangoor.",
    overview:
      "ElectraQuest 2026 (adwGlitch/Electra) is an event competition platform built with React and Firebase Firestore featuring timed quiz progression and anti-cheat safeguards for IEEE IAS Student Branch, College of Engineering Kidangoor.",
    category: "collaborations-events",
    status: "LIVE",
    statusSummary: "Verified public repo (adwGlitch/Electra) and live Vercel URL for IEEE IAS SB CEK.",
    demoUrl: "https://electra-sigma.vercel.app",
    stack: ["React", "JavaScript", "Firebase Firestore", "Anti-Cheat Safeguards"],
    tags: ["events", "web"],
    contribution:
      "Built the React quiz interface, Firebase Firestore real-time state sync, and tab/focus anti-cheat event listeners.",
    attribution: {
      kind: "event",
      label: "IEEE IAS SB CE Kidangoor",
      detail: "Built for the ElectraQuest competition organized by IEEE Industry Applications Society Student Branch, CE Kidangoor.",
    },
    thumbnail: { icon: "about", badge: "IEEE", tone: "navy" },
    problem:
      "Conducting fair, synchronized technical quizzes at campus scale with minimal administrative friction.",
    architecture: [
      ["Participant React UI + Focus Checks"],
      ["Firebase Firestore Real-Time State"],
      ["Live Event Organizer View"],
    ],
    facts: [
      { label: "Live URL", value: "https://electra-sigma.vercel.app" },
      { label: "Chapter", value: "IEEE IAS SB CE Kidangoor" },
    ],
  }),

  defineProject({
    slug: "evathone",
    name: "EVATHONE",
    exe: "EVATHONE.exe",
    repo: "register_web",
    tagline: "Reverse Engineering Robotics Hackathon portal built for IEEE RAS · College of Engineering Kidangoor.",
    overview:
      "EVATHONE (adwGlitch/register_web) is the official event website and registration web application for the Reverse Engineering Robotics Hackathon organized by IEEE Robotics and Automation Society (RAS) at College of Engineering Kidangoor.",
    category: "collaborations-events",
    status: "LOCAL ONLY",
    statusSummary: "Verified public JavaScript repository (adwGlitch/register_web) for IEEE RAS CEK.",
    stack: ["JavaScript", "Web Frontend", "Event Portal"],
    tags: ["events", "robotics", "web"],
    contribution:
      "Developed the hackathon event portal, track details, and participant registration interface for IEEE RAS CEK.",
    attribution: {
      kind: "event",
      label: "IEEE RAS · CE Kidangoor",
      detail: "Created for the EVATHONE Reverse Engineering Robotics Hackathon hosted by IEEE RAS CEK.",
    },
    thumbnail: { icon: "helmet", badge: "RAS", tone: "green" },
    problem: "Providing an informative, thematic event registration hub for an interdisciplinary robotics hackathon.",
    architecture: [["EVATHONE Event Portal"], ["Participant Registration Workflow"]],
  }),

  defineProject({
    slug: "exult-quiz",
    name: "EXULT 2.0 – Smartphone Maniacs",
    exe: "EXULT_2.0.exe",
    repo: "Quiz",
    tagline: "IEDC CEK EXULT 2.0 quiz event repository (currently README & .gitignore stub — NEEDS REVIEW).",
    overview:
      "EXULT 2.0 – Smartphone Maniacs (adwGlitch/Quiz) is associated with an IEDC College of Engineering Kidangoor competition event. Inspection shows the public GitHub repository currently holds only README.md and .gitignore, so it is accurately flagged NEEDS REVIEW.",
    category: "collaborations-events",
    status: "NEEDS REVIEW",
    statusSummary: "Public repo contains only README.md and .gitignore; source code not yet pushed.",
    stack: ["IEDC Event"],
    tags: ["events"],
    contribution: "Initialized the public event repository README for EXULT 2.0 under IEDC CEK.",
    attribution: {
      kind: "event",
      label: "IEDC CEK Event Context",
      detail: "Associated with EXULT 2.0 – Smartphone Maniacs by IEDC College of Engineering Kidangoor.",
    },
    reviewReason: "Public repo currently contains only README.md and .gitignore without quiz application source code.",
    thumbnail: { icon: "doc", badge: "REVIEW", tone: "amber" },
    problem: "Documenting and hosting the EXULT 2.0 – Smartphone Maniacs event build cleanly in version control.",
    architecture: [["GitHub Repo: adwGlitch/Quiz"], ["README.md + .gitignore only"], ["Awaiting Source Push"]],
  }),

  defineProject({
    slug: "future-pe-01",
    name: "Future Interns PE-01: Reminderr Copy",
    exe: "FUTURE_PE_01.exe",
    repo: "FUTURE_PE_01",
    tagline: "Future Interns Prompt Engineering deliverable #1 — structured website copy for Reminderr.",
    overview:
      "Grouped Future Interns internship deliverable focusing on systematic prompt design and web copywriting structured around Reminderr product messaging and user clarity.",
    category: "collaborations-events",
    status: "ARCHIVED",
    statusSummary: "Completed Future Interns Prompt Engineering deliverable #1 (adwGlitch/FUTURE_PE_01).",
    stack: ["Prompt Engineering", "Copywriting", "Markdown"],
    tags: ["events", "ai-ml"],
    contribution: "Authored structured prompt templates and web copy outputs for the Future Interns task.",
    attribution: {
      kind: "internship",
      label: "Future Interns Deliverable (PE-01)",
      detail: "Completed as Task 01 of the Future Interns Prompt Engineering internship track.",
    },
    thumbnail: { icon: "doc", badge: "PE-01", tone: "slate" },
    problem: "Producing consistent SaaS web copy through repeatable prompt-engineering constraints.",
    architecture: [["Prompt Brief"], ["Structured Copy Output (Reminderr)"]],
  }),

  defineProject({
    slug: "future-pe-02",
    name: "Future Interns PE-02: UGC Ad Pack",
    exe: "FUTURE_PE_02.exe",
    repo: "FUTURE_PE_02",
    tagline: "Future Interns Prompt Engineering deliverable #2 — UGC ad scripts and campaign variations.",
    overview:
      "Second internship deliverable under Future Interns exploring modular prompt chaining for User-Generated Content (UGC) advertisement scripts, hooks, and variant testing.",
    category: "collaborations-events",
    status: "ARCHIVED",
    statusSummary: "Completed Future Interns Prompt Engineering deliverable #2 (adwGlitch/FUTURE_PE_02).",
    stack: ["Prompt Engineering", "Content Strategy", "Markdown"],
    tags: ["events", "ai-ml"],
    contribution: "Designed multi-angle prompt workflows for ad scripting deliverables.",
    attribution: {
      kind: "internship",
      label: "Future Interns Deliverable (PE-02)",
      detail: "Completed as Task 02 of the Future Interns Prompt Engineering internship track.",
    },
    thumbnail: { icon: "doc", badge: "PE-02", tone: "slate" },
    problem: "Generating repeatable campaign angles cleanly with constrained LLM personas.",
    architecture: [["Persona & Hook Constraints"], ["Generated UGC Campaign Assets"]],
  }),

  defineProject({
    slug: "future-pe-03",
    name: "Future Interns PE-03: AI SEO Cluster",
    exe: "FUTURE_PE_03.exe",
    repo: "FUTURE_PE_03",
    tagline: "Future Interns Prompt Engineering deliverable #3 — AI-assisted topic-cluster content architecture.",
    overview:
      "Third internship deliverable under Future Interns constructing structured technical and product SEO pillar-cluster outlines through parameterized prompting.",
    category: "collaborations-events",
    status: "ARCHIVED",
    statusSummary: "Completed Future Interns Prompt Engineering deliverable #3 (adwGlitch/FUTURE_PE_03).",
    stack: ["Prompt Engineering", "Content Architecture", "Markdown"],
    tags: ["events", "ai-ml"],
    contribution: "Built prompt templates and structured topical outlines for Future Interns Task 03.",
    attribution: {
      kind: "internship",
      label: "Future Interns Deliverable (PE-03)",
      detail: "Completed as Task 03 of the Future Interns Prompt Engineering internship track.",
    },
    thumbnail: { icon: "doc", badge: "PE-03", tone: "slate" },
    problem: "Organizing interconnected content hubs reliably from structured keyword prompts.",
    architecture: [["Topical Pillar Input"], ["Structured Blog Cluster Matrix"]],
  }),

  // =========================================================================
  // CATEGORY 7: GAMES & CREATIVE EXPERIMENTS
  // =========================================================================
  defineProject({
    slug: "rise-of-the-repborn",
    name: "Rise of the Repborn",
    exe: "Repborn_RPG.exe",
    repo: "Pushup_Game",
    tagline: "MediaPipe push-up-controlled dark fantasy RPG (hosted under the Pushup_Game repository).",
    overview:
      "Despite its casual repository slug (Pushup_Game), the actual application inside is Rise of the Repborn — a React + Vite dark fantasy RPG where webcam pose tracking via MediaPipe translates real push-up reps into in-game combat stamina and attacks.",
    category: "games-creative",
    status: "PROTOTYPE",
    statusSummary: "Verified public repo (adwGlitch/Pushup_Game) running client-side React, Vite, and MediaPipe.",
    stack: ["React", "Vite", "MediaPipe", "HTML5", "Computer Vision"],
    tags: ["games", "ai-ml"],
    contribution:
      "Integrated webcam MediaPipe pose rep counting with the React RPG state loop and fantasy UI.",
    note: "Repository slug is Pushup_Game, while the application identity itself is Rise of the Repborn (dark fantasy fitness RPG).",
    thumbnail: { icon: "game", badge: "RPG", tone: "purple" },
    problem: "Turning solitary body-weight reps into an engaging responsive game mechanic via browser computer vision.",
    architecture: [
      ["Webcam Video Frame"],
      ["MediaPipe Pose Rep Detector"],
      ["React + Vite Dark Fantasy Combat Engine"],
    ],
  }),

  defineProject({
    slug: "realm-of-eldoria",
    name: "Realm of Eldoria",
    exe: "Eldoria.exe",
    repo: "game.o",
    tagline: "Vanilla HTML5 Canvas + Web Audio API 2D fantasy platformer experiment (game.o).",
    overview:
      "Realm of Eldoria (adwGlitch/game.o) is a zero-framework 2D platformer written in vanilla JavaScript, HTML5 Canvas rendering, and procedural Web Audio API sound synthesis.",
    category: "games-creative",
    status: "PROTOTYPE",
    statusSummary: "Verified public JavaScript game prototype (adwGlitch/game.o).",
    stack: ["JavaScript", "HTML5 Canvas", "Web Audio API"],
    tags: ["games"],
    contribution: "Authored the 2D physics loop, tile collision logic, sprite drawing, and Web Audio sound effects.",
    thumbnail: { icon: "game", badge: "2D", tone: "green" },
    problem: "Exploring pure Canvas game loops and zero-asset Web Audio synthesis.",
    architecture: [["Input Loop"], ["2D Tile Physics + Canvas 2D"], ["Web Audio API Synth"]],
  }),

  defineProject({
    slug: "ayurveda-serenity",
    name: "Ayurveda Serenity",
    exe: "AyurvedaUI.exe",
    repo: "ayurveda",
    tagline: "Static HTML/CSS aesthetic wellness web interface exploration (ayurveda).",
    overview:
      "A visual typography and editorial layout experiment built in clean semantic HTML and CSS centered around wellness routines.",
    category: "games-creative",
    status: "EXPERIMENTAL",
    statusSummary: "Verified public HTML/CSS visual prototype (adwGlitch/ayurveda).",
    stack: ["HTML", "CSS", "Editorial UI"],
    tags: ["web"],
    contribution: "Designed static HTML structure and responsive CSS styling.",
    thumbnail: { icon: "leaf", badge: "UI", tone: "green" },
    problem: "Practicing typographic hierarchy and calm editorial styling with zero frameworks.",
    architecture: [["Semantic HTML"], ["Responsive CSS Theme"]],
  }),

  defineProject({
    slug: "adwglitch-profile",
    name: "@adwGlitch Profile Dashboard",
    exe: "ProfileREADME.exe",
    repo: "adwGlitch",
    tagline: "Custom GitHub profile README OS dashboard presenting engineering focus areas.",
    overview:
      "Profile repository (adwGlitch/adwGlitch) configuring the interactive GitHub profile Markdown dashboard shown at github.com/adwGlitch.",
    category: "games-creative",
    status: "EXPERIMENTAL",
    statusSummary: "Verified public GitHub profile repository (adwGlitch/adwGlitch).",
    stack: ["Markdown", "GitHub Profile"],
    tags: ["web"],
    contribution: "Authored profile branding and engineering focus cards for @adwGlitch.",
    thumbnail: { icon: "about", badge: "README", tone: "navy" },
    problem: "Presenting an engineering overview directly at github.com/adwGlitch.",
    architecture: [["README.md Profile Manifest"], ["GitHub Profile Surface"]],
  }),

  defineProject({
    slug: "nightline",
    name: "nightline",
    exe: "Nightline.exe",
    repo: "nightline",
    tagline: "Minimal repository containing README and media asset only; flagged NEEDS REVIEW.",
    overview:
      "Public repository adwGlitch/nightline currently holds only minimal README and asset files without functional code. Marked NEEDS REVIEW until software implementation is added.",
    category: "games-creative",
    status: "NEEDS REVIEW",
    statusSummary: "Verified public repo (adwGlitch/nightline) with minimal files; source implementation missing.",
    stack: ["Experimental"],
    tags: ["web"],
    contribution: "Initialized placeholder repository.",
    reviewReason: "Public repo contains minimal README/image files without executable code yet.",
    thumbnail: { icon: "folder", badge: "REVIEW", tone: "amber" },
    problem: "Placeholder repository awaiting completed source implementation.",
    architecture: [["GitHub Repo: adwGlitch/nightline"], ["Minimal README / Assets (NEEDS REVIEW)"]],
  }),

  defineProject({
    slug: "tinker",
    name: "tinker",
    exe: "Tinker.exe",
    repo: "tinker",
    repoAccessible: false,
    tagline: "Cataloged experimental repository (tinker), awaiting public GitHub visibility.",
    overview:
      "Included in the audit catalog under @adwGlitch/tinker. Public GitHub REST check returned 404, so technical claims are withheld and status is NEEDS REVIEW.",
    category: "games-creative",
    status: "NEEDS REVIEW",
    statusSummary: "Private or unlisted repository (404 on public API).",
    stack: ["Experimental"],
    tags: ["web"],
    contribution: "Logged from audit list; awaiting public confirmation.",
    reviewReason: "adwGlitch/tinker returned 404 on public GitHub API; awaiting visibility verification.",
    thumbnail: { icon: "folder", badge: "REVIEW", tone: "amber" },
    problem: "Pending public verification of project contents.",
    architecture: [["Audit Entry: tinker"], ["Public API Check: 404"], ["Status: NEEDS REVIEW"]],
  }),

  // =========================================================================
  // CATEGORY 8: LEARNING ARCHIVE
  // =========================================================================
  defineProject({
    slug: "location-mapping",
    name: "Location Mapping Utility",
    exe: "LocationMap.exe",
    repo: "Location-mapping",
    tagline: "HTML/Leaflet map utility for coordinate pinpointing and reverse geographic inspection.",
    overview:
      "Browser mapping sandbox (adwGlitch/Location-mapping) built with HTML and interactive Leaflet map primitives for coordinate inspection.",
    category: "learning-archive",
    status: "ARCHIVED",
    statusSummary: "Verified public HTML repository (adwGlitch/Location-mapping).",
    stack: ["HTML", "JavaScript", "Leaflet"],
    tags: ["web"],
    contribution: "Built interactive coordinate plotting in HTML/Leaflet before FlowRoute.",
    thumbnail: { icon: "radar", badge: "MAP", tone: "teal" },
    problem: "Learning browser geospatial coordinate rendering prior to FlowRoute.",
    architecture: [["HTML + Leaflet Map"], ["Coordinate Pin View"]],
  }),

  defineProject({
    slug: "democalc2",
    name: "DemoCalc2",
    exe: "DemoCalc2.exe",
    repo: "democalc2",
    tagline: "Early foundational HTML/CSS/JS calculator application.",
    overview:
      "Foundational web programming exercise (adwGlitch/democalc2) implementing arithmetic expression evaluation in HTML and JavaScript.",
    category: "learning-archive",
    status: "ARCHIVED",
    statusSummary: "Verified public HTML repository (adwGlitch/democalc2); learning archive.",
    stack: ["HTML", "CSS", "JavaScript"],
    tags: ["web"],
    contribution: "Implemented basic calculator UI and arithmetic handlers as an early web exercise.",
    thumbnail: { icon: "terminal", badge: "CALC", tone: "slate" },
    problem: "Practicing DOM event listeners and state handling in vanilla web code.",
    architecture: [["HTML Keypad Grid"], ["JavaScript Evaluator"]],
  }),

  defineProject({
    slug: "port",
    name: "port",
    exe: "Port_Archive.exe",
    repo: "port",
    repoAccessible: false,
    tagline: "Audit entry (port), currently private or unlisted on GitHub — NEEDS REVIEW.",
    overview:
      "Identified during the repository audit (@adwGlitch/port); returned 404 from public GitHub API, so no unverified details are asserted.",
    category: "learning-archive",
    status: "NEEDS REVIEW",
    statusSummary: "Private or unlisted repository (404 on public API).",
    stack: ["Archive"],
    tags: ["web"],
    contribution: "Logged from repository audit; awaiting public verification.",
    reviewReason: "adwGlitch/port returned 404 on public GitHub API; awaiting visibility verification.",
    thumbnail: { icon: "folder", badge: "REVIEW", tone: "amber" },
    problem: "Pending public verification of source repository.",
    architecture: [["Audit Entry: port"], ["Public API Check: 404"], ["Status: NEEDS REVIEW"]],
  }),

  defineProject({
    slug: "birthday",
    name: "birthday",
    exe: "Birthday.exe",
    repo: "birthday",
    repoAccessible: false,
    tagline: "Audit entry (birthday), currently private or unlisted on GitHub — NEEDS REVIEW.",
    overview:
      "Identified during the repository audit (@adwGlitch/birthday); returned 404 from public GitHub API, so no unverified details are asserted.",
    category: "learning-archive",
    status: "NEEDS REVIEW",
    statusSummary: "Private or unlisted repository (404 on public API).",
    stack: ["Archive"],
    tags: ["web"],
    contribution: "Logged from repository audit; awaiting public verification.",
    reviewReason: "adwGlitch/birthday returned 404 on public GitHub API; awaiting visibility verification.",
    thumbnail: { icon: "folder", badge: "REVIEW", tone: "amber" },
    problem: "Pending public verification of source repository.",
    architecture: [["Audit Entry: birthday"], ["Public API Check: 404"], ["Status: NEEDS REVIEW"]],
  }),

  // =========================================================================
  // EMPTY REPOSITORIES (Hidden from default Project Explorer view)
  // =========================================================================
  defineProject({
    slug: "codexxx",
    name: "codexxx",
    exe: "codexxx.exe",
    repo: "codexxx",
    isEmptyRepo: true,
    tagline: "Empty placeholder repository on @adwGlitch (hidden from default view).",
    overview:
      "Empty 0 KB repository in @adwGlitch/codexxx. Hidden by default in PROJECTS.exe and marked NEEDS REVIEW.",
    category: "learning-archive",
    status: "NEEDS REVIEW",
    statusSummary: "Empty public GitHub repository (adwGlitch/codexxx); hidden from default explorer view.",
    stack: ["Empty Repository"],
    tags: [],
    contribution: "Empty repository initialization only.",
    reviewReason: "Empty GitHub repository (0 KB / no files); hidden from default showcase.",
    thumbnail: { icon: "folder", badge: "EMPTY", tone: "slate" },
    problem: "Placeholder repository with no committed implementation.",
    architecture: [["Empty Repository (Hidden by Default)"]],
  }),

  defineProject({
    slug: "morse-api",
    name: "morse-api",
    exe: "morse_api.exe",
    repo: "morse-api",
    isEmptyRepo: true,
    tagline: "Empty Morse code converter repository on @adwGlitch (hidden from default view).",
    overview:
      "Repository @adwGlitch/morse-api currently contains an empty tree with description 'morse code converter'. Hidden from default PROJECTS.exe view and flagged NEEDS REVIEW.",
    category: "learning-archive",
    status: "NEEDS REVIEW",
    statusSummary: "Empty public GitHub repository (adwGlitch/morse-api); hidden from default explorer view.",
    stack: ["Empty Repository"],
    tags: [],
    contribution: "Empty repository initialization only.",
    reviewReason: "Empty GitHub repository without committed files; hidden from default showcase.",
    thumbnail: { icon: "folder", badge: "EMPTY", tone: "slate" },
    problem: "Placeholder repository awaiting initial Morse code converter implementation.",
    architecture: [["Empty Repository (Hidden by Default)"]],
  }),
];

/** Default visible catalog (excludes empty repositories). */
export const visibleProjects: Project[] = projects.filter((p) => !p.isEmptyRepo);

/** Top 8 prioritized Featured Builds. */
export const featuredProjects: Project[] = visibleProjects
  .filter((p) => p.featured)
  .sort((a, b) => (a.featuredRank ?? 99) - (b.featuredRank ?? 99));

export const folderById = (id: ExplorerFolderId): ProjectFolderMeta | undefined =>
  PROJECT_FOLDERS.find((f) => f.id === id);

export const projectsInFolder = (
  folderId: ExplorerFolderId,
  includeEmpty = false,
): Project[] => {
  const pool = includeEmpty ? projects : visibleProjects;
  if (folderId === "featured") {
    return pool
      .filter((p) => p.featured)
      .sort((a, b) => (a.featuredRank ?? 99) - (b.featuredRank ?? 99));
  }
  return pool.filter((p) => p.category === folderId);
};

export const projectBySlug = (slug: string): Project | undefined =>
  projects.find((p) => p.slug === slug);

export const projectByRepo = (repo: string): Project | undefined =>
  projects.find((p) => p.repo?.toLowerCase() === repo.toLowerCase());
