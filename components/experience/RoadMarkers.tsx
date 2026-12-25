"use client";

import React, { useMemo, useRef, useLayoutEffect } from "react";
import * as THREE from "three";
import { ROAD_WIDTH, getRoadFrame } from "@/lib/roadCurve";

const MARKER_COUNT = 56;

/**
 * Level 3 highway detailing: instanced roadside delineator posts with
 * subtle amber/white reflective strips along both road shoulders.
 */
export default function RoadMarkers() {
  const postMeshRef = useRef<THREE.InstancedMesh>(null);
  const reflectorMeshRef = useRef<THREE.InstancedMesh>(null);

  const markers = useMemo(() => {
    const pos = new THREE.Vector3();
    const tan = new THREE.Vector3();
    const right = new THREE.Vector3();
    const list: { x: number; y: number; z: number; yaw: number; isRight: boolean }[] = [];

    for (let i = 0; i < MARKER_COUNT; i++) {
      const t = 0.015 + (i / (MARKER_COUNT - 1)) * 0.97;
      getRoadFrame(t, pos, tan, right);
      const isRight = i % 2 === 0;
      const sideSign = isRight ? 1 : -1;
      const lat = ROAD_WIDTH * 0.5 + 0.72;
      const yaw = Math.atan2(-tan.x, -tan.z);

      list.push({
        x: pos.x + right.x * sideSign * lat,
        y: pos.y,
        z: pos.z + right.z * sideSign * lat,
        yaw,
        isRight,
      });
    }
    return list;
  }, []);

  useLayoutEffect(() => {
    if (!postMeshRef.current || !reflectorMeshRef.current) return;
    const dummy = new THREE.Object3D();
    const whiteRef = new THREE.Color("#f8fafc");
    const amberRef = new THREE.Color("#fbbf24");

    markers.forEach((m, idx) => {
      dummy.position.set(m.x, m.y + 0.36, m.z);
      dummy.rotation.set(0, m.yaw, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      postMeshRef.current!.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(m.x, m.y + 0.62, m.z);
      dummy.updateMatrix();
      reflectorMeshRef.current!.setMatrixAt(idx, dummy.matrix);
      reflectorMeshRef.current!.setColorAt(idx, m.isRight ? amberRef : whiteRef);
    });

    postMeshRef.current.instanceMatrix.needsUpdate = true;
    postMeshRef.current.computeBoundingSphere();
    reflectorMeshRef.current.instanceMatrix.needsUpdate = true;
    if (reflectorMeshRef.current.instanceColor) {
      reflectorMeshRef.current.instanceColor.needsUpdate = true;
    }
    reflectorMeshRef.current.computeBoundingSphere();
  }, [markers]);

  return (
    <group name="road-delineator-markers">
      <instancedMesh
        ref={postMeshRef}
        args={[undefined, undefined, markers.length]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.07, 0.72, 0.05]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.6} />
      </instancedMesh>
      <instancedMesh
        ref={reflectorMeshRef}
        args={[undefined, undefined, markers.length]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.075, 0.12, 0.06]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#fbbf24"
          emissiveIntensity={0.45}
          roughness={0.3}
        />
      </instancedMesh>
    </group>
  );
}
