"use client";

import React, { useMemo, useRef, useLayoutEffect } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ROAD_WIDTH, getRoadFrame, computeTerrainHeight } from "@/lib/roadCurve";
import { fbm2D, hash2D } from "@/lib/terrainNoise";

interface VegetationGrassProps {
  isMobile?: boolean;
}

/**
 * Builds a single curved, tapered grass blade with UV.y = 0 at root and 1 at tip.
 */
function createSingleBlade(
  width: number,
  height: number,
  bend: number,
  yaw: number,
  offsetX: number,
  offsetZ: number
): THREE.BufferGeometry {
  const segs = 3;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segs; i++) {
    const v = i / segs;
    const w = width * (1 - v * 0.88);
    const y = v * height;
    const z = v * v * bend;

    positions.push(-w * 0.5, y, z, w * 0.5, y, z);
    uvs.push(0, v, 1, v);

    if (i < segs) {
      const base = i * 2;
      indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.rotateY(yaw);
  geo.translate(offsetX, 0, offsetZ);
  const nonIdx = geo.toNonIndexed();
  nonIdx.computeVertexNormals();
  return nonIdx;
}

/** Multi-blade curved grass tuft so it looks lush from any camera angle */
function createGrassTuftGeometry(scaleWidth = 1, scaleHeight = 1) {
  const b1 = createSingleBlade(
    0.11 * scaleWidth,
    0.72 * scaleHeight,
    0.18,
    0.1,
    0,
    0
  );
  const b2 = createSingleBlade(
    0.1 * scaleWidth,
    0.6 * scaleHeight,
    0.15,
    2.1,
    0.08,
    0.05
  );
  const b3 = createSingleBlade(
    0.095 * scaleWidth,
    0.66 * scaleHeight,
    0.2,
    4.2,
    -0.07,
    0.06
  );
  return mergeGeometries([b1, b2, b3]);
}

const GRASS_WIND_TIME = { value: 0 };

function createGrassMaterial() {
  const mat = new THREE.MeshStandardMaterial({
    color: "#ffffff",
    roughness: 0.85,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = GRASS_WIND_TIME;
    shader.vertexShader =
      `
      uniform float uTime;
      varying float vBladeTip;
      ` +
      shader.vertexShader
        .replace(
          "#include <begin_vertex>",
          `
          #include <begin_vertex>
          vBladeTip = uv.y;
          float bendWeight = uv.y * uv.y;
          #ifdef USE_INSTANCING
            vec4 wPos = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
            float phase = wPos.x * 0.28 + wPos.z * 0.24;
          #else
            float phase = position.x + position.z;
          #endif
          float gust = sin(uTime * 1.9 + phase) * 0.18 + sin(uTime * 3.1 + phase * 1.9) * 0.07;
          transformed.x += gust * bendWeight;
          transformed.z += cos(uTime * 1.4 + phase) * 0.09 * bendWeight;
          `
        );

    shader.fragmentShader =
      `varying float vBladeTip;\n` +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
        #include <color_fragment>
        // Root-to-tip ambient occlusion & golden-hour tip highlight
        diffuseColor.rgb *= mix(0.52, 1.18, vBladeTip);
        `
      );
  };

  return mat;
}

function createRockGeometry() {
  const ico = new THREE.IcosahedronGeometry(0.45, 1);
  const nonIdx = ico.toNonIndexed();
  const pos = nonIdx.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n = Math.sin(x * 4.5 + y * 3.2) * Math.cos(z * 4.1);
    pos.setXYZ(i, x * (1 + n * 0.22), y * (0.65 + n * 0.15), z * (1 + n * 0.2));
  }
  nonIdx.computeVertexNormals();
  return nonIdx;
}

/**
 * Builds a 3-stem leafy flower clump (stems + blossoms) for Project Junction flowerbeds.
 */
function createJunctionFlowerGeometries() {
  const s1 = createSingleBlade(0.08, 0.58, 0.08, 0.2, 0, 0);
  const s2 = createSingleBlade(0.07, 0.48, 0.1, 2.3, 0.09, 0.04);
  const s3 = createSingleBlade(0.07, 0.52, 0.09, 4.4, -0.08, 0.05);
  const stemGeo = mergeGeometries([s1, s2, s3]);

  const b1 = new THREE.DodecahedronGeometry(0.15, 0);
  b1.scale(1.15, 0.72, 1.15);
  b1.translate(0, 0.58, 0.08);

  const b2 = new THREE.DodecahedronGeometry(0.12, 0);
  b2.scale(1.15, 0.7, 1.15);
  b2.translate(0.11, 0.48, -0.03);

  const b3 = new THREE.DodecahedronGeometry(0.13, 0);
  b3.scale(1.15, 0.7, 1.15);
  b3.translate(-0.1, 0.52, -0.02);

  const bloomGeo = mergeGeometries([b1.toNonIndexed(), b2.toNonIndexed(), b3.toNonIndexed()]);
  bloomGeo.computeVertexNormals();

  return { stemGeo, bloomGeo };
}

interface InstanceTransform {
  x: number;
  y: number;
  z: number;
  sx: number;
  sy: number;
  rotY: number;
  color: THREE.Color;
}

function applyInstanceTransforms(
  mesh: THREE.InstancedMesh | null,
  list: InstanceTransform[]
) {
  if (!mesh) return;
  const dummy = new THREE.Object3D();
  for (let idx = 0; idx < list.length; idx++) {
    const item = list[idx];
    dummy.position.set(item.x, item.y, item.z);
    dummy.rotation.set(0, item.rotY, 0);
    dummy.scale.set(item.sx, item.sy, item.sx);
    dummy.updateMatrix();
    mesh.setMatrixAt(idx, dummy.matrix);
    mesh.setColorAt(idx, item.color);
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();
}

export default function VegetationGrass({
  isMobile = false,
}: VegetationGrassProps) {
  const nearGrassRef = useRef<THREE.InstancedMesh>(null);
  const midGrassRef = useRef<THREE.InstancedMesh>(null);
  const flowerRef = useRef<THREE.InstancedMesh>(null);
  const junctionStemRef = useRef<THREE.InstancedMesh>(null);
  const junctionBloomRef = useRef<THREE.InstancedMesh>(null);
  const rockRef = useRef<THREE.InstancedMesh>(null);

  const nearTuftGeo = useMemo(() => createGrassTuftGeometry(1.0, 1.0), []);
  const midTuftGeo = useMemo(() => createGrassTuftGeometry(1.55, 1.25), []);
  const flowerGeo = useMemo(() => {
    const head = new THREE.DodecahedronGeometry(0.11, 0);
    head.translate(0, 0.56, 0);
    return head;
  }, []);
  const junctionFlowerGeos = useMemo(() => createJunctionFlowerGeometries(), []);
  const rockGeo = useMemo(() => createRockGeometry(), []);

  const grassMat = useMemo(() => createGrassMaterial(), []);

  const {
    nearInstances,
    midInstances,
    flowerInstances,
    junctionStemInstances,
    junctionBloomInstances,
    rockInstances,
  } = useMemo(() => {
      const pos = new THREE.Vector3();
      const tan = new THREE.Vector3();
      const right = new THREE.Vector3();

      const nearList: {
        x: number;
        y: number;
        z: number;
        sx: number;
        sy: number;
        rotY: number;
        color: THREE.Color;
      }[] = [];
      const midList: typeof nearList = [];
      const flowerList: typeof nearList = [];
      const jStemList: typeof nearList = [];
      const jBloomList: typeof nearList = [];
      const rockList: typeof nearList = [];

      const grassShades = [
        "#557834",
        "#68883c",
        "#7d9644",
        "#4c6e2f",
        "#8fa048",
      ];
      const flowerShades = ["#faf6e8", "#f7d560", "#d8b4e2", "#f4a261"];
      const rockShades = ["#6c6f73", "#7d7b74", "#5c5f63"];

      const nearCount = isMobile ? 950 : 2500;
      for (let i = 0; i < nearCount; i++) {
        const r1 = hash2D(i, 4.7);
        const r2 = hash2D(i, 19.3);
        const r3 = hash2D(i, 53.1);
        const r4 = hash2D(i, 89.2);

        const t = 0.008 + r1 * 0.984;
        getRoadFrame(t, pos, tan, right);

        const side = r2 > 0.5 ? 1 : -1;
        if (side < 0 && t >= 0.11 && t <= 0.19) continue;
        if (t >= 0.754 && t <= 0.826) continue;
        const dist = ROAD_WIDTH * 0.5 + 0.45 + Math.pow(r3, 1.35) * 11.5;
        const wx = pos.x + right.x * side * dist;
        const wz = pos.z + right.z * side * dist;

        // Natural patchy density (skip some areas for bare soil/natural gaps)
        const patch = fbm2D(wx * 0.11, wz * 0.11, 2);
        if (patch < 0.34) continue;

        const wy = computeTerrainHeight(wx, wz, pos.y, dist, t, side) - 0.05;
        const hScale = 0.65 + r4 * 0.85;
        const wScale = 0.85 + r2 * 0.45;
        const col = new THREE.Color(
          grassShades[Math.floor(r3 * grassShades.length)]
        );

        nearList.push({
          x: wx,
          y: wy,
          z: wz,
          sx: wScale,
          sy: hScale,
          rotY: r4 * Math.PI * 2,
          color: col,
        });
      }

      // Medium-distance meadow LOD
      const midCount = isMobile ? 350 : 950;
      for (let i = 0; i < midCount; i++) {
        const r1 = hash2D(i, 141.2);
        const r2 = hash2D(i, 173.8);
        const r3 = hash2D(i, 211.4);
        const r4 = hash2D(i, 257.6);

        const t = 0.01 + r1 * 0.98;
        getRoadFrame(t, pos, tan, right);

        const side = r2 > 0.5 ? 1 : -1;
        if (side < 0 && t >= 0.11 && t <= 0.19) continue;
        if (t >= 0.754 && t <= 0.826) continue;
        const dist = ROAD_WIDTH * 0.5 + 11.5 + r3 * 22;
        const wx = pos.x + right.x * side * dist;
        const wz = pos.z + right.z * side * dist;

        const patch = fbm2D(wx * 0.08, wz * 0.08, 2);
        if (patch < 0.4) continue;

        const wy = computeTerrainHeight(wx, wz, pos.y, dist, t, side) - 0.08;
        const col = new THREE.Color(
          grassShades[Math.floor(r4 * grassShades.length)]
        );
        midList.push({
          x: wx,
          y: wy,
          z: wz,
          sx: 1.0 + r3 * 0.5,
          sy: 0.9 + r4 * 0.6,
          rotY: r1 * Math.PI * 2,
          color: col,
        });
      }

      // Wildflowers along grassy shoulders
      const flowerCount = isMobile ? 90 : 220;
      for (let i = 0; i < flowerCount; i++) {
        const r1 = hash2D(i, 311.5);
        const r2 = hash2D(i, 349.1);
        const r3 = hash2D(i, 383.7);
        const t = 0.02 + r1 * 0.96;
        getRoadFrame(t, pos, tan, right);

        const side = r2 > 0.5 ? 1 : -1;
        if (side < 0 && t >= 0.11 && t <= 0.19) continue;
        if (t >= 0.754 && t <= 0.826) continue;
        const dist = ROAD_WIDTH * 0.5 + 1.2 + r3 * 12;
        const wx = pos.x + right.x * side * dist;
        const wz = pos.z + right.z * side * dist;
        const wy = computeTerrainHeight(wx, wz, pos.y, dist, t, side) - 0.04;

        flowerList.push({
          x: wx,
          y: wy,
          z: wz,
          sx: 0.8 + r3 * 0.7,
          sy: 0.8 + r1 * 0.6,
          rotY: r2 * Math.PI * 2,
          color: new THREE.Color(
            flowerShades[Math.floor(r3 * flowerShades.length)]
          ),
        });
      }

      // Lush colorful wildflower beds on BOTH sides of the road at Project Junction (t ≈ 0.545..0.645)
      const junctionFlowerShades = [
        "#f59e0b", // Marigold orange
        "#f472b6", // Cosmos pink
        "#facc15", // Golden yellow
        "#c084fc", // Lavender purple
        "#fb7185", // Coral rose
        "#fef08a", // Cream yellow
      ];
      const junctionCount = isMobile ? 150 : 340;
      for (let i = 0; i < junctionCount; i++) {
        const r1 = hash2D(i, 613.7);
        const r2 = hash2D(i, 647.3);
        const r3 = hash2D(i, 683.9);
        const r4 = hash2D(i, 719.1);

        const t = 0.545 + r1 * 0.1;
        getRoadFrame(t, pos, tan, right);

        // Alternate evenly between left and right roadsides
        const side = i % 2 === 0 ? 1 : -1;
        const dist = ROAD_WIDTH * 0.5 + 0.85 + Math.pow(r2, 1.2) * 10.5;
        const wx = pos.x + right.x * side * dist;
        const wz = pos.z + right.z * side * dist;
        const wy = computeTerrainHeight(wx, wz, pos.y, dist) - 0.04;

        const sx = 0.85 + r3 * 0.75;
        const sy = 0.8 + r4 * 0.7;
        const rotY = r3 * Math.PI * 2;

        jStemList.push({
          x: wx,
          y: wy,
          z: wz,
          sx,
          sy,
          rotY,
          color: new THREE.Color("#4f7732"),
        });
        jBloomList.push({
          x: wx,
          y: wy,
          z: wz,
          sx,
          sy,
          rotY,
          color: new THREE.Color(
            junctionFlowerShades[Math.floor(r4 * junctionFlowerShades.length)]
          ),
        });
      }

      // Roadside rocks & pebbles
      const rockCount = isMobile ? 55 : 130;
      for (let i = 0; i < rockCount; i++) {
        const r1 = hash2D(i, 419.3);
        const r2 = hash2D(i, 457.9);
        const r3 = hash2D(i, 491.1);
        const t = 0.02 + r1 * 0.96;
        getRoadFrame(t, pos, tan, right);

        const side = r2 > 0.5 ? 1 : -1;
        if (side < 0 && t >= 0.11 && t <= 0.19) continue;
        if (t >= 0.754 && t <= 0.826) continue;
        const dist = ROAD_WIDTH * 0.5 + 1.1 + r3 * 18;
        const wx = pos.x + right.x * side * dist;
        const wz = pos.z + right.z * side * dist;
        const wy = computeTerrainHeight(wx, wz, pos.y, dist, t, side) - 0.12;

        const s = 0.45 + Math.pow(r3, 2) * 1.6;
        rockList.push({
          x: wx,
          y: wy,
          z: wz,
          sx: s * (0.9 + r1 * 0.4),
          sy: s * (0.65 + r2 * 0.4),
          rotY: r1 * Math.PI * 2,
          color: new THREE.Color(
            rockShades[Math.floor(r2 * rockShades.length)]
          ),
        });
      }

      return {
        nearInstances: nearList,
        midInstances: midList,
        flowerInstances: flowerList,
        junctionStemInstances: jStemList,
        junctionBloomInstances: jBloomList,
        rockInstances: rockList,
      };
    }, [isMobile]);

  useLayoutEffect(() => {
    applyInstanceTransforms(nearGrassRef.current, nearInstances);
    applyInstanceTransforms(midGrassRef.current, midInstances);
    applyInstanceTransforms(flowerRef.current, flowerInstances);
    applyInstanceTransforms(junctionStemRef.current, junctionStemInstances);
    applyInstanceTransforms(junctionBloomRef.current, junctionBloomInstances);
    applyInstanceTransforms(rockRef.current, rockInstances);
  }, [
    nearInstances,
    midInstances,
    flowerInstances,
    junctionStemInstances,
    junctionBloomInstances,
    rockInstances,
  ]);

  useFrame((state) => {
    GRASS_WIND_TIME.value = state.clock.elapsedTime;
  });

  return (
    <group name="natural-grass-and-ground-details">
      <instancedMesh
        ref={nearGrassRef}
        args={[nearTuftGeo, grassMat, nearInstances.length]}
        receiveShadow
        frustumCulled={false}
      />
      <instancedMesh
        ref={midGrassRef}
        args={[midTuftGeo, grassMat, midInstances.length]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={flowerRef}
        args={[flowerGeo, undefined, flowerInstances.length]}
        frustumCulled={false}
      >
        <meshStandardMaterial color="#ffffff" roughness={0.7} />
      </instancedMesh>

      {/* Project Junction Roadside Flowerbeds (Both Sides) */}
      <instancedMesh
        ref={junctionStemRef}
        args={[junctionFlowerGeos.stemGeo, grassMat, junctionStemInstances.length]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={junctionBloomRef}
        args={[junctionFlowerGeos.bloomGeo, undefined, junctionBloomInstances.length]}
        frustumCulled={false}
      >
        <meshStandardMaterial color="#ffffff" roughness={0.62} />
      </instancedMesh>
      <instancedMesh
        ref={rockRef}
        args={[rockGeo, undefined, rockInstances.length]}
        castShadow={!isMobile}
        receiveShadow
        frustumCulled={false}
      >
        <meshStandardMaterial color="#ffffff" roughness={0.92} />
      </instancedMesh>
    </group>
  );
}
