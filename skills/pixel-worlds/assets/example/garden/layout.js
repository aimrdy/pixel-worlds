// Where everything stands in the garden.
import { S, lerp, smooth, fbm } from '../../engine/util.js';
export * from '../../engine/util.js';

export const E = S - 0.28; // line of the fences
// floors of the hollows in the four sides
export const POOL_Y = -3.0, BURROW_Y = -2.8, GEODE_Y = -2.45, MINE_Y = -3.6;
export const WATER_Y = -0.13;

export const HOUSE = { x: -1.55, z: -1.95, w: 4.0, d: 3.1 };
export const OAK = { x: 3.15, z: -2.9 };
export const CHERRY = { x: -3.75, z: 1.35 };
export const BEDS = [
  { x: -4.25, z: 4.2, w: 1.0, d: 1.5 },
  { x: -2.9, z: 4.2, w: 1.0, d: 1.5 },
  { x: -1.55, z: 4.2, w: 1.0, d: 1.5 },
];

// signed distance-like field of the pond and the stream that leaves it (< 0 is water)
export function pondD(x, z) {
  const dx = (x - 2.45) / 1.6, dz = (z - 2.45) / 1.4;
  const a = Math.atan2(dz, dx);
  const r = Math.hypot(dx, dz);
  const d1 = (r - 1 - 0.07 * Math.sin(3 * a + 1) - 0.05 * Math.sin(5 * a + 2)) * 1.4;
  const px = Math.max(0, 2.6 - x);
  const d2 = Math.hypot(px, z - 2.5) - 0.42;
  return Math.min(d1, d2);
}

// winding path from the door to the front edge
export const pathX = (z) => lerp(-2.3, 0.35, smooth(-0.3, 3.4, z)) + Math.sin(z * 1.3) * 0.12;
export const pathD = (x, z) => (z < -0.45 ? 9 : Math.abs(x - pathX(z)) - 0.42);

export const houseD = (x, z) => Math.max(Math.abs(x - HOUSE.x) - HOUSE.w / 2, Math.abs(z - HOUSE.z) - HOUSE.d / 2);
export const bedD = (x, z) => Math.min(...BEDS.map((b) => Math.max(Math.abs(x - b.x) - b.w / 2, Math.abs(z - b.z) - b.d / 2)));

export function height(x, z) {
  const d = pondD(x, z);
  const edge = Math.min(S - Math.abs(x), S - Math.abs(z));
  const free = Math.min(houseD(x, z), bedD(x, z));
  const bump = (fbm(x * 0.7 + 20, z * 0.7 + 11) - 0.45) * 0.34 * smooth(0, 1.1, edge) * smooth(0, 0.9, free) * smooth(0.1, 0.9, d);
  return bump - 0.6 * smooth(0.15, -0.45, d);
}
