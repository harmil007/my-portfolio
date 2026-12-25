"use client";

import React, { forwardRef } from "react";
import * as THREE from "three";

const CarRearLights = forwardRef<THREE.MeshStandardMaterial>(
  function CarRearLights(_props, brakeMatRef) {
    return (
      <group name="car-rear-lights">
        {/* Smoked Tail Lamp Housing Recessed into Rear Fascia */}
        <mesh position={[0, 0.65, 2.02]}>
          <boxGeometry args={[1.56, 0.115, 0.07]} />
          <meshPhysicalMaterial
            color="#11090c"
            roughness={0.12}
            metalness={0.35}
            clearcoat={1.0}
          />
        </mesh>

        {/* Full-Width Thin LED Light Blade */}
        <mesh position={[0, 0.665, 2.058]}>
          <boxGeometry args={[1.48, 0.022, 0.015]} />
          <meshStandardMaterial
            ref={brakeMatRef}
            color="#ef4444"
            emissive="#ef4444"
            emissiveIntensity={1.4}
          />
        </mesh>

        {/* Individual Segmented LED Elements on Left & Right Clusters */}
        {[-1, 1].map((side) => (
          <group key={side}>
            {[0, 1, 2, 3, 4].map((seg) => (
              <mesh
                key={seg}
                position={[side * (0.42 + seg * 0.068), 0.642, 2.06]}
                rotation={[0, 0, side * 0.18]}
              >
                <boxGeometry args={[0.042, 0.055, 0.016]} />
                <meshStandardMaterial
                  color="#ff2a2a"
                  emissive="#ef4444"
                  emissiveIntensity={1.85}
                />
              </mesh>
            ))}

            {/* Amber Turn-Signal Accent Strip */}
            <mesh position={[side * 0.56, 0.605, 2.059]}>
              <boxGeometry args={[0.26, 0.016, 0.014]} />
              <meshStandardMaterial
                color="#f59e0b"
                emissive="#f59e0b"
                emissiveIntensity={0.85}
              />
            </mesh>
          </group>
        ))}

        {/* Center High-Mount Stop Lamp (CHMSL) at Top of Rear Windshield */}
        <mesh position={[0, 1.215, 0.49]} rotation={[-0.35, 0, 0]}>
          <boxGeometry args={[0.34, 0.024, 0.03]} />
          <meshStandardMaterial
            color="#ef4444"
            emissive="#ef4444"
            emissiveIntensity={1.4}
          />
        </mesh>
      </group>
    );
  }
);

export default CarRearLights;
