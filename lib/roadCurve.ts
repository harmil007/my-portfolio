import * as THREE from "three";

const ROAD_LENGTH = 760;

// Control points for a smooth, scenic, golden-hour winding mountain highway
const CONTROL_POINTS: THREE.Vector3[] = Array.from({ length: 32 }, (_, i) => {
  const t = i / 31;
  const z = -t * ROAD_LENGTH;
  // Gentle S-curves so the horizon always looks scenic without sharp hairpin turns
  const x =
    Math.sin(t * Math.PI * 3.2) * 34 +
    Math.sin(t * Math.PI * 6.5) * 9;
  // Rolling hillside elevation
  const y =
    Math.sin(t * Math.PI * 2.4) * 5.5 +
    Math.cos(t * Math.PI * 5.0) * 1.8 +
    2.5;
  return new THREE.Vector3(x, y, z);
});

export const roadCurve = new THREE.CatmullRomCurve3(
  CONTROL_POINTS,
  false,
  "catmullrom",
  0.5
);

export const ROAD_WIDTH = 9.2;
export const ROAD_TOTAL_LENGTH = roadCurve.getLength();

// Pre-allocate scratch vectors for zero-GC frame updates
const _up = new THREE.Vector3(0, 1, 0);

export function getRoadFrame(
  t: number,
  outPos: THREE.Vector3,
  outTangent: THREE.Vector3,
  outRight: THREE.Vector3
) {
  const clamped = Math.max(0, Math.min(1, t));
  roadCurve.getPointAt(clamped, outPos);
  roadCurve.getTangentAt(clamped, outTangent).normalize();
  outRight.crossVectors(outTangent, _up).normalize();
}

/**
 * Computes terrain height around a world (x, z) point relative to the nearest road spine.
 * Keeps the roadbed flat, carves a lakeside basin (t in 0.115..0.185, left) and
 * a river gorge under the bridge (t in 0.76..0.82), and rises into rolling hills elsewhere.
 */
export function computeTerrainHeight(
  x: number,
  z: number,
  roadY: number,
  distFromRoadCenter: number,
  t?: number,
  side?: number
): number {
  const shoulder = ROAD_WIDTH * 0.5 + 1.4;
  if (distFromRoadCenter <= shoulder) {
    // Drop terrain underneath the bridge deck (t in 0.330..0.366) so river passes visibly below
    if (t !== undefined && t >= 0.33 && t <= 0.366) {
      const mid = (t - 0.33) / (0.366 - 0.33);
      const gorge = Math.sin(mid * Math.PI);
      return roadY - 0.08 - gorge * 4.4;
    }
    return roadY - 0.08;
  }

  const sideOffset = distFromRoadCenter - shoulder;
  const blend = Math.min(1, sideOffset / 18);
  const smoothBlend = blend * blend * (3 - 2 * blend);

  // Layered rolling hills
  const hills =
    Math.sin(x * 0.045 + z * 0.032) * 5.5 +
    Math.cos(x * 0.09 - z * 0.05) * 2.4 +
    Math.sin(z * 0.018) * 3.0;

  // Higher mountain ridge further out from the road
  const ridge = Math.max(0, (sideOffset - 22) * 0.22);

  let height = roadY - 0.12 + smoothBlend * (hills * 0.65 + ridge + 1.2);

  // Carve Sunset Lake basin on the left side (t in 0.115..0.185)
  if (t !== undefined && side !== undefined && side < 0 && t >= 0.115 && t <= 0.185) {
    const u = (t - 0.115) / (0.185 - 0.115);
    const alongFactor = Math.sin(u * Math.PI);
    const latFactor = Math.min(1, Math.max(0, (distFromRoadCenter - 6.5) / 10));
    const basin = alongFactor * latFactor;
    height = THREE.MathUtils.lerp(height, roadY - 2.6, basin * 0.92);
  }

  // Carve River Gorge across both sides under the Bridge (t in 0.326..0.370)
  if (t !== undefined && t >= 0.326 && t <= 0.37) {
    const u = (t - 0.326) / (0.37 - 0.326);
    const gorge = Math.sin(u * Math.PI);
    height = THREE.MathUtils.lerp(height, roadY - 4.8, gorge * 0.95);
  }

  return height;
}
