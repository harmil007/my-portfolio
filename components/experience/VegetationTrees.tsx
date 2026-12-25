"use client";

import React, { useMemo, useRef, useLayoutEffect } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { ROAD_WIDTH, getRoadFrame, computeTerrainHeight } from "@/lib/roadCurve";
import { fbm2D, hash2D } from "@/lib/terrainNoise";
import { ROAD_BILLBOARDS, ROAD_DESTINATIONS } from "@/lib/portfolioData";
import {
  buildBroadleafArchetype,
  buildPineArchetype,
  buildBushyArchetype,
  buildMatureArchetype,
  buildShrubArchetype,
} from "./vegetation/treeGenerator";

interface VegetationTreesProps {
  isMobile?: boolean;
}

interface TreeInstance {
  x: number;
  y: number;
  z: number;
  sx: number;
  sy: number;
  rotY: number;
  color: THREE.Color;
  barkColor?: THREE.Color;
}

const TREE_WIND_TIME = { value: 0 };

function createWindFoliageMaterial(windStrength: number) {
  const mat = new THREE.MeshStandardMaterial({
    color: "#ffffff",
    vertexColors: true,
    roughness: 0.84,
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
        float gust = sin(uTime * 1.45 + phase) * 0.6 + cos(uTime * 2.3 + phase * 1.7) * 0.35;
        transformed.x += gust * heightFactor * ${windStrength.toFixed(3)};
        transformed.z += cos(uTime * 1.15 + phase) * heightFactor * ${(windStrength * 0.5).toFixed(3)};
        `
      );
  };

  return mat;
}

function applyTreeInstances(
  trunkMesh: THREE.InstancedMesh | null,
  foliageMesh: THREE.InstancedMesh | null,
  list: TreeInstance[],
  useBarkTint = true
) {
  if (!trunkMesh || !foliageMesh) return;
  const dummy = new THREE.Object3D();

  for (let idx = 0; idx < list.length; idx++) {
    const item = list[idx];
    dummy.position.set(item.x, item.y, item.z);
    dummy.rotation.set(0, item.rotY, 0);
    dummy.scale.set(item.sx, item.sy, item.sx);
    dummy.updateMatrix();

    trunkMesh.setMatrixAt(idx, dummy.matrix);
    if (useBarkTint && item.barkColor) {
      trunkMesh.setColorAt(idx, item.barkColor);
    }
    foliageMesh.setMatrixAt(idx, dummy.matrix);
    foliageMesh.setColorAt(idx, item.color);
  }

  trunkMesh.instanceMatrix.needsUpdate = true;
  if (trunkMesh.instanceColor) trunkMesh.instanceColor.needsUpdate = true;
  trunkMesh.computeBoundingSphere();

  foliageMesh.instanceMatrix.needsUpdate = true;
  if (foliageMesh.instanceColor) foliageMesh.instanceColor.needsUpdate = true;
  foliageMesh.computeBoundingSphere();
}

export default function VegetationTrees({
  isMobile = false,
}: VegetationTreesProps) {
  const pineTrunkRef = useRef<THREE.InstancedMesh>(null);
  const pineFoliageRef = useRef<THREE.InstancedMesh>(null);
  const broadleafTrunkRef = useRef<THREE.InstancedMesh>(null);
  const broadleafFoliageRef = useRef<THREE.InstancedMesh>(null);
  const bushyTrunkRef = useRef<THREE.InstancedMesh>(null);
  const bushyFoliageRef = useRef<THREE.InstancedMesh>(null);
  const matureTrunkRef = useRef<THREE.InstancedMesh>(null);
  const matureFoliageRef = useRef<THREE.InstancedMesh>(null);
  const shrubRef = useRef<THREE.InstancedMesh>(null);
  const leafPatchRef = useRef<THREE.InstancedMesh>(null);

  const pineArch = useMemo(() => buildPineArchetype(), []);
  const broadleafArch = useMemo(() => buildBroadleafArchetype(), []);
  const bushyArch = useMemo(() => buildBushyArchetype(), []);
  const matureArch = useMemo(() => buildMatureArchetype(), []);
  const shrubGeo = useMemo(() => buildShrubArchetype(), []);
  const leafPatchGeo = useMemo(() => {
    const g = new THREE.CircleGeometry(1.45, 9);
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);

  const pineMat = useMemo(() => createWindFoliageMaterial(0.2), []);
  const broadleafMat = useMemo(() => createWindFoliageMaterial(0.26), []);
  const bushyMat = useMemo(() => createWindFoliageMaterial(0.18), []);
  const matureMat = useMemo(() => createWindFoliageMaterial(0.24), []);
  const shrubMat = useMemo(() => createWindFoliageMaterial(0.12), []);

  // Distribute 4 tree species + shrubs + fallen-leaf ground patches deterministically
  const { pines, broadleafs, bushies, matures, shrubs, leafPatches } =
    useMemo(() => {
      const pos = new THREE.Vector3();
      const tan = new THREE.Vector3();
      const right = new THREE.Vector3();

      const pineList: TreeInstance[] = [];
      const broadleafList: TreeInstance[] = [];
      const bushyList: TreeInstance[] = [];
      const matureList: TreeInstance[] = [];
      const shrubList: TreeInstance[] = [];
      const patchList: TreeInstance[] = [];

      const pineColors = ["#355832", "#3e6438", "#2d4b2b", "#476c3d"];
      const oakColors = ["#52733a", "#658442", "#476734", "#768f46", "#5e7d3f"];
      const bushyColors = ["#4d6e36", "#60803e", "#6d8843", "#415f2f"];
      const matureColors = ["#4a6b35", "#5c7b3c", "#6b8744", "#3f5d2e"];
      const shrubColors = ["#4a6c35", "#5e7c3d", "#728642", "#3e5b2e"];
      const patchColors = ["#5e5138", "#4d5932", "#69583c"];

      const oakBark = new THREE.Color("#ffffff");
      const warmBark = new THREE.Color("#e8d9c8");
      const birchBark = new THREE.Color("#e2ded5");

      // Precompute world (x, z) clearance zones around billboards & gate pillars
      const clearanceZones: { x: number; z: number; radiusSq: number }[] = [];
      for (const bb of ROAD_BILLBOARDS) {
        getRoadFrame(bb.t, pos, tan, right);
        const sideSign = bb.side === "right" ? 1 : -1;
        const lat = ROAD_WIDTH * 0.5 + 3.2;
        clearanceZones.push(
          {
            x: pos.x + right.x * sideSign * lat,
            z: pos.z + right.z * sideSign * lat,
            radiusSq: 9.0 * 9.0,
          },
          {
            x: pos.x - tan.x * 5 + right.x * sideSign * lat,
            z: pos.z - tan.z * 5 + right.z * sideSign * lat,
            radiusSq: 7.5 * 7.5,
          }
        );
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

      const totalCandidates = isMobile ? 200 : 440;

      for (let i = 0; i < totalCandidates; i++) {
        const r1 = hash2D(i, 11.3);
        const r2 = hash2D(i, 37.9);
        const r3 = hash2D(i, 73.1);
        const r4 = hash2D(i, 91.7);

        const t = 0.015 + (i / totalCandidates) * 0.97;
        getRoadFrame(t, pos, tan, right);

        const side = r1 > 0.5 ? 1 : -1;
        const dist = ROAD_WIDTH * 0.5 + 4.8 + r2 * 44;
        // Keep Sunset Lake & River Bridge Gorge clear of trees
        if (side < 0 && t >= 0.11 && t <= 0.19) continue;
        if (t >= 0.754 && t <= 0.826) continue;
        const wx = pos.x + right.x * side * dist;
        const wz = pos.z + right.z * side * dist;

        if (!isClearOfSignage(wx, wz)) continue;

        const groveDensity = fbm2D(wx * 0.032, wz * 0.032, 3);
        if (groveDensity < 0.37 && dist > 12) continue;

        const wy = computeTerrainHeight(wx, wz, pos.y, dist, t, side) - 0.16;
        const scaleBase = 0.72 + r3 * 0.8;
        const sx = scaleBase * (0.88 + r4 * 0.24);
        const sy = scaleBase * (0.86 + r1 * 0.32);

        if (r4 < 0.34) {
          pineList.push({
            x: wx,
            y: wy,
            z: wz,
            sx,
            sy,
            rotY: r1 * Math.PI * 2,
            color: new THREE.Color(
              pineColors[Math.floor(r3 * pineColors.length)]
            ),
            barkColor: oakBark,
          });
        } else if (r4 < 0.66) {
          broadleafList.push({
            x: wx,
            y: wy,
            z: wz,
            sx,
            sy,
            rotY: r2 * Math.PI * 2,
            color: new THREE.Color(
              oakColors[Math.floor(r3 * oakColors.length)]
            ),
            barkColor: i % 4 === 0 ? birchBark : warmBark,
          });
        } else if (r4 < 0.86) {
          bushyList.push({
            x: wx,
            y: wy,
            z: wz,
            sx: sx * 0.95,
            sy: sy * 0.9,
            rotY: r3 * Math.PI * 2,
            color: new THREE.Color(
              bushyColors[Math.floor(r2 * bushyColors.length)]
            ),
            barkColor: warmBark,
          });
        } else {
          matureList.push({
            x: wx,
            y: wy,
            z: wz,
            sx: sx * 1.08,
            sy: sy * 1.05,
            rotY: r1 * Math.PI * 2,
            color: new THREE.Color(
              matureColors[Math.floor(r3 * matureColors.length)]
            ),
            barkColor: oakBark,
          });
          // Ground fallen-leaf / moss contact patch under mature trees
          patchList.push({
            x: wx,
            y: wy + 0.19,
            z: wz,
            sx: sx * 1.15,
            sy: 1,
            rotY: r2 * Math.PI * 2,
            color: new THREE.Color(
              patchColors[Math.floor(r3 * patchColors.length)]
            ),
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
        if (side < 0 && t >= 0.11 && t <= 0.19) continue;
        if (t >= 0.754 && t <= 0.826) continue;
        const wx = pos.x + right.x * side * dist;
        const wz = pos.z + right.z * side * dist;
        if (!isClearOfSignage(wx, wz)) continue;
        const wy = computeTerrainHeight(wx, wz, pos.y, dist, t, side) - 0.1;

        const s = 0.65 + r3 * 0.85;
        shrubList.push({
          x: wx,
          y: wy,
          z: wz,
          sx: s * (0.9 + r1 * 0.35),
          sy: s * (0.8 + r2 * 0.35),
          rotY: r1 * Math.PI * 2,
          color: new THREE.Color(
            shrubColors[Math.floor(r3 * shrubColors.length)]
          ),
        });
      }

      return {
        pines: pineList,
        broadleafs: broadleafList,
        bushies: bushyList,
        matures: matureList,
        shrubs: shrubList,
        leafPatches: patchList,
      };
    }, [isMobile]);

  useLayoutEffect(() => {
    applyTreeInstances(pineTrunkRef.current, pineFoliageRef.current, pines);
    applyTreeInstances(
      broadleafTrunkRef.current,
      broadleafFoliageRef.current,
      broadleafs
    );
    applyTreeInstances(
      bushyTrunkRef.current,
      bushyFoliageRef.current,
      bushies
    );
    applyTreeInstances(
      matureTrunkRef.current,
      matureFoliageRef.current,
      matures
    );

    const dummy = new THREE.Object3D();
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

    if (leafPatchRef.current) {
      leafPatches.forEach((p, idx) => {
        dummy.position.set(p.x, p.y, p.z);
        dummy.rotation.set(0, p.rotY, 0);
        dummy.scale.set(p.sx, p.sy, p.sx);
        dummy.updateMatrix();
        leafPatchRef.current!.setMatrixAt(idx, dummy.matrix);
        leafPatchRef.current!.setColorAt(idx, p.color);
      });
      leafPatchRef.current.instanceMatrix.needsUpdate = true;
      if (leafPatchRef.current.instanceColor) {
        leafPatchRef.current.instanceColor.needsUpdate = true;
      }
      leafPatchRef.current.computeBoundingSphere();
    }
  }, [pines, broadleafs, bushies, matures, shrubs, leafPatches]);

  useFrame((state) => {
    TREE_WIND_TIME.value = state.clock.elapsedTime;
  });

  return (
    <group name="natural-trees-and-shrubs">
      {/* A. Tall Forest Pine Trees */}
      <instancedMesh
        ref={pineTrunkRef}
        args={[pineArch.trunkGeo, undefined, pines.length]}
        castShadow={!isMobile}
        frustumCulled={false}
      >
        <meshStandardMaterial vertexColors roughness={0.92} />
      </instancedMesh>
      <instancedMesh
        ref={pineFoliageRef}
        args={[pineArch.foliageGeo, pineMat, pines.length]}
        castShadow={!isMobile}
        receiveShadow
        frustumCulled={false}
      />

      {/* B. Broadleaf Oak & Birch Trees */}
      <instancedMesh
        ref={broadleafTrunkRef}
        args={[broadleafArch.trunkGeo, undefined, broadleafs.length]}
        castShadow={!isMobile}
        frustumCulled={false}
      >
        <meshStandardMaterial vertexColors roughness={0.9} />
      </instancedMesh>
      <instancedMesh
        ref={broadleafFoliageRef}
        args={[broadleafArch.foliageGeo, broadleafMat, broadleafs.length]}
        castShadow={!isMobile}
        receiveShadow
        frustumCulled={false}
      />

      {/* C. Dense Bushy Roadside Trees */}
      <instancedMesh
        ref={bushyTrunkRef}
        args={[bushyArch.trunkGeo, undefined, bushies.length]}
        castShadow={!isMobile}
        frustumCulled={false}
      >
        <meshStandardMaterial vertexColors roughness={0.92} />
      </instancedMesh>
      <instancedMesh
        ref={bushyFoliageRef}
        args={[bushyArch.foliageGeo, bushyMat, bushies.length]}
        castShadow={!isMobile}
        receiveShadow
        frustumCulled={false}
      />

      {/* D. Mature Hero Trees */}
      <instancedMesh
        ref={matureTrunkRef}
        args={[matureArch.trunkGeo, undefined, matures.length]}
        castShadow={!isMobile}
        frustumCulled={false}
      >
        <meshStandardMaterial vertexColors roughness={0.92} />
      </instancedMesh>
      <instancedMesh
        ref={matureFoliageRef}
        args={[matureArch.foliageGeo, matureMat, matures.length]}
        castShadow={!isMobile}
        receiveShadow
        frustumCulled={false}
      />

      {/* Fallen-leaf & Moss Base Patches */}
      <instancedMesh
        ref={leafPatchRef}
        args={[leafPatchGeo, undefined, leafPatches.length]}
        receiveShadow
        frustumCulled={false}
      >
        <meshStandardMaterial roughness={0.96} metalness={0.0} />
      </instancedMesh>

      {/* E. Roadside Shrubs & Bushes */}
      <instancedMesh
        ref={shrubRef}
        args={[shrubGeo, shrubMat, shrubs.length]}
        receiveShadow
        frustumCulled={false}
      />
    </group>
  );
}
