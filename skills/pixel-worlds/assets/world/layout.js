// Where everything stands. Models and figures all read it, so a thing is moved here and nowhere else.
import { S as USUAL, fbm, smooth } from '../../engine/util.js';
export { rng, lerp, smooth, clamp, noise } from '../../engine/util.js';

export const S = 6.6, WIDE = S / USUAL;       // half the width of the block, and how much wider than usual that is
export const HERO = { x: 0, z: 0 };           // the one big thing of this world. Not where another world has its own

export function height(x, z) { // relief of the ground; the sides follow it
  const edge = Math.min(S - Math.abs(x), S - Math.abs(z));
  return 0.1 + (fbm(x * 0.8 + 40, z * 0.8 + 40) - 0.5) * 0.4 * smooth(0, 1, edge);
}
