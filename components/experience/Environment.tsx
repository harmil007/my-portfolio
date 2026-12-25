"use client";

import React, { useMemo, useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import {
  Sky,
  Environment as DreiEnvironment,
  Lightformer,
} from "@react-three/drei";
import {
  ROAD_WIDTH,
  getRoadFrame,
  computeTerrainHeight,
} from "@/lib/roadCurve";
import { fbm2D } from "@/lib/terrainNoise";
import VegetationTrees from "./VegetationTrees";
import VegetationGrass from "./VegetationGrass";
import SunsetClouds from "./SunsetClouds";
import WaterAndBridge from "./WaterAndBridge";

interface EnvironmentProps {
  isMobile?: boolean;
}

const LENGTH_SEGS = 160;
const CROSS_OFFSETS = [
  -95, -62, -40, -24, -14, -7.5, -5.2, 5.2, 7.5, 14, 24, 40, 62, 95,
];

function createTerrainTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#b5b8a3";
  ctx.fillRect(0, 0, 512, 512);

  // Subtle soil & moss speckles for organic close-up ground detail
  for (let i = 0; i < 9000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const w = 1 + Math.random() * 3;
    const h = 1 + Math.random() * 4;
    const isSoil = Math.random() > 0.65;
    ctx.fillStyle = isSoil
      ? "rgba(110, 92, 68, 0.22)"
      : "rgba(74, 108, 48, 0.2)";
    ctx.fillRect(x, y, w, h);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(22, 110);
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export default function Environment({ isMobile = false }: EnvironmentProps) {
  const terrainTexture = useMemo(() => createTerrainTexture(), []);
  const lightRef = useRef<THREE.DirectionalLight>(null);
  const { scene, camera } = useThree();
  const lightTarget = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    scene.add(lightTarget);
    return () => {
      scene.remove(lightTarget);
    };
  }, [scene, lightTarget]);

  useFrame(() => {
    if (!lightRef.current) return;
    // Keep shadow frustum centered slightly ahead of the camera along the entire road
    const tx = camera.position.x;
    const ty = camera.position.y - 3;
    const tz = camera.position.z - 24;
    lightTarget.position.set(tx, ty, tz);
    lightTarget.updateMatrixWorld();
    // Align directional light azimuth with SUN_POS (42, 22, -180)
    lightRef.current.position.set(tx + 28, ty + 18, tz - 120);
  });

  const terrainGeo = useMemo(() => {
    const pos = new THREE.Vector3();
    const tan = new THREE.Vector3();
    const right = new THREE.Vector3();

    const cols = CROSS_OFFSETS.length;
    const positions: number[] = [];
    const uvs: number[] = [];
    const colors: number[] = [];
    const indices: number[] = [];

    const cShoulder = new THREE.Color("#6e5f47"); // Natural soil/gravel road edge
    const cLow = new THREE.Color("#4d6d37"); // Lush roadside grass
    const cMid = new THREE.Color("#738442"); // Sunlit meadow
    const cHigh = new THREE.Color("#9e8f56"); // Golden hillside
    const cTemp = new THREE.Color();

    for (let i = 0; i <= LENGTH_SEGS; i++) {
      const t = i / LENGTH_SEGS;
      getRoadFrame(t, pos, tan, right);

      for (let j = 0; j < cols; j++) {
        const lateral = CROSS_OFFSETS[j];
        const absLat = Math.abs(lateral);
        const wx = pos.x + right.x * lateral;
        const wz = pos.z + right.z * lateral;
        const wy = computeTerrainHeight(
          wx,
          wz,
          pos.y,
          absLat,
          t,
          Math.sign(lateral)
        );

        positions.push(wx, wy, wz);
        uvs.push(j / (cols - 1), t);

        const patchNoise = fbm2D(wx * 0.06, wz * 0.06, 2);
        const heightFactor = Math.max(0, Math.min(1, (wy - pos.y + 1) / 14));

        if (absLat <= ROAD_WIDTH * 0.5 + 1.8) {
          cTemp.lerpColors(cShoulder, cLow, 0.35 + patchNoise * 0.4);
        } else if (heightFactor < 0.5) {
          cTemp.lerpColors(
            cLow,
            cMid,
            Math.min(1, heightFactor * 2 + (patchNoise - 0.5) * 0.35)
          );
        } else {
          cTemp.lerpColors(cMid, cHigh, (heightFactor - 0.5) * 2);
        }

        colors.push(cTemp.r, cTemp.g, cTemp.b);
      }

      if (i < LENGTH_SEGS) {
        for (let j = 0; j < cols - 1; j++) {
          const a = i * cols + j;
          const b = a + 1;
          const c = a + cols;
          const d = c + 1;
          indices.push(a, c, b, b, c, d);
        }
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      terrainGeo.dispose();
      terrainTexture.dispose();
    };
  }, [terrainGeo, terrainTexture]);

  return (
    <group name="golden-hour-environment">
      {/* Golden-hour atmospheric sky & warm mist */}
      <color attach="background" args={["#e8d7b9"]} />
      <fog attach="fog" args={["#e6d3b3", 58, 225]} />

      <Sky
        distance={450000}
        sunPosition={[42, 22, -180]}
        turbidity={10}
        rayleigh={2.6}
        mieCoefficient={0.0018}
        mieDirectionalG={0.72}
      />

      {/* Sunset Clouds & Volumetric-Style Sunbeams */}
      <SunsetClouds isMobile={isMobile} />

      {/* Procedural Sunset Environment Map for realistic car paint & glass reflections */}
      <DreiEnvironment resolution={64} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#ff9a52"
          position={[10, 6, -30]}
          scale={[40, 12, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#fde68a"
          position={[0, 20, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[50, 50, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.55}
          color="#3b4252"
          position={[0, -10, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[50, 50, 1]}
        />
      </DreiEnvironment>

      {/* Warm golden-hour directional sun + soft sky/ground hemisphere */}
      <hemisphereLight args={["#fff2d6", "#465836", 0.82]} />
      <directionalLight
        ref={lightRef}
        target={lightTarget}
        position={[28, 18, -120]}
        intensity={1.85}
        color="#ffe2ad"
        castShadow={!isMobile}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={10}
        shadow-camera-far={240}
        shadow-camera-left={-75}
        shadow-camera-right={75}
        shadow-camera-top={75}
        shadow-camera-bottom={-75}
        shadow-bias={-0.0005}
      />

      {/* Rolling Terrain with natural soil-to-meadow transition */}
      <mesh geometry={terrainGeo} receiveShadow>
        <meshStandardMaterial
          map={terrainTexture}
          vertexColors
          roughness={0.94}
          metalness={0.0}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Multi-species Instanced Trees & Roadside Shrubs */}
      <VegetationTrees isMobile={isMobile} />

      {/* Dense Instanced Grass, Wildflowers & Roadside Rocks */}
      <VegetationGrass isMobile={isMobile} />

      {/* Sunset Lake Waterbody & Steel Arch Highway Bridge */}
      <WaterAndBridge />
    </group>
  );
}
