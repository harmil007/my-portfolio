"use client";

import React, { useMemo, useRef, useEffect } from "react";
import * as THREE from "three";
import { Sky } from "@react-three/drei";
import {
  ROAD_WIDTH,
  getRoadFrame,
  computeTerrainHeight,
} from "@/lib/roadCurve";

interface EnvironmentProps {
  isMobile?: boolean;
}

const LENGTH_SEGS = 150;
const CROSS_OFFSETS = [
  -95, -62, -40, -24, -14, -7.5, -5.2, 5.2, 7.5, 14, 24, 40, 62, 95,
];

export default function Environment({ isMobile = false }: EnvironmentProps) {
  const trunkMeshRef = useRef<THREE.InstancedMesh>(null);
  const foliageMeshRef = useRef<THREE.InstancedMesh>(null);

  const terrainGeo = useMemo(() => {
    const pos = new THREE.Vector3();
    const tan = new THREE.Vector3();
    const right = new THREE.Vector3();

    const cols = CROSS_OFFSETS.length;
    const positions: number[] = [];
    const colors: number[] = [];
    const indices: number[] = [];

    const cLow = new THREE.Color("#4f6f3e");
    const cMid = new THREE.Color("#7f8c49");
    const cHigh = new THREE.Color("#a8965c");
    const cTemp = new THREE.Color();

    for (let i = 0; i <= LENGTH_SEGS; i++) {
      const t = i / LENGTH_SEGS;
      getRoadFrame(t, pos, tan, right);

      for (let j = 0; j < cols; j++) {
        const lateral = CROSS_OFFSETS[j];
        const wx = pos.x + right.x * lateral;
        const wz = pos.z + right.z * lateral;
        const wy = computeTerrainHeight(wx, wz, pos.y, Math.abs(lateral));

        positions.push(wx, wy, wz);

        // Color blend by elevation & distance from road
        const heightFactor = Math.max(0, Math.min(1, (wy - pos.y + 1) / 14));
        if (heightFactor < 0.5) {
          cTemp.lerpColors(cLow, cMid, heightFactor * 2);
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
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }, []);

  const treeTransforms = useMemo(() => {
    const count = isMobile ? 110 : 240;
    const pos = new THREE.Vector3();
    const tan = new THREE.Vector3();
    const right = new THREE.Vector3();
    const list: {
      x: number;
      y: number;
      z: number;
      scale: number;
      rotY: number;
    }[] = [];

    for (let i = 0; i < count; i++) {
      // Deterministic pseudo-random distribution along road
      const seed1 = Math.sin(i * 12.9898) * 43758.5453;
      const r1 = seed1 - Math.floor(seed1);
      const seed2 = Math.sin(i * 78.233) * 24634.6345;
      const r2 = seed2 - Math.floor(seed2);
      const seed3 = Math.sin(i * 45.164) * 19283.1234;
      const r3 = seed3 - Math.floor(seed3);

      const t = 0.02 + (i / count) * 0.96;
      getRoadFrame(t, pos, tan, right);

      const side = r1 > 0.5 ? 1 : -1;
      const dist = ROAD_WIDTH * 0.5 + 4.5 + r2 * 36;
      const wx = pos.x + right.x * side * dist;
      const wz = pos.z + right.z * side * dist;
      const wy = computeTerrainHeight(wx, wz, pos.y, dist);

      list.push({
        x: wx,
        y: wy,
        z: wz,
        scale: 0.75 + r3 * 0.85,
        rotY: r1 * Math.PI * 2,
      });
    }
    return list;
  }, [isMobile]);

  useEffect(() => {
    if (!trunkMeshRef.current || !foliageMeshRef.current) return;
    const dummy = new THREE.Object3D();

    treeTransforms.forEach((tree, idx) => {
      dummy.position.set(tree.x, tree.y + 1.1 * tree.scale, tree.z);
      dummy.rotation.set(0, tree.rotY, 0);
      dummy.scale.set(tree.scale, tree.scale, tree.scale);
      dummy.updateMatrix();
      trunkMeshRef.current!.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(tree.x, tree.y + 3.1 * tree.scale, tree.z);
      dummy.updateMatrix();
      foliageMeshRef.current!.setMatrixAt(idx, dummy.matrix);
    });

    trunkMeshRef.current.instanceMatrix.needsUpdate = true;
    foliageMeshRef.current.instanceMatrix.needsUpdate = true;
  }, [treeTransforms]);

  useEffect(() => {
    return () => {
      terrainGeo.dispose();
    };
  }, [terrainGeo]);

  return (
    <group name="golden-hour-environment">
      {/* Golden-hour atmospheric sky & warm mist */}
      <color attach="background" args={["#e8d7b9"]} />
      <fog attach="fog" args={["#e6d3b3", 55, 220]} />

      <Sky
        distance={450000}
        sunPosition={[90, 22, -160]}
        turbidity={6.5}
        rayleigh={1.4}
        mieCoefficient={0.005}
        mieDirectionalG={0.82}
      />

      {/* Warm golden-hour directional sun + soft sky/ground hemisphere */}
      <hemisphereLight args={["#fff2d6", "#495e3a", 0.78]} />
      <directionalLight
        position={[80, 48, -90]}
        intensity={1.75}
        color="#ffe4b5"
        castShadow={!isMobile}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={10}
        shadow-camera-far={240}
        shadow-camera-left={-60}
        shadow-camera-right={60}
        shadow-camera-top={60}
        shadow-camera-bottom={-60}
      />

      {/* Rolling Terrain */}
      <mesh geometry={terrainGeo} receiveShadow>
        <meshStandardMaterial
          vertexColors
          roughness={0.95}
          metalness={0.0}
        />
      </mesh>

      {/* Instanced Roadside & Hillside Trees */}
      <instancedMesh
        ref={trunkMeshRef}
        args={[undefined, undefined, treeTransforms.length]}
        castShadow={!isMobile}
      >
        <cylinderGeometry args={[0.16, 0.24, 2.2, 6]} />
        <meshStandardMaterial color="#5c4632" roughness={0.9} />
      </instancedMesh>

      <instancedMesh
        ref={foliageMeshRef}
        args={[undefined, undefined, treeTransforms.length]}
        castShadow={!isMobile}
        receiveShadow
      >
        <coneGeometry args={[1.35, 3.6, 7]} />
        <meshStandardMaterial color="#385a32" roughness={0.85} />
      </instancedMesh>
    </group>
  );
}
