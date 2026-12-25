"use client";

import React from "react";
import { ChevronLeft, ChevronRight, ArrowUp, Square } from "lucide-react";
import { touchControls } from "@/hooks/useDrivingControls";
import { useDrivingStore } from "@/store/drivingStore";
import { useDeviceCapabilities } from "@/hooks/useDeviceCapabilities";

export default function MobileDrivingControls() {
  const activePanel = useDrivingStore((s) => s.activePanel);
  const markInteracted = useDrivingStore((s) => s.markInteracted);
  const { isMobile } = useDeviceCapabilities();

  if (!isMobile || activePanel) return null;

  const bindTouch = (key: keyof typeof touchControls) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      touchControls[key] = true;
      markInteracted();
    },
    onPointerUp: () => {
      touchControls[key] = false;
    },
    onPointerLeave: () => {
      touchControls[key] = false;
    },
    onPointerCancel: () => {
      touchControls[key] = false;
    },
  });

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-30 flex items-center justify-between px-4 select-none">
      {/* Left / Right Steering */}
      <div className="pointer-events-auto flex items-center gap-2.5">
        <button
          type="button"
          aria-label="Steer left"
          {...bindTouch("left")}
          className="flex size-14 items-center justify-center rounded-2xl bg-neutral-950/80 backdrop-blur-md border border-white/15 text-white active:scale-95 active:bg-white/20 shadow-[0_8px_20px_rgba(0,0,0,0.45)]"
        >
          <ChevronLeft className="size-6" />
        </button>
        <button
          type="button"
          aria-label="Steer right"
          {...bindTouch("right")}
          className="flex size-14 items-center justify-center rounded-2xl bg-neutral-950/80 backdrop-blur-md border border-white/15 text-white active:scale-95 active:bg-white/20 shadow-[0_8px_20px_rgba(0,0,0,0.45)]"
        >
          <ChevronRight className="size-6" />
        </button>
      </div>

      {/* Brake / Accelerate Pedals */}
      <div className="pointer-events-auto flex items-center gap-2.5">
        <button
          type="button"
          aria-label="Brake"
          {...bindTouch("brake")}
          className="flex size-14 items-center justify-center rounded-2xl bg-neutral-950/80 backdrop-blur-md border border-red-400/30 text-red-300 active:scale-95 active:bg-red-500/20 shadow-[0_8px_20px_rgba(0,0,0,0.45)]"
        >
          <Square className="size-5" />
        </button>
        <button
          type="button"
          aria-label="Accelerate"
          {...bindTouch("forward")}
          className="flex size-16 items-center justify-center rounded-2xl bg-orange-500/90 backdrop-blur-md border border-orange-300/40 text-white active:scale-95 active:bg-orange-400 shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
        >
          <ArrowUp className="size-7" />
        </button>
      </div>
    </div>
  );
}
