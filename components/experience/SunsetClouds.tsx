"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";

interface SunsetCloudsProps {
  isMobile?: boolean;
}

const SUN_POS = new THREE.Vector3(42, 22, -180);
const SUN_DIR = SUN_POS.clone().normalize();
const SUNSET_TIME = { value: 0 };

const SUN_DISC_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SUN_DISC_FRAGMENT_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vec2 p = vUv - 0.5;
    float r = length(p);
    if (r > 0.22) discard;

    // Crisp Indian-horizon orange-red setting sun disc with soft atmospheric limb
    float disc = smoothstep(0.21, 0.175, r);
    vec3 discColor = mix(
      vec3(0.95, 0.22, 0.08),
      vec3(1.0, 0.52, 0.14),
      smoothstep(0.19, 0.0, r)
    );

    gl_FragColor = vec4(discColor, disc);
  }
`;

const SUN_HALO_FRAGMENT_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vec2 p = vUv - 0.5;
    float r = length(p);
    if (r > 0.49) discard;

    // Smooth additive warm orange-red glow that reaches 0.0 well before the edge
    float edgeFade = smoothstep(0.48, 0.12, r);
    float glow = exp(-r * 6.5) * edgeFade * 0.34;
    vec3 haloColor = vec3(1.0, 0.38, 0.1);

    gl_FragColor = vec4(haloColor * glow, glow);
  }
`;

const CLOUD_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldDir;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const CLOUD_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uSunDir;

  varying vec3 vWorldDir;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = rot * p * 2.03;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vWorldDir);
    // Only render above horizon
    float elev = dir.y;
    if (elev < 0.02) discard;

    // Project ray onto flat cloud plane at height 1.0
    vec2 cloudUv = dir.xz / (elev + 0.16);
    vec2 drift = vec2(uTime * 0.012, uTime * 0.006);

    float n1 = fbm(cloudUv * 0.72 + drift);
    float n2 = fbm(cloudUv * 1.65 - drift * 0.6 + n1 * 0.45);
    float density = smoothstep(0.42, 0.78, n1 * 0.68 + n2 * 0.36);

    // Fade clouds gently near horizon so they blend into atmospheric haze
    float horizonFade = smoothstep(0.03, 0.22, elev);
    float alpha = density * horizonFade * 0.86;
    if (alpha < 0.01) discard;

    // Forward scattering: sunlight passing through thin cloud edges
    float sunDot = max(dot(dir, uSunDir), 0.0);
    float silverLining = pow(sunDot, 7.0) * (1.0 - density * 0.6);
    float sunCoreGlow = pow(sunDot, 16.0);

    // Base sunset cloud palette: dusky plum bellies, terracotta-peach mids, saffron-orange rims
    vec3 shadowCol = vec3(0.38, 0.26, 0.32);
    vec3 midCol = vec3(0.84, 0.48, 0.36);
    vec3 litEdgeCol = vec3(1.0, 0.52, 0.22);

    vec3 col = mix(shadowCol, midCol, smoothstep(0.25, 0.85, 1.0 - density * 0.6 + n2 * 0.3));
    col += litEdgeCol * (silverLining * 0.55 + sunCoreGlow * 0.25);

    gl_FragColor = vec4(col, alpha);
  }
`;

const RAY_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const RAY_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  varying vec2 vUv;

  void main() {
    // Soft horizontal bell curve + vertical fade (brightest near clouds, fading toward ground)
    float horiz = sin(vUv.x * 3.14159265);
    horiz = pow(max(horiz, 0.0), 2.4);

    float vert = smoothstep(0.0, 0.65, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
    float shimmer = 0.82 + 0.18 * sin(uTime * 0.45 + uSeed * 6.28 + vUv.x * 3.0);

    float alpha = horiz * vert * shimmer * 0.052;
    vec3 rayColor = vec3(1.0, 0.52, 0.22);
    gl_FragColor = vec4(rayColor, alpha);
  }
`;

export default function SunsetClouds({ isMobile = false }: SunsetCloudsProps) {
  const groupRef = useRef<THREE.Group>(null);
  const { camera } = useThree();

  const cloudMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: SUNSET_TIME,
          uSunDir: { value: SUN_DIR },
        },
        vertexShader: CLOUD_VERTEX_SHADER,
        fragmentShader: CLOUD_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        side: THREE.BackSide,
        fog: false,
      }),
    []
  );

  const sunDiscMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SUN_DISC_VERTEX_SHADER,
        fragmentShader: SUN_DISC_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        depthTest: true,
        fog: false,
      }),
    []
  );

  const sunHaloMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SUN_DISC_VERTEX_SHADER,
        fragmentShader: SUN_HALO_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        depthTest: true,
        blending: THREE.AdditiveBlending,
        fog: false,
      }),
    []
  );

  const sunWorldPos = useMemo<[number, number, number]>(() => {
    const p = SUN_DIR.clone().multiplyScalar(255);
    return [p.x, p.y + 6.0, p.z];
  }, []);

  const raySpecs = useMemo(
    () => [
      { x: 24, y: 26, z: -155, w: 18, h: 72, rotZ: -0.32, seed: 0.12 },
      { x: 46, y: 28, z: -165, w: 22, h: 78, rotZ: -0.22, seed: 0.37 },
      { x: 68, y: 27, z: -158, w: 16, h: 70, rotZ: -0.14, seed: 0.61 },
      { x: 8, y: 24, z: -145, w: 16, h: 66, rotZ: -0.4, seed: 0.84 },
    ],
    []
  );

  const rayMaterials = useMemo(
    () =>
      raySpecs.map(
        (spec) =>
          new THREE.ShaderMaterial({
            uniforms: {
              uTime: SUNSET_TIME,
              uSeed: { value: spec.seed },
            },
            vertexShader: RAY_VERTEX_SHADER,
            fragmentShader: RAY_FRAGMENT_SHADER,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide,
            fog: false,
          })
      ),
    [raySpecs]
  );

  useFrame((state) => {
    SUNSET_TIME.value = state.clock.elapsedTime;
    if (groupRef.current) {
      // Follow camera XZ so clouds & sunbeams always frame the horizon
      groupRef.current.position.set(camera.position.x, 0, camera.position.z);
    }
  });

  return (
    <group ref={groupRef} name="sunset-clouds-and-sunbeams">
      {/* Setting Sun Disc + Additive Warm Corona above the mountain ridge */}
      <mesh
        position={sunWorldPos}
        rotation={[0, -0.22, 0]}
        material={sunHaloMaterial}
        frustumCulled={false}
        renderOrder={-4}
      >
        <planeGeometry args={[50, 50]} />
      </mesh>
      <mesh
        position={sunWorldPos}
        rotation={[0, -0.22, 0]}
        material={sunDiscMaterial}
        frustumCulled={false}
        renderOrder={-3}
      >
        <planeGeometry args={[30, 30]} />
      </mesh>

      {/* Procedural Sunset Cloud Dome */}
      <mesh material={cloudMaterial} frustumCulled={false} renderOrder={-2}>
        <sphereGeometry args={[260, isMobile ? 24 : 36, isMobile ? 16 : 24]} />
      </mesh>

      {/* Volumetric-Style Light Shafts Streaming Through Cloud Gaps */}
      {!isMobile &&
        raySpecs.map((spec, idx) => (
          <mesh
            key={idx}
            position={[spec.x, spec.y, spec.z]}
            rotation={[0, -0.25, spec.rotZ]}
            material={rayMaterials[idx]}
            frustumCulled={false}
            renderOrder={-1}
          >
            <planeGeometry args={[spec.w, spec.h]} />
          </mesh>
        ))}
    </group>
  );
}
