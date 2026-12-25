"use client";

import React, { useCallback } from "react";
import dynamic from "next/dynamic";
import { Car } from "lucide-react";
import { useDrivingStore } from "@/store/drivingStore";
import DashboardHUD from "@/components/ui-hud/DashboardHUD";
import DestinationPanel from "@/components/ui-hud/DestinationPanel";
import MobileDrivingControls from "@/components/ui-hud/MobileDrivingControls";
import DrivingAudio from "@/components/experience/DrivingAudio";
import ScrollAudioEffects from "@/components/layout/scroll-audio-effects";
import { Navbar } from "@/components/layout/navbar";
import Hero from "@/components/sections/Hero/hero";
import About from "@/components/sections/about";
import Services from "@/components/sections/service";
import Skills from "@/components/sections/skills";
import Experience from "@/components/sections/experience";
import Projects from "@/components/sections/projects";
import MobileApps from "@/components/sections/mobile-apps";
import DeveloperContact from "@/components/sections/developer-contact";
import Contact from "@/components/sections/contact";

const ExperienceCanvas = dynamic(
  () => import("@/components/experience/ExperienceCanvas"),
  {
    ssr: false,
    loading: () => (
      <div className="fixed inset-0 z-0 flex flex-col items-center justify-center gap-3 bg-[#0f1318] text-white">
        <span className="text-xs font-mono tracking-[0.25em] uppercase text-amber-400">
          The Developer&apos;s Road
        </span>
        <span className="text-sm text-white/70">
          Loading 3D driving experience...
        </span>
      </div>
    ),
  }
);

export default function DevelopersRoadApp() {
  const viewMode = useDrivingStore((s) => s.viewMode);
  const setViewMode = useDrivingStore((s) => s.setViewMode);

  const handleWebGLFallback = useCallback(() => {
    setViewMode("classic");
  }, [setViewMode]);

  if (viewMode === "classic") {
    return (
      <div className="relative">
        <Navbar />
        <Hero />
        <About />
        <Services />
        <Skills />
        <Experience />
        <Projects />
        <MobileApps />
        <DeveloperContact />
        <Contact />
        <ScrollAudioEffects />

        {/* Floating return-to-3D button */}
        <button
          type="button"
          onClick={() => setViewMode("3d")}
          className="fixed bottom-5 left-5 z-50 inline-flex items-center gap-2 rounded-full bg-neutral-950/90 text-white border border-white/15 px-4 py-2.5 text-xs font-semibold shadow-[0_12px_30px_rgba(0,0,0,0.45)] hover:bg-neutral-900 transition-all cursor-pointer"
        >
          <Car className="size-4 text-orange-400" />
          <span>Drive 3D Road</span>
        </button>
      </div>
    );
  }

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#0f1318]">
      <ExperienceCanvas onWebGLUnavailable={handleWebGLFallback} />
      <DashboardHUD />
      <DestinationPanel />
      <MobileDrivingControls />
      <DrivingAudio />
    </main>
  );
}
