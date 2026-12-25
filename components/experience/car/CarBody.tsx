"use client";

import React, { useMemo } from "react";
import * as THREE from "three";

interface Station {
  z: number;
  halfW: number;
  yBottom: number;
  yBelt: number;
  yRoof: number;
  roofHalfW: number;
  crown: number;
}

/**
 * Builds a smooth, lofted GT fastback body shell with tumblehome, roof/hood crown,
 * and flared rear wheel haunches (zero primitive boxy edges).
 */
function buildSculptedBodyGeometry(): THREE.BufferGeometry {
  const stations: Station[] = [
    { z: -2.06, halfW: 0.72, yBottom: 0.23, yBelt: 0.42, yRoof: 0.43, roofHalfW: 0.56, crown: 0.02 },
    { z: -1.94, halfW: 0.84, yBottom: 0.22, yBelt: 0.54, yRoof: 0.56, roofHalfW: 0.68, crown: 0.03 },
    { z: -1.55, halfW: 0.91, yBottom: 0.21, yBelt: 0.66, yRoof: 0.69, roofHalfW: 0.76, crown: 0.035 },
    { z: -1.05, halfW: 0.92, yBottom: 0.21, yBelt: 0.74, yRoof: 0.77, roofHalfW: 0.78, crown: 0.03 },
    { z: -0.78, halfW: 0.91, yBottom: 0.21, yBelt: 0.77, yRoof: 0.8, roofHalfW: 0.76, crown: 0.025 },
    { z: -0.22, halfW: 0.9, yBottom: 0.21, yBelt: 0.79, yRoof: 1.22, roofHalfW: 0.64, crown: 0.035 },
    { z: 0.36, halfW: 0.91, yBottom: 0.21, yBelt: 0.8, yRoof: 1.23, roofHalfW: 0.63, crown: 0.035 },
    { z: 0.92, halfW: 0.93, yBottom: 0.21, yBelt: 0.82, yRoof: 1.05, roofHalfW: 0.67, crown: 0.03 },
    { z: 1.44, halfW: 0.94, yBottom: 0.22, yBelt: 0.84, yRoof: 0.88, roofHalfW: 0.74, crown: 0.028 },
    { z: 1.88, halfW: 0.89, yBottom: 0.24, yBelt: 0.82, yRoof: 0.84, roofHalfW: 0.73, crown: 0.022 },
    { z: 2.05, halfW: 0.82, yBottom: 0.28, yBelt: 0.75, yRoof: 0.76, roofHalfW: 0.68, crown: 0.015 },
  ];

  // Cross-section ring: 12 points around the perimeter (counter-clockwise looking from +Z)
  const ringCount = 12;
  const positions: number[] = [];
  const indices: number[] = [];

  for (const s of stations) {
    const midY = (s.yBottom + s.yBelt) * 0.5;
    const pts: [number, number][] = [
      [0, s.yBottom],
      [s.halfW * 0.82, s.yBottom + 0.01],
      [s.halfW * 0.98, midY - 0.06],
      [s.halfW, midY + 0.08],
      [s.halfW * 0.96, s.yBelt],
      [s.roofHalfW, s.yRoof],
      [0, s.yRoof + s.crown],
      [-s.roofHalfW, s.yRoof],
      [-s.halfW * 0.96, s.yBelt],
      [-s.halfW, midY + 0.08],
      [-s.halfW * 0.98, midY - 0.06],
      [-s.halfW * 0.82, s.yBottom + 0.01],
    ];
    for (const [px, py] of pts) {
      positions.push(px, py, s.z);
    }
  }

  // Connect adjacent station rings
  for (let i = 0; i < stations.length - 1; i++) {
    const rowA = i * ringCount;
    const rowB = (i + 1) * ringCount;
    for (let j = 0; j < ringCount; j++) {
      const nextJ = (j + 1) % ringCount;
      const a = rowA + j;
      const b = rowA + nextJ;
      const c = rowB + j;
      const d = rowB + nextJ;
      indices.push(a, c, b, b, c, d);
    }
  }

  // Front cap
  const frontCenterIdx = positions.length / 3;
  const f = stations[0];
  positions.push(0, (f.yBottom + f.yRoof) * 0.5, f.z - 0.03);
  for (let j = 0; j < ringCount; j++) {
    const nextJ = (j + 1) % ringCount;
    indices.push(frontCenterIdx, j, nextJ);
  }

  // Rear cap
  const rearCenterIdx = positions.length / 3;
  const r = stations[stations.length - 1];
  const lastRow = (stations.length - 1) * ringCount;
  positions.push(0, (r.yBottom + r.yRoof) * 0.5, r.z + 0.02);
  for (let j = 0; j < ringCount; j++) {
    const nextJ = (j + 1) % ringCount;
    indices.push(rearCenterIdx, lastRow + nextJ, lastRow + j);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export default function CarBody() {
  const bodyGeo = useMemo(() => buildSculptedBodyGeometry(), []);

  return (
    <group name="car-body">
      {/* Main Sculpted Metallic Body Shell */}
      <mesh geometry={bodyGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#dfe4ec"
          metalness={0.62}
          roughness={0.22}
          clearcoat={1.0}
          clearcoatRoughness={0.06}
          envMapIntensity={1.35}
        />
      </mesh>

      {/* Subtle Integrated Rear Lip Spoiler */}
      <mesh position={[0, 0.855, 1.94]} rotation={[0.14, 0, 0]} castShadow>
        <boxGeometry args={[1.44, 0.032, 0.16]} />
        <meshPhysicalMaterial
          color="#171b22"
          metalness={0.45}
          roughness={0.28}
          clearcoat={0.8}
        />
      </mesh>

      {/* Panel Gaps & Shutlines (Trunk, Rear Quarter, Doors) */}
      {/* Trunk Top Seam */}
      <mesh position={[0, 0.845, 1.48]}>
        <boxGeometry args={[1.26, 0.008, 0.012]} />
        <meshStandardMaterial color="#161a20" roughness={0.8} />
      </mesh>
      {/* Trunk Side Seams */}
      {[-0.63, 0.63].map((sx, idx) => (
        <mesh key={idx} position={[sx, 0.825, 1.72]} rotation={[0.08, 0, 0]}>
          <boxGeometry args={[0.01, 0.008, 0.48]} />
          <meshStandardMaterial color="#161a20" roughness={0.8} />
        </mesh>
      ))}
      {/* Door Vertical Shutlines */}
      {[-0.915, 0.915].map((dx, idx) => (
        <group key={idx}>
          <mesh position={[dx, 0.51, -0.68]}>
            <boxGeometry args={[0.012, 0.46, 0.01]} />
            <meshStandardMaterial color="#161a20" roughness={0.8} />
          </mesh>
          <mesh position={[dx, 0.52, 0.58]}>
            <boxGeometry args={[0.012, 0.48, 0.01]} />
            <meshStandardMaterial color="#161a20" roughness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
