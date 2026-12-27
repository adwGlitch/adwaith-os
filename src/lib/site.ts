import { profile } from "@/data/profile";

/**
 * Canonical site URL. On Vercel the production domain is injected at build time;
 * set NEXT_PUBLIC_SITE_URL to override once a custom domain is configured.
 */
export const siteUrl: string =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const osName = "ADWAITH.OS";
export const osVersion = "1.0.0";

export const siteTitle = `${osName} — ${profile.displayName}`;

export const siteDescription =
  "ADWAITH.OS — Interactive retro desktop operating system portfolio of Adwaith Krishna S, Electronics and Communication Engineering student, AI & ML developer, and embedded systems & intelligent hardware builder.";

export const githubRepoUrl = profile.github.url;
