# Pixel Worlds

A Claude Code skill that builds small floating 3D worlds. Say what you want, and Claude builds it, looks at it from every side and fixes what is wrong.

**Drawn**: cel shading with ink outlines

![Whale Bay, the drawn example world](https://raw.githubusercontent.com/aimrdy/pixel-worlds/media/whale-bay.webp)

**Pixel art**: crisp pixels, in real 3D

![Cottage Garden, the pixel art example world](https://raw.githubusercontent.com/aimrdy/pixel-worlds/media/cottage-garden.webp)

Each world is a cube with a living scene on top and something to find in each of its four sides. Everything moves, and you can turn it with the mouse. It runs in the browser with WebGPU and Three.js.

## Install

In Claude Code:

```
/plugin marketplace add aimrdy/pixel-worlds
/plugin install pixel-worlds@aimrdy
```

Or copy the folder `skills/pixel-worlds` into `~/.claude/skills/`.

## Use

Just ask:

- "Make me a floating volcano island with a forge inside"
- "A cozy pixel art block with a tiny ramen shop"
- "The light rays are too hard, make them softer"

The first time, Claude sets up a project with both worlds above. Drag to turn, scroll to zoom, Esc goes back to the gallery.

## You need

- [Node](https://nodejs.org) 20.12 or newer
- Chrome or Edge with WebGPU
- For the optional Windows desktop app: [Rust](https://rustup.rs)

Tested on Windows. It should run on macOS and Linux too; if something breaks, please open an issue.

## License

[MIT](LICENSE). What you make with it is yours.
