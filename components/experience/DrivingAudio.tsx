"use client";

import { useEffect, useRef } from "react";
import { drivingTelemetry, useDrivingStore } from "@/store/drivingStore";

/**
 * Optional ambient Web Audio synthesizer for subtle engine purr and destination arrival chimes.
 * Muted by default and only initializes after explicit user opt-in.
 */
export default function DrivingAudio() {
  const soundEnabled = useDrivingStore((s) => s.soundEnabled);
  const nearbySign = useDrivingStore((s) => s.nearbySign);
  const viewMode = useDrivingStore((s) => s.viewMode);

  const ctxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const prevSignRef = useRef<string | null>(null);

  useEffect(() => {
    if (!soundEnabled || viewMode !== "3d") {
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
        oscRef.current = null;
        gainRef.current = null;
      }
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.value = 54;

    filter.type = "lowpass";
    filter.frequency.value = 180;

    gain.gain.value = 0.02;

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start();

    ctxRef.current = ctx;
    oscRef.current = osc;
    gainRef.current = gain;

    const interval = setInterval(() => {
      if (!ctxRef.current || !oscRef.current || !gainRef.current) return;
      const speedAbs = Math.abs(drivingTelemetry.speed);
      const targetFreq = 52 + speedAbs * 2.1;
      const targetGain = 0.018 + Math.min(0.035, speedAbs * 0.0014);
      const now = ctxRef.current.currentTime;
      oscRef.current.frequency.setTargetAtTime(targetFreq, now, 0.12);
      gainRef.current.gain.setTargetAtTime(targetGain, now, 0.12);
    }, 90);

    return () => {
      clearInterval(interval);
      ctx.close().catch(() => {});
      ctxRef.current = null;
      oscRef.current = null;
      gainRef.current = null;
    };
  }, [soundEnabled, viewMode]);

  // Soft arrival chime when entering a milestone zone
  useEffect(() => {
    if (
      !soundEnabled ||
      viewMode !== "3d" ||
      !nearbySign ||
      nearbySign === prevSignRef.current ||
      !ctxRef.current
    ) {
      prevSignRef.current = nearbySign;
      return;
    }

    prevSignRef.current = nearbySign;
    const ctx = ctxRef.current;
    const now = ctx.currentTime;
    const chime = ctx.createOscillator();
    const chimeGain = ctx.createGain();

    chime.type = "sine";
    chime.frequency.setValueAtTime(523.25, now); // C5
    chime.frequency.exponentialRampToValueAtTime(659.25, now + 0.14); // E5

    chimeGain.gain.setValueAtTime(0.04, now);
    chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

    chime.connect(chimeGain);
    chimeGain.connect(ctx.destination);
    chime.start(now);
    chime.stop(now + 0.46);
  }, [nearbySign, soundEnabled, viewMode]);

  return null;
}
