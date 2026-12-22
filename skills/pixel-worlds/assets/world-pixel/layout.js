// Where everything stands. Textures, models and planting all read it, so a thing is moved here and nowhere else.
import { S, smooth, fbm } from '../../engine/util.js';
export * from '../../engine/util.js';

// The one big thing of this world, and its place. Not where another world has its own.
export const HERO = { x: 0, z: 0, r: 1.6 };
export const heroD = (x, z) => Math.hypot(x - HERO.x, z - HERO.z) - HERO.r;

export function height(x, z) { // relief of the ground; the sides follow it
  const edge = Math.min(S - Math.abs(x), S - Math.abs(z));
  return (fbm(x * 0.8 + 3, z * 0.8 + 7) - 0.45) * 0.4 * smooth(0, 1, edge) * smooth(0, 0.8, heroD(x, z));
}
