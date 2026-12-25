"use client";

import React, { useMemo } from "react";
import { createContactShadowTexture } from "./carMaterials";

export default function CarDetails() {
  const contactShadowTex = useMemo(() => createContactShadowTexture(), []);

  return (
    <group name="car-details">
      {/* Ground Contact Shadow under Chassis */}
      <mesh position={[0, 0.022, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.5, 4.9]} />
        <meshBasicMaterial
          map={contactShadowTex}
          transparent
          depthWrite={false}
        />
      </mesh>

      {/* Aerodynamic Side Skirts */}
      {[-0.91, 0.91].map((sx, idx) => (
        <mesh key={idx} position={[sx, 0.22, 0.02]} castShadow>
          <boxGeometry args={[0.07, 0.055, 1.98]} />
          <meshStandardMaterial
            color="#151820"
            roughness={0.58}
            metalness={0.25}
          />
        </mesh>
      ))}

      {/* Flush Metallic Door Handles */}
      {[-0.925, 0.925].map((hx, idx) => (
        <mesh key={idx} position={[hx, 0.72, 0.28]}>
          <boxGeometry args={[0.02, 0.028, 0.16]} />
          <meshStandardMaterial
            color="#cbd5e1"
            metalness={0.85}
            roughness={0.22}
          />
        </mesh>
      ))}

      {/* Sculpted Side-View Mirrors with Dark Mirror Glass */}
      {[-0.95, 0.95].map((mx, idx) => (
        <group key={idx} position={[mx, 0.84, -0.58]}>
          <mesh castShadow>
            <boxGeometry args={[0.16, 0.075, 0.11]} />
            <meshPhysicalMaterial
              color="#dfe4ec"
              metalness={0.62}
              roughness={0.22}
              clearcoat={1.0}
            />
          </mesh>
          <mesh position={[0, 0, 0.056]}>
            <planeGeometry args={[0.13, 0.058]} />
            <meshStandardMaterial
              color="#0f172a"
              metalness={0.95}
              roughness={0.08}
            />
          </mesh>
        </group>
      ))}

      {/* Front Grille & LED Headlight Clusters */}
      <mesh position={[0, 0.34, -2.06]}>
        <boxGeometry args={[1.12, 0.14, 0.04]} />
        <meshStandardMaterial color="#11141a" roughness={0.65} />
      </mesh>
      {[-0.64, 0.64].map((hx, idx) => (
        <mesh key={idx} position={[hx, 0.45, -2.04]}>
          <boxGeometry args={[0.32, 0.065, 0.04]} />
          <meshStandardMaterial
            color="#fff7d6"
            emissive="#fff3c4"
            emissiveIntensity={2.1}
          />
        </mesh>
      ))}
    </group>
  );
}
