import * as THREE from 'three/webgpu';
import { Leaves, Sprites, grass } from '../../engine/foliage.js';
import { groundTexture, spriteTexture, RAMPS } from './textures.js';
import { buildCube } from './cube.js';
import { buildHouse } from './house.js';
import { buildOak, buildCherry, buildSwing, buildGarden, planting } from './garden.js';
import { makeWater } from './water.js';
import { makeParticles } from './particles.js';
import { makeCritters } from './critters.js';
import { HOUSE, OAK, CHERRY, S, H, POOL_Y, BURROW_Y, GEODE_Y, MINE_Y, height, pondD, pathD, houseD, bedD } from './layout.js';

export default function create() {
  const root = new THREE.Group(), leaves = new Leaves(RAMPS), sprites = new Sprites(spriteTexture()), ground = groundTexture();
  const cube = buildCube(ground, leaves, sprites), house = buildHouse(leaves, sprites), oak = buildOak(leaves), cherry = buildCherry(leaves), garden = buildGarden(leaves, sprites);
  const swing = buildSwing(), water = makeWater(), air = makeParticles(), critters = new THREE.Group();
  planting(leaves, sprites);
  oak.add(swing);
  const bare = (x, z) => pondD(x, z) < 0.24 || pathD(x, z) < 0.12 || houseD(x, z) < 0.12 || bedD(x, z) < 0.08 || Math.hypot(x - OAK.x, z - OAK.z) < 0.4 || Math.hypot(x - CHERRY.x, z - CHERRY.z) < 0.25;
  root.add(cube, house, oak, cherry, garden, water, critters, grass({ ground, height, bare }), leaves.build(), sprites.build(), air);
  const animate = makeCritters(critters);

  return {
    root, air,
    moving: [swing, critters],
    light: { key: '#ffd9a0', power: 4.1, rim: '#ff8fa8', rimPower: 0.55, fill: '#aab4ff', fillPower: 1, sky: '#9fb4ff', earth: '#8f6a78', skyPower: 1.4, rays: ['#ffc47c', '#ffefc8'], pool: [3.4, 2.7, 1.9] },
    lamps: [
      ['#ffb45a', 5, 4.5, [HOUSE.x - 0.05, 1.35, HOUSE.z + HOUSE.d / 2 + 0.45]],
      ['#4fe6ff', 6.5, 5, [S - 0.1, POOL_Y + 0.9, 2.5]],
      ['#ff9d45', 3.2, 3.6, [-1.2, BURROW_Y + 1.0, S - 0.4]],
      ['#b46bff', 3.4, 5, [-S + 0.3, GEODE_Y, 0.5]],
      ['#ffa24a', 9, 4.5, [-1.0, MINE_Y + 1.35, -S + 0.7]],
      ['#ffb45a', 2.6, 3.4, [1.02, 1.15, 1.85]], // the lamp post
    ],
    // simple stand-ins the pointer can hit
    solids: [
      new THREE.Box3(new THREE.Vector3(-S, -H, -S), new THREE.Vector3(S, 0.12, S)),
      new THREE.Box3(new THREE.Vector3(HOUSE.x - HOUSE.w / 2, 0, HOUSE.z - HOUSE.d / 2), new THREE.Vector3(HOUSE.x + HOUSE.w / 2, 3.2, HOUSE.z + HOUSE.d / 2)),
      new THREE.Sphere(new THREE.Vector3(OAK.x, 3.75, OAK.z), 1.6),
      new THREE.Sphere(new THREE.Vector3(CHERRY.x, 2.4, CHERRY.z), 0.95),
    ],
    grow({ block, sprout, after }) {
      block(cube); after(water, 1.15);
      sprout(garden, 1.0); sprout(house, 1.15); sprout(oak, 1.3); sprout(cherry, 1.45);
    },
    update(time, dt, age) {
      animate(time, dt, age);
      swing.rotation.set(Math.sin(time * 1.5) * 0.05, 0, Math.sin(time * 1.25) * 0.2);
    },
  };
}
