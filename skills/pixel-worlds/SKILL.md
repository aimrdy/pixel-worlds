---
name: pixel-worlds
description: Builds, changes, checks and films small floating 3D worlds for the browser (WebGPU + Three.js) - an isometric cube with a living, animated scene on top and rooms or caves in its sides, stylized cel-shaded with ink outlines or pixel art, collected in a 3x3 gallery menu and optionally wrapped as a desktop exe. Use it whenever the user wants a floating island, cube, diorama, tiny world or animated isometric scene ("make me a little volcano world", "a cozy block with a house", "the next one is a pirate island"), wants to change its light rays, floor, floating, cel-shaded or pixel look, grass or menu, asks why such a scene is slow, blurry or flickering, wants a video of it, or works in a folder with src/worlds and src/engine, even when the skill is not named.
---

# Pixel worlds

A gallery of small floating worlds. Each is a cube, 11.5 to 15 units wide and about 4.25 high, with a scene on top and something different in each of its four sides. What stands on them has to be different every time.

There are two looks:
- **Drawn** (the default): stylized 3D, cel shaded, ink outlines, full resolution, perspective camera. It floats over the grey studio floor, or in a meadow of its own. `drawn: true` in `meta.js` and a `stage` from `create()`.
- **Pixel**: crisp pixel art in 3D, on the same studio floor. Make it only when asked for pixel art.

`<skill>` below is the folder this file is in. Its scripts find the project from the current folder or from `--project=<folder>`. Never write into the skill folder: everything that belongs to the user lives in their project.

## First

1. No project yet? `node <skill>/scripts/new-project.mjs <folder> "<Name>"`, then `npm install` and `npm run dev` in that folder. It starts with one small example world.
2. Read `notes/taste.md` in the project: what this user likes and has turned down. It decides more than anything below. Then [references/design.md](references/design.md).
3. Start the dev server if it is not running (`npm run dev`, the port is in `package.json`).
4. Look before changing anything: `node tools/shots.mjs --world=<id>` writes `shots/sheet.png`.

Needs Node 20.12 or newer, and Chrome or Edge with WebGPU for the picture tools. The desktop app also needs Rust, and its installer is for Windows.

## Where things are

| Change | Place |
|---|---|
| Background and floor lines of the menu, the pixel worlds and drawn worlds with `studio`; how all of them float | `src/studio.js` |
| One world | `src/worlds/<id>/`: `meta.js` name, order, close-up views; `layout.js` where things stand; `style.js` its colours and light; `index.js` puts it together |
| Gallery page | `src/menu.js`, `src/style.css` |
| Camera, routing, intro | `src/main.js` |
| Drawn look: cel shading, ink, grass, wind, stage, moving parts | `src/engine/cel/` |
| Backdrop, particles and hills of drawn worlds | `src/engine/cel/sky.js`, `sparks.js`, `stage.js` |
| Pixel look: outlines, floor, light rays, glow | `src/engine/post.js` |
| Pixel models, blocks, plants, particles, liquid | `src/engine/` |

How to use them: [references/engine.md](references/engine.md). The studio's colours are never copied into a world or a shader: then a change in `studio.js` would no longer reach everything.

## The jobs

**A new world.** Follow [references/new-world.md](references/new-world.md). In short: decide a composition no other world has, `node <skill>/scripts/new-world.mjs <id> "<Name>"` (`--pixel` for pixel art), build it, look at it from all sides, take the menu picture. Out of ideas: [references/concepts.md](references/concepts.md).

**A change to the look.** Find the place in the table, change it there, and shoot at least two worlds, because the engine is shared.

**Analyse.** `node tools/analyze.mjs` measures every world (speed, size, flicker, errors), finds stale menu pictures, tells how alike the worlds are built, and compares with the last saved state. Report what it says in plain words, worst first. Other heavy programs make its numbers worse: when every world is slower, it is the machine. `node tools/profile.mjs <id>` tells what costs time in a drawn world.

**Try an event.** `node tools/event.mjs <id>` writes `shots/event.png`; `--at=5.5,7,9` picks the moments. Look past the end of the event as well.

**Something trembles or flickers.** `node tools/jitter.mjs <id> [view]` marks it in red; the causes are in `references/engine.md`.

**Upgrade the libraries.** `node <skill>/scripts/upgrade.mjs --check`, then without `--check`. It measures before and after and puts the old versions back when something breaks or slows down. `--latest` crosses major versions; look at pictures of every world afterwards, since a renderer update can change the picture without an error.

**A film.** `node tools/film.mjs --world=<id>` writes a looping 15 second 1080p film; `--stills` shows the camera path first.

**The desktop app (Windows).** `npm run app` builds it with Tauri and puts the exe on the desktop. While the dev server runs, every saved change is also built into `dist`, and an open exe reloads by itself.

## Ending a round

1. `node <skill>/scripts/finish.mjs "<what changed>"`. It renews stale menu pictures, checks every world, saves the measurements and adds a line to `notes/changelog.md`. It stops when a world has errors. `--quick` leaves out the checks, for when the user wants no testing.
2. If the user liked, disliked or corrected something, write it into the project's `notes/taste.md`.

`node tools/menu-shot.mjs` tries the menu, Esc, going back and the arrow keys; run it when `main.js`, `menu.js` or `style.css` changed.
