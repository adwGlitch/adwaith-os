"use client";

import { profile } from "@/data/profile";
import { useWm } from "@/components/os/WindowManager";
import { ExtLink, Tag } from "@/components/ui";
import { Monogram, Pane, SectionTitle } from "./common";

export function AboutApp() {
  const { open } = useWm();
  return (
    <Pane label="About Adwaith Krishna S">
      <div className="flex flex-col gap-5 sm:flex-row">
        {profile.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={profile.photo.src}
            alt={profile.photo.alt}
            width={132}
            height={132}
            className="h-[132px] w-[132px] shrink-0 object-cover"
          />
        ) : (
          <Monogram size={132} />
        )}
        <div className="min-w-0">
          <h1 className="!mb-1">{profile.displayName}</h1>
          <p className="m-0 font-[family-name:var(--font-pixel)] text-[18px] text-[var(--c-green)]">{profile.role}</p>
          <p className="m-0 text-[14px] text-[var(--c-ink-2)]">
            {profile.status} · {profile.institution}
          </p>
          <p className="!mt-3 text-[15.5px]">“{profile.introQuote}”</p>
          <div className="flex flex-wrap gap-2">
            <ExtLink href={profile.github.url} variant="button">
              GitHub
            </ExtLink>
            <ExtLink href={profile.linkedin} variant="button">
              LinkedIn
            </ExtLink>
            <button type="button" className="btn" onClick={() => open("projects")}>
              Explore Projects
            </button>
            <button type="button" className="btn" onClick={() => open("contact")}>
              Contact
            </button>
          </div>
        </div>
      </div>

      <SectionTitle>Engineering journey</SectionTitle>
      <p>{profile.aboutJourney}</p>

      <SectionTitle>Technical philosophy</SectionTitle>
      <div className="groupbox !mt-2">
        <span className="groupbox-label">How I approach systems</span>
        <p className="!my-0 text-[15px]">{profile.philosophy}</p>
      </div>

      <SectionTitle>Personal interests</SectionTitle>
      <ul className="m-0 flex list-none flex-wrap gap-2 p-0" style={{ maxWidth: "none" }}>
        {profile.interests.map((interest) => (
          <li key={interest}>
            <Tag>{interest}</Tag>
          </li>
        ))}
      </ul>

      <SectionTitle>Current learning goals</SectionTitle>
      <ul>
        {profile.learningGoals.map((goal) => (
          <li key={goal}>{goal}</li>
        ))}
      </ul>

      <SectionTitle>Leadership &amp; community involvement</SectionTitle>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {profile.leadership.map((item) => (
          <div key={item.title} className="panel p-3">
            <p className="!m-0 font-[family-name:var(--font-pixel)] text-[16px] text-[var(--c-navy)]">{item.title}</p>
            <p className="!m-0 text-[13px] font-medium text-[var(--c-green)]">{item.org}</p>
            <p className="!mb-0 !mt-1 text-[13.5px] text-[var(--c-ink-2)]">{item.detail}</p>
          </div>
        ))}
      </div>

      <h3 className="!mt-4">Affiliations</h3>
      <ul className="m-0 list-none space-y-2 p-0" style={{ maxWidth: "none" }}>
        {profile.affiliations.map((aff) => (
          <li key={aff.name} className="panel p-2.5">
            <p className="!m-0 font-semibold">{aff.name}</p>
            <p className="!mb-0 !mt-0.5 text-[13.5px] text-[var(--c-ink-2)]">{aff.detail}</p>
          </li>
        ))}
      </ul>
    </Pane>
  );
}
