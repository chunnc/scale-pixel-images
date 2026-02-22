# scale-pixel-images

Scale pixel art images using **Nearest Neighbor** interpolation — no smoothing, no blurring, every pixel stays sharp.

## Requirements

- Node.js 18+
- npm

## Installation

```bash
npm install
```

## Usage

```bash
npm run scale -- <input> [scale] [--output <dir>]
```

| Argument         | Description                                 | Default    |
| ---------------- | ------------------------------------------- | ---------- |
| `input`          | Path to an image file or a folder of images | (required) |
| `scale`          | Scale multiplier (e.g. `2`, `4`, `0.5`)     | `2`        |
| `--output`, `-o` | Output directory                            | `./output` |

### Examples

Scale a single image 2x (default):

```bash
npm run scale -- sprite.png
```

Scale a single image 4x:

```bash
npm run scale -- sprite.png 4
```

Scale all images in a folder 3x, output to `./scaled`:

```bash
npm run scale -- ./sprites 3 --output ./scaled
```

Scale down to 0.5x:

```bash
npm run scale -- sprite.png 0.5
```

## Output

- Output files are always **PNG**.
- Output file names follow the pattern: `<original-name>_x<scale>.png`.
  Example: `hero.png` scaled 4x → `hero_x4.png`

## Supported Input Formats

`.png`, `.jpg`, `.jpeg`, `.bmp`, `.gif`, `.webp`

## Build (optional)

Compile TypeScript to JavaScript:

```bash
npm run build
# then run with:
npm start -- <input> [scale] [--output <dir>]
```

## How it works

Uses [sharp](https://sharp.pixelplumbing.com/) with `kernel: nearest` — the Nearest Neighbor algorithm picks the closest source pixel for each destination pixel, preserving the blocky, crisp look of pixel art without any anti-aliasing or blending.
