// Writes docs/images/gallery.png for the README: every theme's pixel scene, four to a row, by group.
// Usage: node --import ./scripts/ts-resolve.mjs scripts/build-readme-gallery.mjs

import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { THEMES } from '../hooks/themes.ts'
import { paintOnce } from '../hooks/pixel/scene.ts'
import { encodePng } from './lib/png.mjs'

const COLS = 4
const GAP = 8
const shots = THEMES.map(t => paintOnce(t.painter).canvas).filter(c => c !== undefined)
const { w, h } = shots[0]
const rows = Math.ceil(shots.length / COLS)
const W = COLS * w + (COLS + 1) * GAP
const H = rows * h + (rows + 1) * GAP
const out = new Uint8Array(W * H * 3).fill(24)
shots.forEach((c, i) => {
  const px = c.rgb()
  const x0 = GAP + (i % COLS) * (w + GAP)
  const y0 = GAP + Math.floor(i / COLS) * (h + GAP)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let k = 0; k < 3; k++) out[((y0 + y) * W + x0 + x) * 3 + k] = px[(y * w + x) * 3 + k]
})
const file = join('docs', 'images', 'gallery.png')
writeFileSync(file, encodePng(out, W, H))
console.log(`${file}: ${shots.length} scenes, ${W}×${H}`)
