"use client";

import React, { useMemo } from "react";
import * as THREE from "three";
import { createRearGlassDefrosterTexture } from "./carMaterials";

/**
 * Builds a curved rear windshield mesh that conforms to the fastback roofline & crown.
 */
function buildCurvedRearWindshield(): THREE.BufferGeometry {
  const segX = 10;
  const segZ = 6;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iz = 0; iz <= segZ; iz++) {
    const v = iz / segZ; // 0 = top near roof, 1 = bottom near trunk
    const z = THREE.MathUtils.lerp(0.45, 1.35, v);
    const halfW = THREE.MathUtils.lerp(0.55, 0.66, v);
    const baseY = THREE.MathUtils.lerp(1.225, 0.905, v);
    const crown = THREE.MathUtils.lerp(0.036, 0.024, v);

    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX; // 0 = left, 1 = right
      const nx = (u - 0.5) * 2;
      const x = nx * halfW;
      const y = baseY + (1 - nx * nx) * crown;
      positions.push(x, y, z);
      uvs.push(u, 1 - v);
    }
  }

  const cols = segX + 1;
  for (let iz = 0; iz < segZ; iz++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iz * cols + ix;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds curved front windshield conforming to the sculpted hood-to-roof transition.
 */
function buildCurvedFrontWindshield(): THREE.BufferGeometry {
  const segX = 8;
  const segZ = 4;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let iz = 0; iz <= segZ; iz++) {
    const v = iz / segZ;
    const z = THREE.MathUtils.lerp(-0.76, -0.24, v);
    const halfW = THREE.MathUtils.lerp(0.68, 0.56, v);
    const baseY = THREE.MathUtils.lerp(0.79, 1.215, v);
    const crown = THREE.MathUtils.lerp(0.025, 0.036, v);

    for (let ix = 0; ix <= segX; ix++) {
      const nx = (ix / segX - 0.5) * 2;
      const x = nx * halfW;
      const y = baseY + (1 - nx * nx) * crown;
      positions.push(x, y, z);
    }
  }

  const cols = segX + 1;
  for (let iz = 0; iz < segZ; iz++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iz * cols + ix;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export default function CarWindows() {
  const rearGlassGeo = useMemo(() => buildCurvedRearWindshield(), []);
  const frontGlassGeo = useMemo(() => buildCurvedFrontWindshield(), []);
  const defrosterTex = useMemo(() => createRearGlassDefrosterTexture(), []);

  return (
    <group name="car-windows">
      {/* Subtle Interior Silhouette visible behind tinted glass */}
      <group name="interior-silhouette">
        {/* Rear Parcel Shelf */}
        <mesh position={[0, 0.86, 0.95]}>
          <boxGeometry args={[1.18, 0.04, 0.55]} />
          <meshStandardMaterial color="#12151b" roughness={0.9} />
        </mesh>
        {/* Front Seatbacks & Headrests */}
        {[-0.32, 0.32].map((sx, idx) => (
          <group key={idx} position={[sx, 0.92, 0.16]}>
            <mesh rotation={[-0.18, 0, 0]}>
              <boxGeometry args={[0.38, 0.36, 0.12]} />
              <meshStandardMaterial color="#161a22" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.24, 0.04]} rotation={[-0.12, 0, 0]}>
              <boxGeometry args={[0.2, 0.14, 0.09]} />
              <meshStandardMaterial color="#1b2029" roughness={0.8} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Rear Rubber Seal & Ceramic Frit Border */}
      <mesh geometry={rearGlassGeo} position={[0, -0.004, 0]} scale={[1.05, 1, 1.03]}>
        <meshStandardMaterial color="#0b0d12" roughness={0.78} />
      </mesh>

      {/* Curved Tinted Rear Windshield */}
      <mesh geometry={rearGlassGeo}>
        <meshPhysicalMaterial
          color="#0c121b"
          metalness={0.12}
          roughness={0.05}
          clearcoat={1.0}
          clearcoatRoughness={0.03}
          transparent
          opacity={0.84}
          envMapIntensity={1.85}
        />
      </mesh>

      {/* Rear Defroster Heating Filaments Overlay */}
      <mesh geometry={rearGlassGeo} position={[0, 0.003, 0]} scale={[0.94, 1, 0.95]}>
        <meshBasicMaterial
          map={defrosterTex}
          transparent
          depthWrite={false}
          opacity={0.85}
        />
      </mesh>

      {/* Curved Tinted Front Windshield */}
      <mesh geometry={frontGlassGeo}>
        <meshPhysicalMaterial
          color="#0c121b"
          metalness={0.12}
          roughness={0.05}
          clearcoat={1.0}
          clearcoatRoughness={0.03}
          transparent
          opacity={0.86}
          envMapIntensity={1.85}
        />
      </mesh>

      {/* Side Tinted Glass Panels & B-Pillars (tucked flush into tumblehome) */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh
            position={[side * 0.68, 0.98, 0.06]}
            rotation={[0, 0, -side * 0.36]}
          >
            <boxGeometry args={[0.02, 0.28, 0.92]} />
            <meshPhysicalMaterial
              color="#0c121b"
              metalness={0.1}
              roughness={0.06}
              clearcoat={1.0}
              transparent
              opacity={0.86}
              envMapIntensity={1.7}
            />
          </mesh>
          {/* Gloss Black B-Pillar */}
          <mesh
            position={[side * 0.685, 0.985, 0.08]}
            rotation={[0, 0, -side * 0.36]}
          >
            <boxGeometry args={[0.026, 0.3, 0.08]} />
            <meshStandardMaterial color="#101318" roughness={0.28} metalness={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
