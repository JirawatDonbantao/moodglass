// The pixel canvas every Pixel Themes scene is painted on: a 320 by 180 grid of logical pixels, each holding an ink.
// An ink is a solid color or a Bayer 4x4 dither of two colors at a level (4, 8 or 12 of 16), the classic way pixel
// art blends a sky or a glow without new colors. The canvas is written out as SVG, since the app draws no pictures:
// each ink becomes one path of rectangles (runs merged across rows), each dither one 4x4 pattern, all crisp-edged.

export const PW = 320
export const PH = 180

/** The 4x4 Bayer matrix: a cell shows the second color when its value is under the level. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

export type Ink = { a: string; b: string; level: number }

/** A color by its RGB parts. */
function parts(hex: string): [number, number, number] {
  const h = hex.length === 4 ? hex.replace(/^#(.)(.)(.)$/, '#$1$1$2$2$3$3') : hex

  return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)) as [number, number, number]
}

/** Between two colors, t of the way from a to b. */
export function mix(a: string, b: string, t: number): string {
  const [x, y] = [parts(a), parts(b)]

  return '#' + x.map((v, i) => Math.round(v + ((y[i] ?? v) - v) * t).toString(16).padStart(2, '0')).join('')
}

/** A tiny seeded random (mulberry32): the same seed paints the same scene every time. */
export function rng(seed: number): () => number {
  let a = seed >>> 0

  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)

    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export type Paint = string | number

export class Canvas {
  readonly w: number
  readonly h: number
  readonly buf: Int32Array
  readonly inks: Ink[] = []
  private readonly keys = new Map<string, number>()

  constructor(bg: string, w = PW, h = PH) {
    this.w = w
    this.h = h
    this.buf = new Int32Array(w * h).fill(this.ink(bg))
  }

  /** The ink for a color, or for a dither from a toward b at a level of 16 (kept to 2, 4, 8 or 12: the faint 2 softens the rim of a glow). */
  ink(a: string, b: string = a, level = 0): number {
    let lo = a.toLowerCase()
    let hi = b.toLowerCase()
    let lv = level >= 1 && level < 3 ? 2 : Math.round(level / 4) * 4
    if (lv <= 0 || lo === hi) [hi, lv] = [lo, 0]
    else if (lv >= 16) [lo, lv] = [hi, 0]
    const key = lv === 0 ? lo : `${lo}|${hi}|${lv}`
    const known = this.keys.get(key)
    if (known !== undefined) return known
    this.inks.push({ a: lo, b: hi, level: lv })
    this.keys.set(key, this.inks.length - 1)

    return this.inks.length - 1
  }

  private paint(p: Paint): number {
    return typeof p === 'number' ? p : this.ink(p)
  }

  /** The color a pixel mostly shows. */
  color(x: number, y: number): string {
    const ink = this.inks[this.buf[this.at(x, y)] ?? 0]!

    return ink.level < 8 ? ink.a : ink.b
  }

  inkAt(x: number, y: number): number {
    return this.buf[this.at(x, y)] ?? 0
  }

  private at(x: number, y: number): number {
    return Math.max(0, Math.min(this.h - 1, y)) * this.w + Math.max(0, Math.min(this.w - 1, x))
  }

  set(x: number, y: number, p: Paint): void {
    x = Math.round(x)
    y = Math.round(y)
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return
    this.buf[y * this.w + x] = this.paint(p)
  }

  rect(x: number, y: number, w: number, h: number, p: Paint): void {
    const ink = this.paint(p)
    const x0 = Math.max(0, Math.round(x))
    const y0 = Math.max(0, Math.round(y))
    const x1 = Math.min(this.w, Math.round(x + w))
    const y1 = Math.min(this.h, Math.round(y + h))
    for (let yy = y0; yy < y1; yy++) this.buf.fill(ink, yy * this.w + x0, yy * this.w + Math.max(x0, x1))
  }

  /** Fills the pixels whose centres lie inside a polygon (even-odd). */
  poly(points: readonly (readonly [number, number])[], p: Paint): void {
    const ink = this.paint(p)
    let minY = Infinity
    let maxY = -Infinity
    for (const [, y] of points) {
      minY = Math.min(minY, y)
      maxY = Math.max(maxY, y)
    }
    const y0 = Math.max(0, Math.floor(minY))
    const y1 = Math.min(this.h - 1, Math.ceil(maxY))

    for (let y = y0; y <= y1; y++) {
      const yc = y + 0.5
      const xs: number[] = []
      for (let i = 0; i < points.length; i++) {
        const [ax, ay] = points[i]!
        const [bx, by] = points[(i + 1) % points.length]!
        if ((ay <= yc && by > yc) || (by <= yc && ay > yc)) xs.push(ax + ((yc - ay) / (by - ay)) * (bx - ax))
      }
      xs.sort((m, n) => m - n)
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const from = Math.max(0, Math.ceil(xs[i]! - 0.5))
        const to = Math.min(this.w - 1, Math.floor(xs[i + 1]! - 0.5))
        if (to >= from) this.buf.fill(ink, y * this.w + from, y * this.w + to + 1)
      }
    }
  }

  ellipse(cx: number, cy: number, rx: number, ry: number, p: Paint): void {
    const ink = this.paint(p)
    for (let y = Math.max(0, Math.floor(cy - ry)); y <= Math.min(this.h - 1, Math.ceil(cy + ry)); y++) {
      const dy = (y + 0.5 - cy) / ry
      if (Math.abs(dy) > 1) continue
      const half = rx * Math.sqrt(1 - dy * dy)
      const from = Math.max(0, Math.ceil(cx - half - 0.5))
      const to = Math.min(this.w - 1, Math.floor(cx + half - 0.5))
      if (to >= from) this.buf.fill(ink, y * this.w + from, y * this.w + to + 1)
    }
  }

  disc(cx: number, cy: number, r: number, p: Paint): void {
    this.ellipse(cx, cy, r, r, p)
  }

  /** A vertical dithered gradient through the stops, rows y0 to y1 (and columns x0 to x1). */
  gradient(stops: readonly string[], y0 = 0, y1 = this.h, x0 = 0, x1 = this.w): void {
    const span = Math.max(1, y1 - y0 - 1)
    for (let y = y0; y < y1; y++) {
      const t = ((y - y0) / span) * (stops.length - 1)
      const i = Math.min(stops.length - 2, Math.floor(t))
      this.rect(x0, y, x1 - x0, 1, this.ink(stops[i]!, stops[i + 1] ?? stops[i]!, (t - i) * 16))
    }
  }

  /** A soft dithered halo toward a color, strongest at the centre. `keep` can spare pixels by their color. */
  glow(cx: number, cy: number, r: number, color: string, strength = 12, ry = r, keep?: (c: string) => boolean): void {
    for (let y = Math.max(0, Math.floor(cy - ry)); y <= Math.min(this.h - 1, Math.ceil(cy + ry)); y++) {
      for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(this.w - 1, Math.ceil(cx + r)); x++) {
        const d = Math.hypot((x + 0.5 - cx) / r, (y + 0.5 - cy) / ry)
        if (d >= 1) continue
        const level = strength * (1 - d) ** 1.3
        if (level < 2) continue
        const base = this.color(x, y)
        if (keep?.(base)) continue
        const cur = this.inks[this.buf[y * this.w + x]!]!
        if (cur.level > 0 && cur.b === color.toLowerCase() && cur.level >= level) continue
        this.buf[y * this.w + x] = this.ink(base, color, level)
      }
    }
  }

  /** Repaints every pixel of one color with another paint, inside a box. */
  recolor(from: string, to: Paint, x = 0, y = 0, w = this.w, h = this.h): void {
    const src = this.keys.get(from.toLowerCase())
    if (src === undefined) return
    const ink = this.paint(to)
    for (let yy = Math.max(0, y); yy < Math.min(this.h, y + h); yy++) {
      for (let xx = Math.max(0, x); xx < Math.min(this.w, x + w); xx++) {
        if (this.buf[yy * this.w + xx] === src) this.buf[yy * this.w + xx] = ink
      }
    }
  }

  /** A mirror of rows above `waterY` painted below it, darkened toward `tint`, broken into ripples. */
  reflect(waterY: number, tint: string, amount = 0.45, r: () => number = Math.random, x0 = 0, x1 = this.w): void {
    const cache = new Map<number, number>()
    let wobble = 0
    for (let y = waterY; y < this.h; y++) {
      const src = waterY - (y - waterY) - 1
      if (src < 0) break
      if ((y - waterY) % 3 === 0) wobble = Math.round((r() - 0.5) * 2.2 * Math.min(1, (y - waterY) / 10 + 0.2))
      for (let x = x0; x < x1; x++) {
        const from = this.buf[src * this.w + Math.max(0, Math.min(this.w - 1, x + wobble))]!
        let ink = cache.get(from)
        if (ink === undefined) {
          const f = this.inks[from]!
          ink = this.ink(mix(f.a, tint, amount), mix(f.b, tint, amount), f.level)
          cache.set(from, ink)
        }
        this.buf[y * this.w + x] = ink
      }
    }
  }

  /** The canvas shrunk by a whole factor, each dither turned into the solid color it reads as. For thumbnails. */
  shrink(factor: number): Canvas {
    const out = new Canvas('#000000', Math.floor(this.w / factor), Math.floor(this.h / factor))
    const solids = new Map<number, number>()
    for (let y = 0; y < out.h; y++) {
      for (let x = 0; x < out.w; x++) {
        const from = this.buf[(y * factor + (factor >> 1)) * this.w + x * factor + (factor >> 1)]!
        let ink = solids.get(from)
        if (ink === undefined) {
          const f = this.inks[from]!
          ink = out.ink(f.level === 0 ? f.a : mix(f.a, f.b, f.level / 16))
          solids.set(from, ink)
        }
        out.buf[y * out.w + x] = ink
      }
    }

    return out
  }

  /** The solid RGB each pixel shows once its dither is resolved: for writing a PNG. */
  rgb(): Uint8Array {
    const out = new Uint8Array(this.w * this.h * 3)
    const cached = this.inks.map(i => [parts(i.a), parts(i.b), i.level] as const)
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        const [a, b, level] = cached[this.buf[y * this.w + x]!]!
        const c = level > BAYER[(y % 4) * 4 + (x % 4)]! ? b : a
        out.set(c, (y * this.w + x) * 3)
      }
    }

    return out
  }

  /** The canvas as SVG markup: patterns for the dithers, and one path of merged rectangles per ink. */
  toSvg(prefix = 'd'): { defs: string; body: string } {
    const { w, h, buf } = this
    const counts = new Int32Array(this.inks.length)
    for (const i of buf) counts[i]!++
    let bg = 0
    for (let i = 1; i < counts.length; i++) if (counts[i]! > counts[bg]!) bg = i

    // Runs along each row, then merged down while the next row repeats the same run.
    type Box = { x: number; y: number; w: number; h: number; ink: number }
    const boxes: Box[] = []
    let open = new Map<string, Box>()
    for (let y = 0; y < h; y++) {
      const next = new Map<string, Box>()
      let x = 0
      while (x < w) {
        const ink = buf[y * w + x]!
        let end = x + 1
        while (end < w && buf[y * w + end] === ink) end++
        if (ink !== bg) {
          const key = `${x},${end},${ink}`
          const prev = open.get(key)
          if (prev !== undefined) {
            prev.h++
            next.set(key, prev)
          } else {
            const box = { x, y, w: end - x, h: 1, ink }
            boxes.push(box)
            next.set(key, box)
          }
        }
        x = end
      }
      open = next
    }

    const byInk = new Map<number, string[]>()
    const last = new Map<number, [number, number]>()
    for (const b of boxes) {
      const list = byInk.get(b.ink) ?? []
      const [px, py] = last.get(b.ink) ?? [0, 0]
      const move = list.length === 0 ? `M${b.x} ${b.y}` : `m${b.x - px} ${b.y - py}`
      list.push(`${move}h${b.w}v${b.h}h-${b.w}z`)
      byInk.set(b.ink, list)
      last.set(b.ink, [b.x, b.y])
    }

    let defs = ''
    const fills = new Map<number, string>()
    let patterns = 0
    const fillOf = (i: number): string => {
      const known = fills.get(i)
      if (known !== undefined) return known
      const ink = this.inks[i]!
      let fill = ink.a
      if (ink.level > 0) {
        const id = `${prefix}${patterns++}`
        let d = ''
        for (let k = 0; k < 16; k++) if (BAYER[k]! < ink.level) d += `M${k % 4} ${k >> 2}h1v1h-1z`
        defs +=
          `<pattern id="${id}" width="4" height="4" patternUnits="userSpaceOnUse">` +
          `<rect width="4" height="4" fill="${ink.a}"/><path fill="${ink.b}" d="${d}"/></pattern>`
        fill = `url(#${id})`
      }
      fills.set(i, fill)

      return fill
    }

    let body = `<rect width="${w}" height="${h}" fill="${fillOf(bg)}"/>`
    for (const [ink, list] of byInk) body += `<path fill="${fillOf(ink)}" d="${list.join('')}"/>`

    return { defs, body }
  }
}
