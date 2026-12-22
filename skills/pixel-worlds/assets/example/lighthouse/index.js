// The example that comes with the skill: a lighthouse over a small bay. Every half minute a whale comes up, blows, and rocks the keeper's boat.
import * as THREE from 'three/webgpu';
import { Builder } from '../../engine/cel/shapes.js';
import { block } from '../../engine/cel/block.js';
import { createStage } from '../../engine/cel/stage.js';
import { buildTower, buildShore, makeWater, makeBeam } from './shore.js';
import { CAVES, furnish } from './caves.js';
import { makeFolk } from './folk.js';
import { S, SEA, TOWER, height } from './layout.js';
import { STYLE, C } from './style.js';

export default function create() {
  const stage = createStage(STYLE), { look } = stage, make = (draw, shadow = true) => { const b = new Builder(); draw(b); return b.build(look, { shadow }); };
  const ground = block({
    look, height, size: S, caves: CAVES, layers: ['#e6be88', '#cf9270', '#94748a', '#5d5984'], turf: null, vine: [C.grass2, C.grass, '#a9cc7c'], vines: 3, roots: 3,
    lawn: (x, z, y) => (y < 0.16 ? C.wet : y < 0.62 ? C.sand : y < 1.15 ? C.rock : Math.sin(x * 3 + z * 5) > 0 ? C.grass : C.grass2),
    tone: { rim: (f, i) => (i % 2 ? '#a48f9c' : '#c2aea8'), boulder: (y) => (y > -2 ? '#b59888' : '#7f7698'), root: C.wood, shard: ['#524e78', '#676290', '#7d77a4'] },
  });
  furnish(ground.b); const cube = ground.finish(); cube.add(makeWater(look));
  const tower = buildTower(look), shore = buildShore(look), beam = makeBeam(), folk = new THREE.Group(), root = new THREE.Group();
  root.add(cube, tower, shore, beam, folk); const act = makeFolk(folk, make, stage); stage.scene.add(root, look.flies(30, { near: 1, far: 8, low: 0.6, tall: 6, size: 0.1 })); stage.move(folk);
  const box = (x0, y0, z0, x1, y1, z1) => new THREE.Box3(new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x1, y1, z1));
  return {
    root, stage, air: new THREE.Group(), moving: [folk], event: act.begin,
    solids: [box(-S, -4.25, -S, S, SEA + 0.1, S), box(TOWER.x - 1, 0, TOWER.z - 1, TOWER.x + 1, 8, TOWER.z + 1)], // what the pointer can zoom in on
    grow({ block: rise, sprout }) { rise(cube); sprout(tower, 0.9); sprout(shore, 1.2); },
    update(time, dt, age, eye) { stage.update(time, root, eye); beam.visible = age > 2.4; beam.rotation.y = time * 0.55; act.update(time, dt, age, root.position.y); stage.settle(dt); },
  };
}
