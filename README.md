# Pixel Worlds

A Claude Code skill that builds small floating 3D worlds. You say what you want, Claude builds it, looks at it from every side and fixes what is wrong.

![Whale Bay, the example world](docs/whale-bay.webp)

Each world is a cube with a living scene on top and something different to find in each of its four sides. Creatures move, water and flames run, and every 20 to 30 seconds something big happens. All of it runs in the browser with WebGPU and Three.js, and your worlds are collected in a 3x3 gallery.

## Install

In Claude Code:

```
/plugin marketplace add aimrdy/pixel-worlds
/plugin install pixel-worlds@aimrdy
```

Or copy the folder `skills/pixel-worlds` into `~/.claude/skills/`.

## Use

Ask for a world in your own words:

- "Make me a floating volcano island with a forge inside"
- "A cozy pixel art block with a tiny ramen shop"
- "Give me ten ideas for the next world"
- "The light rays are too hard, make them softer"
- "Make a 15 second video of it"

The first time, Claude sets up a project with the engine and one small example world. Drag to turn, scroll to zoom, Esc goes back to the gallery.

## What is inside

- An engine for two looks: **drawn** (cel shading with ink outlines) and **pixel art**
- Tools Claude uses to check its own work: pictures from all sides, events frame by frame, speed, trembling, how alike two worlds are
- A film tool for short looping videos
- 41 ideas for worlds
- Notes in your project where Claude keeps what you like, so the next world fits you better

## You need

- [Node](https://nodejs.org) 20.12 or newer
- Chrome or Edge with WebGPU
- Only for the desktop app: [Rust](https://rustup.rs), on Windows

Made and tested on Windows. The browser part should run on macOS and Linux too, but that has not been tried yet. If something breaks, please open an issue.

## License

[MIT](LICENSE). What you make with it is yours.
