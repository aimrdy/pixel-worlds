# A new world, step by step

## 1. Decide what makes it different
Write three lines before any code: the one idea, the outline (what is tallest and where), the ground plan. Compare them with the table in the project's `notes/taste.md`. At least these must differ from every other world:

- **Where the weight is.** Middle, one edge, two towers, a hollow, a diagonal ridge, a spiral. Not a building at the back left with a tree beside it.
- **The ground.** Flat, stepped, a crater, a canyon through the whole block, terraces, a dune, water with islands. `height(x, z)` can do all of it and the sides follow.
- **What is below.** The outline stays a cube, but not earth with a hollow in each side every time: change its material and how each side is divided (a castle cut open, arcades with rooms, ice, coral, stacked crates, a machine). `block()` is optional; a world may build everything below the top itself with a `Builder`. If it is a block of earth:
- **The four sides.** Their caves tell a second story: a gallery along a whole side, one deep hall, a round chamber, something stuck in the rock. Vary width, shape and place, not only the contents.
- **What moves.** One large slow movement as well as small ones.
- **Colour.** One key light, one accent, one contrast. The accent glows, the rest stays quiet.

For a volcano, not "a house by a lava pond" but a crater that fills the block, a black tower of a forge grown into its wall, chains of ore carts round the rim.

For a drawn world also decide: what the top is made of (not turf), the big event, and what it floats over: the grey studio floor (`studio: S` in the style, the default) or a meadow with its sky, which it then has to contrast with.

## 2. Start
`node <skill>/scripts/new-world.mjs <id> "<Name>"` makes a small world that runs: a rock and a hopping creature on a bare block (`--pixel` for the pixel look). It is a frame to replace, not a layout to keep. The world is in the menu at once.

The camera's default view looks at the corner between side 0 (+z) and side 1 (+x). Put the best two caves there and leave the front corner of the ground low, so that the middle can be seen. Left on screen is (-x, +z), right is (+x, -z), back is (-x, -z).

## 3. Build, large to small
1. `layout.js`: height, places, distance functions (`heroD`). Everything else reads them.
2. The hero and the large shapes. Shoot `front back left right` and fix the outline before any detail.
3. Ground and side textures.
4. Caves.
5. Small things, plants, particles, creatures.
6. Lamps, at most 6: one in the hero, one for each cave that needs light.

The example world `lighthouse` (in the project, or in `<skill>/assets/example/`) shows all of it at a small scale: water, a figure made of moving parts, lamps, sparks and the event. For the pixel look, read `garden`: buildings, trees, grass, water, critters. A finished drawn world usually has three to five times as much in it.

## 4. Look
`node tools/shots.mjs --world=<id> front right back left` and then every view named in `meta.js`. Ask of each picture:

- Can the idea be told from the outline, also at menu size?
- Is the hero's face or front visible from the default view, not only the top of it?
- Is something burnt out to white, or lost in the dark? Lamps in small caves need power 3 to 7; in the open up to 11.
- Do loose sticks read as nothing? Curve them and thicken them.
- Is any side of the block empty?

Write each file with the file tools, one at a time. One very long shell command with all files in it is refused.

## 5. Finish
`node tools/covers.mjs <id>`, then `node <skill>/scripts/finish.mjs "new world: <Name>"`, then add the world to the table in `notes/taste.md`. The report names pairs of worlds whose outlines are more than 45% alike; that number is a rule of thumb, so judge by eye as well.
