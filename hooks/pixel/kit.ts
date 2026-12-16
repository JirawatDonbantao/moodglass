// Pixel-art pieces the scenes share: skies, stars, moons, mountain ranges, hills, clouds, trees, lanterns, water.
// Each draws onto a Canvas in whole logical pixels, lit from the upper left, in a few tones per material.

import { Canvas, mix } from './canvas'

export type R = () => number

export const between = (r: R, lo: number, hi: number) => lo + (hi - lo) * r()
export const pick = <T>(r: R, list: readonly T[]): T => list[Math.floor(r() * list.length)]!

/** A ragged skyline of heights across the width, by midpoint displacement: `rough` is the first jump. */
export function ridgeLine(r: R, w: number, base: number, rough: number, smooth = 0.55): number[] {
  let size = 1
  while (size < w) size *= 2
  const ys = new Array<number>(size + 1).fill(base)
  ys[0] = base + (r() - 0.5) * rough
  ys[size] = base + (r() - 0.5) * rough
  let step = size
  let amp = rough
  while (step > 1) {
    const half = step / 2
    for (let i = half; i < size; i += step) ys[i] = (ys[i - half]! + ys[i + half]!) / 2 + (r() - 0.5) * amp
    amp *= smooth
    step = half
  }

  return ys.slice(0, w + 1).map(v => Math.round(v))
}

/** A gentle rolling line: a sum of slow waves. */
export function rollLine(w: number, base: number, waves: readonly (readonly [number, number, number])[]): number[] {
  const ys: number[] = []
  for (let x = 0; x <= w; x++) ys.push(Math.round(base + waves.reduce((s, [amp, len, phase]) => s + amp * Math.sin(x / len + phase), 0)))

  return ys
}

/** Fills under a height line down to `bottom`. With `lit`, slopes facing the upper left get a lit rim `rim` deep;
 *  with `shade`, slopes facing away get a shaded one. */
export function land(
  c: Canvas,
  ys: readonly number[],
  body: string,
  opts: { bottom?: number; lit?: string; shade?: string; rim?: number; from?: number; to?: number } = {},
): void {
  const bottom = opts.bottom ?? c.h
  const rim = opts.rim ?? 2
  for (let x = Math.max(0, opts.from ?? 0); x < Math.min(c.w, opts.to ?? c.w); x++) {
    const top = ys[x] ?? bottom
    c.rect(x, top, 1, bottom - top, body)
    const slope = (ys[x + 1] ?? top) - (ys[Math.max(0, x - 1)] ?? top)
    if (opts.lit !== undefined && slope < 0) c.rect(x, top, 1, Math.min(rim + (slope < -2 ? 1 : 0), bottom - top), opts.lit)
    else if (opts.shade !== undefined && slope > 0) c.rect(x, top, 1, Math.min(rim + 2, bottom - top), opts.shade)
  }
}

/** Snow on the high parts of a range: every column above `line` is capped, ragged at its lower edge. */
export function snowCaps(c: Canvas, r: R, ys: readonly number[], line: number, snow: string, shade: string): void {
  let depth = 0
  for (let x = 0; x < c.w; x++) {
    const top = ys[x] ?? c.h
    if (top >= line) continue
    depth = Math.max(1, Math.min(line - top + 2, depth + Math.round((r() - 0.5) * 3)))
    const slope = (ys[x + 1] ?? top) - (ys[Math.max(0, x - 1)] ?? top)
    c.rect(x, top, 1, Math.max(1, Math.min(depth, line - top + 3)), slope > 0 ? shade : snow)
  }
}

/** Stars on a night sky: most a pixel, a few with a cross of four, between rows y0 and y1. */
export function stars(c: Canvas, r: R, count: number, y0: number, y1: number, colors: readonly string[], keep?: (x: number, y: number) => boolean): void {
  for (let i = 0; i < count; i++) {
    const x = Math.floor(r() * c.w)
    const y = Math.floor(between(r, y0, y1) * (0.6 + 0.4 * r()) + y0 * 0.4 * r())
    if (keep !== undefined && !keep(x, y)) continue
    const color = pick(r, colors)
    c.set(x, y, color)
    if (r() < 0.07) {
      const dim = mix(color, c.color(x, y - 2), 0.5)
      c.set(x - 1, y, dim)
      c.set(x + 1, y, dim)
      c.set(x, y - 1, dim)
      c.set(x, y + 1, dim)
    }
  }
}

/** A moon with a dithered halo, darker seas on its face, and an optional crescent shadow. */
export function moon(c: Canvas, cx: number, cy: number, rad: number, light: string, sea: string, halo: string, crescent?: string): void {
  c.glow(cx, cy, rad * 2.6, halo, 7)
  c.glow(cx, cy, rad * 1.5, halo, 10)
  c.disc(cx, cy, rad, light)
  c.disc(cx - rad * 0.3, cy - rad * 0.15, rad * 0.28, sea)
  c.disc(cx + rad * 0.25, cy + rad * 0.35, rad * 0.2, sea)
  c.disc(cx + rad * 0.35, cy - rad * 0.35, rad * 0.12, sea)
  if (crescent !== undefined) c.disc(cx + rad * 0.45, cy - rad * 0.2, rad * 0.92, crescent)
}

/** A pixel cumulus: a heap of rounded puffs with a flat base, lit on top and shaded underneath. */
export function cloud(c: Canvas, r: R, cx: number, base: number, w: number, tones: { light: string; mid: string; shade: string }, tall = 0.45): void {
  const puffs: [number, number, number][] = []
  const n = Math.max(3, Math.round(w / 9))
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1)
    const rad = w * (0.13 + 0.17 * Math.sin(Math.PI * t)) * (0.85 + 0.3 * r()) * (tall / 0.45)
    puffs.push([cx - w / 2 + w * t, base - rad * 0.55, rad])
  }
  for (const [x, y, rad] of puffs) c.ellipse(x + 1, y + 2, rad, rad, tones.shade)
  for (const [x, y, rad] of puffs) c.ellipse(x, y + 0.5, rad - 0.5, rad - 1, tones.mid)
  for (const [x, y, rad] of puffs) c.ellipse(x - rad * 0.25, y - rad * 0.2, rad * 0.62, rad * 0.55, tones.light)
}

/** A long flat cloud streak for dusk skies. */
export function streak(c: Canvas, x: number, y: number, w: number, color: string, under?: string): void {
  c.rect(x, y, w, 1, color)
  c.rect(x + 3, y - 1, w - 9, 1, color)
  if (under !== undefined) c.rect(x + 5, y + 1, w - 8, 1, under)
}

/** A pine: stepped tiers, dark on the right, with snow on each tier when given. */
export function pine(c: Canvas, x: number, base: number, h: number, tones: { dark: string; mid: string; snow?: string; snowShade?: string; trunk?: string }): void {
  const tiers = Math.max(2, Math.round(h / 7))
  const width = Math.max(3, Math.round(h * 0.42))
  if (tones.trunk !== undefined) c.rect(x - 1, base - 3, 2, 3, tones.trunk)
  for (let t = 0; t < tiers; t++) {
    const top = base - h + (t * (h - 3)) / tiers
    const bottom = base - 2 - ((tiers - 1 - t) * (h - 3)) / tiers * 0.35
    const half = (width / 2) * ((t + 1.4) / (tiers + 0.4))
    c.poly([[x, top], [x + half + 0.5, bottom], [x - half - 0.5, bottom]], tones.dark)
    c.poly([[x, top], [x - 0.2, bottom], [x - half - 0.5, bottom]], tones.mid)
    if (tones.snow !== undefined) {
      c.poly([[x, top - 0.5], [x + half * 0.3, top + (bottom - top) * 0.3], [x - half * 0.45, top + (bottom - top) * 0.36]], tones.snow)
      c.rect(Math.round(x - half), Math.round(bottom) - 1, Math.round(half * 1.1), 1, tones.snow)
      c.rect(Math.round(x - half * 0.2), Math.round(bottom) - 1, Math.round(half * 0.9), 1, tones.snowShade ?? tones.snow)
    }
  }
}

/** A round broadleaf crown: shadow, body and lit puffs in three tones, with a few loose pixels at its edge. */
export function crown(c: Canvas, r: R, cx: number, cy: number, rad: number, tones: readonly [string, string, string], puffs = 5): void {
  const spots: [number, number, number][] = []
  for (let i = 0; i < puffs; i++) {
    const a = (i / puffs) * Math.PI * 2 + r()
    const d = rad * (0.35 + 0.3 * r())
    spots.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.75, rad * (0.45 + 0.2 * r())])
  }
  spots.push([cx, cy, rad * 0.7])
  for (const [x, y, s] of spots) c.disc(x + 1, y + 1.5, s, tones[2])
  for (const [x, y, s] of spots) c.disc(x, y, s - 0.8, tones[1])
  for (const [x, y, s] of spots) if (y < cy + rad * 0.1) c.disc(x - s * 0.3, y - s * 0.3, s * 0.5, tones[0])
  for (let i = 0; i < puffs * 2; i++) {
    const a = r() * Math.PI * 2
    c.set(cx + Math.cos(a) * (rad + 1), cy + Math.sin(a) * (rad * 0.8 + 1), r() < 0.5 ? tones[1] : tones[2])
  }
}

/** A trunk tapering upward, lit on its left edge. */
export function trunk(c: Canvas, x: number, top: number, base: number, w: number, dark: string, lit: string): void {
  for (let y = top; y < base; y++) {
    const ww = Math.max(1, Math.round(w * (0.6 + (0.4 * (y - top)) / Math.max(1, base - top))))
    c.rect(x - Math.floor(ww / 2), y, ww, 1, dark)
    if (ww > 2) c.set(x - Math.floor(ww / 2), y, lit)
  }
}

/** A paper lantern with ribs, a dark cap and foot, and a warm halo around it. */
export function lantern(c: Canvas, cx: number, cy: number, w: number, h: number, body: string, rib: string, cap: string, halo?: string): void {
  if (halo !== undefined) c.glow(cx, cy, w * 2.6, halo, 10, h * 2)
  c.ellipse(cx, cy, w / 2, h / 2, body)
  for (let y = Math.round(cy - h / 2) + 2; y < cy + h / 2 - 1; y += 2) c.rect(cx - w / 2 + 1, y, w - 2, 1, rib)
  c.rect(cx - w / 4, cy - h / 2 - 1, Math.max(2, w / 2), 1, cap)
  c.rect(cx - w / 4, cy + h / 2, Math.max(2, w / 2), 1, cap)
}

/** A lit window: a warm pane with a cross of bars and a glow spilling out. */
export function litWindow(c: Canvas, x: number, y: number, w: number, h: number, pane: string, bar: string, halo?: string): void {
  if (halo !== undefined) c.glow(x + w / 2, y + h / 2, w * 2.2, halo, 8, h * 1.8)
  c.rect(x, y, w, h, pane)
  if (w >= 4) c.rect(x + Math.floor(w / 2), y, 1, h, bar)
  if (h >= 4) c.rect(x, y + Math.floor(h / 2), w, 1, bar)
}

/** Flat water from row y0 down, banded from `top` to `deep`, with short glints. */
export function water(c: Canvas, r: R, y0: number, top: string, deep: string, glint: string, glints = 40, x0 = 0, x1 = c.w): void {
  c.gradient([top, deep], y0, c.h, x0, x1)
  for (let i = 0; i < glints; i++) {
    const y = Math.floor(between(r, y0 + 1, c.h))
    const len = 2 + Math.floor(r() * (2 + (y - y0) / 8))
    c.rect(Math.floor(between(r, x0, x1)), y, len, 1, glint)
  }
}

/** A mountain peak: a jagged triangle, its left face lit and right face in shadow, snow down to `snow` of its
 *  height with a ragged lower edge. */
export function peak(
  c: Canvas,
  r: R,
  cx: number,
  base: number,
  h: number,
  w: number,
  tones: { lit: string; shade: string; snow?: string; snowShade?: string },
  snow = 0.38,
): void {
  const top = base - h
  let jl = 0
  let jr = 0
  let edge = 0
  for (let y = Math.max(0, Math.floor(top)); y < Math.min(c.h, base); y++) {
    const t = (y - top) / h
    jl = Math.max(-4, Math.min(4, jl + (r() - 0.5) * 2.2))
    jr = Math.max(-4, Math.min(4, jr + (r() - 0.5) * 2.2))
    const x0 = cx - (w / 2) * t + jl * t
    const x1 = cx + (w / 2) * t + jr * t
    const ridge = cx + (r() - 0.5) * 2 + (x1 - x0) * 0.08
    c.rect(x0, y, ridge - x0, 1, tones.lit)
    c.rect(ridge, y, x1 - ridge, 1, tones.shade)
    if (tones.snow !== undefined && t < snow + 0.2) {
      for (let x = Math.ceil(x0); x < x1; x++) {
        const gully = 0.13 * Math.sin(x * 0.9 + cx) + 0.07 * Math.sin(x * 2.3) + edge
        if (t < snow + gully) c.set(x, y, x < ridge ? tones.snow : (tones.snowShade ?? tones.snow))
      }
    }
    edge = Math.max(-0.08, Math.min(0.1, edge + (r() - 0.5) * 0.06))
  }
}
