import * as THREE from 'three/webgpu';
import { Leaves, Sprites, grass } from '../../engine/foliage.js';
import { Builder } from '../../engine/builder.js';
import { block } from '../../engine/block.js';
import { dust } from '../../engine/particles.js';
import { groundTexture, sideTexture, spriteTexture, SPRITE, RAMP, RAMPS } from './textures.js';
import { S, H, HERO, heroD, height } from './layout.js';

// one hollow per face: f, s centre, y floor, w half width, h, d depth, c colour, mat; round; frame: no stones round the rim
const CAVES = [
  { f: 0, s: 0, y: -3.3, w: 1.6, h: 1.8, d: 1.5, c: '#4b4350', mat: 'stone' }, { f: 1, s: 0, y: -3.3, w: 1.6, h: 1.8, d: 1.5, c: '#4b4350', mat: 'stone' },
  { f: 2, s: 0, y: -3.3, w: 1.6, h: 1.8, d: 1.5, c: '#4b4350', mat: 'stone' }, { f: 3, s: 0, y: -3.3, w: 1.6, h: 1.8, d: 1.5, c: '#4b4350', mat: 'stone' },
];

export default function create() {
  const root = new THREE.Group(), leaves = new Leaves(RAMPS), sprites = new Sprites(spriteTexture()), ground = groundTexture(), air = new THREE.Group(), folk = new THREE.Group();
  const { finish } = block({ ground, side: sideTexture, height, caves: CAVES, leaves, sprites, turf: [SPRITE.drip, SPRITE.drip2], vine: RAMP.leaf,
    tone: { rim: () => '#8a7f8c', boulder: (y) => (y > -2 ? '#8f8078' : '#6e6788'), root: '#8a6a55', shard: ['#403c5a', '#4f4a6c'] } }), cube = finish();

  const b = new Builder(); // the hero goes here
  b.rock('stone', '#8f8894', 1.2, [HERO.x, 0.9, HERO.z], { s: [1, 1.5, 1] });
  const hero = b.build('hero');

  air.add(dust('#ffe2a0'));
  root.add(cube, hero, folk, grass({ ground, height, bare: (x, z) => heroD(x, z) < 0.3 }), leaves.build(), sprites.build(), air);
  return {
    root, air,          // air: particles, left out of the menu picture
    moving: [folk],     // everything else is frozen once it has grown
    light: { key: '#ffe0b8', power: 4, rim: '#8fa0ff', rimPower: 0.8, fill: '#aab4ff', fillPower: 1, sky: '#9fb4ff', earth: '#7a6a70', skyPower: 1.4, rays: ['#c9a070', '#fff0d0'], pool: [3, 2.6, 2.1] },
    lamps: [],          // at most 6: colour, power, reach, [x, y, z]
    solids: [new THREE.Box3(new THREE.Vector3(-S, -H, -S), new THREE.Vector3(S, 0.12, S)), new THREE.Sphere(new THREE.Vector3(HERO.x, 1, HERO.z), 1.4)], // what the pointer can zoom in on
    grow({ block: rise, sprout, after }) { rise(cube); sprout(hero, 1.1); after(folk, 2.2); },
    update(time, dt, age) {},
  };
}
