"use client";

import { useId, useState, type FormEvent } from "react";
import { profile } from "@/data/profile";
import { useWm } from "@/components/os/WindowManager";
import { PixelIcon } from "@/components/os/PixelIcon";
import { ExtLink } from "@/components/ui";
import { CopyButton, Pane, SectionTitle } from "./common";

export function ContactApp() {
  const { open } = useWm();
  const baseId = useId().replace(/:/g, "");
  const [name, setName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<string | null>(null);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !senderEmail.trim() || !message.trim()) {
      setError("Please fill in your name, email address, and message before preparing the message.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail.trim())) {
      setError("Please enter a valid sender email address.");
      return;
    }
    setError(null);
    const formatted = [
      `To: ${profile.name} (${profile.email ?? profile.emailPlaceholder})`,
      `From: ${name.trim()} <${senderEmail.trim()}>`,
      `Subject: ${subject.trim() || "ADWAITH.OS Contact Inquiry"}`,
      "",
      message.trim(),
    ].join("\n");
    setDraft(formatted);
  };

  const downloadDraft = () => {
    if (!draft) return;
    const blob = new Blob([draft], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "message-to-adwaith.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const rows: Array<{ icon: string; label: string; node: React.ReactNode }> = [
    {
      icon: "branch",
      label: "GitHub",
      node: <ExtLink href={profile.github.url}>github.com/{profile.github.user}</ExtLink>,
    },
    {
      icon: "about",
      label: "LinkedIn",
      node: (
        <span className="flex flex-wrap items-center gap-2">
          <ExtLink href={profile.linkedin}>linkedin.com</ExtLink>
          <span className="text-[12px] text-[var(--c-ink-2)]">(general LinkedIn link until profile slug is set)</span>
        </span>
      ),
    },
    {
      icon: "mail",
      label: "Email",
      node: profile.email ? (
        <span className="flex flex-wrap items-center gap-2">
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <CopyButton text={profile.email} label="Copy address" />
        </span>
      ) : (
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-[family-name:var(--font-mono)] text-[13px] text-[var(--c-ink-2)]">
            {profile.emailPlaceholder}
          </span>
          <span className="pill" data-status="LOCAL ONLY">
            PLACEHOLDER
          </span>
        </span>
      ),
    },
    {
      icon: "doc",
      label: "Résumé",
      node: (
        <button type="button" className="btn btn-sm" onClick={() => open("resume")}>
          Open RESUME.exe
        </button>
      ),
    },
  ];

  return (
    <Pane label="Contact">
      <div className="flex items-start gap-3">
        <PixelIcon name="mail" size={44} />
        <div>
          <h1 className="!mb-1">CONTACT.exe</h1>
          <p className="!m-0">
            Connect with {profile.displayName} regarding embedded systems, AI/ML engineering, robotics, IEEE/IEDC
            initiatives, or collaborative R&amp;D.
          </p>
        </div>
      </div>

      <dl className="m-0 mt-5 grid grid-cols-1 gap-y-3 sm:grid-cols-[100px_1fr] sm:gap-x-4">
        {rows.map((r) => (
          <div key={r.label} className="contents">
            <dt className="flex items-center gap-2 font-[family-name:var(--font-pixel)] text-[15px]">
              <PixelIcon name={r.icon} size={18} />
              {r.label}
            </dt>
            <dd className="m-0 break-words">{r.node}</dd>
          </div>
        ))}
      </dl>

      <SectionTitle>Compose message</SectionTitle>
      <form onSubmit={onSubmit} className="panel flex flex-col gap-3 p-3" noValidate>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor={`${baseId}-name`} className="mb-1 block font-[family-name:var(--font-pixel)] text-[13px]">
              Your name
            </label>
            <input
              id={`${baseId}-name`}
              type="text"
              className="field"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Priya Nair"
              required
            />
          </div>
          <div>
            <label htmlFor={`${baseId}-email`} className="mb-1 block font-[family-name:var(--font-pixel)] text-[13px]">
              Your email
            </label>
            <input
              id={`${baseId}-email`}
              type="email"
              className="field"
              value={senderEmail}
              onChange={(e) => setSenderEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>
        </div>
        <div>
          <label htmlFor={`${baseId}-subj`} className="mb-1 block font-[family-name:var(--font-pixel)] text-[13px]">
            Subject
          </label>
          <input
            id={`${baseId}-subj`}
            type="text"
            className="field"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Hardware collaboration / AI project inquiry"
          />
        </div>
        <div>
          <label htmlFor={`${baseId}-msg`} className="mb-1 block font-[family-name:var(--font-pixel)] text-[13px]">
            Message
          </label>
          <textarea
            id={`${baseId}-msg`}
            rows={4}
            className="field !h-auto resize-y py-2"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write your note here…"
            required
          />
        </div>
        {error ? (
          <p className="!m-0 text-[13px] font-medium text-[var(--c-red)]" role="alert">
            {error}
          </p>
        ) : null}
        <div className="flex flex-wrap items-center gap-2">
          <button type="submit" className="btn btn-primary btn-sm">
            Prepare Message
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => {
              setName("");
              setSenderEmail("");
              setSubject("");
              setMessage("");
              setError(null);
              setDraft(null);
            }}
          >
            Reset
          </button>
          <span className="text-[12px] text-[var(--c-ink-2)]">
            Client-side composer (direct mail delivery activates once an email endpoint is verified).
          </span>
        </div>
      </form>

      {draft ? (
        <div className="groupbox mt-4" role="region" aria-live="polite">
          <span className="groupbox-label">Prepared message packet</span>
          <pre className="m-0 overflow-x-auto bg-[#0b1420] p-3 font-[family-name:var(--font-mono)] text-[12.5px] text-[#dce7f7]">
            {draft}
          </pre>
          <div className="mt-2 flex flex-wrap gap-2">
            <CopyButton text={draft} label="Copy message" />
            <button type="button" className="btn btn-sm" onClick={downloadDraft}>
              <PixelIcon name="disk" size={14} /> Save .txt draft
            </button>
          </div>
        </div>
      ) : null}
    </Pane>
  );
}
