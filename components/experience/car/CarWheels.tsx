"use client";

import React, { forwardRef, useMemo } from "react";
import * as THREE from "three";
import { createTireTreadTexture } from "./carMaterials";

interface WheelProps {
  position: [number, number, number];
  isLeft: boolean;
}

const WheelAssembly = forwardRef<THREE.Group, WheelProps>(
  function WheelAssembly({ position, isLeft }, ref) {
    const treadTex = useMemo(() => createTireTreadTexture(), []);
    const sideSign = isLeft ? -1 : 1;

    return (
      <group ref={ref} position={position}>
        {/* Rotating Tire + Alloy Rim + Perforated Brake Disc */}
        <group name="wheel-spin">
          {/* Rubber Tire with Procedural Tread Bump */}
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.34, 0.34, 0.25, 24]} />
            <meshStandardMaterial
              color="#16181d"
              roughness={0.84}
              metalness={0.06}
              bumpMap={treadTex}
              bumpScale={0.018}
            />
          </mesh>

          {/* Outer Tire Sidewall Bevel Ring */}
          <mesh
            position={[sideSign * 0.12, 0, 0]}
            rotation={[0, Math.PI / 2, 0]}
          >
            <torusGeometry args={[0.275, 0.045, 8, 22]} />
            <meshStandardMaterial color="#1a1d24" roughness={0.78} />
          </mesh>

          {/* Recessed Alloy Rim Barrel */}
          <mesh
            position={[sideSign * 0.02, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.225, 0.225, 0.22, 20]} />
            <meshStandardMaterial
              color="#1e242e"
              roughness={0.35}
              metalness={0.75}
            />
          </mesh>

          {/* Metallic Brake Disc Rotor */}
          <mesh
            position={[sideSign * 0.03, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.17, 0.17, 0.03, 18]} />
            <meshStandardMaterial
              color="#94a3b8"
              metalness={0.88}
              roughness={0.28}
            />
          </mesh>

          {/* 10-Spoke Y-Split Metallic Alloy Rim */}
          {[0, 1, 2, 3, 4].map((i) => {
            const angle = (i * Math.PI) / 2.5;
            return (
              <group key={i} rotation={[angle, 0, 0]}>
                <mesh
                  position={[sideSign * 0.122, 0.11, 0.022]}
                  rotation={[0.18, 0, 0]}
                >
                  <boxGeometry args={[0.018, 0.22, 0.024]} />
                  <meshStandardMaterial
                    color="#dce3ec"
                    metalness={0.92}
                    roughness={0.18}
                  />
                </mesh>
                <mesh
                  position={[sideSign * 0.122, 0.11, -0.022]}
                  rotation={[-0.18, 0, 0]}
                >
                  <boxGeometry args={[0.018, 0.22, 0.024]} />
                  <meshStandardMaterial
                    color="#dce3ec"
                    metalness={0.92}
                    roughness={0.18}
                  />
                </mesh>
              </group>
            );
          })}

          {/* Center Hub Cap with Orange Accent Ring */}
          <mesh
            position={[sideSign * 0.132, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.055, 0.055, 0.022, 14]} />
            <meshStandardMaterial
              color="#f97316"
              metalness={0.6}
              roughness={0.28}
            />
          </mesh>
        </group>

        {/* Stationary Performance Brake Caliper (Does Not Spin with Wheel) */}
        <mesh position={[sideSign * 0.04, 0.08, 0.11]}>
          <boxGeometry args={[0.055, 0.11, 0.075]} />
          <meshStandardMaterial
            color="#ea580c"
            metalness={0.5}
            roughness={0.32}
          />
        </mesh>
      </group>
    );
  }
);

export default WheelAssembly;
