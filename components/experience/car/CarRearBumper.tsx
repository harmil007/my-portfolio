"use client";

import React from "react";
import { Text } from "@react-three/drei";

export default function CarRearBumper() {
  return (
    <group name="car-rear-bumper">
      {/* Sculpted Lower Satin-Dark Rear Bumper Valance */}
      <mesh position={[0, 0.34, 2.01]} castShadow>
        <boxGeometry args={[1.64, 0.18, 0.12]} />
        <meshStandardMaterial
          color="#171b22"
          roughness={0.58}
          metalness={0.22}
        />
      </mesh>

      {/* Rear Diffuser Center Section + 4 Aero Strakes */}
      <mesh position={[0, 0.275, 2.045]}>
        <boxGeometry args={[1.18, 0.09, 0.08]} />
        <meshStandardMaterial
          color="#101318"
          roughness={0.68}
          metalness={0.18}
        />
      </mesh>
      {[-0.36, -0.12, 0.12, 0.36].map((fx, idx) => (
        <mesh key={idx} position={[fx, 0.265, 2.085]}>
          <boxGeometry args={[0.022, 0.085, 0.06]} />
          <meshStandardMaterial color="#252b36" roughness={0.5} />
        </mesh>
      ))}

      {/* Dual Brushed-Chrome Exhaust Outlets (Outer Sleeve + Dark Bore) */}
      {[-0.56, 0.56].map((ex, idx) => (
        <group key={idx} position={[ex, 0.29, 2.07]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.058, 0.058, 0.11, 16]} />
            <meshStandardMaterial
              color="#d1d5db"
              metalness={0.92}
              roughness={0.18}
            />
          </mesh>
          <mesh position={[0, 0, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.044, 0.044, 0.09, 14]} />
            <meshStandardMaterial color="#090b0f" roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* Slim Outer Bumper Reflectors */}
      {[-0.68, 0.68].map((rx, idx) => (
        <mesh key={idx} position={[rx, 0.39, 2.072]}>
          <boxGeometry args={[0.18, 0.022, 0.014]} />
          <meshStandardMaterial
            color="#b91c1c"
            emissive="#7f1d1d"
            emissiveIntensity={0.45}
            roughness={0.25}
          />
        </mesh>
      ))}

      {/* 4 Ultrasonic Parking Sensors Integrated into Bumper */}
      {[-0.52, -0.22, 0.22, 0.52].map((px, idx) => (
        <mesh key={idx} position={[px, 0.42, 2.074]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.013, 0.013, 0.01, 8]} />
          <meshStandardMaterial color="#1f242d" roughness={0.5} />
        </mesh>
      ))}

      {/* Rear Backup Camera Lens Above License Plate */}
      <mesh position={[0, 0.595, 2.065]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.016, 0.016, 0.02, 10]} />
        <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.15} />
      </mesh>

      {/* Preserved HG-01 License Plate with Metallic Frame, Screws & Subtle Plate Illumination */}
      <group position={[0, 0.5, 2.07]}>
        {/* Metallic Outer Frame */}
        <mesh position={[0, 0, -0.004]}>
          <boxGeometry args={[0.55, 0.175, 0.016]} />
          <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.28} />
        </mesh>
        {/* Black Rectangular Plate Background */}
        <mesh position={[0, 0, 0.006]}>
          <boxGeometry args={[0.52, 0.15, 0.012]} />
          <meshStandardMaterial color="#111827" roughness={0.32} />
        </mesh>
        {/* Corner Mounting Screws */}
        {[-0.22, 0.22].map((sx, idx) => (
          <mesh key={idx} position={[sx, 0.045, 0.014]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.007, 0.007, 0.006, 8]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.25} />
          </mesh>
        ))}
        {/* Subtle Warm Plate-Light Strip */}
        <mesh position={[0, 0.082, 0.016]}>
          <boxGeometry args={[0.24, 0.01, 0.012]} />
          <meshStandardMaterial
            color="#fff7ed"
            emissive="#fde68a"
            emissiveIntensity={1.2}
          />
        </mesh>
        {/* Preserved Orange/Golden HG-01 Typography */}
        <Text
          position={[0, 0, 0.016]}
          fontSize={0.105}
          color="#f97316"
          anchorX="center"
          anchorY="middle"
        >
          HG-01
        </Text>
      </group>
    </group>
  );
}
