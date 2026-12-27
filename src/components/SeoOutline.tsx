import { APPS, HIDDEN_APP_IDS } from "@/lib/apps-meta";
import { profile } from "@/data/profile";
import { visibleProjects } from "@/data/projects";

/**
 * Semantic document behind the desktop OS shell for search engines and screen-reader browse mode.
 */
export function SeoOutline() {
  return (
    <main className="sr-only" aria-label="Portfolio outline">
      <h1>
        ADWAITH.OS — {profile.displayName}
      </h1>
      <p>
        {profile.introQuote} {profile.status} at {profile.institution}.
      </p>

      <h2>Projects</h2>
      <ul>
        {visibleProjects.map((p) => (
          <li key={p.slug}>
            <a href={`/projects/${p.slug}`} tabIndex={-1}>
              {p.name}
            </a>{" "}
            — {p.tagline} Status: {p.status}. Stack: {p.stack.join(", ")}.
          </li>
        ))}
      </ul>

      <h2>Applications</h2>
      <ul>
        {APPS.filter((a) => !HIDDEN_APP_IDS.has(a.id)).map((a) => (
          <li key={a.id}>
            <a href={`/${a.path}`} tabIndex={-1}>
              {a.title}
            </a>{" "}
            — {a.blurb}
          </li>
        ))}
      </ul>

      <h2>Links</h2>
      <p>
        GitHub {profile.github.url}. LinkedIn {profile.linkedin}.
      </p>
    </main>
  );
}
