// Writes every theme's pixel scene as a wallpaper: assets/wallpapers/<id>.png at 1920×1080 (each pixel 6×6, the
// Bayer dither resolved) and <id>.svg (the still vector scene the app draws). The PNGs are for looking at and for a
// desktop wallpaper; the app itself draws the SVG, since a backdrop cannot hold a picture.
// Run: node --import ./scripts/ts-resolve.mjs scripts/generate-pixel-wallpapers.mjs
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { encodePng, upscale } from './lib/png.mjs'
import { THEMES } from '../hooks/themes.ts'
import { paintOnce } from '../hooks/pixel/scene.ts'
import { sceneSource } from '../hooks/looks.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const out = join(root, 'assets', 'wallpapers')
mkdirSync(out, { recursive: true })

for (const t of THEMES) {
  const { canvas } = paintOnce(t.painter)
  // A pixel scene also comes as a PNG; an illustration is vector only (no rasterizer without dependencies).
  const png = canvas !== undefined ? encodePng(upscale(canvas.rgb(), canvas.w, canvas.h, 6), canvas.w * 6, canvas.h * 6) : undefined
  if (png !== undefined) writeFileSync(join(out, `${t.id}.png`), png)
  const svg = sceneSource({ theme: t, overlay: 'off', motion: false, speed: 'normal', dim: 0 })
  writeFileSync(join(out, `${t.id}.svg`), svg, 'utf8')
  console.log(`${t.id.padEnd(28)} ${png !== undefined ? `png ${(png.length / 1024).toFixed(0)} KB  ` : ''}svg ${(svg.length / 1024).toFixed(0)} KB`)
}
console.log(`\n${THEMES.length} wallpapers in ${out}`)
