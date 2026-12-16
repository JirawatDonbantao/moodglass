// Writes a contact sheet PNG of the named scene modules, each scene at 2x, for checking by eye.
// Run: node --import ./scripts/ts-resolve.mjs scripts/sheet-png.mjs <out.png> <module> [...]
import { writeFileSync } from 'node:fs'
import { encodePng, grid, upscale } from './lib/png.mjs'
import { paintOnce } from '../hooks/pixel/scene.ts'

const [out, ...mods] = process.argv.slice(2)
const imgs = []
for (const m of mods) {
  const mod = await import(`../hooks/pixel/scenes/${m}.ts`)
  for (const painter of Object.values(mod)) if (typeof painter === 'function') {
    const c = paintOnce(painter).canvas
    imgs.push(upscale(c.rgb(), c.w, c.h, 2))
  }
}
const g = grid(imgs, 640, 360, 2)
writeFileSync(out, encodePng(g.rgb, g.w, g.h))
console.log(out, g.w, g.h)
