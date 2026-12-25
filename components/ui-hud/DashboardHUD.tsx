"use client";

import React, { useEffect, useState } from "react";
import {
  FileText,
  Mail,
  Volume2,
  VolumeX,
  Navigation,
  LayoutGrid,
  Compass,
  Play,
  Pause,
} from "lucide-react";
import {
  PROFILE_DATA,
  ROAD_DESTINATIONS,
} from "@/lib/portfolioData";
import { drivingTelemetry, useDrivingStore } from "@/store/drivingStore";
import { trackEvent } from "@/lib/analytics";

export default function DashboardHUD() {
  const activePanel = useDrivingStore((s) => s.activePanel);
  const currentZone = useDrivingStore((s) => s.currentZone);
  const nearbySign = useDrivingStore((s) => s.nearbySign);
  const autoDrive = useDrivingStore((s) => s.autoDrive);
  const soundEnabled = useDrivingStore((s) => s.soundEnabled);
  const hasInteracted = useDrivingStore((s) => s.hasInteracted);

  const openPanel = useDrivingStore((s) => s.openPanel);
  const toggleAutoDrive = useDrivingStore((s) => s.toggleAutoDrive);
  const toggleSound = useDrivingStore((s) => s.toggleSound);
  const setViewMode = useDrivingStore((s) => s.setViewMode);
  const jumpToDestination = useDrivingStore((s) => s.jumpToDestination);
  const markInteracted = useDrivingStore((s) => s.markInteracted);

  const [telemetry, setTelemetry] = useState({
    kmh: 0,
    km: "0.0",
    progressPct: 2,
  });

  // Poll shared mutable telemetry at 12fps for smooth dashboard readout with minimal overhead
  useEffect(() => {
    const interval = setInterval(() => {
      const kmh = Math.round(Math.abs(drivingTelemetry.speed) * 3.6);
      const km = drivingTelemetry.distanceKm.toFixed(1);
      const progressPct = Math.round(drivingTelemetry.t * 100);
      setTelemetry((prev) =>
        prev.kmh === kmh && prev.km === km && prev.progressPct === progressPct
          ? prev
          : { kmh, km, progressPct }
      );
    }, 80);

    return () => clearInterval(interval);
  }, []);

  const nearbyDestination = ROAD_DESTINATIONS.find(
    (d) => d.id === nearbySign
  );
  const currentDestination =
    ROAD_DESTINATIONS.find((d) => d.id === currentZone) ||
    ROAD_DESTINATIONS[0];

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-5 select-none">
      {/* TOP BAR */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        {/* Top Left: Identity & Tagline */}
        <div className="pointer-events-auto flex items-center gap-3 rounded-2xl bg-neutral-950/75 backdrop-blur-md border border-white/10 px-3.5 py-2.5 text-white shadow-[0_8px_24px_rgba(0,0,0,0.4)]">
          <div className="flex size-9 items-center justify-center rounded-xl bg-orange-500/20 border border-orange-400/40 font-mono text-xs font-bold text-orange-400">
            {PROFILE_DATA.initials}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold tracking-tight">
                {PROFILE_DATA.name}
              </span>
              <span className="hidden sm:inline-block rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider text-amber-300">
                The Developer&apos;s Road
              </span>
            </div>
            <p className="text-[11px] text-white/65">{PROFILE_DATA.role}</p>
          </div>
        </div>

        {/* Top Right: Quick Actions */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode("classic")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-neutral-950/75 backdrop-blur-md border border-white/10 px-3 py-2 text-xs font-medium text-white/85 hover:text-white hover:border-white/25 transition-colors cursor-pointer"
            title="Switch to Classic 2D Portfolio"
          >
            <LayoutGrid className="size-3.5 text-sky-400" />
            <span className="hidden sm:inline">Classic View</span>
          </button>

          <a
            href={PROFILE_DATA.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent("resume_view", { location: "3d_hud" })}
            className="inline-flex items-center gap-1.5 rounded-xl bg-neutral-950/75 backdrop-blur-md border border-white/10 px-3 py-2 text-xs font-medium text-white/85 hover:text-white hover:border-white/25 transition-colors"
          >
            <FileText className="size-3.5 text-orange-400" />
            <span>Resume</span>
          </a>

          <button
            type="button"
            onClick={() => jumpToDestination("contact", 0.94, true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-neutral-950/75 backdrop-blur-md border border-white/10 px-3 py-2 text-xs font-medium text-white/85 hover:text-white hover:border-white/25 transition-colors cursor-pointer"
          >
            <Mail className="size-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Contact</span>
          </button>

          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundEnabled ? "Mute ambient sound" : "Enable ambient sound"}
            className="inline-flex items-center justify-center rounded-xl bg-neutral-950/75 backdrop-blur-md border border-white/10 p-2 text-white/85 hover:text-white hover:border-white/25 transition-colors cursor-pointer"
            title={soundEnabled ? "Sound On" : "Sound Muted"}
          >
            {soundEnabled ? (
              <Volume2 className="size-4 text-emerald-400" />
            ) : (
              <VolumeX className="size-4 text-white/60" />
            )}
          </button>
        </div>
      </div>

      {/* CENTER OVERLAYS: Initial Welcome Card OR Nearby Road Sign Prompt */}
      <div className="flex flex-col items-center justify-center my-auto gap-3">
        {!hasInteracted && !activePanel && (
          <div className="pointer-events-auto max-w-md rounded-2xl bg-neutral-950/80 backdrop-blur-xl border border-white/15 p-5 sm:p-6 text-center text-white shadow-[0_20px_50px_rgba(0,0,0,0.55)]">
            <span className="inline-block rounded-full bg-orange-500/15 border border-orange-400/30 px-3 py-0.5 text-[10px] font-mono uppercase tracking-widest text-orange-300 mb-3">
              {PROFILE_DATA.tagline}
            </span>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white mb-2">
              {PROFILE_DATA.headline}
            </h1>
            <p className="text-xs sm:text-sm text-white/70 leading-relaxed mb-5">
              Drive along the highway with{" "}
              <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-white">
                W A S D
              </kbd>{" "}
              or{" "}
              <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-white">
                Arrows
              </kbd>
              , or jump directly to any milestone below.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  markInteracted();
                  if (!autoDrive) toggleAutoDrive();
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-orange-500 hover:bg-orange-400 px-4 py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                <Compass className="size-4" />
                Explore My Journey
              </button>
              <button
                type="button"
                onClick={() => openPanel("start")}
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 px-4 py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                View Profile
              </button>
            </div>
          </div>
        )}

        {hasInteracted && nearbyDestination && !activePanel && (
          <button
            type="button"
            onClick={() => openPanel(nearbyDestination.id)}
            className="pointer-events-auto inline-flex items-center gap-2.5 rounded-full bg-neutral-950/85 backdrop-blur-md border border-white/20 px-4 py-2 text-xs text-white shadow-[0_10px_28px_rgba(0,0,0,0.45)] hover:border-white/40 transition-all cursor-pointer"
          >
            <span
              className="size-2 rounded-full animate-pulse"
              style={{ backgroundColor: nearbyDestination.accentHex }}
            />
            <span className="font-mono text-white/70">
              {nearbyDestination.title}
            </span>
            <span className="font-semibold text-amber-300">
              Press [E] or Click to Open →
            </span>
          </button>
        )}
      </div>

      {/* BOTTOM BAR: Destination Jump Menu + Automotive Speedometer */}
      <div className="flex flex-col gap-2.5">
        {/* Explore Mode: Direct Destination Pills */}
        <div className="pointer-events-auto mx-auto flex max-w-full items-center gap-1.5 overflow-x-auto rounded-2xl bg-neutral-950/75 backdrop-blur-md border border-white/10 p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.4)]">
          {ROAD_DESTINATIONS.map((dest) => {
            const isActive =
              activePanel === dest.id ||
              (!activePanel && currentZone === dest.id);
            return (
              <button
                key={dest.id}
                type="button"
                onClick={() => jumpToDestination(dest.id, dest.t, true)}
                className={`shrink-0 rounded-xl px-2.5 sm:px-3 py-1.5 text-[11px] font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                  isActive
                    ? "bg-white/15 text-white border border-white/20"
                    : "text-white/65 hover:text-white hover:bg-white/10"
                }`}
              >
                <span
                  className="size-1.5 rounded-full"
                  style={{ backgroundColor: dest.accentHex }}
                />
                <span>{dest.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Speedometer & Controls Row */}
        <div className="flex items-end justify-between gap-4">
          {/* Distance & Current Zone */}
          <div className="pointer-events-auto rounded-2xl bg-neutral-950/75 backdrop-blur-md border border-white/10 px-4 py-2.5 text-white shadow-[0_8px_24px_rgba(0,0,0,0.4)]">
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg sm:text-xl font-mono font-bold tabular-nums">
                {telemetry.km}
              </span>
              <span className="text-[10px] font-mono uppercase tracking-widest text-white/55">
                KM
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-white/75 mt-0.5">
              <Navigation className="size-3 text-amber-400" />
              <span className="truncate max-w-[140px] sm:max-w-none">
                {currentDestination.title}
              </span>
            </div>
          </div>

          {/* Center: Auto-Drive Toggle & Journey Progress Bar */}
          <div className="pointer-events-auto hidden md:flex flex-col items-center gap-1.5">
            <button
              type="button"
              onClick={toggleAutoDrive}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-[11px] font-mono uppercase tracking-widest transition-all cursor-pointer ${
                autoDrive
                  ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-300"
                  : "bg-neutral-950/75 border-white/15 text-white/70 hover:text-white"
              }`}
            >
              {autoDrive ? (
                <Pause className="size-3" />
              ) : (
                <Play className="size-3" />
              )}
              <span>Autodrive {autoDrive ? "On" : "Off"}</span>
            </button>
            <div className="h-1 w-44 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full bg-amber-400 transition-all duration-150"
                style={{ width: `${Math.max(3, telemetry.progressPct)}%` }}
              />
            </div>
          </div>

          {/* Right: Speedometer */}
          <div className="pointer-events-auto rounded-2xl bg-neutral-950/75 backdrop-blur-md border border-white/10 px-4 py-2.5 text-right text-white shadow-[0_8px_24px_rgba(0,0,0,0.4)]">
            <div className="flex items-baseline justify-end gap-1.5">
              <span className="text-lg sm:text-xl font-mono font-bold tabular-nums">
                {telemetry.kmh}
              </span>
              <span className="text-[10px] font-mono uppercase tracking-widest text-white/55">
                KM/H
              </span>
            </div>
            <p className="hidden sm:block text-[10px] font-mono text-white/50 mt-0.5">
              W/S Drive • A/D Steer • E Open
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
