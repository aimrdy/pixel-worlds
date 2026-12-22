# The engine

Contents: the drawn look; for pixel worlds how the picture is made, the world interface, building parts; traps.

## The drawn look (`src/engine/cel/`)
Read the example world `lighthouse` next to this (`src/worlds/lighthouse/`, or `<skill>/assets/example/`).
- `style.js` of the world holds everything about colour: `ramp` (where shade begins, how soft, where the highlight begins), `tint` and `fill` of the shade, `ink`, `rim`, `fog`, `sun`, `grass`.
- `stage.js`: `createStage(STYLE)` returns the scene, sun, `look` and `meadow`. `stage.plant(taken, r)` sows the grass, `stage.move(...groups)` after everything stands in the scene, `stage.settle(dt)` at the end of every `update`. `pushes` are the walkers that part the grass; the last one is the pointer.
- `look.js`: all materials, in TSL. Six lamps in rings of light. `shapes.js`: a `Builder` with the calls of the pixel one, but round, plus `tube`, `lathe`, `dome`, `grave`, `fire`, `halo`. `block.js`: the block of earth.
- `rig.js`: everything that moves is merged into a handful of draw calls; groups are still turned and shifted as usual.
- `create()` returns `{ root, stage, air, moving, solids, grow, update(time, dt, age, eye) }`; no `light` and no `lamps`. Optional: `event()` (starts the big event, for the tools).
- Style, optional: `wide` (block size / 5.75), `middle` (height looked at), `pitch` (resting camera), `hill(x, z)`, `key`, `grass.tall(x, z)`, `grass.reach`, `dusk: { near, far, dark }` (the meadow darkens outwards), `bank` (mist thickens outwards), `sky`.
- Style `studio: S` (half the width of the block): the grey floor of `src/studio.js` instead of a meadow, with hairlines that meet the block's edges, its shadow, a pool of light (`pool`) and rays (`beams`). No `grass`, `sky`, `mist` or `hill` needed; do not call `stage.plant`. `below` 6.5 and `hover` 1.2 suit a block that ends at -4.25 with shards under it.
- Folk who stand still get their height set again every frame before hops are added with `+=`; otherwise the hops add up and they fly off.
- `lathe` profiles run from the bottom up along the outside and then inwards; the other way round the surface is black.
- `sky.js`: the painted backdrop, half a turn wide. Layers `hills`, `peaks`, `firs`, a castle, moon, clouds, stars; `sides` darkens it left and right. The middle of the resting view is at 2.36 radians; little more than 0.12 above the meadow's edge is seen, so moon `up` about 0.055.
- `sparks.js`: `stage.sparks.emit({ at, n, shape, color, out, up, fall, ring, swirl, pull, ... })` and `ping(at, color, size)`, in world units. Shapes star, dot, ring, paper, petal, puff.
- `block({ size, turf: null })` for another width, or a rim without grass. `block` is optional: a world may build everything below the top itself. `below` in the style says how far down the meadow lies, `hover` how strongly the world floats.
- The big event is one clock `e` in `folk.js`: charge, bang, consequence, rest. Everything reads `heat` from it; `stage.shock` tells the meadow. When something has changed places for good, note it in a flag and let the clock run out; never set the clock back (see Traps).
- Doll's house: walls and corner towers read `cos(own angle - yaw)`, and those on the viewer's side shrink on a critically damped spring. With `dt` 0, for menu pictures, they jump there at once.

## Building parts of a drawn world
`make = (draw, shadow = true) => { const b = new Builder(); draw(b); return b.build(look, { shadow }); }`. A model that stands still is one `make`; every part that moves by itself is its own `make`, hung into groups.
- `b.box(mat, c, [w, h, d], [x, y, z], { r, round, taper, ink })`, `b.cyl(mat, c, r0 bottom, r1 top, h, p)`, `b.ball(mat, c, r, p, { s })`, `b.rock(mat, c, r, p)`, `b.limb(mat, c, from, to, r0, r1)`, `b.tube(mat, c, points, r0, r1)`, `b.lathe(mat, c, [[r, y], ...], { p, seg, steps, fold })` (`steps: 0` keeps edges sharp, `fold` makes cloth), `b.dome`, `b.grave`.
- `b.add(geometry, mat, c, { p, r, s, q, shine, paint, ink, sharp })` takes any Three.js geometry; `paint(x, y, z)` gives a colour per point.
- `mat` is a word: `'glow'` shines by itself, `b.fire(c, h, p, halo)` makes flames, any other word is an ordinary surface. `b.halo(c, size, p)` is soft light in the air. `ink: 0` leaves out the outline: use it for eyes, blush and things laid onto others.
- `within(b, at(x, y, z, ry, k, rx, rz), () => { ... })` moves and scales everything drawn inside. `faceTurn(f)` does so for side `f`. `crystals(b, at, direction, [dark, middle, light], n, size, random, shine)`.
- `look.U.lamps[0..5]`: `at`, `color`, `power`, `reach`. `look.flies(n, { near, far, low, tall, size })` are motes in the air, `look.beams` rays.
- `STYLE.c` needs `gold`, `soul` and `soul2`: the engine reads them.
- Own materials: `MeshBasicNodeMaterial` with TSL, as the water and the beam in `lighthouse/shore.js`. Keep such meshes out of the groups given to `stage.move`.

## How the picture is made (pixel worlds)
- The canvas has few pixels and is enlarged by whole device pixels (`PIXEL` in `main.js`). `U.px` is the size of one art pixel in world units.
- `post.js` draws outlines, ambient shading, sharpening, the floor, the rays, glow and grading. Materials tell it how strong their outline is through `mrtNode = outline(normalView, 0..1)` or `noOutline()`.
- Textures have 16 texels to a unit and their own pixel-art mipmaps. Sample them with `sharp(texture)`.
- Floating moves the floor and the camera, never the block, in whole art pixels. That is why nothing shimmers.
- The sun, the six lamps and all shaders of the stage are shared. Switching worlds only changes colours, so there is no waiting.

## The world interface
`index.js` exports `create()` which returns
- `root`; `air` (particles, left out of menu pictures); `moving` (groups that move; everything else is frozen);
- `light`: key, power, rim, rimPower, fill, fillPower, sky, earth, skyPower, rays [dim, bright], pool [r, g, b];
- `lamps`: up to 6 of [colour, power, reach, [x, y, z]];
- `solids`: boxes and spheres the pointer can zoom in on;
- `grow({ block, sprout, after })`: the intro; `sprout(object, delay)` springs up, `after(object, delay)` appears;
- `update(time, dt, age)`.

## Building parts
- `util.js`: S, H, clamp, lerp, smooth, rng(seed), hash2, noise, fbm.
- `builder.js`: `new Builder()`, then `box(mat, colour, size, at, {r, s, k, turn})`, `cyl(mat, colour, bottom, top, height, at, {seg})`, `ball`, `rock`, `limb(mat, colour, from, to, r0, r1)`, `add(geometry, ...)`, `build(name)`. Materials: stone, wood, flat, bark, tile, glow. For glow pass `glowColor(colour, strength)`. `crystals(b, at, direction, [three colours], count, size, random)`, `lantern`.
- `block.js`: `block({...})`, one cave per side is required; `faceTurn(f)` turns something modelled in front of side 0 to side f.
- `foliage.js`: `Leaves` (`add`, `blob`), `Sprites` (`add(x, y, z, id, size, { sway })`), `grass({ ground, height, bare, size })`.
- `textures.js`: `make(w, h, draw, SURFACE)`, `spriteAtlas`, `stem`, `disc`, `hex`, `mix`, `mul`.
- `particles.js`: `dust(colour)`, `splash(at, colours)`, `sparkles((put, r) => ...)`, `seeds`, `place`, `additive`.
- `liquid.js`: `fall({ z, top, bottom, tones, glow })`, something running over side 1.

## Traps
- **Trembling** has four usual causes; `node tools/jitter.mjs <id>` marks in red what jumps back and forth. A shadow map drawn less often than the picture; a sun that stays put while the block floats (the stage moves it along); two surfaces in the same plane (give each a little depth of its own); shakes faster than about 16 radians a second, which a 60 Hz screen cannot show. What really moves shows up red too.
- Drawn: a mesh per moving part meant 495 draw calls and 7 ms of script; the rig made it 37 and 0.6. Put anything that moves into a group given to `stage.move`.
- Drawn: things at the edge of the meadow stand between camera and block at low angles. The trees sink when they are on the viewer's side; do the same with anything tall.
- Drawn: the side away from the moon goes black without `fill`.
- Drawn: thin far blades shimmer. They widen with distance, and the colour of a gust stays close to that of the grass.
- Drawn: halos of many candles add up to white. Give small flames a halo near 0.8 to 1, and a fire near 0.7.
- Drawn: parts that shrink away jumped at the end. Three causes: halos kept their size (they now follow the smaller of the x and y scale), the part was switched off while still visible (let the last bit slip into something that stays), and the follow speed jumped (use a critically damped spring and a wide range of angles, so that the turn itself moves them).
- Drawn: things that changed places in an event jumped without end. The clock had been set back to a moment that counted as "landed", so the swap ran again in every frame. Look at an event until it is over, and at the seconds after it.
- Drawn: something tall in a corner needs its body and roof as two parts, so that it can duck.
- `cyl` takes the bottom radius first. Bells and flames come out upside down otherwise.
- A world without a cave on one side fails: `block` needs all four.
- Ghosts and the like are dithered, not transparent; transparency gets no outline and sorts wrongly.
- Moving parts need their meshes merged per part. Two hundred meshes cost about 2 ms of script a frame.
- Particle size is in `U.px`, never in world units, or the pixel size changes with the zoom.
- Random numbers are seeded. Adding a call in the middle of a builder shifts everything after it; add at the end or use a new seed.
- `THREE.PointLight` count must stay 6; adding one recompiles every material.
- If the dev server says "server restart failed" after an edit of `vite.config.js`, stop and start it.
- Another program compiling on the same machine makes builds and measurements many times slower. Measure again later.
