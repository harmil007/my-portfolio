"use client";

import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export interface TreeArchetype {
  trunkGeo: THREE.BufferGeometry;
  foliageGeo: THREE.BufferGeometry;
}

/**
 * Deterministic pseudo-random helper in [0, 1) for stable tree generation.
 */
function seededRand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Builds a tapered, organically curved branch/trunk along a CatmullRomCurve3
 * with optional root flare at the base and baked bark vertex colors.
 */
function buildTaperedBranch(
  points: THREE.Vector3[],
  rStart: number,
  rEnd: number,
  tubularSegs: number,
  radialSegs: number,
  rootFlare = false
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points);
  const frames = curve.computeFrenetFrames(tubularSegs, false);

  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const cRoot = new THREE.Color("#36261a");
  const cMid = new THREE.Color("#57412f");
  const cTip = new THREE.Color("#6b533e");
  const cTemp = new THREE.Color();

  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    const pt = curve.getPointAt(t);
    const N = frames.normals[i];
    const B = frames.binormals[i];

    // Smooth taper + organic root flare near t = 0
    let radius = THREE.MathUtils.lerp(rStart, rEnd, Math.pow(t, 0.85));
    if (rootFlare && t < 0.28) {
      const flareT = 1 - t / 0.28;
      radius *= 1 + flareT * flareT * 0.72;
    }

    if (t < 0.4) {
      cTemp.lerpColors(cRoot, cMid, t / 0.4);
    } else {
      cTemp.lerpColors(cMid, cTip, (t - 0.4) / 0.6);
    }

    for (let j = 0; j < radialSegs; j++) {
      const theta = (j / radialSegs) * Math.PI * 2;
      // Subtle fluted bark irregularity (stronger near roots)
      const flute =
        rootFlare && t < 0.35
          ? 1 + Math.sin(theta * 4 + t * 3) * 0.16 * (1 - t / 0.35)
          : 1 + Math.sin(theta * 3 + t * 5) * 0.06;

      const r = radius * flute;
      const cosT = Math.cos(theta) * r;
      const sinT = Math.sin(theta) * r;

      const vx = pt.x + N.x * cosT + B.x * sinT;
      const vy = pt.y + N.y * cosT + B.y * sinT;
      const vz = pt.z + N.z * cosT + B.z * sinT;

      positions.push(vx, vy, vz);
      colors.push(cTemp.r, cTemp.g, cTemp.b);
    }
  }

  for (let i = 0; i < tubularSegs; i++) {
    const rowA = i * radialSegs;
    const rowB = (i + 1) * radialSegs;
    for (let j = 0; j < radialSegs; j++) {
      const nextJ = (j + 1) % radialSegs;
      const a = rowA + j;
      const b = rowA + nextJ;
      const c = rowB + j;
      const d = rowB + nextJ;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  const nonIdx = geo.toNonIndexed();
  nonIdx.computeVertexNormals();
  return nonIdx;
}

/**
 * Creates a faceted, organically perturbed foliage cluster with baked AO & sunlit vertex colors.
 */
function buildFoliageCluster(
  radius: number,
  x: number,
  y: number,
  z: number,
  sx: number,
  sy: number,
  sz: number,
  seed: number,
  crownBaseY: number,
  crownSpanY: number
): THREE.BufferGeometry {
  const base = new THREE.IcosahedronGeometry(radius, 1);
  base.scale(sx, sy, sz);
  base.rotateY(seed * 1.7);
  base.rotateX((seededRand(seed + 3) - 0.5) * 0.45);
  base.translate(x, y, z);

  const nonIdx = base.toNonIndexed();
  const pos = nonIdx.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const cInner = new THREE.Color("#5b6b58"); // Deeper shaded canopy interior
  const cMid = new THREE.Color("#9db096"); // Neutral foliage body
  const cSun = new THREE.Color("#d5e2bd"); // Warm sun-kissed upper tips
  const cTemp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);

    // Organic vertex perturbation while preserving crisp stylized facets
    const n =
      Math.sin(vx * 3.1 + seed) *
      Math.cos(vy * 3.7 + seed * 1.4) *
      Math.sin(vz * 2.9 + seed * 0.8);
    const px = vx + n * radius * 0.2;
    const py = vy + n * radius * 0.14;
    const pz = vz + n * radius * 0.2;
    pos.setXYZ(i, px, py, pz);

    // Vertical + radial ambient occlusion gradient
    const hNorm = Math.max(0, Math.min(1, (py - crownBaseY) / crownSpanY));
    const radialDist = Math.hypot(px - x, pz - z) / (radius * Math.max(sx, sz));
    const ao = Math.min(1, hNorm * 0.72 + radialDist * 0.35);

    if (ao < 0.48) {
      cTemp.lerpColors(cInner, cMid, ao / 0.48);
    } else {
      cTemp.lerpColors(cMid, cSun, (ao - 0.48) / 0.52);
    }

    colors[i * 3] = cTemp.r;
    colors[i * 3 + 1] = cTemp.g;
    colors[i * 3 + 2] = cTemp.b;
  }

  nonIdx.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  nonIdx.computeVertexNormals();
  return nonIdx;
}

/**
 * A. Broadleaf Oak Tree: Wide spreading canopy, curved branches, root flare.
 */
export function buildBroadleafArchetype(): TreeArchetype {
  const trunk = buildTaperedBranch(
    [
      new THREE.Vector3(0, -0.15, 0),
      new THREE.Vector3(0.06, 1.0, 0.04),
      new THREE.Vector3(-0.04, 2.2, -0.05),
      new THREE.Vector3(0.05, 3.35, 0.04),
    ],
    0.27,
    0.1,
    8,
    7,
    true
  );

  const branchSpecs = [
    {
      pts: [
        new THREE.Vector3(0.02, 2.15, 0),
        new THREE.Vector3(0.65, 2.75, 0.22),
        new THREE.Vector3(1.25, 3.35, 0.38),
      ],
      r0: 0.12,
      r1: 0.04,
    },
    {
      pts: [
        new THREE.Vector3(-0.02, 2.3, -0.02),
        new THREE.Vector3(-0.62, 2.85, -0.24),
        new THREE.Vector3(-1.18, 3.4, -0.45),
      ],
      r0: 0.11,
      r1: 0.04,
    },
    {
      pts: [
        new THREE.Vector3(0, 2.45, 0.04),
        new THREE.Vector3(0.18, 3.0, 0.65),
        new THREE.Vector3(0.3, 3.5, 1.15),
      ],
      r0: 0.1,
      r1: 0.035,
    },
    {
      pts: [
        new THREE.Vector3(0, 2.55, -0.03),
        new THREE.Vector3(-0.2, 3.1, -0.62),
        new THREE.Vector3(-0.32, 3.6, -1.08),
      ],
      r0: 0.1,
      r1: 0.035,
    },
  ];

  const branches = branchSpecs.map((b) =>
    buildTaperedBranch(b.pts, b.r0, b.r1, 5, 5, false)
  );
  const trunkGeo = mergeGeometries([trunk, ...branches]);

  // 16 overlapping varied-size foliage clusters centered around branch tips & crown
  const clusterSpecs = [
    { r: 1.05, x: 0.0, y: 4.15, z: 0.0, sx: 1.25, sy: 0.85, sz: 1.2, s: 1.1 },
    { r: 0.92, x: 1.15, y: 3.55, z: 0.35, sx: 1.15, sy: 0.82, sz: 1.05, s: 2.3 },
    { r: 0.88, x: -1.1, y: 3.5, z: -0.4, sx: 1.1, sy: 0.8, sz: 1.1, s: 3.7 },
    { r: 0.85, x: 0.28, y: 3.65, z: 1.05, sx: 1.08, sy: 0.84, sz: 1.12, s: 4.9 },
    { r: 0.82, x: -0.3, y: 3.72, z: -1.0, sx: 1.1, sy: 0.8, sz: 1.05, s: 6.2 },
    { r: 0.78, x: 0.65, y: 4.35, z: -0.55, sx: 1.12, sy: 0.78, sz: 1.0, s: 7.4 },
    { r: 0.75, x: -0.7, y: 4.25, z: 0.55, sx: 1.05, sy: 0.8, sz: 1.1, s: 8.8 },
    { r: 0.72, x: 0.1, y: 4.85, z: 0.05, sx: 1.2, sy: 0.75, sz: 1.15, s: 9.5 },
    { r: 0.62, x: 1.48, y: 3.8, z: -0.25, sx: 1.0, sy: 0.78, sz: 0.95, s: 10.6 },
    { r: 0.6, x: -1.42, y: 3.78, z: 0.28, sx: 0.95, sy: 0.8, sz: 1.0, s: 11.9 },
    { r: 0.58, x: 0.65, y: 3.35, z: 0.85, sx: 1.05, sy: 0.75, sz: 0.95, s: 13.1 },
    { r: 0.55, x: -0.68, y: 3.4, z: -0.85, sx: 1.0, sy: 0.76, sz: 1.05, s: 14.3 },
    { r: 0.52, x: -0.25, y: 4.7, z: -0.45, sx: 1.05, sy: 0.74, sz: 1.0, s: 15.7 },
    { r: 0.48, x: 0.42, y: 4.72, z: 0.42, sx: 1.0, sy: 0.72, sz: 1.05, s: 16.9 },
  ];

  const clusters = clusterSpecs.map((c) =>
    buildFoliageCluster(c.r, c.x, c.y, c.z, c.sx, c.sy, c.sz, c.s, 2.9, 2.4)
  );
  const foliageGeo = mergeGeometries(clusters);
  return { trunkGeo, foliageGeo };
}

/**
 * B. Tall Forest Pine: Tapered curved trunk + staggered asymmetric bough clusters.
 */
export function buildPineArchetype(): TreeArchetype {
  const trunk = buildTaperedBranch(
    [
      new THREE.Vector3(0, -0.15, 0),
      new THREE.Vector3(0.05, 1.8, -0.03),
      new THREE.Vector3(-0.04, 3.8, 0.04),
      new THREE.Vector3(0.02, 6.1, 0),
    ],
    0.24,
    0.04,
    8,
    7,
    true
  );

  // Subtle upward-angled bough stubs tucked inside the lower tiers
  const stub1 = buildTaperedBranch(
    [
      new THREE.Vector3(0.02, 2.1, 0),
      new THREE.Vector3(0.45, 2.25, 0.15),
      new THREE.Vector3(0.85, 2.45, 0.25),
    ],
    0.06,
    0.02,
    4,
    5,
    false
  );
  const stub2 = buildTaperedBranch(
    [
      new THREE.Vector3(-0.02, 2.6, 0),
      new THREE.Vector3(-0.42, 2.75, -0.18),
      new THREE.Vector3(-0.78, 2.95, -0.28),
    ],
    0.055,
    0.02,
    4,
    5,
    false
  );
  const trunkGeo = mergeGeometries([trunk, stub1, stub2]);

  // 6 staggered pine bough whorls made of 3 overlapping faceted boughs each
  const clusters: THREE.BufferGeometry[] = [];
  const tiers = [
    { y: 2.4, r: 1.05, lobes: 3 },
    { y: 3.35, r: 0.92, lobes: 3 },
    { y: 4.25, r: 0.78, lobes: 3 },
    { y: 5.05, r: 0.62, lobes: 3 },
    { y: 5.75, r: 0.45, lobes: 2 },
  ];

  tiers.forEach((tier, tIdx) => {
    for (let l = 0; l < tier.lobes; l++) {
      const ang = (l / tier.lobes) * Math.PI * 2 + tIdx * 1.1;
      const offset = tier.r * 0.42;
      const cx = Math.cos(ang) * offset;
      const cz = Math.sin(ang) * offset;
      clusters.push(
        buildFoliageCluster(
          tier.r * 0.78,
          cx,
          tier.y + (l % 2) * 0.12,
          cz,
          1.18,
          0.62,
          1.12,
          tIdx * 7.3 + l * 2.9,
          2.0,
          4.4
        )
      );
    }
  });

  // Tapered pine crown tip
  clusters.push(
    buildFoliageCluster(0.42, 0.02, 6.45, 0.0, 0.72, 1.35, 0.72, 41.2, 2.0, 4.6)
  );

  const foliageGeo = mergeGeometries(clusters);
  return { trunkGeo, foliageGeo };
}

/**
 * C. Dense Bushy Tree: Low-forking multi-stem trunk + wide, dense layered foliage.
 */
export function buildBushyArchetype(): TreeArchetype {
  const stemMain = buildTaperedBranch(
    [
      new THREE.Vector3(0, -0.15, 0),
      new THREE.Vector3(-0.08, 0.85, 0.06),
      new THREE.Vector3(-0.35, 1.85, 0.22),
      new THREE.Vector3(-0.55, 2.6, 0.32),
    ],
    0.22,
    0.05,
    6,
    6,
    true
  );
  const stemFork = buildTaperedBranch(
    [
      new THREE.Vector3(-0.05, 0.75, 0.04),
      new THREE.Vector3(0.42, 1.55, -0.18),
      new THREE.Vector3(0.78, 2.35, -0.28),
    ],
    0.14,
    0.045,
    5,
    5,
    false
  );
  const stemBack = buildTaperedBranch(
    [
      new THREE.Vector3(0, 0.95, 0),
      new THREE.Vector3(0.12, 1.75, 0.45),
      new THREE.Vector3(0.24, 2.4, 0.75),
    ],
    0.11,
    0.04,
    5,
    5,
    false
  );
  const trunkGeo = mergeGeometries([stemMain, stemFork, stemBack]);

  const clusterSpecs = [
    { r: 0.95, x: -0.5, y: 2.55, z: 0.25, sx: 1.15, sy: 0.88, sz: 1.1, s: 1.5 },
    { r: 0.9, x: 0.72, y: 2.4, z: -0.25, sx: 1.15, sy: 0.85, sz: 1.1, s: 2.8 },
    { r: 0.85, x: 0.15, y: 2.5, z: 0.72, sx: 1.1, sy: 0.82, sz: 1.12, s: 4.1 },
    { r: 0.82, x: -0.15, y: 2.45, z: -0.68, sx: 1.12, sy: 0.8, sz: 1.05, s: 5.4 },
    { r: 0.88, x: 0.05, y: 3.15, z: 0.05, sx: 1.25, sy: 0.82, sz: 1.2, s: 6.7 },
    { r: 0.68, x: 0.95, y: 2.85, z: 0.35, sx: 1.05, sy: 0.8, sz: 1.0, s: 8.1 },
    { r: 0.65, x: -0.92, y: 2.8, z: -0.22, sx: 1.0, sy: 0.78, sz: 1.05, s: 9.3 },
    { r: 0.58, x: -0.25, y: 3.55, z: -0.15, sx: 1.1, sy: 0.76, sz: 1.05, s: 10.7 },
    { r: 0.54, x: 0.35, y: 3.45, z: 0.28, sx: 1.05, sy: 0.75, sz: 1.0, s: 11.9 },
  ];

  const clusters = clusterSpecs.map((c) =>
    buildFoliageCluster(c.r, c.x, c.y, c.z, c.sx, c.sy, c.sz, c.s, 1.8, 2.2)
  );
  const foliageGeo = mergeGeometries(clusters);
  return { trunkGeo, foliageGeo };
}

/**
 * D. Mature Hero Tree: Thick flared trunk, 5 sweeping branches, rich 20-cluster canopy.
 */
export function buildMatureArchetype(): TreeArchetype {
  const trunk = buildTaperedBranch(
    [
      new THREE.Vector3(0, -0.2, 0),
      new THREE.Vector3(-0.08, 1.2, 0.05),
      new THREE.Vector3(0.06, 2.5, -0.06),
      new THREE.Vector3(0.0, 3.8, 0.03),
    ],
    0.38,
    0.13,
    9,
    8,
    true
  );

  const bSpecs = [
    {
      pts: [
        new THREE.Vector3(0.04, 2.35, 0),
        new THREE.Vector3(0.85, 2.95, 0.32),
        new THREE.Vector3(1.65, 3.55, 0.55),
      ],
      r0: 0.16,
      r1: 0.05,
    },
    {
      pts: [
        new THREE.Vector3(-0.04, 2.45, -0.02),
        new THREE.Vector3(-0.82, 3.05, -0.35),
        new THREE.Vector3(-1.58, 3.65, -0.58),
      ],
      r0: 0.15,
      r1: 0.05,
    },
    {
      pts: [
        new THREE.Vector3(0, 2.65, 0.05),
        new THREE.Vector3(0.25, 3.25, 0.85),
        new THREE.Vector3(0.45, 3.85, 1.48),
      ],
      r0: 0.13,
      r1: 0.045,
    },
    {
      pts: [
        new THREE.Vector3(0, 2.75, -0.04),
        new THREE.Vector3(-0.28, 3.35, -0.82),
        new THREE.Vector3(-0.48, 3.9, -1.42),
      ],
      r0: 0.13,
      r1: 0.045,
    },
    {
      pts: [
        new THREE.Vector3(0.02, 3.2, 0.02),
        new THREE.Vector3(0.45, 3.95, -0.35),
        new THREE.Vector3(0.85, 4.55, -0.65),
      ],
      r0: 0.11,
      r1: 0.04,
    },
  ];
  const branches = bSpecs.map((b) =>
    buildTaperedBranch(b.pts, b.r0, b.r1, 6, 5, false)
  );
  const trunkGeo = mergeGeometries([trunk, ...branches]);

  const clusterSpecs = [
    { r: 1.25, x: 0.0, y: 4.55, z: 0.0, sx: 1.25, sy: 0.85, sz: 1.2, s: 1.2 },
    { r: 1.05, x: 1.5, y: 3.75, z: 0.48, sx: 1.15, sy: 0.82, sz: 1.1, s: 2.5 },
    { r: 1.02, x: -1.45, y: 3.8, z: -0.5, sx: 1.12, sy: 0.82, sz: 1.1, s: 3.8 },
    { r: 0.98, x: 0.42, y: 3.95, z: 1.38, sx: 1.1, sy: 0.84, sz: 1.12, s: 5.1 },
    { r: 0.95, x: -0.45, y: 4.02, z: -1.32, sx: 1.12, sy: 0.8, sz: 1.08, s: 6.4 },
    { r: 0.9, x: 0.85, y: 4.65, z: -0.62, sx: 1.1, sy: 0.78, sz: 1.05, s: 7.7 },
    { r: 0.88, x: -0.92, y: 4.6, z: 0.65, sx: 1.08, sy: 0.8, sz: 1.1, s: 9.0 },
    { r: 0.85, x: 0.08, y: 5.35, z: 0.05, sx: 1.2, sy: 0.76, sz: 1.15, s: 10.3 },
    { r: 0.74, x: 1.85, y: 4.15, z: -0.25, sx: 1.05, sy: 0.78, sz: 1.0, s: 11.6 },
    { r: 0.72, x: -1.78, y: 4.1, z: 0.35, sx: 1.0, sy: 0.78, sz: 1.05, s: 12.9 },
    { r: 0.7, x: 1.02, y: 3.55, z: 1.1, sx: 1.05, sy: 0.76, sz: 1.0, s: 14.2 },
    { r: 0.68, x: -1.05, y: 3.6, z: -1.08, sx: 1.02, sy: 0.76, sz: 1.05, s: 15.5 },
    { r: 0.65, x: -0.45, y: 5.2, z: -0.55, sx: 1.08, sy: 0.75, sz: 1.0, s: 16.8 },
    { r: 0.62, x: 0.55, y: 5.18, z: 0.52, sx: 1.05, sy: 0.74, sz: 1.05, s: 18.1 },
    { r: 0.58, x: -0.15, y: 4.05, z: 1.55, sx: 1.0, sy: 0.75, sz: 1.0, s: 19.4 },
    { r: 0.56, x: 0.18, y: 4.1, z: -1.52, sx: 1.0, sy: 0.75, sz: 1.0, s: 20.7 },
  ];

  const clusters = clusterSpecs.map((c) =>
    buildFoliageCluster(c.r, c.x, c.y, c.z, c.sx, c.sy, c.sz, c.s, 3.1, 2.7)
  );
  const foliageGeo = mergeGeometries(clusters);
  return { trunkGeo, foliageGeo };
}

/**
 * E. Multi-lobe Roadside Shrub with baked inner AO.
 */
export function buildShrubArchetype(): THREE.BufferGeometry {
  const lobeSpecs = [
    { r: 0.58, x: 0, y: 0.44, z: 0, sx: 1.15, sy: 0.78, sz: 1.1, s: 1.2 },
    { r: 0.48, x: 0.44, y: 0.34, z: 0.18, sx: 1.1, sy: 0.74, sz: 1.05, s: 2.7 },
    { r: 0.45, x: -0.4, y: 0.32, z: -0.18, sx: 1.05, sy: 0.72, sz: 1.08, s: 4.1 },
    { r: 0.42, x: 0.12, y: 0.33, z: -0.38, sx: 1.08, sy: 0.74, sz: 1.0, s: 5.9 },
    { r: 0.38, x: -0.18, y: 0.36, z: 0.36, sx: 1.05, sy: 0.72, sz: 1.02, s: 7.3 },
    { r: 0.34, x: 0.05, y: 0.62, z: 0.02, sx: 1.05, sy: 0.7, sz: 1.0, s: 8.8 },
  ];
  const lobes = lobeSpecs.map((c) =>
    buildFoliageCluster(c.r, c.x, c.y, c.z, c.sx, c.sy, c.sz, c.s, 0.1, 0.75)
  );
  return mergeGeometries(lobes);
}
