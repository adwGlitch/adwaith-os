export type Status =
  | "LIVE"
  | "PROTOTYPE"
  | "IN DEVELOPMENT"
  | "HARDWARE"
  | "LOCAL ONLY"
  | "EXPERIMENTAL"
  | "DEMO"
  | "CONCEPT"
  | "FORK"
  | "NEEDS REVIEW"
  | "ARCHIVED";

export type ProjectCategoryId =
  | "ai-systems"
  | "embedded-iot"
  | "research-dsp"
  | "software-saas"
  | "collaborations-events"
  | "games-creative"
  | "learning-archive";

export type ExplorerFolderId = "featured" | ProjectCategoryId;

export interface ProjectFolderMeta {
  id: ExplorerFolderId;
  label: string;
  shortLabel: string;
  pathSegment: string;
  description: string;
  icon: string;
}

export type AttributionKind =
  | "team"
  | "event"
  | "internship"
  | "fork"
  | "upstream"
  | "pretrained"
  | "academic";

export interface ProjectAttribution {
  kind: AttributionKind;
  label: string;
  detail: string;
  upstreamUrl?: string;
}

export interface ProjectThumbnail {
  icon: string;
  badge: string;
  tone: "navy" | "green" | "teal" | "amber" | "purple" | "slate";
}

export interface Screenshot {
  src: string;
  alt: string;
  caption?: string;
}

export interface Fact {
  label: string;
  value: string;
}

export interface Project {
  slug: string;
  /** Human-facing display name */
  name: string;
  /** Window titlebar executable label, e.g. "FlowRoute.exe" */
  exe: string;
  /** Exact repository name under @adwGlitch, or null for pure hardware/R&D concepts */
  repo: string | null;
  /** Verified GitHub repository URL when repoAccessible is true; null otherwise */
  githubUrl: string | null;
  /** False when the repository is private, unlisted, or concept-only without public repo access */
  repoAccessible: boolean;
  /** Shown when a public GitHub URL is not yet available or verified */
  repoPlaceholder: string;
  /** Concise short description */
  tagline: string;
  /** Full project overview */
  overview: string;
  category: ProjectCategoryId;
  featured: boolean;
  /** Deterministic ordering among featured builds (1..8) */
  featuredRank?: number;
  stack: string[];
  /** Lowercase topic tags used for filtering and interest links */
  tags: string[];
  status: Status;
  statusSummary: string;
  contribution: string;
  attribution?: ProjectAttribution;
  /** External deployment URL strictly when live availability has been verified */
  demoUrl?: string | null;
  screenshots?: Screenshot[];
  screenshotsPlaceholder: string;
  thumbnail: ProjectThumbnail;
  /** Empty repos on GitHub are hidden from the default Explorer view */
  isEmptyRepo?: boolean;
  /** Explicit review reason when status === "NEEDS REVIEW" */
  reviewReason?: string;
  problem: string;
  solution?: string;
  features?: string[];
  howItWorks?: string[];
  /** Rows of nodes; every row connects to the next with arrows */
  architecture: string[][];
  facts?: Fact[];
  future?: string[];
  note?: string;
}
