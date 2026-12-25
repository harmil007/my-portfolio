"use client";

import React, { Suspense, useMemo } from "react";
import * as THREE from "three";
import { Text, useTexture } from "@react-three/drei";
import { RoadBillboardData } from "@/lib/portfolioData";
import {
  ROAD_WIDTH,
  getRoadFrame,
  computeTerrainHeight,
} from "@/lib/roadCurve";
import { useDrivingStore } from "@/store/drivingStore";
import BillboardAssembly from "./BillboardHardware";

interface RoadBillboardProps {
  billboard: RoadBillboardData;
}

function BillboardScreenshot({
  img,
  position,
  width,
  height,
}: {
  img: string;
  position: [number, number, number];
  width: number;
  height: number;
}) {
  const texture = useTexture(img);

  return (
    <group position={position}>
      {/* Sleek Dark Bezel */}
      <mesh position={[0, 0, -0.01]}>
        <planeGeometry args={[width + 0.08, height + 0.08]} />
        <meshStandardMaterial color="#0b0f17" roughness={0.5} />
      </mesh>
      {/* Project Screenshot Display */}
      <mesh position={[0, 0, 0.01]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  );
}

/**
 * Level 2 - Roadside Information Billboard.
 * Project billboards expand vertically into a tall format (4.9m x 4.55m)
 * displaying the 16:9 project screenshot on top with details below.
 */
export default function RoadBillboard({ billboard }: RoadBillboardProps) {
  const openPanel = useDrivingStore((s) => s.openPanel);
  const hasImage = Boolean(billboard.img);

  const boardW = 4.9;
  const boardH = hasImage ? 4.55 : 2.6;
  const centerY = hasImage ? 4.25 : 3.3;
  const postX = 1.75;

  const { position, rotationY, leftPostGroundOffset, rightPostGroundOffset } =
    useMemo(() => {
      const pos = new THREE.Vector3();
      const tan = new THREE.Vector3();
      const right = new THREE.Vector3();
      getRoadFrame(billboard.t, pos, tan, right);

      const sideSign = billboard.side === "right" ? 1 : -1;
      const lateralDist = ROAD_WIDTH * 0.5 + 3.35;

      const bx = pos.x + right.x * sideSign * lateralDist;
      const bz = pos.z + right.z * sideSign * lateralDist;
      const worldPos: [number, number, number] = [bx, pos.y, bz];

      const yaw = Math.atan2(-tan.x, -tan.z) + sideSign * -0.34;

      // Compute exact terrain elevation under each individual post so neither floats on slopes
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);

      const getPostGroundOffset = (localX: number) => {
        const wx = bx + localX * cosY;
        const wz = bz - localX * sinY;
        const dx = wx - pos.x;
        const dz = wz - pos.z;
        const distFromRoad = Math.sqrt(dx * dx + dz * dz);
        const groundY = computeTerrainHeight(wx, wz, pos.y, distFromRoad);
        return groundY - pos.y;
      };

      return {
        position: worldPos,
        rotationY: yaw,
        leftPostGroundOffset: getPostGroundOffset(-postX),
        rightPostGroundOffset: getPostGroundOffset(postX),
      };
    }, [billboard, postX]);

  const textX = -2.15;
  const textWidth = 4.3;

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
      {/* Twin Support Posts grounded to exact terrain height under each post */}
      {[
        { px: -postX, groundOffset: leftPostGroundOffset },
        { px: postX, groundOffset: rightPostGroundOffset },
      ].map(({ px, groundOffset }, idx) => {
        const postTop = centerY;
        const postBottom = groundOffset - 0.35;
        const postHeight = Math.max(1.2, postTop - postBottom);
        const postMidY = postBottom + postHeight * 0.5;

        return (
          <group key={idx} position={[px, 0, -0.05]}>
            <mesh position={[0, postMidY, 0]} castShadow>
              <cylinderGeometry args={[0.1, 0.13, postHeight, 8]} />
              <meshStandardMaterial
                color="#2c323b"
                metalness={0.68}
                roughness={0.35}
              />
            </mesh>
            <mesh position={[0, groundOffset + 0.06, 0]}>
              <cylinderGeometry args={[0.24, 0.28, 0.14, 8]} />
              <meshStandardMaterial
                color="#3a414d"
                metalness={0.72}
                roughness={0.32}
              />
            </mesh>
          </group>
        );
      })}

      {/* Physical 4-Light Billboard Assembly */}
      <BillboardAssembly
        width={boardW}
        height={boardH}
        centerY={centerY}
        accentHex={billboard.accentHex}
      />

      {/* Category Tag */}
      <Text
        position={[textX, centerY + boardH * 0.5 - 0.32, 0.11]}
        font="/fonts/DMMono-Medium.ttf"
        fontSize={0.14}
        letterSpacing={0.07}
        maxWidth={textWidth}
        color="#fde68a"
        outlineWidth={0.012}
        outlineColor="#0b0f17"
        anchorX="left"
        anchorY="middle"
      >
        {billboard.tag.toUpperCase()}
      </Text>

      {/* Top 16:9 Project Screenshot on Tall Project Billboards */}
      {billboard.img && (
        <Suspense fallback={null}>
          <BillboardScreenshot
            img={billboard.img}
            position={[0, centerY + 0.62, 0.11]}
            width={4.26}
            height={2.26}
          />
        </Suspense>
      )}

      {/* Card Title */}
      <Text
        position={[textX, hasImage ? centerY - 0.72 : centerY + 0.64, 0.11]}
        font="/fonts/PermanentMarker-Regular.ttf"
        fontSize={0.23}
        lineHeight={1.15}
        maxWidth={textWidth}
        color="#ffffff"
        outlineWidth={0.015}
        outlineColor="#0b0f17"
        anchorX="left"
        anchorY="top"
      >
        {billboard.title}
      </Text>

      {/* Card Body Summary */}
      <Text
        position={[textX, hasImage ? centerY - 1.12 : centerY - 0.06, 0.11]}
        font="/fonts/Gabriela-Regular.ttf"
        fontSize={hasImage ? 0.142 : 0.158}
        lineHeight={1.34}
        maxWidth={textWidth}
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
          position={[textX, centerY - boardH * 0.5 + 0.28, 0.11]}
          font="/fonts/DMMono-Medium.ttf"
          fontSize={0.125}
          maxWidth={textWidth}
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
