"use client";

import React from "react";
import Image from "next/image";
import {
  X,
  ExternalLink,
  FileText,
  Mail,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  MapPin,
} from "lucide-react";
import {
  ACHIEVEMENTS_DATA,
  EXPERIENCE_DATA,
  PROFILE_DATA,
  ROAD_DESTINATIONS,
  SHOWCASE_PROJECTS,
  SKILLS_GROUPS,
} from "@/lib/portfolioData";
import { useDrivingStore } from "@/store/drivingStore";
import { trackEvent } from "@/lib/analytics";

export default function DestinationPanel() {
  const activePanel = useDrivingStore((s) => s.activePanel);
  const closePanel = useDrivingStore((s) => s.closePanel);
  const jumpToDestination = useDrivingStore((s) => s.jumpToDestination);

  if (!activePanel) return null;

  const currentIdx = ROAD_DESTINATIONS.findIndex((d) => d.id === activePanel);
  const dest = ROAD_DESTINATIONS[currentIdx] || ROAD_DESTINATIONS[0];
  const prevDest = currentIdx > 0 ? ROAD_DESTINATIONS[currentIdx - 1] : null;
  const nextDest =
    currentIdx < ROAD_DESTINATIONS.length - 1
      ? ROAD_DESTINATIONS[currentIdx + 1]
      : null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 backdrop-blur-sm p-3 sm:p-6"
      onClick={closePanel}
    >
      <div
        className="relative w-full max-w-4xl max-h-[86vh] flex flex-col rounded-3xl bg-neutral-950/95 border border-white/15 text-white shadow-[0_24px_60px_rgba(0,0,0,0.65)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Accent Header */}
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 sm:px-7 py-4">
          <div className="flex items-center gap-3">
            <span
              className="rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-neutral-950"
              style={{ backgroundColor: dest.accentHex }}
            >
              Mile {dest.code}
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-bold tracking-tight text-white">
                {dest.title}
              </h2>
              <p className="text-xs text-white/60">{dest.subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={closePanel}
            aria-label="Close destination panel"
            className="rounded-xl bg-white/10 hover:bg-white/20 p-2 text-white/80 hover:text-white transition-colors cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-6 space-y-6">
          {activePanel === "start" && (
            <div className="space-y-6">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-mono text-orange-400 mb-2">
                  <MapPin className="size-3.5" />
                  {PROFILE_DATA.location} • {PROFILE_DATA.experienceYears}{" "}
                  Experience
                </span>
                <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mb-3">
                  {PROFILE_DATA.headline}
                </h3>
                <p className="text-sm sm:text-base text-white/75 leading-relaxed">
                  {PROFILE_DATA.summary}
                </p>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                  <div className="text-xl font-bold text-orange-400">
                    4+ Years
                  </div>
                  <div className="text-xs text-white/65 mt-1">
                    React.js, Next.js &amp; TypeScript
                  </div>
                </div>
                <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                  <div className="text-xl font-bold text-sky-400">
                    300+ PRs
                  </div>
                  <div className="text-xs text-white/65 mt-1">
                    International SaaS &amp; Products
                  </div>
                </div>
                <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                  <div className="text-xl font-bold text-emerald-400">
                    3 Live Apps
                  </div>
                  <div className="text-xs text-white/65 mt-1">
                    Published on Google Play ({PROFILE_DATA.studioName})
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={PROFILE_DATA.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent("resume_view", { location: "start_panel" })
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-orange-500 hover:bg-orange-400 px-4 py-2.5 text-xs font-semibold text-white transition-colors"
                >
                  <FileText className="size-4" />
                  View Resume
                </a>
                <button
                  type="button"
                  onClick={() => jumpToDestination("contact", 0.94, true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 px-4 py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer"
                >
                  <Mail className="size-4" />
                  Contact Me
                </button>
              </div>
            </div>
          )}

          {activePanel === "experience" && (
            <div className="space-y-5">
              {EXPERIENCE_DATA.map((exp) => (
                <div
                  key={exp.role}
                  className="rounded-2xl bg-white/5 border border-white/10 p-5 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <div>
                      <h3 className="text-lg font-bold text-white">
                        {exp.role}
                      </h3>
                      <p className="text-sm text-sky-400 font-medium">
                        {exp.company} • {exp.location}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-sky-500/15 border border-sky-400/30 px-3 py-1 text-xs font-mono text-sky-300 w-max">
                      {exp.period}
                    </span>
                  </div>
                  <ul className="space-y-2 text-sm text-white/75">
                    {exp.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <CheckCircle2 className="size-4 text-sky-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {activePanel === "skills" && (
            <div className="grid sm:grid-cols-2 gap-4">
              {SKILLS_GROUPS.map((group) => (
                <div
                  key={group.title}
                  className="rounded-2xl bg-white/5 border border-white/10 p-5 space-y-3"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="size-2.5 rounded-full"
                      style={{ backgroundColor: group.color }}
                    />
                    <h3 className="text-base font-bold text-white">
                      {group.title}
                    </h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {group.items.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-lg bg-white/10 border border-white/10 px-2.5 py-1 text-xs text-white/85"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activePanel === "projects" && (
            <div className="grid md:grid-cols-2 gap-5">
              {SHOWCASE_PROJECTS.map((project) => (
                <div
                  key={project.title}
                  className="rounded-2xl bg-white/5 border border-white/10 overflow-hidden flex flex-col"
                >
                  <div className="relative aspect-video w-full bg-black/40">
                    <Image
                      src={project.img}
                      alt={project.title}
                      fill
                      className="object-cover object-top"
                      sizes="(max-width: 768px) 100vw, 420px"
                    />
                  </div>
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-violet-300 bg-violet-500/15 border border-violet-400/30 px-2 py-0.5 rounded-full">
                          {project.category}
                        </span>
                        <span className="text-[11px] font-mono text-white/55">
                          {project.badge}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-white">
                        {project.title}
                      </h3>
                      <p className="text-xs text-white/70 leading-relaxed">
                        {project.description}
                      </p>
                      <div className="text-xs text-white/65 space-y-1 pt-1 border-t border-white/10">
                        <p>
                          <strong className="text-white/90">Challenge:</strong>{" "}
                          {project.challenge}
                        </p>
                        <p>
                          <strong className="text-white/90">Impact:</strong>{" "}
                          {project.contribution}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3 pt-2">
                      <div className="flex flex-wrap gap-1.5">
                        {project.tech.map((t) => (
                          <span
                            key={t}
                            className="rounded bg-white/10 px-2 py-0.5 text-[10px] font-mono text-white/80"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-300 hover:text-violet-200"
                        >
                          Open Live Project
                          <ExternalLink className="size-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activePanel === "achievements" && (
            <div className="grid sm:grid-cols-2 gap-4">
              {ACHIEVEMENTS_DATA.map((ach) => (
                <div
                  key={ach.title}
                  className="rounded-2xl bg-white/5 border border-white/10 p-5 space-y-2"
                >
                  <span className="inline-block rounded-full bg-amber-500/15 border border-amber-400/30 px-2.5 py-0.5 font-mono text-xs font-bold text-amber-300">
                    {ach.metric}
                  </span>
                  <h3 className="text-base font-bold text-white">
                    {ach.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
                    {ach.description}
                  </p>
                </div>
              ))}
            </div>
          )}

          {activePanel === "contact" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-2xl font-bold text-white mb-2">
                  Let&apos;s Build Something Together
                </h3>
                <p className="text-sm text-white/70 leading-relaxed max-w-xl">
                  You&apos;ve reached the final destination. I&apos;m currently
                  open to remote frontend and React Native opportunities—reach
                  out anytime.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <a
                  href={`mailto:${PROFILE_DATA.email}`}
                  onClick={() =>
                    trackEvent("contact_click", { method: "email_3d" })
                  }
                  className="rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 p-4 flex items-center justify-between transition-colors"
                >
                  <div>
                    <div className="text-xs font-mono text-white/50 uppercase">
                      Email
                    </div>
                    <div className="text-sm font-semibold text-white mt-0.5">
                      {PROFILE_DATA.email}
                    </div>
                  </div>
                  <ExternalLink className="size-4 text-lime-400" />
                </a>

                <a
                  href={PROFILE_DATA.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 p-4 flex items-center justify-between transition-colors"
                >
                  <div>
                    <div className="text-xs font-mono text-white/50 uppercase">
                      LinkedIn
                    </div>
                    <div className="text-sm font-semibold text-white mt-0.5">
                      linkedin.com/in/harmilgoti
                    </div>
                  </div>
                  <ExternalLink className="size-4 text-sky-400" />
                </a>

                <a
                  href={PROFILE_DATA.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent("contact_click", { method: "github_3d" })
                  }
                  className="rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 p-4 flex items-center justify-between transition-colors"
                >
                  <div>
                    <div className="text-xs font-mono text-white/50 uppercase">
                      GitHub
                    </div>
                    <div className="text-sm font-semibold text-white mt-0.5">
                      github.com/harmil007
                    </div>
                  </div>
                  <ExternalLink className="size-4 text-violet-400" />
                </a>

                <a
                  href={PROFILE_DATA.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent("resume_view", { location: "contact_panel" })
                  }
                  className="rounded-2xl bg-orange-500/15 hover:bg-orange-500/25 border border-orange-400/30 p-4 flex items-center justify-between transition-colors"
                >
                  <div>
                    <div className="text-xs font-mono text-orange-300 uppercase">
                      Resume PDF
                    </div>
                    <div className="text-sm font-semibold text-white mt-0.5">
                      Download / View Resume
                    </div>
                  </div>
                  <FileText className="size-4 text-orange-400" />
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="flex items-center justify-between gap-3 border-t border-white/10 px-5 sm:px-7 py-3.5 bg-white/[0.02]">
          <div>
            {prevDest && (
              <button
                type="button"
                onClick={() => jumpToDestination(prevDest.id, prevDest.t, true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 px-3 py-2 text-xs font-medium text-white transition-colors cursor-pointer"
              >
                <ChevronLeft className="size-4" />
                <span className="hidden sm:inline">{prevDest.shortLabel}</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={closePanel}
            className="rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
          >
            Return to Driving
          </button>

          <div>
            {nextDest && (
              <button
                type="button"
                onClick={() => jumpToDestination(nextDest.id, nextDest.t, true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 hover:bg-orange-400 px-3 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                <span className="hidden sm:inline">{nextDest.shortLabel}</span>
                <ChevronRight className="size-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
