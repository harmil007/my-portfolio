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
 * Keeps the roadbed flat and rises into rolling hills/mountains on the sides.
 */
export function computeTerrainHeight(
  x: number,
  z: number,
  roadY: number,
  distFromRoadCenter: number
): number {
  const shoulder = ROAD_WIDTH * 0.5 + 1.4;
  if (distFromRoadCenter <= shoulder) {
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

  return roadY - 0.12 + smoothBlend * (hills * 0.65 + ridge + 1.2);
}
