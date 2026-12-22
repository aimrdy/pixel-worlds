import { make, hex, SURFACE, spriteAtlas, stem, disc } from '../../engine/textures.js';
import { S, H, TEXEL, hash2, noise, fbm, clamp, heroD } from './layout.js';

const TOP = ['#4a3f3a', '#5f5147', '#786655', '#937f66'].map(hex), BARE = ['#3a3230', '#4b413c'].map(hex);
const LAYERS = [['#4a3a34', '#5f4a40', '#775c4c'], ['#5a4e55', '#6d6068', '#81737a'], ['#33304a', '#403c5a', '#4f4a6c']].map((p) => p.map(hex));
const pick = (pal, v) => pal[clamp(Math.floor(v * pal.length), 0, pal.length - 1)];

export function groundTexture() {
  const N = S * 2 * TEXEL;
  return make(N, N, (set) => {
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = (i + 0.5) / TEXEL - S, z = (j + 0.5) / TEXEL - S, h = hash2(i, j);
      set(i, j, heroD(x, z) < 0.2 ? pick(BARE, h) : pick(TOP, fbm(x * 0.8, z * 0.8) * 1.3 - 0.2 + (h - 0.5) * 0.2));
    }
  }, SURFACE);
}

export function sideTexture(face) {
  const W = S * 2 * TEXEL, HH = H * TEXEL;
  return make(W, HH, (set) => {
    for (let j = 0; j < HH; j++) for (let i = 0; i < W; i++) {
      const p = face * S * 2 + (i + 0.5) / TEXEL, a = (p / (S * 8)) * Math.PI * 2, d = (j + 0.5) / TEXEL + Math.sin(a * 3) * 0.18 + Math.sin(a * 8) * 0.09; // runs round the block, so the layers meet at every corner
      set(i, j, pick(LAYERS[d < 1.3 ? 0 : d < 2.6 ? 1 : 2], noise(p * 1.4, d * 3.3) * 0.7 + noise(p * 3.9, d * 6.5) * 0.3 + (hash2(i + face * 211, j) - 0.5) * 0.3));
    }
  }, SURFACE);
}

// 16 cells of 16 x 16; y counts up from the ground
export const SPRITE = { tuft: 0, bloom: 1, drip: 13, drip2: 14 };
export const spriteTexture = () => spriteAtlas((cell) => {
  cell(0, (p) => { for (const [x, h] of [[3, 7], [7, 11], [11, 8]]) for (let y = 0; y < h; y++) p(x + (y > h / 2 ? 1 : 0), y, y > h - 3 ? '#c9b98a' : '#8a7a5c'); });
  cell(1, (p) => { stem(p, 7, 9, '#6f7a55', '#4c563c'); disc(p, 7, 11, 2, '#8a3a4a', '#c25a62', '#ee9a90'); });
  for (const id of [13, 14]) cell(id, (p) => { for (let x = 0; x < 16; x++) { const h = 3 + Math.floor(hash2(x + id * 37, 6) * 9); for (let y = 0; y < h; y++) p(x, 15 - y, y < h * 0.5 ? '#786655' : '#4a3f3a'); } });
});
export const RAMP = { leaf: 0 }; // five tones each, dark to light
export const RAMPS = [['#2c3a2c', '#41543a', '#5d734a', '#82965c', '#b0bd7c']];
