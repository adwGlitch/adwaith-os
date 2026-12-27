import type { VfsNode } from "./store";

const DOCS_ROOT = "dir-documents";
const UPDATED = "2026-12-27";

interface SeedFolder {
  id: string;
  name: string;
  parentId: string;
}

interface SeedFile {
  id: string;
  name: string;
  parentId: string;
  content: string;
}

export const WORKSPACE_FOLDERS: SeedFolder[] = [
  { id: "ws-dir-01", name: "01_Profile", parentId: DOCS_ROOT },
  { id: "ws-dir-02", name: "02_Education", parentId: DOCS_ROOT },
  { id: "ws-dir-03", name: "03_Projects", parentId: DOCS_ROOT },
  { id: "ws-dir-03-agriguard", name: "AgriGuard", parentId: "ws-dir-03" },
  { id: "ws-dir-03-vegapilot", name: "VEGAPILOT", parentId: "ws-dir-03" },
  { id: "ws-dir-03-galeax", name: "GALEA-X", parentId: "ws-dir-03" },
  { id: "ws-dir-03-research", name: "Research_Projects", parentId: "ws-dir-03" },
  { id: "ws-dir-03-other", name: "Other_Projects", parentId: "ws-dir-03" },
  { id: "ws-dir-04", name: "04_Technical_Skills", parentId: DOCS_ROOT },
  { id: "ws-dir-05", name: "05_Achievements", parentId: DOCS_ROOT },
  { id: "ws-dir-06", name: "06_Leadership_and_Activities", parentId: DOCS_ROOT },
  { id: "ws-dir-07", name: "07_Research", parentId: DOCS_ROOT },
  { id: "ws-dir-08", name: "08_Career", parentId: DOCS_ROOT },
  { id: "ws-dir-09", name: "09_ADWAITH_OS", parentId: DOCS_ROOT },
  { id: "ws-dir-10", name: "10_Resources", parentId: DOCS_ROOT },
];

export const WORKSPACE_FILES: SeedFile[] = [
  // 01_Profile
  {
    id: "ws-f-01-about",
    name: "About_Me.md",
    parentId: "ws-dir-01",
    content: `# About Me — Adwaith Krishna S

I am **Adwaith Krishna S**, a B.Tech **Electronics and Communication Engineering** student at **College of Engineering Kidangoor** (third-year / S5 as last reported).

## Who I Am
- Student engineer working across hardware, embedded firmware, AI/ML, signal processing, and full-stack software.
- Active contributor in **VAZA**, **IEEE Student Branch CE Kidangoor**, and **IEDC CE Kidangoor**.
- Creator of **ADWAITH.OS**, an interactive browser-based personal operating system and portfolio.

## Links
- GitHub: https://github.com/adwGlitch
- Product Repo: https://github.com/adwGlitch/adwaith-os

*Last updated: ${UPDATED}*`,
  },
  {
    id: "ws-f-01-prof",
    name: "Professional_Profile.md",
    parentId: "ws-dir-01",
    content: `# Professional Profile

## Summary
Electronics and Communication Engineering student building intelligent systems at the intersection of **sensing hardware**, **applied AI/ML**, and **usable software interfaces**.

## Core Focus Areas
- Embedded Systems & IoT (ESP32, ESP32-S3, Arduino, sensor fusion)
- Artificial Intelligence, Machine Learning & Computer Vision
- Robotics, UAV Firmware & Autonomous Systems
- Digital Signal Processing (DSP) & VLSI Fundamentals
- Full-Stack Web Applications (Next.js, React, TypeScript)

## Current Leadership
- **IEDC IPR & Research Lead** — IEDC College of Engineering Kidangoor
- **IEEE IAS Vice Chair** — IEEE Student Branch, College of Engineering Kidangoor

*Last updated: ${UPDATED}*`,
  },
  {
    id: "ws-f-01-goals",
    name: "Career_Goals.md",
    parentId: "ws-dir-01",
    content: `# Career Goals

## Long-Term Ambition
- Work at **NVIDIA** on intelligent systems spanning embedded/edge AI, robotics, computer vision, or hardware-software co-design.
- *(Note: This is a long-term career aspiration, not an existing employment relationship.)*

## Near-Term Objectives
- Strengthen C/C++ firmware engineering, RTOS fundamentals, and edge-AI deployment.
- Deepen PyTorch, computer vision, and computational modeling foundations.
- Continue shipping verified, well-documented hardware and software builds.

*Last updated: ${UPDATED}*`,
  },
  {
    id: "ws-f-01-interests",
    name: "Technical_Interests.md",
    parentId: "ws-dir-01",
    content: `# Technical Interests

- **AI & Machine Learning:** Applied ML, computer vision, multimodal pipelines, TinyML.
- **Embedded Systems & IoT:** Microcontrollers, wearable health telemetry, sensor interfacing.
- **Robotics & Autonomous Systems:** Flight controllers, attitude estimation, autonomous navigation.
- **Electronics & Communication:** Analog/digital circuits, RF/radar concepts, VLSI/HDL.
- **Digital Signal Processing:** Filtering, spectral analysis, bioelectric & radar signal modeling.
- **Software Engineering:** TypeScript, React, Next.js, local-first desktop UI systems.

*Last updated: ${UPDATED}*`,
  },

  // 02_Education
  {
    id: "ws-f-02-bg",
    name: "Academic_Background.md",
    parentId: "ws-dir-02",
    content: `# Academic Background

- **Program:** B.Tech in Electronics and Communication Engineering (ECE)
- **Institution:** College of Engineering Kidangoor
- **Academic Context:** Third-year undergraduate (S5 as last reported)
- **Status:** Ongoing

## Core Coursework Themes
- Analog & Digital Electronics
- Signals, Systems & Digital Signal Processing
- Microcontrollers, Embedded Systems & VLSI
- Communication Engineering & Control Systems

*Specific semester dates and grades are intentionally omitted unless verified.*

*Last updated: ${UPDATED}*`,
  },
  {
    id: "ws-f-02-curr",
    name: "Current_Learning.md",
    parentId: "ws-dir-02",
    content: `# Current Learning

- **Edge AI / TinyML:** Deploying lightweight inference models onto resource-constrained microcontrollers (ESP32 family).
- **C99 Firmware & Simulation:** Modular hardware-abstraction layers (HAL), attitude estimation, and deterministic simulation harnesses (applied in VEGAPILOT).
- **Computer Vision & DSP:** Feature extraction, lip-reading pipelines, and radar signal analysis.
- **VLSI & Digital Design:** HDL workflows and FPGA fundamentals.

*Last updated: ${UPDATED}*`,
  },
  {
    id: "ws-f-02-road",
    name: "Learning_Roadmap.md",
    parentId: "ws-dir-02",
    content: `# Learning Roadmap

1. **Embedded & Firmware:** Deepen C/C++, STM32/ESP32-S3, RTOS scheduling, and SPI/I2C/UART debugging.
2. **AI & Systems:** Master PyTorch, ONNX/TensorRT optimization, and edge inference profiling.
3. **Robotics & Control:** PID/state estimation (EKF/complementary filters), MAVLink, and hardware-in-the-loop (HIL) testing.
4. **Software Craft:** Maintain strong TypeScript architecture, automated testing (Vitest/Playwright), and clean documentation.

*Last updated: ${UPDATED}*`,
  },
  {
    id: "ws-f-02-cert",
    name: "Certifications_and_Training.md",
    parentId: "ws-dir-02",
    content: `# Certifications and Training

*Source: LinkedIn profile activity supplied by the user.*  
*Formal certifications, completed courses, and hands-on bootcamps/workshops are listed separately below. Missing certificate IDs, URLs, or exact dates are marked \`Not provided — verification pending\`.*

## Formal Certification
- **Certified Cybersecurity Educator Professional (CCEP)** — Red Team Leaders  
  - Focus: Cybersecurity fundamentals, threat awareness, secure practices, and cybersecurity education.  
  - Issue Date / Credential ID / URL: Not provided — verification pending.

## Completed Courses & Training Programs
- **Introduction to Modern AI** — Cisco Networking Academy *(course completion, not a formal certification)*  
  - Issue Date / Credential ID / URL: Not provided — verification pending.
- **Apply AI: Analyze Customer Reviews** — Cisco Networking Academy *(course completion, not a formal certification)*  
  - Issue Date / Credential ID / URL: Not provided — verification pending.
- **Faculty Development Program: Future-Ready Teaching Practices** — Centre for Continuing Education (CCE), IIT Mandi  
  - Focus: Modern learning methodologies, technology-enabled education, and skill-based learning.  
  - Issue Date / Credential ID / URL: Not provided — verification pending.

## Bootcamps & Technical Workshops
- **7-Day Online Embedded Systems Bootcamp** — Fawstech Innovations Pvt. Ltd.  
  - Issue Date / Credential ID / URL: Not provided — verification pending.
- **Board2Build Bootcamp (2-Week Embedded Systems Design)** — IEEE IAS & RAS SBC, CE Kidangoor  
  - Dates: 17 June – 2 July 2025  
  - Credential ID / URL: Not provided — verification pending.
- **3-Day Online Workshop on 3D Printing & Fusion 360** — NoxusDynamics LLP  
  - Issue Date / Credential ID / URL: Not provided — verification pending.
- **Figmento — 3-Day Online Figma Workshop** — IEEE SB, CS SBC & WIE SBC, CE Kidangoor  
  - Dates: 3, 4 & 6 September 2025  
  - Credential ID / URL: Not provided — verification pending.
- **Line Follower Robot Workshop** — AURA by Mechatronics RIT & ISTE SC RIT, RIT Kottayam  
  - Date: 12 September 2025 *(Certificate of Appreciation for participation)*  
  - Credential ID / URL: Not provided — verification pending.

*Last updated: ${UPDATED}*`,
  },

  // 03_Projects
  {
    id: "ws-f-03-agri",
    name: "Project_Overview.md",
    parentId: "ws-dir-03-agriguard",
    content: `# AgriGuard — Project Overview

**Category:** Embedded Systems / IoT / AI-Enabled Animal Health Concept  
**Status:** Concept / Prototype (clearly separating implemented demo vs proposed features)

## Concept & Architecture
An AI-enabled animal-health wearable concept designed to monitor livestock vitals and surface early anomaly alerts.

## Hardware & Sensors
- **MCU:** ESP32-S3
- **Temperature:** MLX90614 infrared temperature sensor
- **Motion / Activity:** MPU6050 IMU
- **Location:** GPS tracking module

## Software & AI Components
- **Health Monitoring:** Sensor telemetry aggregation and dashboard visualization.
- **Disease-Prediction Concept:** Proposed ML-based early anomaly/illness screening (requires real clinical/veterinary dataset validation).
- **DrGuard Assistant:** Proposed AI assistant concept for interpreting alerts and care guidance.

*Important: Do not confuse AgriGuard with unrelated FarmGuard repositories. Keep implemented demo features clearly distinguished from proposed clinical capabilities.*

*Last updated: ${UPDATED}*`,
  },
  {
    id: "ws-f-03-vega",
    name: "Project_Overview.md",
    parentId: "ws-dir-03-vegapilot",
    content: `# VEGAPILOT — Project Overview

**Context:** NIDAR 2026–27 PS3 Drone Project  
**Team:** Team VAZA  
**Status:** Active Development (M1 & M2 firmware/simulation work — **not** physically flight-validated)

## Firmware Architecture
- **Core Language:** Modular C99 flight-control core
- **Simulation HAL:** Hardware Abstraction Layer enabling desktop simulation prior to hardware flashing
- **Modules:**
  - Sensor processing pipeline
  - Attitude estimation
  - Navigation & waypoint logic
  - Control loops & flight modes
  - Autonomous mission manager

## Validation Disclaimer
Desktop simulation verification confirms software logic and state transitions only. It must **not** be described as physical flight validation or airworthiness certification.

*Last updated: ${UPDATED}*`,
  },
  {
    id: "ws-f-03-galea",
    name: "Project_Overview.md",
    parentId: "ws-dir-03-galeax",
    content: `# GALEA-X — Project Overview

**Category:** Intelligent Hardware / Smart Helmet Concept  
**Status:** Concept / Prototype

## Summary
Smart helmet project exploring rider safety sensing and embedded hardware integration.

## Verification Note
Only verified concept/design details should be added here as hardware schematics, BOM, and test logs are finalized. No unverified crash-test claims or deployment figures are asserted.

*Last updated: ${UPDATED}*`,
  },
  {
    id: "ws-f-03-bio",
    name: "Computational_Bioelectric_Gradients.md",
    parentId: "ws-dir-03-research",
    content: `# Computational Modeling of Bioelectric Gradients During Tissue Regeneration

**Category:** Research Idea / Computational Modeling  
**Status:** Research Concept

## Core Scientific Topics
- **Membrane Potentials:** Spatial voltage patterns across regenerating tissue sheets.
- **Ion Channels:** Gated transmembrane ion fluxes driving depolarization/hyperpolarization.
- **Gap Junctions:** Intercellular electrical coupling enabling gradient propagation.
- **Reaction-Diffusion Models:** PDE-based coupled chemical/electrical pattern formation.
- **Computational Approaches:** Numerical simulation, sensitivity sweeps, and parameter exploration in Python/MATLAB.

*Last updated: ${UPDATED}*`,
  },
  {
    id: "ws-f-03-archive",
    name: "Project_Archive.md",
    parentId: "ws-dir-03-other",
    content: `# Other Projects Archive

Verified projects, prototypes, and learning experiments tracked across ADWAITH.OS:

- **SilentLipReader** — Visual speech recognition / lip-reading project (with upstream pretrained API attribution where applicable).
- **PhotoGeoLocator** — Geolocation analysis experiment from images.
- **Smart Irrigation** — Embedded moisture-sensing irrigation prototype/experiment.
- **Smart Dustbin** — Ultrasonic/actuator automation learning build.
- **Smart Street Light** — LDR/sensor-based automated lighting experiment.
- **Self-Balancing Robot** — Control-theory / IMU balancing robot experiment.

*Inspect \`PROJECTS.exe\` for verified repository links, stack details, and current status flags.*

*Last updated: ${UPDATED}*`,
  },

  // 04_Technical_Skills
  {
    id: "ws-f-04-prog",
    name: "Programming_and_Software.md",
    parentId: "ws-dir-04",
    content: `# Programming and Software

- **Languages:** C (C99), Python, TypeScript, JavaScript
- **Web & UI:** React, Next.js (App Router), Tailwind CSS, HTML/CSS
- **Architecture:** State machines, local-first storage (localStorage / IndexedDB), modular reducers
- **Quality:** Vitest unit testing, Playwright E2E, ESLint, strict TypeScript

*Synthetic proficiency percentages are intentionally avoided.*

*Last updated: ${UPDATED}*`,
  },
  {
    id: "ws-f-04-emb",
    name: "Embedded_Systems_and_IoT.md",
    parentId: "ws-dir-04",
    content: `# Embedded Systems and IoT

- **Platforms:** ESP32, ESP32-S3, Arduino
- **Sensors & Modules:** MLX90614 (IR temp), MPU6050 (IMU), GPS modules, ultrasonic/LDR sensors
- **Concepts:** Sensor telemetry, C99 HAL abstraction, simulation harnesses, actuator control

*Last updated: ${UPDATED}*`,
  },
  {
    id: "ws-f-04-ai",
    name: "AI_and_Machine_Learning.md",
    parentId: "ws-dir-04",
    content: `# AI and Machine Learning

- **Domains:** Computer Vision, visual speech recognition, health/screening prototypes, applied ML
- **Ecosystem:** Python, PyTorch, Hugging Face, edge/TinyML exploration
- **Principle:** Validate models on ground-truth data before asserting real-world performance.

*Last updated: ${UPDATED}*`,
  },
  {
    id: "ws-f-04-ece",
    name: "Electronics_and_Communication.md",
    parentId: "ws-dir-04",
    content: `# Electronics and Communication

- Circuit fundamentals, sensor interfacing, and embedded hardware prototyping
- Digital Signal Processing (DSP) & radar/spectral concepts
- Control systems & attitude estimation fundamentals
- Ongoing exploration of VLSI & HDL digital design

*Last updated: ${UPDATED}*`,
  },
  {
    id: "ws-f-04-tools",
    name: "Development_Tools.md",
    parentId: "ws-dir-04",
    content: `# Development Tools

- **Version Control:** Git, GitHub
- **Build & Runtime:** Node.js, npm, Next.js (Turbopack)
- **Simulation & Analysis:** Python, MATLAB/Simulink concepts, desktop HAL harnesses
- **Verification:** Vitest, Playwright, axe-core, ESLint

*Last updated: ${UPDATED}*`,
  },

  // 05_Achievements
  {
    id: "ws-f-05-hack",
    name: "Hackathons_and_Competitions.md",
    parentId: "ws-dir-05",
    content: `# Hackathons and Competitions

Entries distinguish clearly between **Winner / Award**, **Selected**, **Shortlisted**, **Registered**, and **Attendee** status.

- **NIDAR 2026–27 (PS3 — VEGAPILOT):** Active team competition build with Team VAZA *(status: in development, simulation stage)*.
- **Campus & Student Chapter Builds:** Collaborative hardware/software prototyping through VAZA, IEEE, and IEDC.

*Add official certificates and placement confirmations as they are verified.*

*Last updated: ${UPDATED}*`,
  },
  {
    id: "ws-f-05-awards",
    name: "Awards_and_Recognition.md",
    parentId: "ws-dir-05",
    content: `# Awards and Recognition

*Source: LinkedIn profile activity supplied by the user.*  
*Participation-only events are tracked separately in \`Competitions_and_Hackathons.md\`.*

## Awards & Prizes
- **3rd Prize — IEDC District Cluster Level Hackathon 2026** *(Team VAZA)*  
  - Organizer: Kerala Startup Mission (IEDC Startup Summit 2026)  
  - Work: Health Monitoring Device concept/prototype.  
  - Exact Date / Certificate ID: Not provided — verification pending.
- **3rd Prize — Twinkling Tunes (Circuit Simulation Competition)**  
  - Organizer: Illuminate by µLearn  
  - Work: Interactive Christmas Tree Lighting Circuit simulation.  
  - Exact Date / Certificate ID: Not provided — verification pending.
- **2nd Place — ElectroQuizzest (PELS Day 2025)**  
  - Organizer: IEEE IAS SBC CE Kidangoor  
  - Topic: Power Generation: From Coal to Solar.  
  - Exact Date / Certificate ID: Not provided — verification pending.
- **3rd Position — Astro Comic (Aetherion '25)**  
  - Organizer: Vyom Space Club (Space Week)  
  - Exact Date / Certificate ID: Not provided — verification pending.

## Appreciation & Recognition
- **Certificate of Appreciation — Student Ambassador** — Skillumni  
  - Basis: Campus leadership, peer collaboration, and skill-development initiatives.  
  - Exact Date / Certificate ID: Not provided — verification pending.

*Last updated: ${UPDATED}*`,
  },
  {
    id: "ws-f-05-comp",
    name: "Competitions_and_Hackathons.md",
    parentId: "ws-dir-05",
    content: `# Competitions and Hackathons (Participation)

*Source: LinkedIn profile activity supplied by the user.*  
*This file logs participation separately from awards/prizes.*

- **REV-A-THON 2.0 (Final Phase)** — IEEE RAS SBC, College of Engineering Chengannur  
  - Role: Participant (Reverse Engineering Robotics Hackathon).  
  - Exact Date: Not provided — verification pending.
- **Prototype 2.0 — ADVYKA '26** — IEDC College of Engineering Perumon  
  - Role: Participant, Team VAZA (Health Monitoring Device).  
  - Exact Date: Not provided — verification pending.
- **VIBETHON '25 — Vibe Coding Hackathon** — ENCIDE MACE, Kothamangalam  
  - Role: Participant (Waste Management Website).  
  - Exact Date: Not provided — verification pending.
- **Hack@Home** — IEEE Computer Society SBC CE Perumon  
  - Role: Participant.  
  - Exact Date: Not provided — verification pending.
- **NIDAR 2026–27 (PS3 — VEGAPILOT)** — Team VAZA  
  - Role: Active team development *(simulation stage; not flight-validated)*.

*Last updated: ${UPDATED}*`,
  },
  {
    id: "ws-f-05-sel",
    name: "Selections_and_Programs.md",
    parentId: "ws-dir-05",
    content: `# Selections and Programs

- Log verified program selections, fellowships, internships, and shortlisted competition entries here with exact dates and issuing organizations.

*Last updated: ${UPDATED}*`,
  },

  // 06_Leadership_and_Activities
  {
    id: "ws-f-06-ieee",
    name: "IEEE_Activities.md",
    parentId: "ws-dir-06",
    content: `# IEEE Activities

- **Organization:** IEEE Student Branch, College of Engineering Kidangoor
- **Verified Role:** **IEEE IAS Vice Chair** (Industry Applications Society)
- **Chapters Referenced:** IEEE, IEEE IAS, IEEE RAS
- **Focus:** Co-leading technical sessions, student competitions (including ElectraQuest), and engineering engagement.

*Last updated: ${UPDATED}*`,
  },
  {
    id: "ws-f-06-iedc",
    name: "IEDC_Activities.md",
    parentId: "ws-dir-06",
    content: `# IEDC Activities

- **Organization:** IEDC College of Engineering Kidangoor
- **Verified Role:** **IEDC Execom — IPR & Research Lead**
- **Focus:** Supporting student research ideation, intellectual property awareness, and early-stage innovation prototypes.

*Last updated: ${UPDATED}*`,
  },
  {
    id: "ws-f-06-events",
    name: "Events_and_Workshops.md",
    parentId: "ws-dir-06",
    content: `# Events and Workshops

- Student chapter events, competitions, and collaborative technical builds coordinated via **IEEE SB CE Kidangoor** and **IEDC CE Kidangoor**.
- Specific event dates, participant counts, and official role letters can be added once verified.

*Last updated: ${UPDATED}*`,
  },
  {
    id: "ws-f-06-team",
    name: "Team_Collaborations.md",
    parentId: "ws-dir-06",
    content: `# Team Collaborations

- **Team VAZA:** Collaborative engineering and hackathon team building IoT, embedded, and AI prototypes (including VEGAPILOT).
- Cross-disciplinary collaboration across hardware, firmware, AI/ML, and web interfaces.

*Last updated: ${UPDATED}*`,
  },

  // 07_Research
  {
    id: "ws-f-07-bio",
    name: "Bioelectric_Gradients_Research.md",
    parentId: "ws-dir-07",
    content: `# Bioelectric Gradients Research Notes

Summary notes for **Computational Modeling of Bioelectric Gradients During Tissue Regeneration**:

- Endogenous voltage gradients act as instructive cues during morphogenesis and regeneration.
- Ion channel dynamics and gap junction conductance establish spatial steady states and transient waves.
- Coupled reaction-diffusion PDE models offer a tractable computational framework for testing hypotheses.

*Last updated: ${UPDATED}*`,
  },
  {
    id: "ws-f-07-dsp",
    name: "Signal_Processing_and_DSP.md",
    parentId: "ws-dir-07",
    content: `# Signal Processing and DSP

Topics of ongoing study and experimentation:
- Time-domain & frequency-domain filtering
- Spectral estimation and FFT analysis
- Radar / FMCW signal modeling concepts
- Sensor denoising for embedded telemetry (IMU, temperature, bioelectric signals)

*Last updated: ${UPDATED}*`,
  },
  {
    id: "ws-f-07-ideas",
    name: "Research_Ideas.md",
    parentId: "ws-dir-07",
    content: `# Research Ideas Backlog

- Edge-AI sensor fusion for low-power livestock health monitoring (AgriGuard).
- Simulation-first verification patterns for modular C99 flight controllers (VEGAPILOT).
- Computational sensitivity analysis for bioelectric regeneration models.
- Reliable browser-based visual speech / lip-reading inference pipelines.

*Last updated: ${UPDATED}*`,
  },

  // 08_Career
  {
    id: "ws-f-08-road",
    name: "Career_Roadmap.md",
    parentId: "ws-dir-08",
    content: `# Career Roadmap

- **Long-Term Goal:** Engineer intelligent systems at **NVIDIA** (embedded/edge AI, robotics, computer vision, or systems software).
- **Stage 1 (Now):** Complete B.Tech ECE fundamentals, ship verified builds (VEGAPILOT, ADWAITH.OS), deepen C/Python/TypeScript.
- **Stage 2 (Next):** Pursue technical internships in embedded systems, robotics, AI/ML, or software engineering.
- **Stage 3 (Long-Term):** Build deep systems expertise connecting silicon/firmware constraints to AI workloads.

*Last updated: ${UPDATED}*`,
  },
  {
    id: "ws-f-08-int",
    name: "Internship_Preparation.md",
    parentId: "ws-dir-08",
    content: `# Internship Preparation

## Technical Focus
- C / C99 pointers, memory safety, embedded peripherals & debugging
- Python, PyTorch, data preprocessing & evaluation metrics
- Data structures, algorithms & system design basics
- Clean Git workflows, automated testing & readable project documentation

## Portfolio Readiness
- Highlight verified GitHub repositories, honest status labels, and clear engineering trade-offs.

*Last updated: ${UPDATED}*`,
  },
  {
    id: "ws-f-08-res",
    name: "Resume_Information.md",
    parentId: "ws-dir-08",
    content: `# Resume Information

Open **\`RESUME.exe\`** or visit \`/resume/print\` for the printable HTML résumé built from verified profile data.

## Included Verified Sections
- Education: B.Tech ECE, College of Engineering Kidangoor
- Leadership: IEDC IPR & Research Lead, IEEE IAS Vice Chair
- Technical focus: Embedded Systems, AI/ML, Robotics, DSP, Full-Stack Web
- GitHub: https://github.com/adwGlitch

*Last updated: ${UPDATED}*`,
  },
  {
    id: "ws-f-08-port",
    name: "Portfolio_Information.md",
    parentId: "ws-dir-08",
    content: `# Portfolio Information

- **Primary Portfolio:** ADWAITH.OS (interactive browser-based operating system)
- **Repository:** https://github.com/adwGlitch/adwaith-os
- **GitHub Profile:** https://github.com/adwGlitch
- **Design Identity:** Dark graphite desktop shell, restrained green accents, IBM Plex Sans UI typography, crisp retro chrome.

*Last updated: ${UPDATED}*`,
  },
  {
    id: "ws-f-08-intern",
    name: "Internships_and_Experience.md",
    parentId: "ws-dir-08",
    content: `# Internships and Experience

*Source: LinkedIn profile activity supplied by the user.*  
*Missing start/end dates, stipends, or certificate IDs are marked \`Not provided — verification pending\`.*

## Future Interns — Prompt Engineering Internship
- **Status:** Tasks 1, 2, and 3 completed.
- **Task 1 — AI Website Copy Generator (Reminderr):** Website content, SEO-friendly copy, prompt engineering docs, GitHub organization.
- **Task 2 — UGC Ad Content Pack (Reminderr):** UGC ad scripts, social hooks, short-form video concepts, captions/CTAs, prompt evaluation.
- **Task 3 — AI SEO Blog & Content Cluster Generator (Reminderr):** Keyword research, content strategy, SEO blog, content clusters, internal linking, metadata.
- **Dates / Credential ID:** Not provided — verification pending.

## Skillumni — Artificial Intelligence Internship & Training Program
- **Scope:** AI fundamentals, applications & use cases, data analysis & decision-making, problem solving with AI tools.
- **Dates / Credential ID:** Not provided — verification pending.

## Core Institute of Technology, Kottayam — AICTE-Approved Internship
- **Project:** Car Parking System (sensor integration, basic automation, practical electronics implementation).
- **Dates / Credential ID:** Not provided — verification pending.

*Last updated: ${UPDATED}*`,
  },
  {
    id: "ws-f-08-lead",
    name: "Leadership_and_Responsibilities.md",
    parentId: "ws-dir-08",
    content: `# Leadership and Responsibilities

*Source: LinkedIn profile activity supplied by the user.*

- **IEEE IAS Student Branch, CE Kidangoor — Vice Chair** *(EXECOM 2026)*  
  - Technical activities, industry engagement, student competitions, and collaborative learning.
- **IEDC College of Engineering Kidangoor — IPR & Research Lead** *(EXECOM 2026)*  
  - Innovation culture, research-driven initiatives, and intellectual property awareness.
- **VAZA — Co-Founder**  
  - Collaborative engineering & hackathon team building IoT, embedded, and AI-driven prototypes.

*Exact term start/end dates: Not provided — verification pending.*

*Last updated: ${UPDATED}*`,
  },
  {
    id: "ws-f-08-work",
    name: "Workshops_and_Professional_Development.md",
    parentId: "ws-dir-08",
    content: `# Workshops and Professional Development

*Source: LinkedIn profile activity supplied by the user.*  
*Attendance and participation are logged separately from awards and formal certifications.*

- **IEDC Startup Summit 2026** — Attendee (Kerala Startup Mission)
- **Droneverse (RoboIgnite)** — Participant (IEEE RAS SBC RIT & IEEE RAS Kerala Chapter)
- **TechFuse 2025 — Verilog HDL** — Participant (IEEE SPS SBC RIT, Kottayam)
- **Inside ML — Learn How Machines Learn** — National Level Webinar Participant (IEEE SB, Mohandas College of Engineering & Technology)
- **Arduino Workshop & Stock Market & Trading Workshop (Lumiere '25)** — Participant (CE Kidangoor, 7–8 March 2025)
- **Board2Build Bootcamp** — IEEE IAS & RAS SBC CE Kidangoor (17 June – 2 July 2025)
- **3-Day 3D Printing & Fusion 360 Workshop** — NoxusDynamics LLP
- **Figmento — 3-Day Figma Workshop** — IEEE SB, CS SBC & WIE SBC CE Kidangoor (3, 4 & 6 September 2025)
- **Line Follower Robot Workshop (AURA)** — Mechatronics RIT & ISTE SC RIT (12 September 2025)

*Last updated: ${UPDATED}*`,
  },

  // 09_ADWAITH_OS
  {
    id: "ws-f-09-over",
    name: "Product_Overview.md",
    parentId: "ws-dir-09",
    content: `# ADWAITH.OS — Product Overview

*Not just a portfolio. An operating system built around me.*

ADWAITH.OS is a local-first, browser-based personal operating system and interactive portfolio built with **Next.js 16**, **React 19**, **TypeScript**, and **Tailwind CSS 4**.

- **Repository:** https://github.com/adwGlitch/adwaith-os
- **Published Baseline:** \`v1.0.0\` (commit \`33e908e84ef0b89092b8f23153a2e011cde5805b\`)
- **Current Feature Branch:** \`feature/m7-desktop-experience\` (under review; **not** merged into \`main\` or released yet)

*Last updated: ${UPDATED}*`,
  },
  {
    id: "ws-f-09-arch",
    name: "System_Architecture.md",
    parentId: "ws-dir-09",
    content: `# ADWAITH.OS — System Architecture

- **Power State Machine:** \`POWERED_OFF → POWERING_ON → POST → KERNEL_LOADING → DESKTOP_STARTING → RUNNING → SHUTTING_DOWN\`
- **Central Window Manager:** Pure reducer supporting open, close, min/max, restore, drag, resize, left/right snap, top-edge maximize, and \`Alt+Tab\` cycling.
- **Persistence:** \`localStorage\` (settings, session, calendar, project notes), \`sessionStorage\` (power session), and \`IndexedDB\` (\`adwaithos-db\` v1: \`wallpapers\`, \`vfs\`, \`notes\`, \`games\`).
- **Backup Engine:** Versioned \`adwaith-os-backup\` v1 JSON with unique-ID checks, Base64 wallpaper validation, and Merge/Replace modes.

*Last updated: ${UPDATED}*`,
  },
  {
    id: "ws-f-09-mile",
    name: "Development_Milestones.md",
    parentId: "ws-dir-09",
    content: `# Development Milestones

- **M0:** Codebase Audit & Architecture Foundation *(complete)*
- **M1:** Desktop Shell & Window Manager *(complete)*
- **M2:** Settings & Personalization Engine + Wallpaper Studio *(complete)*
- **M3:** Core Applications (\`FILE.exe\`, \`NOTES.exe\`, \`CALCULATOR.exe\`, \`CALENDAR.exe\`, \`TASKMGR.exe\`) *(complete)*
- **M4:** Classic Games Center (\`GAMES.exe\` + Solitaire, Minesweeper, Chess, Snake, Tic-Tac-Toe, 2048) *(complete)*
- **M5:** Project Hub Notes, Session Manager, Backup/Restore, Integrity & Lock Screen *(complete)*
- **M6:** QA, Release Report & GitHub Publication (\`v1.0.0\`) *(complete)*
- **M7:** Desktop Experience Polish & Global Typography Standardization *(on \`feature/m7-desktop-experience\`, awaiting review/merge)*

*Last updated: ${UPDATED}*`,
  },
  {
    id: "ws-f-09-rel",
    name: "Release_History.md",
    parentId: "ws-dir-09",
    content: `# Release History

- **\`v1.0.0\`** — Initial public release on \`https://github.com/adwGlitch/adwaith-os\`
  - Published commit: \`33e908e84ef0b89092b8f23153a2e011cde5805b\`
  - Tag \`v1.0.0\` remains unchanged.
- **Post-release commit on \`main\`:** \`8d35e6bf2fe519a8a32de228770d26077aada0cf\` (removed obsolete \`birthday\` audit entry and reconciled \`RELEASE_REPORT.md\`).
- **Active review branch:** \`feature/m7-desktop-experience\` (not merged into \`main\`, no \`v1.0.1\` tag created).

*Last updated: ${UPDATED}*`,
  },
  {
    id: "ws-f-09-fut",
    name: "Future_Roadmap.md",
    parentId: "ws-dir-09",
    content: `# Future Roadmap

- Review and merge \`feature/m7-desktop-experience\` into \`main\`.
- Capture verified screenshots for \`README.md\`.
- Run full Playwright E2E suite in a browser-enabled environment.
- Optionally add verified project write-ups, schematics, and demo captures as builds mature.

*Last updated: ${UPDATED}*`,
  },

  // 10_Resources
  {
    id: "ws-f-10-tech",
    name: "Useful_Technologies.md",
    parentId: "ws-dir-10",
    content: `# Useful Technologies

- **Embedded:** ESP-IDF, PlatformIO, Arduino Core, FreeRTOS, C99
- **AI / CV:** PyTorch, OpenCV, ONNX Runtime, Hugging Face
- **Web / UI:** Next.js, React, TypeScript, Tailwind CSS, IndexedDB
- **Testing:** Vitest, Playwright, axe-core

*Last updated: ${UPDATED}*`,
  },
  {
    id: "ws-f-10-learn",
    name: "Learning_Resources.md",
    parentId: "ws-dir-10",
    content: `# Learning Resources

- **Official Docs:** Next.js, React, TypeScript, MDN Web Docs (IndexedDB / Web Audio)
- **Embedded:** Espressif ESP32-S3 Technical Reference Manual
- **AI / ML:** PyTorch Tutorials & Papers with Code
- **Control & DSP:** Signals and Systems textbooks & Python SciPy/NumPy docs

*Last updated: ${UPDATED}*`,
  },
  {
    id: "ws-f-10-ref",
    name: "Technical_References.md",
    parentId: "ws-dir-10",
    content: `# Technical References

- **ADWAITH.OS Repo:** https://github.com/adwGlitch/adwaith-os
- **Owner GitHub:** https://github.com/adwGlitch
- **Standards:** WCAG 2.1 AA contrast, semantic ARIA roles, C99 strict compilation flags

*Last updated: ${UPDATED}*`,
  },
];

export const WORKSPACE_SEED_VERSION = 2;

/**
 * Exact v1 baseline strings for documents updated in v2.
 * Migration upgrades a stored file ONLY if its content still matches the untouched v1 seed,
 * ensuring user-edited documents are never overwritten.
 */
export const V1_UPGRADABLE_CONTENT: Record<string, string> = {
  "ws-f-02-cert": `# Certifications and Training

*This log intentionally avoids listing unverified certificates or training dates.*

## Pending Verification
- Add verified IEEE, IEDC, Coursera, NPTEL, or workshop certificates here once certificate IDs and dates are confirmed.

*Last updated: ${UPDATED}*`,
  "ws-f-05-awards": `# Awards and Recognition

*No unverified awards or rankings are asserted.*

Participation in hackathons, workshops, and competitions is logged separately from award recognition. Add verified award titles, issuing organizations, and dates here once documented.

*Last updated: ${UPDATED}*`,
};

export function buildWorkspaceNodes(now: number): VfsNode[] {
  const folders: VfsNode[] = WORKSPACE_FOLDERS.map((f) => ({
    id: f.id,
    name: f.name,
    parentId: f.parentId,
    kind: "folder",
    size: 0,
    createdAt: now,
    updatedAt: now,
  }));

  const files: VfsNode[] = WORKSPACE_FILES.map((f) => ({
    id: f.id,
    name: f.name,
    parentId: f.parentId,
    kind: "file",
    mimeType: "text/markdown",
    size: f.content.length,
    createdAt: now,
    updatedAt: now,
    textContent: f.content,
  }));

  return [...folders, ...files];
}
