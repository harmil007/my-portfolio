"use client";

import React, { useMemo, useEffect } from "react";
import * as THREE from "three";
import { roadCurve, ROAD_WIDTH, getRoadFrame } from "@/lib/roadCurve";

const SEGMENTS = 240;

function createAsphaltTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  // Base dark asphalt
  ctx.fillStyle = "#2b2e33";
  ctx.fillRect(0, 0, 512, 512);

  // Subtle asphalt grain
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const shade = 34 + Math.floor(Math.random() * 24);
    ctx.fillStyle = `rgb(${shade},${shade + 1},${shade + 3})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Outer white shoulder lines
  ctx.fillStyle = "rgba(240, 242, 245, 0.82)";
  ctx.fillRect(16, 0, 10, 512);
  ctx.fillRect(486, 0, 10, 512);

  // Double center line (Slow Roads / highway style)
  ctx.fillStyle = "rgba(235, 238, 242, 0.85)";
  ctx.fillRect(246, 0, 6, 512);
  ctx.fillRect(260, 0, 6, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 75);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export default function Road() {
  const asphaltTexture = useMemo(() => createAsphaltTexture(), []);

  const { roadGeo, leftRailGeo, rightRailGeo } = useMemo(() => {
    const halfW = ROAD_WIDTH * 0.5;
    const pos = new THREE.Vector3();
    const tan = new THREE.Vector3();
    const right = new THREE.Vector3();

    // Road ribbon geometry
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    // Left & right low guardrails
    const leftPositions: number[] = [];
    const rightPositions: number[] = [];
    const railIndices: number[] = [];

    for (let i = 0; i <= SEGMENTS; i++) {
      const t = i / SEGMENTS;
      getRoadFrame(t, pos, tan, right);

      const lx = pos.x - right.x * halfW;
      const ly = pos.y - right.y * halfW + 0.02;
      const lz = pos.z - right.z * halfW;

      const rx = pos.x + right.x * halfW;
      const ry = pos.y + right.y * halfW + 0.02;
      const rz = pos.z + right.z * halfW;

      positions.push(lx, ly, lz, rx, ry, rz);
      uvs.push(0, t, 1, t);

      // Guardrails slightly outside road edge
      const railOffset = halfW + 0.45;
      const lrx = pos.x - right.x * railOffset;
      const lrz = pos.z - right.z * railOffset;
      leftPositions.push(
        lrx,
        pos.y - 0.1,
        lrz,
        lrx,
        pos.y + 0.42,
        lrz
      );

      const rrx = pos.x + right.x * railOffset;
      const rrz = pos.z + right.z * railOffset;
      rightPositions.push(
        rrx,
        pos.y - 0.1,
        rrz,
        rrx,
        pos.y + 0.42,
        rrz
      );

      if (i < SEGMENTS) {
        const base = i * 2;
        indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
        railIndices.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
      }
    }

    const rGeo = new THREE.BufferGeometry();
    rGeo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    rGeo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    rGeo.setIndex(indices);
    rGeo.computeVertexNormals();

    const lGeo = new THREE.BufferGeometry();
    lGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(leftPositions, 3)
    );
    lGeo.setIndex(railIndices);
    lGeo.computeVertexNormals();

    const rrGeo = new THREE.BufferGeometry();
    rrGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(rightPositions, 3)
    );
    rrGeo.setIndex(railIndices);
    rrGeo.computeVertexNormals();

    return { roadGeo: rGeo, leftRailGeo: lGeo, rightRailGeo: rrGeo };
  }, []);

  useEffect(() => {
    return () => {
      asphaltTexture.dispose();
      roadGeo.dispose();
      leftRailGeo.dispose();
      rightRailGeo.dispose();
    };
  }, [asphaltTexture, roadGeo, leftRailGeo, rightRailGeo]);

  // Keep reference to roadCurve so bundler doesn't tree-shake
  void roadCurve;

  return (
    <group name="scenic-road">
      <mesh geometry={roadGeo} receiveShadow>
        <meshStandardMaterial
          map={asphaltTexture}
          roughness={0.85}
          metalness={0.05}
        />
      </mesh>

      <mesh geometry={leftRailGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color="#787d85"
          roughness={0.6}
          metalness={0.35}
          side={THREE.DoubleSide}
        />
      </mesh>

      <mesh geometry={rightRailGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color="#787d85"
          roughness={0.6}
          metalness={0.35}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
