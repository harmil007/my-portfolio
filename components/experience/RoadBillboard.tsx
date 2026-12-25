"use client";

import React, { useMemo } from "react";
import * as THREE from "three";
import { Text } from "@react-three/drei";
import { DestinationId } from "@/lib/portfolioData";
import { ROAD_WIDTH, getRoadFrame } from "@/lib/roadCurve";
import { useDrivingStore } from "@/store/drivingStore";

export interface BillboardItem {
  id: string;
  destinationId: DestinationId;
  t: number;
  side: "left" | "right";
  tag: string;
  title: string;
  body: string;
  footer?: string;
  accentHex: string;
}

interface RoadBillboardProps {
  billboard: BillboardItem;
}

/**
 * Large roadside detail billboard placed along the highway shoulder after
 * each section's overhead gate. Clicking it opens the full section panel.
 */
export default function RoadBillboard({ billboard }: RoadBillboardProps) {
  const openPanel = useDrivingStore((s) => s.openPanel);

  const { position, rotationY } = useMemo(() => {
    const pos = new THREE.Vector3();
    const tan = new THREE.Vector3();
    const right = new THREE.Vector3();
    getRoadFrame(billboard.t, pos, tan, right);

    const sideSign = billboard.side === "right" ? 1 : -1;
    const lateralDist = ROAD_WIDTH * 0.5 + 3.2;

    const worldPos: [number, number, number] = [
      pos.x + right.x * sideSign * lateralDist,
      pos.y,
      pos.z + right.z * sideSign * lateralDist,
    ];

    // Face oncoming driver and angle slightly toward the road center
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
      {/* Twin Support Posts */}
      <mesh position={[-1.75, 1.8, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.11, 3.6, 8]} />
        <meshStandardMaterial color="#374151" metalness={0.55} roughness={0.4} />
      </mesh>
      <mesh position={[1.75, 1.8, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.11, 3.6, 8]} />
        <meshStandardMaterial color="#374151" metalness={0.55} roughness={0.4} />
      </mesh>

      {/* Main Billboard Frame */}
      <mesh position={[0, 3.25, 0]} castShadow>
        <boxGeometry args={[4.8, 2.55, 0.16]} />
        <meshStandardMaterial
          color="#111827"
          roughness={0.42}
          metalness={0.25}
        />
      </mesh>

      {/* Top Accent Bar */}
      <mesh position={[0, 4.46, 0.09]}>
        <boxGeometry args={[4.76, 0.14, 0.04]} />
        <meshStandardMaterial
          color={billboard.accentHex}
          emissive={billboard.accentHex}
          emissiveIntensity={1.1}
        />
      </mesh>

      {/* Category Tag */}
      <Text
        position={[-2.15, 4.08, 0.1]}
        fontSize={0.18}
        color={billboard.accentHex}
        anchorX="left"
        anchorY="middle"
      >
        {billboard.tag.toUpperCase()}
      </Text>

      {/* Card Title */}
      <Text
        position={[-2.15, 3.62, 0.1]}
        fontSize={0.29}
        maxWidth={4.3}
        color="#f9fafb"
        anchorX="left"
        anchorY="middle"
      >
        {billboard.title}
      </Text>

      {/* Card Body Summary */}
      <Text
        position={[-2.15, 2.95, 0.1]}
        fontSize={0.18}
        lineHeight={1.35}
        maxWidth={4.3}
        color="#d1d5db"
        anchorX="left"
        anchorY="middle"
      >
        {billboard.body}
      </Text>

      {/* Optional Footer Tech / Action */}
      {billboard.footer && (
        <Text
          position={[-2.15, 2.24, 0.1]}
          fontSize={0.15}
          maxWidth={4.3}
          color="#9ca3af"
          anchorX="left"
          anchorY="middle"
        >
          {billboard.footer}
        </Text>
      )}
    </group>
  );
}
