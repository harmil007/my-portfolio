"use client";

import React, { useMemo } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { ROAD_WIDTH, getRoadFrame } from "@/lib/roadCurve";

const WATER_TIME = { value: 0 };
const SUN_DIR = new THREE.Vector3(42, 22, -180).normalize();

const WATER_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorldPos;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 p = position;
    float w1 = sin(p.x * 0.45 + uTime * 1.4) * cos(p.y * 0.35 + uTime * 1.1) * 0.06;
    float w2 = sin(p.x * 0.9 - uTime * 1.9 + p.y * 0.7) * 0.03;
    p.z += w1 + w2;
    vec4 worldPos = modelMatrix * vec4(p, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const WATER_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uSunDir;
  varying vec3 vWorldPos;
  varying vec2 vUv;

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPos);

    // Procedural normal perturbation for shimmering sunset ripples
    float nx = cos(vWorldPos.x * 0.8 + uTime * 1.6) * 0.08 +
               sin(vWorldPos.z * 1.3 - uTime * 2.1) * 0.05;
    float nz = sin(vWorldPos.z * 0.9 + uTime * 1.4) * 0.08 +
               cos(vWorldPos.x * 1.2 + uTime * 1.8) * 0.05;
    vec3 normal = normalize(vec3(nx, 1.0, nz));

    float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 3.2);

    vec3 deepWater = vec3(0.08, 0.2, 0.27);
    vec3 skyReflect = vec3(0.95, 0.56, 0.34);

    // Specular sunset shimmer path across the water
    vec3 halfVec = normalize(uSunDir + viewDir);
    float spec = pow(max(dot(normal, halfVec), 0.0), 48.0);
    vec3 sunGlint = vec3(1.0, 0.55, 0.2) * spec * 1.45;

    vec3 col = mix(deepWater, skyReflect, fresnel * 0.68) + sunGlint;
    gl_FragColor = vec4(col, 0.92);
  }
`;

export default function WaterAndBridge() {
  const waterMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: WATER_TIME,
          uSunDir: { value: SUN_DIR },
        },
        vertexShader: WATER_VERTEX_SHADER,
        fragmentShader: WATER_FRAGMENT_SHADER,
        transparent: true,
      }),
    []
  );

  // 1. Sunset Lake frame at t = 0.15 (left side of road)
  const lakeTransform = useMemo(() => {
    const pos = new THREE.Vector3();
    const tan = new THREE.Vector3();
    const right = new THREE.Vector3();
    getRoadFrame(0.15, pos, tan, right);

    const cx = pos.x - right.x * 26;
    const cz = pos.z - right.z * 26;
    const cy = pos.y - 1.15;
    const yaw = Math.atan2(-tan.x, -tan.z);
    return { pos: [cx, cy, cz] as [number, number, number], yaw };
  }, []);

  // 2. River Gorge water + Steel Arch Bridge along t in [0.330, 0.366] (between Experience & Skills)
  const bridgeData = useMemo(() => {
    const pos = new THREE.Vector3();
    const tan = new THREE.Vector3();
    const right = new THREE.Vector3();

    const tStart = 0.33;
    const tEnd = 0.366;
    const tMid = 0.348;

    getRoadFrame(tMid, pos, tan, right);
    const riverPos: [number, number, number] = [pos.x, pos.y - 3.05, pos.z];
    const riverYaw = Math.atan2(-tan.x, -tan.z);

    // Sample arch curve points along the road spline for left & right arches
    const samples = 16;
    const halfSpan = ROAD_WIDTH * 0.5 + 0.58;
    const leftArchPts: THREE.Vector3[] = [];
    const rightArchPts: THREE.Vector3[] = [];
    const deckSegments: {
      pos: [number, number, number];
      yaw: number;
      len: number;
    }[] = [];
    const cables: {
      pos: [number, number, number];
      height: number;
    }[] = [];

    for (let i = 0; i <= samples; i++) {
      const u = i / samples;
      const t = THREE.MathUtils.lerp(tStart, tEnd, u);
      getRoadFrame(t, pos, tan, right);

      const archH = Math.sin(u * Math.PI) * 6.4;
      leftArchPts.push(
        new THREE.Vector3(
          pos.x - right.x * halfSpan,
          pos.y + 0.25 + archH,
          pos.z - right.z * halfSpan
        )
      );
      rightArchPts.push(
        new THREE.Vector3(
          pos.x + right.x * halfSpan,
          pos.y + 0.25 + archH,
          pos.z + right.z * halfSpan
        )
      );

      if (i > 0 && i < samples && i % 2 === 0 && archH > 0.8) {
        cables.push(
          {
            pos: [
              pos.x - right.x * halfSpan,
              pos.y + 0.25 + archH * 0.5,
              pos.z - right.z * halfSpan,
            ],
            height: archH,
          },
          {
            pos: [
              pos.x + right.x * halfSpan,
              pos.y + 0.25 + archH * 0.5,
              pos.z + right.z * halfSpan,
            ],
            height: archH,
          }
        );
      }

      if (i < samples) {
        const nextPos = new THREE.Vector3();
        const nextTan = new THREE.Vector3();
        const nextRight = new THREE.Vector3();
        const tNext = THREE.MathUtils.lerp(tStart, tEnd, (i + 1) / samples);
        getRoadFrame(tNext, nextPos, nextTan, nextRight);

        const midX = (pos.x + nextPos.x) * 0.5;
        const midY = (pos.y + nextPos.y) * 0.5;
        const midZ = (pos.z + nextPos.z) * 0.5;
        const segLen = pos.distanceTo(nextPos) + 0.25;
        const yaw = Math.atan2(-tan.x, -tan.z);

        deckSegments.push({
          pos: [midX, midY, midZ],
          yaw,
          len: segLen,
        });
      }
    }

    const leftArchGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(leftArchPts),
      24,
      0.24,
      8,
      false
    );
    const rightArchGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(rightArchPts),
      24,
      0.24,
      8,
      false
    );

    // Bridge concrete support piers descending into river gorge
    const piers: [number, number, number][] = [];
    for (const pt of [0.338, 0.348, 0.358]) {
      getRoadFrame(pt, pos, tan, right);
      piers.push(
        [pos.x - right.x * (halfSpan - 0.35), pos.y - 2.3, pos.z - right.z * (halfSpan - 0.35)],
        [pos.x + right.x * (halfSpan - 0.35), pos.y - 2.3, pos.z + right.z * (halfSpan - 0.35)]
      );
    }

    return {
      riverPos,
      riverYaw,
      leftArchGeo,
      rightArchGeo,
      deckSegments,
      cables,
      piers,
    };
  }, []);

  useFrame((state) => {
    WATER_TIME.value = state.clock.elapsedTime;
  });

  return (
    <group name="waterbody-and-bridge">
      {/* 1. Scenic Sunset Lake (Left Side, t ≈ 0.15) */}
      <mesh
        position={lakeTransform.pos}
        rotation={[-Math.PI / 2, 0, lakeTransform.yaw]}
        material={waterMaterial}
      >
        <planeGeometry args={[42, 62, 24, 32]} />
      </mesh>

      {/* 2. River Gorge Water flowing beneath the Bridge (t ≈ 0.79) */}
      <mesh
        position={bridgeData.riverPos}
        rotation={[-Math.PI / 2, 0, bridgeData.riverYaw]}
        material={waterMaterial}
      >
        <planeGeometry args={[110, 44, 32, 18]} />
      </mesh>

      {/* 3. Architectural Steel Arch Highway Bridge (t ∈ [0.762, 0.818]) */}
      <group name="steel-arch-bridge">
        <mesh geometry={bridgeData.leftArchGeo} castShadow>
          <meshStandardMaterial
            color="#334155"
            metalness={0.78}
            roughness={0.28}
          />
        </mesh>
        <mesh geometry={bridgeData.rightArchGeo} castShadow>
          <meshStandardMaterial
            color="#334155"
            metalness={0.78}
            roughness={0.28}
          />
        </mesh>

        {/* Vertical Suspender Cables */}
        {bridgeData.cables.map((c, idx) => (
          <mesh key={idx} position={c.pos}>
            <cylinderGeometry args={[0.04, 0.04, c.height, 6]} />
            <meshStandardMaterial
              color="#94a3b8"
              metalness={0.85}
              roughness={0.25}
            />
          </mesh>
        ))}

        {/* Bridge Side Girders & Under-Deck Box Structure */}
        {bridgeData.deckSegments.map((seg, idx) => (
          <group key={idx} position={seg.pos} rotation={[0, seg.yaw, 0]}>
            {/* Under-deck Structural Girder */}
            <mesh position={[0, -0.32, 0]} castShadow receiveShadow>
              <boxGeometry args={[ROAD_WIDTH + 0.9, 0.48, seg.len]} />
              <meshStandardMaterial
                color="#262c36"
                metalness={0.55}
                roughness={0.52}
              />
            </mesh>
            {/* Left & Right Bridge Parapets with Subtle Amber Accent */}
            {[-1, 1].map((side) => (
              <group
                key={side}
                position={[side * (ROAD_WIDTH * 0.5 + 0.48), 0.42, 0]}
              >
                <mesh castShadow>
                  <boxGeometry args={[0.26, 0.65, seg.len]} />
                  <meshStandardMaterial
                    color="#475569"
                    metalness={0.65}
                    roughness={0.38}
                  />
                </mesh>
                <mesh position={[side * -0.14, 0.16, 0]}>
                  <boxGeometry args={[0.03, 0.06, seg.len * 0.7]} />
                  <meshStandardMaterial
                    color="#fbbf24"
                    emissive="#f59e0b"
                    emissiveIntensity={0.9}
                  />
                </mesh>
              </group>
            ))}
          </group>
        ))}

        {/* Concrete & Steel Bridge Piers into the River */}
        {bridgeData.piers.map((p, idx) => (
          <mesh key={idx} position={p} castShadow receiveShadow>
            <cylinderGeometry args={[0.38, 0.48, 4.8, 10]} />
            <meshStandardMaterial color="#4b5563" roughness={0.78} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
