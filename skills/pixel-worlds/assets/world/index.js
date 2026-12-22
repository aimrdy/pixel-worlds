// A frame to replace, not a layout to keep: a bare block, one rock and one small creature.
import * as THREE from 'three/webgpu';
import { Builder } from '../../engine/cel/shapes.js';
import { block } from '../../engine/cel/block.js';
import { createStage } from '../../engine/cel/stage.js';
import { S, HERO, height, smooth } from './layout.js';
import { STYLE, C } from './style.js';

// one hollow per side, all four are needed: f side, s centre, y floor, w half width, h, d depth, c colour, round
const CAVES = [0, 1, 2, 3].map((f) => ({ f, s: 0, y: -3.3, w: 1.8, h: 1.9, d: 1.6, c: '#4b4358' }));

export default function create() {
  const stage = createStage(STYLE), { look, sparks } = stage, make = (draw, shadow = true) => { const b = new Builder(); draw(b); return b.build(look, { shadow }); };
  const cube = block({
    look, height, size: S, caves: CAVES, layers: ['#d9ae80', '#b98468', '#83708a', '#565278'], turf: null, vine: ['#6d9a58', '#8db56a'], vines: 2,
    lawn: (x, z) => (Math.sin(x * 2.1) + Math.cos(z * 1.7 + x) > 0.4 ? C.ground2 : C.ground), tone: { rim: () => C.stone, boulder: (y) => (y > -2 ? C.stone : C.stone2), root: '#8a5a42', shard: ['#4c4870', '#625d88'] },
  }).finish();
  const hero = make((b) => { b.rock('stone', C.stone, 1.2, [HERO.x, 0.9, HERO.z], { s: [1, 1.5, 1] }); });

  const folk = new THREE.Group(), pet = new THREE.Group(); folk.add(pet); // whatever moves goes into folk
  pet.add(make((b) => { b.ball('fur', C.accent, 0.3, [0, 0.28, 0], { s: [1, 0.9, 1] }); for (const s of [-1, 1]) { b.ball('dark', C.dark, 0.045, [s * 0.1, 0.34, 0.26], { s: [1, 1.4, 0.6], ink: 0 }); b.limb('fur', C.accent, [s * 0.14, 0.48, 0], [s * 0.2, 0.68, -0.02], 0.07, 0.03); } }));

  const root = new THREE.Group(); root.add(cube, hero, folk); stage.scene.add(root); stage.move(folk); // after everything stands
  let e = -1; const begin = () => { if (e < 0) e = 0; }; // the clock of the big event: it runs out, it is never set back
  return {
    root, stage, air: new THREE.Group(), moving: [folk], event: begin,
    solids: [new THREE.Box3(new THREE.Vector3(-S, -4.25, -S), new THREE.Vector3(S, 0.2, S))], // what the pointer can zoom in on
    grow({ block: rise, sprout }) { rise(cube); sprout(hero, 1.0); },
    update(time, dt, age, eye) {
      stage.update(time, root, eye); folk.visible = age > 1.4;
      if (e >= 0) { e += dt; if (e > 3) e = -1; }
      const a = time * 0.5, x = Math.cos(a) * 3, z = Math.sin(a) * 3; pet.position.set(x, height(x, z) + Math.abs(Math.sin(time * 5)) * (e >= 0 ? 0.7 : 0.18), z); pet.rotation.y = -a;
      const l = look.U.lamps[0]; l.at.value.set(0, 2.4, 2); l.color.value.set(C.accent); l.reach.value = 4; l.power.value = 0.5 * smooth(2, 3, age);
      if (e >= 0 && Math.random() < 0.3) sparks.emit({ at: [x, 0.5 + root.position.y, z], n: 2, color: [C.accent, C.white], out: 1.2, up: 1, life: 0.8, size: 0.14 });
      stage.settle(dt);
    },
  };
}
