// Draws the plugin's icon, .claude-plugin/icon.png (512 x 512): a dusk sky with a moon over two ridges.
// Plain Node, no dependencies: the pixels are worked out here and written as a PNG with node:zlib.
// Run: node scripts/make-icon.mjs

import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { deflateSync } from 'node:zlib'

const S = 512
const px = Buffer.alloc(S * S * 4)

const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t))
const sky = [
  [0, [35, 26, 58]],
  [0.55, [122, 60, 92]],
  [1, [238, 163, 90]],
]
function skyAt(y) {
  const t = y / S
  for (let i = 1; i < sky.length; i++) {
    const [t0, c0] = sky[i - 1]
    const [t1, c1] = sky[i]
    if (t <= t1) return mix(c0, c1, (t - t0) / (t1 - t0))
  }
  return sky.at(-1)[1]
}

for (let y = 0; y < S; y++) {
  for (let x = 0; x < S; x++) {
    let c = skyAt(y)
    // Rounded square mask, radius 110.
    const r = 110
    const dx = Math.max(r - x, x - (S - 1 - r), 0)
    const dy = Math.max(r - y, y - (S - 1 - r), 0)
    const edge = r - Math.hypot(dx, dy)
    const alpha = Math.max(0, Math.min(1, edge + 0.5))
    // Moon and its glow.
    const d = Math.hypot(x - 330, y - 190)
    if (d < 170) c = mix(c, [255, 222, 160], Math.max(0, 1 - d / 170) ** 2 * 0.55)
    if (d < 78) c = mix(c, [255, 236, 196], Math.min(1, 78 - d))
    // Two ridges.
    const far = 360 + Math.sin(x / 70) * 18 + Math.sin(x / 23) * 6
    const near = 410 + Math.sin(x / 90 + 2) * 22
    if (y > far) c = mix(c, [58, 36, 64], Math.min(1, y - far))
    if (y > near) c = mix(c, [36, 23, 44], Math.min(1, y - near))
    const i = (y * S + x) * 4
    px[i] = c[0]
    px[i + 1] = c[1]
    px[i + 2] = c[2]
    px[i + 3] = Math.round(alpha * 255)
  }
}

// PNG: signature, IHDR, IDAT (each row led by filter byte 0), IEND.
const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
function crc(buf) {
  let c = 0xffffffff
  for (const b of buf) c = crcTable[(c ^ b) & 255] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data])
  const sum = Buffer.alloc(4)
  sum.writeUInt32BE(crc(body))
  return Buffer.concat([len, body, sum])
}
const ihdr = Buffer.alloc(13)
ihdr.writeUInt32BE(S, 0)
ihdr.writeUInt32BE(S, 4)
ihdr[8] = 8
ihdr[9] = 6
const raw = Buffer.alloc((S * 4 + 1) * S)
for (let y = 0; y < S; y++) px.copy(raw, y * (S * 4 + 1) + 1, y * S * 4, (y + 1) * S * 4)
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk('IHDR', ihdr),
  chunk('IDAT', deflateSync(raw)),
  chunk('IEND', Buffer.alloc(0)),
])

const out = join(dirname(fileURLToPath(import.meta.url)), '..', '.claude-plugin', 'icon.png')
writeFileSync(out, png)
console.log(`icon written: ${out} (${png.length} bytes)`)
