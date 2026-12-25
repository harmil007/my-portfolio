"use client";

import React, { useRef, forwardRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import { drivingTelemetry } from "@/store/drivingStore";

interface CarProps {
  isBraking?: boolean;
}

const Car = forwardRef<THREE.Group, CarProps>(function Car(_props, ref) {
  const bodyRef = useRef<THREE.Group>(null);
  const wheelFL = useRef<THREE.Mesh>(null);
  const wheelFR = useRef<THREE.Mesh>(null);
  const wheelRL = useRef<THREE.Mesh>(null);
  const wheelRR = useRef<THREE.Mesh>(null);
  const brakeMatRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const spin = drivingTelemetry.speed * dt * 2.6;

    if (wheelFL.current) {
      wheelFL.current.rotation.x -= spin;
      wheelFL.current.rotation.y = drivingTelemetry.steerAngle * 0.45;
    }
    if (wheelFR.current) {
      wheelFR.current.rotation.x -= spin;
      wheelFR.current.rotation.y = drivingTelemetry.steerAngle * 0.45;
    }
    if (wheelRL.current) wheelRL.current.rotation.x -= spin;
    if (wheelRR.current) wheelRR.current.rotation.x -= spin;

    // Subtle suspension roll on turns
    if (bodyRef.current) {
      const targetRoll = -drivingTelemetry.steerAngle * 0.08;
      bodyRef.current.rotation.z = THREE.MathUtils.lerp(
        bodyRef.current.rotation.z,
        targetRoll,
        dt * 8
      );
    }

    // Glow taillights brighter at low/braking speed
    if (brakeMatRef.current) {
      const intensity = drivingTelemetry.speed < 0.5 ? 2.4 : 1.1;
      brakeMatRef.current.emissiveIntensity = intensity;
    }
  });

  return (
    <group ref={ref} name="player-car">
      <group ref={bodyRef}>
        {/* Main Lower Chassis */}
        <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.82, 0.5, 4.15]} />
          <meshStandardMaterial
            color="#f4f5f7"
            roughness={0.22}
            metalness={0.45}
          />
        </mesh>

        {/* Sculpted Hood Slope */}
        <mesh
          position={[0, 0.64, -1.25]}
          rotation={[0.08, 0, 0]}
          castShadow
        >
          <boxGeometry args={[1.74, 0.28, 1.45]} />
          <meshStandardMaterial
            color="#f4f5f7"
            roughness={0.22}
            metalness={0.45}
          />
        </mesh>

        {/* Cabin / Glasshouse */}
        <mesh position={[0, 1.0, 0.12]} castShadow>
          <boxGeometry args={[1.48, 0.52, 2.05]} />
          <meshStandardMaterial
            color="#1b222c"
            roughness={0.12}
            metalness={0.75}
          />
        </mesh>

        {/* Roof Cap */}
        <mesh position={[0, 1.27, 0.18]} castShadow>
          <boxGeometry args={[1.38, 0.06, 1.55]} />
          <meshStandardMaterial
            color="#f4f5f7"
            roughness={0.2}
            metalness={0.4}
          />
        </mesh>

        {/* Rear Diffuser */}
        <mesh position={[0, 0.34, 2.06]}>
          <boxGeometry args={[1.64, 0.2, 0.12]} />
          <meshStandardMaterial color="#1f242c" roughness={0.6} />
        </mesh>

        {/* Signature LED Taillight Strip */}
        <mesh position={[-0.62, 0.62, 2.08]}>
          <boxGeometry args={[0.42, 0.1, 0.04]} />
          <meshStandardMaterial
            ref={brakeMatRef}
            color="#ef4444"
            emissive="#ef4444"
            emissiveIntensity={1.2}
          />
        </mesh>
        <mesh position={[0.62, 0.62, 2.08]}>
          <boxGeometry args={[0.42, 0.1, 0.04]} />
          <meshStandardMaterial
            color="#ef4444"
            emissive="#ef4444"
            emissiveIntensity={1.2}
          />
        </mesh>

        {/* Front Headlights */}
        <mesh position={[-0.64, 0.56, -2.08]}>
          <boxGeometry args={[0.36, 0.1, 0.04]} />
          <meshStandardMaterial
            color="#fff7d6"
            emissive="#fff3c4"
            emissiveIntensity={2.0}
          />
        </mesh>
        <mesh position={[0.64, 0.56, -2.08]}>
          <boxGeometry args={[0.36, 0.1, 0.04]} />
          <meshStandardMaterial
            color="#fff7d6"
            emissive="#fff3c4"
            emissiveIntensity={2.0}
          />
        </mesh>

        {/* Personalized HG License Plate Emblem */}
        <mesh position={[0, 0.52, 2.09]}>
          <boxGeometry args={[0.52, 0.16, 0.02]} />
          <meshStandardMaterial color="#111827" roughness={0.3} />
        </mesh>
        <Text
          position={[0, 0.52, 2.11]}
          fontSize={0.11}
          color="#f97316"
          anchorX="center"
          anchorY="middle"
        >
          HG-01
        </Text>
      </group>

      {/* 4 Wheels */}
      {[
        { ref: wheelFL, pos: [-0.92, 0.34, -1.28] as [number, number, number] },
        { ref: wheelFR, pos: [0.92, 0.34, -1.28] as [number, number, number] },
        { ref: wheelRL, pos: [-0.92, 0.34, 1.3] as [number, number, number] },
        { ref: wheelRR, pos: [0.92, 0.34, 1.3] as [number, number, number] },
      ].map((w, idx) => (
        <mesh
          key={idx}
          ref={w.ref}
          position={w.pos}
          rotation={[0, 0, Math.PI / 2]}
          castShadow
        >
          <cylinderGeometry args={[0.34, 0.34, 0.24, 16]} />
          <meshStandardMaterial
            color="#1e2229"
            roughness={0.75}
            metalness={0.2}
          />
        </mesh>
      ))}
    </group>
  );
});

export default Car;
