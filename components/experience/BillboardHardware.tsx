"use client";

import React, { useMemo, useEffect } from "react";
import * as THREE from "three";

/**
 * Generates a procedural matte charcoal signboard texture with subtle
 * brushed grain and 4 soft warm-white (3500K-4000K) overhead spotlight pools.
 */
function createLitCharcoalTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  // Base matte charcoal
  ctx.fillStyle = "#1b2028";
  ctx.fillRect(0, 0, 512, 256);

  // Subtle surface grain / weathering
  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 256;
    const v = 22 + Math.floor(Math.random() * 14);
    ctx.fillStyle = `rgba(${v + 8}, ${v + 10}, ${v + 14}, 0.35)`;
    ctx.fillRect(x, y, 2, 1);
  }

  // 4 warm-white overhead light falloff cones matching the 4 physical fixtures
  const lampXs = [0.16, 0.386, 0.613, 0.84];
  for (const lx of lampXs) {
    const cx = lx * 512;
    const grad = ctx.createRadialGradient(cx, 6, 4, cx, 128, 175);
    grad.addColorStop(0, "rgba(255, 244, 218, 0.42)");
    grad.addColorStop(0.38, "rgba(255, 234, 196, 0.2)");
    grad.addColorStop(0.75, "rgba(255, 224, 178, 0.06)");
    grad.addColorStop(1, "rgba(255, 220, 170, 0.0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);
  }

  // Subtle recessed inner border seam
  ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
  ctx.lineWidth = 2;
  ctx.strokeRect(8, 8, 496, 240);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

interface BillboardAssemblyProps {
  width: number;
  height: number;
  centerY: number;
  accentHex: string;
  isHighlighted?: boolean;
}

/**
 * Reusable physical highway billboard construction:
 * - Thick brushed steel outer frame, corner gussets, and bolts
 * - Rear structural horizontal cross-bars
 * - Matte charcoal surface with baked 4-lamp warm-white illumination
 * - 4 physical overhead LED spotlight housings with brackets, arms & conduit
 */
export default function BillboardAssembly({
  width,
  height,
  centerY,
  accentHex,
  isHighlighted = false,
}: BillboardAssemblyProps) {
  const boardTex = useMemo(() => createLitCharcoalTexture(), []);

  useEffect(() => {
    return () => {
      boardTex.dispose();
    };
  }, [boardTex]);

  const depth = 0.18;
  const frameThick = 0.11;
  const halfW = width * 0.5;
  const halfH = height * 0.5;
  const topY = centerY + halfH;
  const bottomY = centerY - halfH;

  // 4 evenly spaced spotlight X positions along the upper edge
  const lampXs = [
    -width * 0.34,
    -width * 0.113,
    width * 0.113,
    width * 0.34,
  ];

  // 4 corner bolt positions
  const corners: [number, number][] = [
    [-halfW + 0.08, topY - 0.08],
    [halfW - 0.08, topY - 0.08],
    [-halfW + 0.08, bottomY + 0.08],
    [halfW - 0.08, bottomY + 0.08],
  ];

  return (
    <group>
      {/* Main Textured Matte Charcoal Signboard with Soft Warm Light Shades */}
      <mesh position={[0, centerY, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial
          map={boardTex}
          emissiveMap={boardTex}
          emissive="#ffe7ba"
          emissiveIntensity={isHighlighted ? 0.5 : 0.34}
          roughness={0.58}
          metalness={0.18}
        />
      </mesh>

      {/* Outer Brushed Steel Frame (Top, Bottom, Left, Right) */}
      <mesh position={[0, topY + frameThick * 0.35, 0.01]} castShadow>
        <boxGeometry args={[width + frameThick * 2, frameThick, depth + 0.06]} />
        <meshStandardMaterial color="#303640" metalness={0.72} roughness={0.32} />
      </mesh>
      <mesh position={[0, bottomY - frameThick * 0.35, 0.01]} castShadow>
        <boxGeometry args={[width + frameThick * 2, frameThick, depth + 0.06]} />
        <meshStandardMaterial color="#303640" metalness={0.72} roughness={0.32} />
      </mesh>
      <mesh position={[-halfW - frameThick * 0.35, centerY, 0.01]} castShadow>
        <boxGeometry args={[frameThick, height + frameThick, depth + 0.06]} />
        <meshStandardMaterial color="#303640" metalness={0.72} roughness={0.32} />
      </mesh>
      <mesh position={[halfW + frameThick * 0.35, centerY, 0.01]} castShadow>
        <boxGeometry args={[frameThick, height + frameThick, depth + 0.06]} />
        <meshStandardMaterial color="#303640" metalness={0.72} roughness={0.32} />
      </mesh>

      {/* Rear Horizontal Structural Support Channels */}
      <mesh position={[0, centerY + height * 0.25, -depth * 0.5 - 0.05]}>
        <boxGeometry args={[width * 0.92, 0.12, 0.08]} />
        <meshStandardMaterial color="#252a32" metalness={0.65} roughness={0.4} />
      </mesh>
      <mesh position={[0, centerY - height * 0.25, -depth * 0.5 - 0.05]}>
        <boxGeometry args={[width * 0.92, 0.12, 0.08]} />
        <meshStandardMaterial color="#252a32" metalness={0.65} roughness={0.4} />
      </mesh>

      {/* Corner Reinforcement Gussets & Hex Bolts */}
      {corners.map(([cx, cy], idx) => (
        <group key={idx} position={[cx, cy, depth * 0.5 + 0.015]}>
          <mesh>
            <boxGeometry args={[0.18, 0.18, 0.02]} />
            <meshStandardMaterial
              color="#3c434f"
              metalness={0.75}
              roughness={0.28}
            />
          </mesh>
          <mesh position={[0, 0, 0.015]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.02, 6]} />
            <meshStandardMaterial
              color="#8b94a3"
              metalness={0.85}
              roughness={0.22}
            />
          </mesh>
        </group>
      ))}

      {/* Thin Brand / Destination Accent Strip along Upper Inner Edge */}
      <mesh position={[0, topY - 0.06, depth * 0.5 + 0.01]}>
        <boxGeometry args={[width - 0.24, 0.065, 0.02]} />
        <meshStandardMaterial
          color={accentHex}
          emissive={accentHex}
          emissiveIntensity={isHighlighted ? 2.0 : 0.95}
        />
      </mesh>

      {/* Electrical Conduit Bar connecting the 4 Overhead Lights */}
      <mesh position={[0, topY + 0.18, 0.02]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.024, 0.024, width * 0.74, 8]} />
        <meshStandardMaterial color="#272c35" metalness={0.7} roughness={0.35} />
      </mesh>

      {/* FOUR PHYSICAL OVERHEAD LED SPOTLIGHT FIXTURES */}
      {lampXs.map((lx, idx) => (
        <group key={idx} position={[lx, topY + 0.14, 0.04]}>
          {/* Vertical Mounting Bracket */}
          <mesh position={[0, 0.02, 0]}>
            <boxGeometry args={[0.12, 0.14, 0.12]} />
            <meshStandardMaterial
              color="#343b46"
              metalness={0.75}
              roughness={0.3}
            />
          </mesh>

          {/* Forward Adjustable Extension Arm */}
          <mesh position={[0, 0.12, 0.26]} rotation={[0.22, 0, 0]}>
            <boxGeometry args={[0.05, 0.05, 0.55]} />
            <meshStandardMaterial
              color="#434b59"
              metalness={0.75}
              roughness={0.3}
            />
          </mesh>

          {/* Metal Lamp Housing Hood aimed down toward signboard */}
          <group position={[0, 0.06, 0.54]} rotation={[-0.65, 0, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.38, 0.1, 0.22]} />
              <meshStandardMaterial
                color="#232830"
                metalness={0.7}
                roughness={0.35}
              />
            </mesh>
            {/* Recessed Warm-White (3500K-4000K) LED Diffuser Panel */}
            <mesh position={[0, -0.048, 0]}>
              <planeGeometry args={[0.32, 0.16]} />
              <meshStandardMaterial
                color="#fff6e3"
                emissive="#ffe2ad"
                emissiveIntensity={isHighlighted ? 2.6 : 1.9}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}
