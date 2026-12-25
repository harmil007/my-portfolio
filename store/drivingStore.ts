import { create } from "zustand";
import type { DestinationId } from "@/lib/portfolioData";

/**
 * High-frequency telemetry updated every animation frame without triggering React re-renders.
 */
export const drivingTelemetry = {
  t: 0.015,
  speed: 0, // m/s (1 m/s = 3.6 km/h)
  lateralOffset: 0, // meters from road center (-3.2 to +3.2)
  steerAngle: 0, // radians
  distanceKm: 0,
};

interface DrivingStoreState {
  viewMode: "3d" | "classic";
  activePanel: DestinationId | null;
  currentZone: DestinationId;
  nearbySign: DestinationId | null;
  autoDrive: boolean;
  soundEnabled: boolean;
  hasInteracted: boolean;
  jumpRequest: { t: number; openPanel?: DestinationId; nonce: number } | null;

  setViewMode: (mode: "3d" | "classic") => void;
  openPanel: (id: DestinationId) => void;
  closePanel: () => void;
  setCurrentZone: (id: DestinationId) => void;
  setNearbySign: (id: DestinationId | null) => void;
  toggleAutoDrive: () => void;
  setAutoDrive: (enabled: boolean) => void;
  toggleSound: () => void;
  markInteracted: () => void;
  jumpToDestination: (id: DestinationId, t: number, openPanel?: boolean) => void;
  clearJumpRequest: () => void;
}

export const useDrivingStore = create<DrivingStoreState>((set) => ({
  viewMode: "3d",
  activePanel: null,
  currentZone: "start",
  nearbySign: "start",
  autoDrive: false,
  soundEnabled: false,
  hasInteracted: false,
  jumpRequest: null,

  setViewMode: (viewMode) => set({ viewMode }),
  openPanel: (id) => set({ activePanel: id, hasInteracted: true }),
  closePanel: () => set({ activePanel: null }),
  setCurrentZone: (currentZone) => set({ currentZone }),
  setNearbySign: (nearbySign) => set({ nearbySign }),
  toggleAutoDrive: () =>
    set((s) => ({ autoDrive: !s.autoDrive, hasInteracted: true })),
  setAutoDrive: (autoDrive) => set({ autoDrive }),
  toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),
  markInteracted: () => set({ hasInteracted: true }),
  jumpToDestination: (id, t, openPanel = true) =>
    set({
      jumpRequest: {
        t,
        openPanel: openPanel ? id : undefined,
        nonce: Date.now(),
      },
      currentZone: id,
      nearbySign: id,
      hasInteracted: true,
    }),
  clearJumpRequest: () => set({ jumpRequest: null }),
}));
