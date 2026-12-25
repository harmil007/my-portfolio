"use client";

import React, { useMemo } from "react";
import * as THREE from "three";
import { Text } from "@react-three/drei";
import { RoadDestination } from "@/lib/portfolioData";
import { ROAD_WIDTH, getRoadFrame } from "@/lib/roadCurve";
import { useDrivingStore } from "@/store/drivingStore";

interface RoadSignProps {
  destination: RoadDestination;
}

/**
 * Overhead highway gantry gate spanning the full road width so the car
 * drives physically underneath each section heading.
 */
export default function RoadSign({ destination }: RoadSignProps) {
  const nearbySign = useDrivingStore((s) => s.nearbySign);
  const openPanel = useDrivingStore((s) => s.openPanel);
  const isNearby = nearbySign === destination.id;

  const { position, rotationY } = useMemo(() => {
    const pos = new THREE.Vector3();
    const tan = new THREE.Vector3();
    const right = new THREE.Vector3();
    getRoadFrame(destination.t, pos, tan, right);

    const worldPos: [number, number, number] = [pos.x, pos.y, pos.z];
    const yaw = Math.atan2(-tan.x, -tan.z);
    return { position: worldPos, rotationY: yaw };
  }, [destination]);

  const spanHalf = ROAD_WIDTH * 0.5 + 1.1; // 5.7m each side -> 11.4m total gate span

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        openPanel(destination.id);
      }}
      onPointerOver={() => {
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    >
      {/* Left & Right Heavy Gantry Pillars outside the road shoulders */}
      <mesh position={[-spanHalf, 3.3, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.2, 6.6, 10]} />
        <meshStandardMaterial color="#272c35" metalness={0.65} roughness={0.35} />
      </mesh>
      <mesh position={[spanHalf, 3.3, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.2, 6.6, 10]} />
        <meshStandardMaterial color="#272c35" metalness={0.65} roughness={0.35} />
      </mesh>

      {/* Overhead Crossbar Truss */}
      <mesh position={[0, 6.35, 0]} castShadow>
        <boxGeometry args={[spanHalf * 2 + 0.4, 0.22, 0.24]} />
        <meshStandardMaterial color="#374151" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Center Overhead Highway Gate Signboard */}
      <mesh position={[0, 5.25, 0]} castShadow>
        <boxGeometry args={[7.4, 2.05, 0.18]} />
        <meshStandardMaterial
          color="#0f141c"
          roughness={0.4}
          metalness={0.3}
        />
      </mesh>

      {/* Glowing Top Accent Strip */}
      <mesh position={[0, 6.2, 0.1]}>
        <boxGeometry args={[7.32, 0.16, 0.04]} />
        <meshStandardMaterial
          color={destination.accentHex}
          emissive={destination.accentHex}
          emissiveIntensity={isNearby ? 2.2 : 0.9}
        />
      </mesh>

      {/* Milestone Badge */}
      <Text
        position={[0, 5.75, 0.11]}
        fontSize={0.24}
        color={destination.accentHex}
        anchorX="center"
        anchorY="middle"
      >
        {`MILE ${destination.code} • ${destination.km} KM`}
      </Text>

      {/* Large Highway Gate Heading */}
      <Text
        position={[0, 5.2, 0.11]}
        fontSize={0.48}
        maxWidth={6.9}
        color="#f9fafb"
        anchorX="center"
        anchorY="middle"
        textAlign="center"
      >
        {destination.title}
      </Text>

      {/* Subtitle / Action Cue */}
      <Text
        position={[0, 4.6, 0.11]}
        fontSize={0.21}
        maxWidth={6.8}
        color={isNearby ? "#fcd34d" : "#9ca3af"}
        anchorX="center"
        anchorY="middle"
        textAlign="center"
      >
        {isNearby
          ? "Drive through or Press [E] / Click to Open Details →"
          : destination.subtitle}
      </Text>

      {/* Subtle Roadway Gate Marker Line across the asphalt */}
      <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[ROAD_WIDTH - 0.6, 0.25]} />
        <meshStandardMaterial
          color={destination.accentHex}
          emissive={destination.accentHex}
          emissiveIntensity={isNearby ? 1.8 : 0.5}
          transparent
          opacity={isNearby ? 0.85 : 0.35}
        />
      </mesh>
    </group>
  );
}
