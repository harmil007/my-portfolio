"use client";

import * as THREE from "three";

/**
 * Generates a procedural tire tread bump/roughness CanvasTexture (zero network cost).
 */
export function createTireTreadTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#888888";
  ctx.fillRect(0, 0, 256, 256);

  // Circumferential grooves
  ctx.fillStyle = "#222222";
  [54, 108, 148, 202].forEach((x) => {
    ctx.fillRect(x, 0, 10, 256);
  });

  // Angled shoulder sipes
  ctx.strokeStyle = "#2a2a2a";
  ctx.lineWidth = 6;
  for (let y = 0; y < 256; y += 24) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(50, y + 14);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(256, y);
    ctx.lineTo(206, y + 14);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 6);
  return tex;
}

/**
 * Generates a subtle rear-window defroster grid + dark ceramic frit border texture.
 */
export function createRearGlassDefrosterTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  ctx.clearRect(0, 0, 512, 256);

  // Subtle horizontal defroster heating filaments
  ctx.strokeStyle = "rgba(180, 130, 95, 0.34)";
  ctx.lineWidth = 2;
  for (let i = 1; i <= 9; i++) {
    const y = (i / 10) * 256;
    ctx.beginPath();
    ctx.moveTo(26, y);
    ctx.lineTo(486, y);
    ctx.stroke();
  }

  // Side vertical bus bars
  ctx.strokeStyle = "rgba(30, 34, 42, 0.55)";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(22, 16);
  ctx.lineTo(22, 240);
  ctx.moveTo(490, 16);
  ctx.lineTo(490, 240);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a soft radial ground contact shadow texture for under the chassis.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createRadialGradient(128, 256, 20, 128, 256, 135);
  grad.addColorStop(0, "rgba(6, 8, 12, 0.72)");
  grad.addColorStop(0.55, "rgba(6, 8, 12, 0.42)");
  grad.addColorStop(1, "rgba(6, 8, 12, 0.0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);

  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}
