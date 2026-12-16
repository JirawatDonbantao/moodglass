// A small PNG writer (truecolor, no dependencies) and a nearest-neighbour upscaler, for pixel art.
import { crc32, deflateSync } from 'node:zlib'

function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body) >>> 0)
  return Buffer.concat([len, body, crc])
}

/** PNG bytes for an RGB buffer of w by h pixels. */
export function encodePng(rgb, w, h) {
  const raw = Buffer.alloc((w * 3 + 1) * h)
  for (let y = 0; y < h; y++) {
    raw[y * (w * 3 + 1)] = 0
    raw.set(rgb.subarray(y * w * 3, (y + 1) * w * 3), y * (w * 3 + 1) + 1)
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(w, 0)
  ihdr.writeUInt32BE(h, 4)
  ihdr[8] = 8
  ihdr[9] = 2
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))])
}

/** Every pixel made a k by k block. */
export function upscale(rgb, w, h, k) {
  const out = new Uint8Array(w * k * h * k * 3)
  for (let y = 0; y < h * k; y++) {
    for (let x = 0; x < w * k; x++) {
      const s = (Math.floor(y / k) * w + Math.floor(x / k)) * 3
      const d = (y * w * k + x) * 3
      out[d] = rgb[s]; out[d + 1] = rgb[s + 1]; out[d + 2] = rgb[s + 2]
    }
  }
  return out
}

/** Several equal pictures laid in a grid with a gap. */
export function grid(images, w, h, cols, gap = 4, bg = [34, 34, 34]) {
  const rows = Math.ceil(images.length / cols)
  const W = cols * w + (cols + 1) * gap
  const H = rows * h + (rows + 1) * gap
  const out = new Uint8Array(W * H * 3)
  for (let i = 0; i < W * H; i++) out.set(bg, i * 3)
  images.forEach((img, i) => {
    const ox = gap + (i % cols) * (w + gap)
    const oy = gap + Math.floor(i / cols) * (h + gap)
    for (let y = 0; y < h; y++) out.set(img.subarray(y * w * 3, (y + 1) * w * 3), ((oy + y) * W + ox) * 3)
  })
  return { rgb: out, w: W, h: H }
}
