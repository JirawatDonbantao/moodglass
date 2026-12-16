// The Painted style: a pixel scene repainted as soft gouache. Every ink of the 320 by 180 canvas becomes one smooth
// shape (its pixels traced with marching squares, the staircase rounded off and written as curves), the shapes laid
// largest first so the small details sit on top, then a brush filter wobbles their edges and a paper grain lies over
// all. The picture keeps the pixel scene's layout and colors: it is the same place, drawn with a brush.

import type { Canvas } from '../pixel/canvas'

type Pt = [number, number]

function rgbOf(hex: string): [number, number, number] {
  return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number]
}

const hexOf = (c: readonly number[]): string => '#' + c.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')

/** The color an ink reads as from a distance: a dither is its two colors mixed by its level. */
function inkColor(ink: { a: string; b: string; level: number }): [number, number, number] {
  const a = rgbOf(ink.a)
  const b = rgbOf(ink.b)
  const t = ink.level / 16

  return [0, 1, 2].map(i => a[i]! + (b[i]! - a[i]!) * t) as [number, number, number]
}

/** Labels each pixel with a color group: inks whose colors read within `near` of each other are one paint. */
function groups(c: Canvas, near: number): { label: Int32Array; colors: [number, number, number][] } {
  const colors: [number, number, number][] = []
  const map = c.inks.map(ink => {
    const col = inkColor(ink)
    for (let g = 0; g < colors.length; g++) {
      const k = colors[g]!
      if (Math.hypot(k[0] - col[0], k[1] - col[1], k[2] - col[2]) < near) return g
    }
    colors.push(col)

    return colors.length - 1
  })
  const label = new Int32Array(c.w * c.h)
  for (let i = 0; i < label.length; i++) label[i] = map[c.buf[i]!]!

  return { label, colors }
}

/** Which sides of a cut-out lie on the frame of the canvas. */
type Edges = { l: boolean; r: boolean; t: boolean; b: boolean }

/**
 * The outlines of a mask (a cut-out of the canvas whose top left is at ox, oy), traced with marching squares through
 * the pixel centres. Where the cut-out meets the canvas frame it is padded with copies of its edge, so a shape that
 * meets the frame runs past it; elsewhere it is padded with empty. The outlines come back as closed loops.
 */
// Working buffers shared by every trace, grown as needed: a paint is traced in a box of the canvas, and a fresh
// buffer for each of a few hundred paints costs more than the tracing. Each trace leaves them clean.
let room = 0
let m = new Uint8Array(0)
let rows = new Uint8Array(0)
let first = new Int32Array(0)
let second = new Int32Array(0)
let seen = new Uint8Array(0)

function trace(mask: Uint8Array, w: number, h: number, ox: number, oy: number, edges: Edges): Pt[][] {
  const P = 3
  const W = w + 2 * P + 2
  const H = h + 2 * P + 2
  if (W * H > room) {
    room = W * H
    m = new Uint8Array(room)
    rows = new Uint8Array(room)
    first = new Int32Array(room * 2).fill(-1)
    second = new Int32Array(room * 2).fill(-1)
    seen = new Uint8Array(room * 2)
  }
  m.fill(0, 0, W * H)
  rows.fill(0, 0, H)
  for (let y = 1; y < H - 1; y++) {
    let sy = y - 1 - P
    if (sy < 0) sy = edges.t ? 0 : -1
    else if (sy >= h) sy = edges.b ? h - 1 : -1
    if (sy < 0) continue
    for (let x = 1; x < W - 1; x++) {
      let sx = x - 1 - P
      if (sx < 0) sx = edges.l ? 0 : -1
      else if (sx >= w) sx = edges.r ? w - 1 : -1
      if (sx >= 0 && mask[sy * w + sx]) {
        m[y * W + x] = 1
        rows[y] = 1
      }
    }
  }
  // Edge midpoints are keyed by number: horizontal ones even, vertical ones odd. Each midpoint lies on the sides of
  // two cells, so it has two links at most: kept in two typed arrays, with the keys in the order first linked.
  const hk = (x: number, y: number) => (y * W + x) * 2
  const vk = (x: number, y: number) => (y * W + x) * 2 + 1
  const keys: number[] = []
  const add = (a: number, b: number) => {
    if (first[a] === -1) {
      first[a] = b
      keys.push(a)
    } else second[a] = b
  }
  const link = (a: number, b: number) => {
    add(a, b)
    add(b, a)
  }
  for (let y = 0; y < H - 1; y++) {
    // A row of cells with nothing on either side of it has no outline.
    if (!rows[y] && !rows[y + 1]) continue
    for (let x = 0; x < W - 1; x++) {
      const tl = m[y * W + x]!
      const tr = m[y * W + x + 1]!
      const br = m[(y + 1) * W + x + 1]!
      const bl = m[(y + 1) * W + x]!
      const code = tl * 8 + tr * 4 + br * 2 + bl
      if (code === 0 || code === 15) continue
      const T = hk(x, y)
      const R = vk(x + 1, y)
      const B = hk(x, y + 1)
      const L = vk(x, y)
      switch (code) {
        case 1: case 14: link(L, B); break
        case 2: case 13: link(B, R); break
        case 3: case 12: link(L, R); break
        case 4: case 11: link(T, R); break
        case 6: case 9: link(T, B); break
        case 7: case 8: link(L, T); break
        case 5: link(L, T); link(B, R); break
        case 10: link(T, R); link(L, B); break
      }
    }
  }
  const pos = (k: number): Pt => {
    const cell = k >> 1
    const x = cell % W
    const y = (cell - x) / W
    // Grid point (x, y) is the centre of canvas pixel (x - 1 - P, y - 1 - P).
    const cx = ox + x - 1 - P + 0.5
    const cy = oy + y - 1 - P + 0.5

    return k & 1 ? [cx, cy + 0.5] : [cx + 0.5, cy]
  }
  const loops: Pt[][] = []
  for (const start of keys) {
    if (seen[start]) continue
    const loop: Pt[] = []
    let prev = -1
    let cur = start
    while (!seen[cur]) {
      seen[cur] = 1
      loop.push(pos(cur))
      const a = first[cur]!
      const b = second[cur]!
      const next = a !== -1 && a !== prev && !seen[a] ? a : b !== -1 && b !== prev && !seen[b] ? b : -1
      if (next === -1) break
      prev = cur
      cur = next
    }
    if (loop.length >= 3) loops.push(loop)
  }
  for (const k of keys) {
    first[k] = second[k] = -1
    seen[k] = 0
  }

  return loops
}

/** Corner cutting: each pass rounds every corner of a closed loop. */
function chaikin(pts: Pt[], passes: number): Pt[] {
  let p = pts
  for (let n = 0; n < passes; n++) {
    const out: Pt[] = []
    for (let i = 0; i < p.length; i++) {
      const a = p[i]!
      const b = p[(i + 1) % p.length]!
      out.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75])
    }
    p = out
  }

  return p
}

/** Drops the points that lie within `eps` of the line through their neighbours (Ramer-Douglas-Peucker, closed). */
function simplify(pts: Pt[], eps: number): Pt[] {
  if (pts.length < 8) return pts
  const keep = new Uint8Array(pts.length)
  const half = pts.length >> 1
  keep[0] = keep[half] = 1
  // Spans to look at, as pairs of indices on a flat stack.
  const stack = [0, half, half, pts.length]
  while (stack.length > 0) {
    const j = stack.pop()!
    const i = stack.pop()!
    const a = pts[i]!
    const b = pts[j % pts.length]!
    const dx = b[0] - a[0]
    const dy = b[1] - a[1]
    const len = Math.hypot(dx, dy) || 1
    let far = -1
    let best = eps
    for (let k = i + 1; k < j; k++) {
      const p = pts[k]!
      const d = Math.abs(dx * (a[1] - p[1]) - dy * (a[0] - p[0])) / len
      if (d > best) {
        best = d
        far = k
      }
    }
    if (far >= 0) {
      keep[far] = 1
      stack.push(i, far, far, j)
    }
  }
  const out: Pt[] = []
  for (let i = 0; i < pts.length; i++) if (keep[i]) out.push(pts[i]!)

  return out
}

const n1 = (v: number) => String(Math.round(v * 2))

/** A closed loop as smooth curves: through the midpoints of its sides, each point a control. */
function curve(p: Pt[]): string {
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  const m0 = mid(p[p.length - 1]!, p[0]!)
  let d = `M${n1(m0[0])} ${n1(m0[1])}`
  for (let i = 0; i < p.length; i++) {
    const c = p[i]!
    const m = mid(c, p[(i + 1) % p.length]!)
    d += `Q${n1(c[0])} ${n1(c[1])} ${n1(m[0])} ${n1(m[1])}`
  }

  return d + 'Z'
}

/** Grows a mask by one pixel in each direction, so neighbouring shapes overlap instead of leaving slits. */
function grow(mask: Uint8Array, w: number, h: number): Uint8Array {
  const out = new Uint8Array(mask)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (mask[y * w + x]) continue
      if ((x > 0 && mask[y * w + x - 1]) || (x < w - 1 && mask[y * w + x + 1]) || (y > 0 && mask[(y - 1) * w + x]) || (y < h - 1 && mask[(y + 1) * w + x])) out[y * w + x] = 1
    }
  }

  return out
}

export type BrushOptions = {
  /** How far apart, in RGB, two inks may read and still be one paint. */
  near?: number
  /** Shapes smaller than this many pixels are dropped as noise. */
  speck?: number
  /** How far the brush filter wobbles an edge, in canvas pixels. */
  wobble?: number
  /** How strong the paper grain is, 0 to 1. */
  grain?: number
  /** The most characters the shapes may take; coarser settings are tried until they fit. */
  budget?: number
  /** The rung of the ladder to start on, for a picture known to need a coarse one (a small thumbnail). */
  from?: number
}

/** The paints traced as smooth shapes, largest first, on a half-pixel grid. */
function shapes(c: Canvas, near: number, speck: number, eps: number) {
  const { w, h } = c
  const { label, colors } = groups(c, near)
  const area = new Int32Array(colors.length)
  for (const l of label) area[l]!++
  const order = [...colors.keys()].filter(g => area[g]! > 0).sort((a, b) => area[b]! - area[a]!)
  // The largest paint is the ground everything else lies on.
  let body = `<rect x="-4" y="-4" width="${w + 8}" height="${h + 8}" fill="${hexOf(colors[order[0]!]!)}"/><g transform="scale(.5)">`
  // Each paint's bounding box, so it is traced in its own corner of the canvas only.
  const box = order.map(() => [w, h, -1, -1])
  const slot = new Int32Array(colors.length).fill(-1)
  order.forEach((g, i) => (slot[g] = i))
  // Every pixel's index, sorted by paint, so a paint's mask is filled from its own pixels alone.
  const start = new Int32Array(order.length + 1)
  for (let i = 0; i < label.length; i++) start[slot[label[i]!]! + 1]!++
  for (let i = 0; i < order.length; i++) start[i + 1]! += start[i]!
  const fill = start.slice(0, order.length)
  const pixels = new Int32Array(label.length)
  for (let i = 0; i < label.length; i++) pixels[fill[slot[label[i]!]!]!++] = i
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const b = box[slot[label[y * w + x]!]!]!
      if (x < b[0]!) b[0] = x
      if (y < b[1]!) b[1] = y
      if (x > b[2]!) b[2] = x
      if (y > b[3]!) b[3] = y
    }
  }
  for (const g of order.slice(1)) {
    if (area[g]! < speck) continue
    const [bx0, by0, bx1, by1] = box[slot[g]!]!
    // One pixel more on each side, for the growth.
    const x0 = Math.max(0, bx0! - 1)
    const y0 = Math.max(0, by0! - 1)
    const sw = Math.min(w - 1, bx1! + 1) - x0 + 1
    const sh = Math.min(h - 1, by1! + 1) - y0 + 1
    const mask = new Uint8Array(sw * sh)
    for (let n = start[slot[g]!]!; n < start[slot[g]! + 1]!; n++) {
      const i = pixels[n]!
      const x = i % w
      mask[((i - x) / w - y0) * sw + x - x0] = 1
    }
    const edges = { l: x0 === 0, t: y0 === 0, r: x0 + sw === w, b: y0 + sh === h }
    let d = ''
    for (const loop of trace(grow(mask, sw, sh), sw, sh, x0, y0, edges)) {
      const smooth = simplify(chaikin(loop, 2), eps)
      if (smooth.length >= 3) d += curve(smooth)
    }
    if (d !== '') body += `<path fill="${hexOf(colors[g]!)}" fill-rule="evenodd" d="${d}"/>`
  }

  return { body: body + '</g>', colors, area, order }
}

/** The canvas repainted as smooth shapes, with the brush filter in `defs`. Coarser settings are tried in turn
 *  until the picture fits its budget of characters. */
export function brushSvg(c: Canvas, prefix: string, opts: BrushOptions = {}): { defs: string; body: string; average: string } {
  const wobble = opts.wobble ?? 1.6
  const grain = opts.grain ?? 0.09
  const budget = opts.budget ?? 90_000
  const { w, h } = c
  const ladder: [number, number, number][] = [[opts.near ?? 7, opts.speck ?? 2, 0.42], [9, 3, 0.6], [12, 4, 0.8], [16, 6, 1], [22, 8, 1.3]]
  // Each rung costs a whole tracing, so rungs that cannot fit are skipped: a picture half as big again as its budget
  // has never fitted before the fourth, where the coarser paints and curves halve it.
  let rung = Math.min(opts.from ?? 0, ladder.length - 1)
  let made = shapes(c, ...ladder[rung]!)
  if (rung === 0 && made.body.length > budget * 1.4) made = shapes(c, ...ladder[(rung = 3)]!)
  while (made.body.length > budget && rung < ladder.length - 1) made = shapes(c, ...ladder[++rung]!)
  const { body, colors, area, order } = made

  const avg = [0, 0, 0]
  for (const g of order) for (let i = 0; i < 3; i++) avg[i]! += colors[g]![i]! * area[g]!
  const average = hexOf(avg.map(v => v / (w * h)))

  // One filter does the painting: wobble the edges, soften them, streak the paint with brush strokes, bloom the lights.
  const defs =
    `<filter id="${prefix}b" x="-3%" y="-3%" width="106%" height="106%" color-interpolation-filters="sRGB">` +
    `<feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="7" result="n"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="n" scale="${wobble}" xChannelSelector="R" yChannelSelector="G" result="w"/>` +
    `<feGaussianBlur in="w" stdDeviation=".18" result="s"/>` +
    `<feTurbulence type="fractalNoise" baseFrequency=".006 .07" numOctaves="3" seed="11"/>` +
    `<feColorMatrix values=".33 .33 .33 0 0 .33 .33 .33 0 0 .33 .33 .33 0 0 0 0 0 0 .5" result="t"/>` +
    `<feComposite in="s" in2="t" operator="arithmetic" k2="1" k3="${grain * 2}" k4="-${grain}" result="p"/>` +
    `<feGaussianBlur in="p" stdDeviation="2.4"/><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 .16 0" result="g"/>` +
    `<feBlend in="g" in2="p" mode="screen"/></filter>`
  const out = `<g filter="url(#${prefix}b)">${body}</g>`

  return { defs, body: out, average }
}
