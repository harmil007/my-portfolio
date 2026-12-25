"use client";

import React, { useMemo } from "react";
import * as THREE from "three";
import { Text } from "@react-three/drei";
import { RoadDestination } from "@/lib/portfolioData";
import { ROAD_WIDTH, getRoadFrame } from "@/lib/roadCurve";
import { useDrivingStore } from "@/store/drivingStore";
import BillboardAssembly from "./BillboardHardware";

interface RoadSignProps {
  destination: RoadDestination;
}

function createCheckeredFinishTexture(): THREE.CanvasTexture {
  const cols = 16;
  const rows = 4;
  const sq = 32;
  const canvas = document.createElement("canvas");
  canvas.width = cols * sq;
  canvas.height = rows * sq;
  const ctx = canvas.getContext("2d")!;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? "#f8fafc" : "#111317";
      ctx.fillRect(c * sq, r * sq, sq, sq);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.anisotropy = 4;
  return tex;
}

function CheckeredFinishLine() {
  const finishTexture = useMemo(() => createCheckeredFinishTexture(), []);

  return (
    <mesh
      position={[0, 0.045, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
      receiveShadow
    >
      <planeGeometry args={[ROAD_WIDTH - 0.72, 2.2]} />
      <meshStandardMaterial
        map={finishTexture}
        roughness={0.78}
        metalness={0.04}
        polygonOffset
        polygonOffsetFactor={-1}
      />
    </mesh>
  );
}

/**
 * Level 1 - Primary Overhead Highway Gantry Gate spanning the full road width
 * with 4 physical warm-white spotlights and brushed steel construction.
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

  const spanHalf = ROAD_WIDTH * 0.5 + 1.15;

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
      {/* Left & Right Heavy Gantry Pillars with Base Flanges */}
      {[-spanHalf, spanHalf].map((px, idx) => (
        <group key={idx} position={[px, 0, 0]}>
          <mesh position={[0, 3.35, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.21, 6.7, 10]} />
            <meshStandardMaterial
              color="#282d36"
              metalness={0.7}
              roughness={0.34}
            />
          </mesh>
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.34, 0.38, 0.16, 8]} />
            <meshStandardMaterial
              color="#39404d"
              metalness={0.75}
              roughness={0.32}
            />
          </mesh>
        </group>
      ))}

      {/* Overhead Crossbar Truss */}
      <mesh position={[0, 6.45, -0.06]} castShadow>
        <boxGeometry args={[spanHalf * 2 + 0.45, 0.22, 0.26]} />
        <meshStandardMaterial
          color="#343b46"
          metalness={0.72}
          roughness={0.3}
        />
      </mesh>

      {/* Physical 4-Light Billboard Assembly */}
      <BillboardAssembly
        width={7.6}
        height={2.15}
        centerY={5.25}
        accentHex={destination.accentHex}
        isHighlighted={isNearby}
      />

      {/* Milestone Identifier */}
      <Text
        position={[0, 5.84, 0.11]}
        font="/fonts/DMMono-Medium.ttf"
        fontSize={0.2}
        letterSpacing={0.08}
        color="#fde68a"
        outlineWidth={0.015}
        outlineColor="#0b0f17"
        anchorX="center"
        anchorY="middle"
      >
        {`MILE ${destination.code} • ${destination.km} KM`}
      </Text>

      {/* Large Highway Gate Heading */}
      <Text
        position={[0, 5.25, 0.11]}
        font="/fonts/BlackOpsOne-Regular.ttf"
        fontSize={destination.title.length > 24 ? 0.34 : 0.48}
        letterSpacing={0.03}
        maxWidth={7.0}
        color="#ffffff"
        outlineWidth={0.018}
        outlineColor="#0b0f17"
        anchorX="center"
        anchorY="middle"
        textAlign="center"
      >
        {destination.title}
      </Text>

      {/* Subtitle / Action Instruction */}
      <Text
        position={[0, 4.6, 0.11]}
        font="/fonts/Gabriela-Regular.ttf"
        fontSize={0.19}
        maxWidth={6.8}
        color={isNearby ? "#fde68a" : "#e2e8f0"}
        outlineWidth={0.01}
        outlineColor="#0b0f17"
        anchorX="center"
        anchorY="middle"
        textAlign="center"
      >
        {isNearby
          ? "Press [E] or Click Gate to Explore →"
          : destination.subtitle}
      </Text>

      {/* F1 Checkered Finish Line at Final Destination; subtle threshold line elsewhere */}
      {destination.id === "contact" ? (
        <CheckeredFinishLine />
      ) : (
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[ROAD_WIDTH - 0.6, 0.24]} />
          <meshStandardMaterial
            color={destination.accentHex}
            emissive={destination.accentHex}
            emissiveIntensity={isNearby ? 1.8 : 0.45}
            transparent
            opacity={isNearby ? 0.85 : 0.35}
          />
        </mesh>
      )}
    </group>
  );
}
