"use client";

import { useEffect, useRef } from "react";
import { useDrivingStore } from "@/store/drivingStore";

export const touchControls = {
  forward: false,
  backward: false,
  left: false,
  right: false,
  brake: false,
};

export function useDrivingControls() {
  const keysRef = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
    brake: false,
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in an input
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      const state = useDrivingStore.getState();

      if (key === "w" || e.key === "ArrowUp") {
        if (e.key === "ArrowUp") e.preventDefault();
        keysRef.current.forward = true;
        if (!state.hasInteracted) state.markInteracted();
      } else if (key === "s" || e.key === "ArrowDown") {
        if (e.key === "ArrowDown") e.preventDefault();
        keysRef.current.backward = true;
        if (!state.hasInteracted) state.markInteracted();
      } else if (key === "a" || e.key === "ArrowLeft") {
        keysRef.current.left = true;
        if (!state.hasInteracted) state.markInteracted();
      } else if (key === "d" || e.key === "ArrowRight") {
        keysRef.current.right = true;
        if (!state.hasInteracted) state.markInteracted();
      } else if (e.code === "Space") {
        e.preventDefault();
        keysRef.current.brake = true;
      } else if (key === "e") {
        if (state.activePanel) {
          state.closePanel();
        } else if (state.nearbySign) {
          state.openPanel(state.nearbySign);
        }
      } else if (e.key === "Escape" && state.activePanel) {
        state.closePanel();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key === "w" || e.key === "ArrowUp") keysRef.current.forward = false;
      else if (key === "s" || e.key === "ArrowDown")
        keysRef.current.backward = false;
      else if (key === "a" || e.key === "ArrowLeft")
        keysRef.current.left = false;
      else if (key === "d" || e.key === "ArrowRight")
        keysRef.current.right = false;
      else if (e.code === "Space") keysRef.current.brake = false;
    };

    const onBlur = () => {
      keysRef.current.forward = false;
      keysRef.current.backward = false;
      keysRef.current.left = false;
      keysRef.current.right = false;
      keysRef.current.brake = false;
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, []);

  return keysRef;
}
