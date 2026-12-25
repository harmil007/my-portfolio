"use client";

import React, { useMemo } from "react";
import * as THREE from "three";
import { Text } from "@react-three/drei";
import { RoadBillboardData } from "@/lib/portfolioData";
import { ROAD_WIDTH, getRoadFrame } from "@/lib/roadCurve";
import { useDrivingStore } from "@/store/drivingStore";
import BillboardAssembly from "./BillboardHardware";

interface RoadBillboardProps {
  billboard: RoadBillboardData;
}

/**
 * Level 2 — Roadside Information Billboard with consistent brushed-steel frame,
 * mounting hardware, 4 physical overhead lights, and structured typography.
 */
export default function RoadBillboard({ billboard }: RoadBillboardProps) {
  const openPanel = useDrivingStore((s) => s.openPanel);

  const { position, rotationY } = useMemo(() => {
    const pos = new THREE.Vector3();
    const tan = new THREE.Vector3();
    const right = new THREE.Vector3();
    getRoadFrame(billboard.t, pos, tan, right);

    const sideSign = billboard.side === "right" ? 1 : -1;
    const lateralDist = ROAD_WIDTH * 0.5 + 3.35;

    const worldPos: [number, number, number] = [
      pos.x + right.x * sideSign * lateralDist,
      pos.y,
      pos.z + right.z * sideSign * lateralDist,
    ];

    const yaw = Math.atan2(-tan.x, -tan.z) + sideSign * -0.34;
    return { position: worldPos, rotationY: yaw };
  }, [billboard]);

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        openPanel(billboard.destinationId);
      }}
      onPointerOver={() => {
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    >
      {/* Twin Support Posts with Mounting Collars & Base Plates */}
      {[-1.75, 1.75].map((px, idx) => (
        <group key={idx} position={[px, 0, -0.05]}>
          <mesh position={[0, 1.95, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.13, 3.9, 8]} />
            <meshStandardMaterial
              color="#2c323b"
              metalness={0.68}
              roughness={0.35}
            />
          </mesh>
          <mesh position={[0, 0.06, 0]}>
            <cylinderGeometry args={[0.24, 0.28, 0.12, 8]} />
            <meshStandardMaterial
              color="#3a414d"
              metalness={0.72}
              roughness={0.32}
            />
          </mesh>
        </group>
      ))}

      {/* Physical 4-Light Billboard Assembly */}
      <BillboardAssembly
        width={4.9}
        height={2.6}
        centerY={3.3}
        accentHex={billboard.accentHex}
      />

      {/* Category Tag */}
      <Text
        position={[-2.15, 4.22, 0.11]}
        font="/fonts/DMMono-Medium.ttf"
        fontSize={0.145}
        letterSpacing={0.07}
        color="#fde68a"
        outlineWidth={0.012}
        outlineColor="#0b0f17"
        anchorX="left"
        anchorY="middle"
      >
        {billboard.tag.toUpperCase()}
      </Text>

      {/* Card Title */}
      <Text
        position={[-2.15, 3.94, 0.11]}
        font="/fonts/BlackOpsOne-Regular.ttf"
        fontSize={0.23}
        lineHeight={1.15}
        maxWidth={4.3}
        color="#ffffff"
        outlineWidth={0.015}
        outlineColor="#0b0f17"
        anchorX="left"
        anchorY="top"
      >
        {billboard.title}
      </Text>

      {/* Card Body Summary (balanced spacing below title) */}
      <Text
        position={[-2.15, 3.24, 0.11]}
        font="/fonts/Gabriela-Regular.ttf"
        fontSize={0.158}
        lineHeight={1.38}
        maxWidth={4.3}
        color="#f1f5f9"
        outlineWidth={0.008}
        outlineColor="#0b0f17"
        anchorX="left"
        anchorY="top"
      >
        {billboard.body}
      </Text>

      {/* Footer Tech / Action */}
      {billboard.footer && (
        <Text
          position={[-2.15, 2.32, 0.11]}
          font="/fonts/DMMono-Medium.ttf"
          fontSize={0.128}
          maxWidth={4.3}
          color="#cbd5e1"
          outlineWidth={0.008}
          outlineColor="#0b0f17"
          anchorX="left"
          anchorY="middle"
        >
          {billboard.footer}
        </Text>
      )}
    </group>
  );
}
