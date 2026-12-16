// Writes preview/sheet.html: every pixel scene drawn still and big, with its size, for checking by eye.
// Run: node --import ./scripts/ts-resolve.mjs scripts/build-pixel-sheet.mjs [module ...]
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { compose, thumb } from '../hooks/pixel/scene.ts'

const mods = process.argv.slice(2).length ? process.argv.slice(2) : ['east']
let html = '<!doctype html><meta charset="utf-8"><body style="background:#222;color:#ddd;font:12px sans-serif;margin:8px">'
for (const m of mods) {
  const mod = await import(`../hooks/pixel/scenes/${m}.ts`)
  for (const [name, painter] of Object.entries(mod)) {
    if (typeof painter !== 'function') continue
    const t0 = performance.now()
    const svg = compose(painter, { overlay: 'off', dim: 0, dimColor: '#000', motion: false })
    const ms = (performance.now() - t0).toFixed(0)
    const pats = (svg.match(/<pattern/g) || []).length
    const th = thumb(painter)
    console.log(`${name.padEnd(24)} ${(svg.length / 1024).toFixed(1).padStart(6)} KB  patterns ${pats}  thumb ${(th.length / 1024).toFixed(1)} KB  ${ms} ms`)
    html += `<div style="display:inline-block;margin:4px;vertical-align:top"><div>${name} ${(svg.length / 1024).toFixed(1)}KB p${pats}</div><div style="width:640px;height:360px">${svg.replace('<svg ', '<svg width="640" height="360" ')}</div></div>`
  }
}
writeFileSync(join('preview', 'sheet.html'), html)
