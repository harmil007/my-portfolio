"use client";

import { useSyncExternalStore } from "react";

export interface DeviceCapabilities {
  checked: boolean;
  webGLSupported: boolean;
  isMobile: boolean;
  isLowPower: boolean;
  prefersReducedMotion: boolean;
}

const SERVER_SNAPSHOT: DeviceCapabilities = {
  checked: false,
  webGLSupported: true,
  isMobile: false,
  isLowPower: false,
  prefersReducedMotion: false,
};

let cachedClientSnapshot: DeviceCapabilities | null = null;

function getClientSnapshot(): DeviceCapabilities {
  if (cachedClientSnapshot) return cachedClientSnapshot;

  let webGLSupported = false;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2") ||
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl");
    webGLSupported = Boolean(gl);
  } catch {
    webGLSupported = false;
  }

  const isCoarse = window.matchMedia("(pointer: coarse)").matches;
  const isNarrow = window.innerWidth < 768;
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const cores = navigator.hardwareConcurrency || 8;

  cachedClientSnapshot = {
    checked: true,
    webGLSupported,
    isMobile: isCoarse || isNarrow,
    isLowPower: cores <= 4 || prefersReducedMotion,
    prefersReducedMotion,
  };

  return cachedClientSnapshot;
}

function subscribe(callback: () => void) {
  const onResize = () => {
    cachedClientSnapshot = null;
    callback();
  };
  window.addEventListener("resize", onResize);
  return () => window.removeEventListener("resize", onResize);
}

export function useDeviceCapabilities(): DeviceCapabilities {
  return useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    () => SERVER_SNAPSHOT
  );
}
