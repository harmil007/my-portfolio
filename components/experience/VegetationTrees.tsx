"use client";

import React, { useMemo, useRef, useLayoutEffect } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ROAD_WIDTH, getRoadFrame, computeTerrainHeight } from "@/lib/roadCurve";
import { fbm2D, hash2D } from "@/lib/terrainNoise";
import { ROAD_BILLBOARDS, ROAD_DESTINATIONS } from "@/lib/portfolioData";

interface VegetationTreesProps {
  isMobile?: boolean;
}

/** Perturbs a BufferGeometry's vertices organically for natural silhouettes */
function perturbGeometry(
  geo: THREE.BufferGeometry,
  amp: number,
  seed: number
): THREE.BufferGeometry {
  const nonIndexed = geo.index ? geo.toNonIndexed() : geo.clone();
  const pos = nonIndexed.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n =
      Math.sin(x * 3.7 + seed) *
      Math.cos(y * 4.1 + seed * 1.3) *
      Math.sin(z * 3.3 + seed * 0.7);
    pos.setXYZ(i, x + n * amp, y + n * amp * 0.55, z + n * amp);
  }
  nonIndexed.computeVertexNormals();
  return nonIndexed;
}

function buildPineArchetype() {
  // Slightly leaning, tapered bark trunk
  const trunkLower = new THREE.CylinderGeometry(0.14, 0.25, 3.2, 7);
  trunkLower.translate(0, 1.6, 0);
  const trunkUpper = new THREE.CylinderGeometry(0.05, 0.14, 3.0, 6);
  trunkUpper.rotateZ(0.04);
  trunkUpper.translate(0.05, 4.5, 0);

  // Small branch stubs
  const b1 = new THREE.CylinderGeometry(0.025, 0.05, 1.1, 5);
  b1.rotateZ(1.05);
  b1.translate(0.45, 2.5, 0.1);
  const b2 = new THREE.CylinderGeometry(0.025, 0.05, 1.0, 5);
  b2.rotateZ(-1.0);
  b2.rotateY(0.8);
  b2.translate(-0.4, 3.1, -0.2);

  const trunkGeo = mergeGeometries([
    trunkLower.toNonIndexed(),
    trunkUpper.toNonIndexed(),
    b1.toNonIndexed(),
    b2.toNonIndexed(),
  ]);

  // 5 irregular, staggered pine bough tiers (not a single smooth cone)
  const tiers: THREE.BufferGeometry[] = [];
  const tierConfigs = [
    { r: 1.75, h: 2.1, y: 2.6, ox: 0.08, oz: -0.06, seed: 1.1 },
    { r: 1.48, h: 1.9, y: 3.7, ox: -0.1, oz: 0.08, seed: 2.3 },
    { r: 1.2, h: 1.7, y: 4.7, ox: 0.06, oz: 0.07, seed: 3.7 },
    { r: 0.9, h: 1.45, y: 5.6, ox: -0.05, oz: -0.05, seed: 5.1 },
    { r: 0.56, h: 1.15, y: 6.35, ox: 0.02, oz: 0.02, seed: 7.3 },
  ];

  for (const cfg of tierConfigs) {
    const c = new THREE.ConeGeometry(cfg.r, cfg.h, 8, 2);
    c.rotateY(cfg.seed);
    c.translate(cfg.ox, cfg.y, cfg.oz);
    tiers.push(perturbGeometry(c, 0.18, cfg.seed));
  }

  const foliageGeo = mergeGeometries(tiers);
  return { trunkGeo, foliageGeo };
}

function buildBroadleafArchetype() {
  // Primary trunk + 3 spreading secondary branches
  const trunk = new THREE.CylinderGeometry(0.16, 0.3, 2.7, 7);
  trunk.rotateZ(0.05);
  trunk.translate(0, 1.35, 0);

  const br1 = new THREE.CylinderGeometry(0.06, 0.13, 1.9, 6);
  br1.rotateZ(0.58);
  br1.rotateY(0.3);
  br1.translate(0.55, 2.95, 0.15);

  const br2 = new THREE.CylinderGeometry(0.06, 0.12, 1.8, 6);
  br2.rotateZ(-0.62);
  br2.rotateY(-0.5);
  br2.translate(-0.52, 2.9, -0.2);

  const br3 = new THREE.CylinderGeometry(0.05, 0.11, 1.7, 6);
  br3.rotateX(0.55);
  br3.translate(0.05, 3.05, 0.45);

  const trunkGeo = mergeGeometries([
    trunk.toNonIndexed(),
    br1.toNonIndexed(),
    br2.toNonIndexed(),
    br3.toNonIndexed(),
  ]);

  // 6 irregular overlapping leaf clusters (organic oak/birch silhouette)
  const clusters: THREE.BufferGeometry[] = [];
  const clusterConfigs = [
    { r: 1.25, x: 0.0, y: 4.35, z: 0.0, sx: 1.15, sy: 0.9, sz: 1.1, seed: 1.4 },
    { r: 1.05, x: 1.05, y: 3.75, z: 0.35, sx: 1.1, sy: 0.85, sz: 1.0, seed: 2.9 },
    { r: 1.0, x: -1.0, y: 3.65, z: -0.35, sx: 1.05, sy: 0.82, sz: 1.05, seed: 4.2 },
    { r: 0.95, x: 0.2, y: 3.85, z: 0.95, sx: 1.0, sy: 0.88, sz: 1.05, seed: 5.8 },
    { r: 0.9, x: -0.25, y: 3.9, z: -0.95, sx: 1.05, sy: 0.8, sz: 0.95, seed: 7.1 },
    { r: 0.8, x: 0.3, y: 4.95, z: -0.2, sx: 1.1, sy: 0.78, sz: 1.0, seed: 8.6 },
  ];

  for (const cfg of clusterConfigs) {
    const ico = new THREE.IcosahedronGeometry(cfg.r, 1);
    ico.scale(cfg.sx, cfg.sy, cfg.sz);
    ico.translate(cfg.x, cfg.y, cfg.z);
    clusters.push(perturbGeometry(ico, 0.2, cfg.seed));
  }

  const foliageGeo = mergeGeometries(clusters);
  return { trunkGeo, foliageGeo };
}

function buildShrubArchetype() {
  const lobes: THREE.BufferGeometry[] = [];
  const lobeConfigs = [
    { r: 0.65, x: 0, y: 0.45, z: 0, seed: 1.2 },
    { r: 0.52, x: 0.45, y: 0.35, z: 0.2, seed: 2.7 },
    { r: 0.48, x: -0.42, y: 0.33, z: -0.18, seed: 4.1 },
    { r: 0.44, x: 0.1, y: 0.34, z: -0.38, seed: 5.9 },
  ];
  for (const cfg of lobeConfigs) {
    const ico = new THREE.IcosahedronGeometry(cfg.r, 1);
    ico.scale(1.1, 0.75, 1.05);
    ico.translate(cfg.x, cfg.y, cfg.z);
    lobes.push(perturbGeometry(ico, 0.12, cfg.seed));
  }
  return mergeGeometries(lobes);
}

const TREE_WIND_TIME = { value: 0 };

function createWindFoliageMaterial(baseColor: string, windStrength: number) {
  const mat = new THREE.MeshStandardMaterial({
    color: baseColor,
    roughness: 0.86,
    metalness: 0.02,
  });

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = TREE_WIND_TIME;
    shader.vertexShader =
      `uniform float uTime;\n` +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
        #include <begin_vertex>
        float heightFactor = max(0.0, (position.y - 1.0) * 0.22);
        #ifdef USE_INSTANCING
          vec4 instPos = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          float phase = instPos.x * 0.35 + instPos.z * 0.28;
        #else
          float phase = position.x + position.z;
        #endif
        float gust = sin(uTime * 1.45 + phase) * 0.65 + cos(uTime * 2.3 + phase * 1.7) * 0.35;
        transformed.x += gust * heightFactor * ${windStrength.toFixed(3)};
        transformed.z += cos(uTime * 1.15 + phase) * heightFactor * ${(windStrength * 0.5).toFixed(3)};
        `
      );
  };

  return mat;
}

export default function VegetationTrees({
  isMobile = false,
}: VegetationTreesProps) {
  const pineTrunkRef = useRef<THREE.InstancedMesh>(null);
  const pineFoliageRef = useRef<THREE.InstancedMesh>(null);
  const oakTrunkRef = useRef<THREE.InstancedMesh>(null);
  const oakFoliageRef = useRef<THREE.InstancedMesh>(null);
  const shrubRef = useRef<THREE.InstancedMesh>(null);

  const pineArch = useMemo(() => buildPineArchetype(), []);
  const oakArch = useMemo(() => buildBroadleafArchetype(), []);
  const shrubGeo = useMemo(() => buildShrubArchetype(), []);

  const pineMat = useMemo(() => createWindFoliageMaterial("#ffffff", 0.24), []);
  const oakMat = useMemo(() => createWindFoliageMaterial("#ffffff", 0.3), []);
  const shrubMat = useMemo(
    () => createWindFoliageMaterial("#ffffff", 0.14),
    []
  );

  // Distribute trees and shrubs naturally in irregular forest clusters
  const { pines, oaks, shrubs } = useMemo(() => {
    const pos = new THREE.Vector3();
    const tan = new THREE.Vector3();
    const right = new THREE.Vector3();

    const pineList: {
      x: number;
      y: number;
      z: number;
      sx: number;
      sy: number;
      rotY: number;
      color: THREE.Color;
    }[] = [];

    const oakList: typeof pineList = [];
    const shrubList: {
      x: number;
      y: number;
      z: number;
      sx: number;
      sy: number;
      rotY: number;
      color: THREE.Color;
    }[] = [];

    const pineColors = ["#2e4c2b", "#375931", "#284426", "#406336"];
    const oakColors = ["#496b34", "#5c7a3a", "#3c5c2e", "#6d853d", "#557238"];
    const shrubColors = ["#476833", "#5a7838", "#6f823d", "#3d592d"];

    // Precompute world (x, z) clearance zones around billboards & gate pillars
    const clearanceZones: { x: number; z: number; radiusSq: number }[] = [];
    for (const bb of ROAD_BILLBOARDS) {
      getRoadFrame(bb.t, pos, tan, right);
      const sideSign = bb.side === "right" ? 1 : -1;
      const lat = ROAD_WIDTH * 0.5 + 3.2;
      // Clear both the billboard center and slightly in front along the road sightline
      clearanceZones.push({
        x: pos.x + right.x * sideSign * lat,
        z: pos.z + right.z * sideSign * lat,
        radiusSq: 9.0 * 9.0,
      });
      clearanceZones.push({
        x: pos.x - tan.x * 5 + right.x * sideSign * lat,
        z: pos.z - tan.z * 5 + right.z * sideSign * lat,
        radiusSq: 7.5 * 7.5,
      });
    }
    for (const dest of ROAD_DESTINATIONS) {
      getRoadFrame(dest.t, pos, tan, right);
      const spanHalf = ROAD_WIDTH * 0.5 + 1.1;
      clearanceZones.push(
        {
          x: pos.x - right.x * spanHalf,
          z: pos.z - right.z * spanHalf,
          radiusSq: 5.5 * 5.5,
        },
        {
          x: pos.x + right.x * spanHalf,
          z: pos.z + right.z * spanHalf,
          radiusSq: 5.5 * 5.5,
        }
      );
    }

    const isClearOfSignage = (wx: number, wz: number) => {
      for (const zone of clearanceZones) {
        const dx = wx - zone.x;
        const dz = wz - zone.z;
        if (dx * dx + dz * dz < zone.radiusSq) return false;
      }
      return true;
    };

    const totalCandidates = isMobile ? 190 : 420;

    for (let i = 0; i < totalCandidates; i++) {
      const r1 = hash2D(i, 11.3);
      const r2 = hash2D(i, 37.9);
      const r3 = hash2D(i, 73.1);
      const r4 = hash2D(i, 91.7);

      const t = 0.015 + (i / totalCandidates) * 0.97;
      getRoadFrame(t, pos, tan, right);

      const side = r1 > 0.5 ? 1 : -1;
      const dist = ROAD_WIDTH * 0.5 + 4.8 + r2 * 44;
      const wx = pos.x + right.x * side * dist;
      const wz = pos.z + right.z * side * dist;

      if (!isClearOfSignage(wx, wz)) continue;

      // Natural clustering via FBM: leaves open sunlit meadows and dense groves
      const groveDensity = fbm2D(wx * 0.032, wz * 0.032, 3);
      if (groveDensity < 0.37 && dist > 12) continue;

      const wy = computeTerrainHeight(wx, wz, pos.y, dist) - 0.15;
      const scaleBase = 0.72 + r3 * 0.85;
      const sx = scaleBase * (0.88 + r4 * 0.25);
      const sy = scaleBase * (0.85 + r1 * 0.35);

      if (r4 < 0.45) {
        const col = new THREE.Color(
          pineColors[Math.floor(r3 * pineColors.length)]
        );
        pineList.push({
          x: wx,
          y: wy,
          z: wz,
          sx,
          sy,
          rotY: r1 * Math.PI * 2,
          color: col,
        });
      } else {
        const col = new THREE.Color(
          oakColors[Math.floor(r3 * oakColors.length)]
        );
        oakList.push({
          x: wx,
          y: wy,
          z: wz,
          sx,
          sy,
          rotY: r2 * Math.PI * 2,
          color: col,
        });
      }
    }

    // Roadside shrubs & bushes
    const shrubCount = isMobile ? 75 : 170;
    for (let i = 0; i < shrubCount; i++) {
      const r1 = hash2D(i, 105.4);
      const r2 = hash2D(i, 219.8);
      const r3 = hash2D(i, 331.2);
      const t = 0.02 + (i / shrubCount) * 0.96;
      getRoadFrame(t, pos, tan, right);

      const side = r1 > 0.5 ? 1 : -1;
      const dist = ROAD_WIDTH * 0.5 + 1.9 + r2 * 14;
      const wx = pos.x + right.x * side * dist;
      const wz = pos.z + right.z * side * dist;
      if (!isClearOfSignage(wx, wz)) continue;
      const wy = computeTerrainHeight(wx, wz, pos.y, dist) - 0.08;

      const s = 0.65 + r3 * 0.85;
      const col = new THREE.Color(
        shrubColors[Math.floor(r3 * shrubColors.length)]
      );
      shrubList.push({
        x: wx,
        y: wy,
        z: wz,
        sx: s * (0.9 + r1 * 0.35),
        sy: s * (0.8 + r2 * 0.35),
        rotY: r1 * Math.PI * 2,
        color: col,
      });
    }

    return { pines: pineList, oaks: oakList, shrubs: shrubList };
  }, [isMobile]);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();

    if (pineTrunkRef.current && pineFoliageRef.current) {
      pines.forEach((p, idx) => {
        dummy.position.set(p.x, p.y, p.z);
        dummy.rotation.set(0, p.rotY, 0);
        dummy.scale.set(p.sx, p.sy, p.sx);
        dummy.updateMatrix();
        pineTrunkRef.current!.setMatrixAt(idx, dummy.matrix);
        pineFoliageRef.current!.setMatrixAt(idx, dummy.matrix);
        pineFoliageRef.current!.setColorAt(idx, p.color);
      });
      pineTrunkRef.current.instanceMatrix.needsUpdate = true;
      pineTrunkRef.current.computeBoundingSphere();
      pineFoliageRef.current.instanceMatrix.needsUpdate = true;
      if (pineFoliageRef.current.instanceColor) {
        pineFoliageRef.current.instanceColor.needsUpdate = true;
      }
      pineFoliageRef.current.computeBoundingSphere();
    }

    if (oakTrunkRef.current && oakFoliageRef.current) {
      const oakBark = new THREE.Color("#524030");
      const birchBark = new THREE.Color("#cfc9bc");

      oaks.forEach((o, idx) => {
        dummy.position.set(o.x, o.y, o.z);
        dummy.rotation.set(0, o.rotY, 0);
        dummy.scale.set(o.sx, o.sy, o.sx);
        dummy.updateMatrix();
        oakTrunkRef.current!.setMatrixAt(idx, dummy.matrix);
        oakTrunkRef.current!.setColorAt(
          idx,
          idx % 3 === 0 ? birchBark : oakBark
        );
        oakFoliageRef.current!.setMatrixAt(idx, dummy.matrix);
        oakFoliageRef.current!.setColorAt(idx, o.color);
      });
      oakTrunkRef.current.instanceMatrix.needsUpdate = true;
      if (oakTrunkRef.current.instanceColor) {
        oakTrunkRef.current.instanceColor.needsUpdate = true;
      }
      oakTrunkRef.current.computeBoundingSphere();
      oakFoliageRef.current.instanceMatrix.needsUpdate = true;
      if (oakFoliageRef.current.instanceColor) {
        oakFoliageRef.current.instanceColor.needsUpdate = true;
      }
      oakFoliageRef.current.computeBoundingSphere();
    }

    if (shrubRef.current) {
      shrubs.forEach((s, idx) => {
        dummy.position.set(s.x, s.y, s.z);
        dummy.rotation.set(0, s.rotY, 0);
        dummy.scale.set(s.sx, s.sy, s.sx);
        dummy.updateMatrix();
        shrubRef.current!.setMatrixAt(idx, dummy.matrix);
        shrubRef.current!.setColorAt(idx, s.color);
      });
      shrubRef.current.instanceMatrix.needsUpdate = true;
      if (shrubRef.current.instanceColor) {
        shrubRef.current.instanceColor.needsUpdate = true;
      }
      shrubRef.current.computeBoundingSphere();
    }
  }, [pines, oaks, shrubs]);

  useFrame((state) => {
    TREE_WIND_TIME.value = state.clock.elapsedTime;
  });

  return (
    <group name="natural-trees-and-shrubs">
      {/* Pine Trees */}
      <instancedMesh
        ref={pineTrunkRef}
        args={[pineArch.trunkGeo, undefined, pines.length]}
        castShadow={!isMobile}
        frustumCulled={false}
      >
        <meshStandardMaterial color="#4a3728" roughness={0.92} />
      </instancedMesh>
      <instancedMesh
        ref={pineFoliageRef}
        args={[pineArch.foliageGeo, pineMat, pines.length]}
        castShadow={!isMobile}
        receiveShadow
        frustumCulled={false}
      />

      {/* Broadleaf Oak & Birch Trees */}
      <instancedMesh
        ref={oakTrunkRef}
        args={[oakArch.trunkGeo, undefined, oaks.length]}
        castShadow={!isMobile}
        frustumCulled={false}
      >
        <meshStandardMaterial color="#ffffff" roughness={0.9} />
      </instancedMesh>
      <instancedMesh
        ref={oakFoliageRef}
        args={[oakArch.foliageGeo, oakMat, oaks.length]}
        castShadow={!isMobile}
        receiveShadow
        frustumCulled={false}
      />

      {/* Roadside Shrubs & Bushes */}
      <instancedMesh
        ref={shrubRef}
        args={[shrubGeo, shrubMat, shrubs.length]}
        receiveShadow
        frustumCulled={false}
      />
    </group>
  );
}
