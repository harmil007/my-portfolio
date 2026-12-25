"use client";

import React, { Suspense, useState, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import DrivingWorld from "./DrivingWorld";
import { useDeviceCapabilities } from "@/hooks/useDeviceCapabilities";

interface ExperienceCanvasProps {
  onWebGLUnavailable: () => void;
}

export default function ExperienceCanvas({
  onWebGLUnavailable,
}: ExperienceCanvasProps) {
  const { isMobile, isLowPower, webGLSupported, checked } =
    useDeviceCapabilities();
  const [canvasReady, setCanvasReady] = useState(false);

  useEffect(() => {
    if (checked && !webGLSupported) {
      onWebGLUnavailable();
    }
  }, [checked, webGLSupported, onWebGLUnavailable]);

  if (!checked || !webGLSupported) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-0 h-screen w-screen overflow-hidden bg-[#e8d7b9]">
      <Canvas
        shadows={!isMobile && !isLowPower}
        dpr={isMobile || isLowPower ? [1, 1.25] : [1, 1.75]}
        camera={{ fov: 56, near: 0.2, far: 350, position: [0, 5, 8] }}
        gl={{
          antialias: !isLowPower,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
        onCreated={() => setCanvasReady(true)}
      >
        <Suspense fallback={null}>
          <DrivingWorld isMobile={isMobile || isLowPower} />
        </Suspense>
      </Canvas>

      {/* Smooth golden-hour fade-in while WebGL initializes */}
      <div
        className={`pointer-events-none fixed inset-0 bg-[#0f1318] transition-opacity duration-700 flex flex-col items-center justify-center gap-3 ${
          canvasReady ? "opacity-0" : "opacity-100"
        }`}
      >
        <span className="text-xs font-mono tracking-[0.25em] uppercase text-amber-400">
          The Developer&apos;s Road
        </span>
        <span className="text-sm text-white/70">
          Preparing 3D highway...
        </span>
      </div>
    </div>
  );
}
