// Writes preview/festivals.html: the Festivals scenes large, for checking by eye.
// Run: node --import ./scripts/ts-resolve.mjs scripts/build-festival-sheet.mjs
import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as scenes from '../hooks/illustration/festivals.ts'
import { compose } from '../hooks/pixel/scene.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const parts = Object.entries(scenes).filter(([, f]) => typeof f === 'function').map(([name, painter]) => {
  const svg = compose(painter, { overlay: 'off', dim: 0, dimColor: '#000', motion: false })
  console.log(`${name.padEnd(24)} ${(svg.length / 1024).toFixed(1)} KB`)
  return `<figure><div class="f">${svg}</div><figcaption>${name}</figcaption></figure>`
})
writeFileSync(join(root, 'preview', 'festivals.html'), `<!DOCTYPE html><meta charset="utf-8"><title>Festivals</title><style>body{margin:0;background:#111;color:#ccc;font:13px system-ui}figure{margin:0 0 8px}.f{width:100%;aspect-ratio:16/9}.f svg{width:100%;height:100%;display:block}</style>${parts.join('')}`, 'utf8')
