// All colours of this world, and how it is lit. One key light, one accent, one contrast.
import { S, WIDE } from './layout.js';

export const C = { ground: '#d9b48a', ground2: '#c79a72', stone: '#a99aa4', stone2: '#80738a', dark: '#2c2236', white: '#fff4e2', accent: '#ffb84d', gold: '#ffcf55', soul: '#9fe8ff', soul2: '#f2fdff' }; // the engine reads gold, soul and soul2
export const STYLE = {
  studio: S, below: 6.5, hover: 1.2, wide: WIDE, middle: -0.2, pitch: 0.48, // studio: over the shared grey floor; below: how far down that floor is; middle: height the camera looks at
  ink: 0.034, inkColor: '#241a30', ramp: [0.14, 0.05, 0.78], tint: '#8f83ac', key: '#fff1da', fill: '#4e4662', light: 0.14, paint: 0.26, rim: ['#ffd9a8', 0.5], glow: 1.25, sun: [-0.5, 0.74, 0.46], beams: 0.5, pool: 1.4,
  c: C,
};
