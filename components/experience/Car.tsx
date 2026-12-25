"use client";

import React, { useRef, forwardRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { drivingTelemetry } from "@/store/drivingStore";
import CarBody from "./car/CarBody";
import CarWindows from "./car/CarWindows";
import CarRearLights from "./car/CarRearLights";
import CarRearBumper from "./car/CarRearBumper";
import WheelAssembly from "./car/CarWheels";
import CarDetails from "./car/CarDetails";

interface CarProps {
  isBraking?: boolean;
}

const Car = forwardRef<THREE.Group, CarProps>(function Car(_props, ref) {
  const bodyRef = useRef<THREE.Group>(null);
  const wheelFL = useRef<THREE.Group>(null);
  const wheelFR = useRef<THREE.Group>(null);
  const wheelRL = useRef<THREE.Group>(null);
  const wheelRR = useRef<THREE.Group>(null);
  const brakeMatRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const spin = drivingTelemetry.speed * dt * 2.6;

    const spinWheel = (grp: THREE.Group | null, steer?: number) => {
      if (!grp) return;
      if (steer !== undefined) grp.rotation.y = steer;
      const inner = grp.children[0];
      if (inner) inner.rotation.x -= spin;
    };

    const steerAngle = drivingTelemetry.steerAngle * 0.45;
    spinWheel(wheelFL.current, steerAngle);
    spinWheel(wheelFR.current, steerAngle);
    spinWheel(wheelRL.current);
    spinWheel(wheelRR.current);

    // Subtle suspension roll on turns
    if (bodyRef.current) {
      const targetRoll = -drivingTelemetry.steerAngle * 0.08;
      bodyRef.current.rotation.z = THREE.MathUtils.lerp(
        bodyRef.current.rotation.z,
        targetRoll,
        dt * 8
      );
    }

    // Responsive brake light intensity
    if (brakeMatRef.current) {
      brakeMatRef.current.emissiveIntensity =
        drivingTelemetry.speed < 0.5 ? 2.6 : 1.35;
    }
  });

  return (
    <group ref={ref} name="player-car">
      <group ref={bodyRef}>
        <CarBody />
        <CarWindows />
        <CarRearLights ref={brakeMatRef} />
        <CarRearBumper />
        <CarDetails />
      </group>

      {/* 4 Multi-Spoke Alloy Wheels with Brake Discs & Calipers */}
      <WheelAssembly
        ref={wheelFL}
        position={[-0.86, 0.34, -1.28]}
        isLeft={true}
      />
      <WheelAssembly
        ref={wheelFR}
        position={[0.86, 0.34, -1.28]}
        isLeft={false}
      />
      <WheelAssembly
        ref={wheelRL}
        position={[-0.88, 0.34, 1.3]}
        isLeft={true}
      />
      <WheelAssembly
        ref={wheelRR}
        position={[0.88, 0.34, 1.3]}
        isLeft={false}
      />
    </group>
  );
});

export default Car;
