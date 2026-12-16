// A small kit for smooth vector illustration: a 1600×900 sheet of SVG with gradients, soft glows and curves.
// Everything is plain shapes and gradients: no filters, pictures or fonts, as a backdrop allows.

import { rng } from '../pixel/canvas'

export const W = 1600
export const H = 900

export const n = (v: number) => Math.round(v * 10) / 10
export type Pt = readonly [number, number]

/** A smooth curve through the points (Catmull-Rom as cubic Béziers). */
export function smooth(points: readonly Pt[], closed = false): string {
  const p = points
  let d = `M${n(p[0]![0])} ${n(p[0]![1])}`
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[Math.max(0, i - 1)]!
    const p1 = p[i]!
    const p2 = p[i + 1]!
    const p3 = p[Math.min(p.length - 1, i + 2)]!
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += `C${n(c1[0])} ${n(c1[1])} ${n(c2[0])} ${n(c2[1])} ${n(p2[0])} ${n(p2[1])}`
  }

  return closed ? `${d}Z` : d
}

export const poly = (points: readonly Pt[]) => `M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}Z`

/** Points along a hanging swag from a to b, sagging by `sag` at the middle. */
export function swag(a: Pt, b: Pt, sag: number, steps = 24): Pt[] {
  const out: Pt[] = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + sag * 4 * t * (1 - t)])
  }

  return out
}

/** A ridge line from left to right: base heights with soft random hills. */
export function ridge(seed: number, y: number, amp: number, step = 80, x0 = -40, x1 = W + 40): Pt[] {
  const r = rng(seed)
  const pts: Pt[] = []
  for (let x = x0; x <= x1; x += step) pts.push([x, y - r() * amp])

  return pts
}

export class Sheet {
  readonly defs: string[] = []
  readonly body: string[] = []
  private readonly glows = new Map<string, string>()

  readonly prefix: string
  /** A light sheet, for a thumbnail: no glows, bulbs or stars, which are too small to see there. */
  readonly lite: boolean

  constructor(prefix: string, lite = false) {
    this.prefix = prefix
    this.lite = lite
  }

  id(name: string): string {
    return `${this.prefix}${name}`
  }

  /** A linear gradient, top to bottom unless given a direction; answers its fill. */
  lin(name: string, stops: readonly [number, string, number?][], dir: [number, number, number, number] = [0, 0, 0, 1]): string {
    const s = stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('')
    this.defs.push(`<linearGradient id="${this.id(name)}" x1="${dir[0]}" y1="${dir[1]}" x2="${dir[2]}" y2="${dir[3]}">${s}</linearGradient>`)

    return `url(#${this.id(name)})`
  }

  /** A soft round glow of a color, fading to nothing at its edge. */
  glow(cx: number, cy: number, r: number, color: string, opacity: number, cls = '', ry = r): void {
    if (this.lite && r < 200) return
    let id = this.glows.get(color)
    if (id === undefined) {
      id = this.id(`g${this.glows.size}`)
      this.glows.set(color, id)
      this.defs.push(
        `<radialGradient id="${id}"><stop offset="0" stop-color="${color}"/><stop offset=".35" stop-color="${color}" stop-opacity=".45"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`,
      )
    }
    this.add(`<ellipse${cls ? ` class="${cls}"` : ''} cx="${n(cx)}" cy="${n(cy)}" rx="${n(r)}" ry="${n(ry)}" fill="url(#${id})" opacity="${opacity}"/>`)
  }

  add(svg: string): void {
    this.body.push(svg)
  }

  path(d: string, fill: string, extra = ''): void {
    this.add(`<path d="${d}" fill="${fill}"${extra ? ` ${extra}` : ''}/>`)
  }

  line(d: string, stroke: string, width: number, extra = ''): void {
    this.add(`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${n(width)}" stroke-linecap="round" stroke-linejoin="round"${extra ? ` ${extra}` : ''}/>`)
  }

  rect(x: number, y: number, w: number, h: number, fill: string, extra = ''): void {
    this.add(`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}"${extra ? ` ${extra}` : ''}/>`)
  }

  circle(cx: number, cy: number, r: number, fill: string, extra = ''): void {
    this.add(`<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${fill}"${extra ? ` ${extra}` : ''}/>`)
  }

  ellipse(cx: number, cy: number, rx: number, ry: number, fill: string, extra = ''): void {
    this.add(`<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${extra ? ` ${extra}` : ''}/>`)
  }

  /** Opens a group; close it with `end`. */
  group(attrs: string): void {
    this.add(`<g ${attrs}>`)
  }

  end(): void {
    this.add('</g>')
  }

  done(): { defs: string; body: string } {
    return { defs: this.defs.join(''), body: this.body.join('') }
  }
}

// ---------- shared pieces ----------

/** Little warm bulbs along a line of points, every `every` points, in three twinkle groups. */
export function bulbs(s: Sheet, pts: readonly Pt[], every: number, colors: readonly string[], seed: number, r = 5): void {
  if (s.lite) return
  const rand = rng(seed)
  for (let i = 0; i < pts.length; i += every) {
    const [x, y] = pts[i]!
    const c = colors[Math.floor(rand() * colors.length)]!
    const cls = `vt${Math.floor(rand() * 3)}`
    // Every other bulb gets a halo: enough to read as glowing, at half the weight.
    if ((i / every) % 2 === 0) s.glow(x, y + 3, r * 4.6, c, 0.55, cls)
    s.circle(x, y + 3, r, c, `class="${cls}"`)
  }
}

/** A swag of evergreen garland: a dark rope, lighter needles over it, then its bulbs. */
export function garland(s: Sheet, pts: readonly Pt[], seed: number, width = 30, lights = true): void {
  if (s.lite) {
    s.line(smooth(pts.filter((_, i) => i % 3 === 0 || i === pts.length - 1)), '#1f4a30', width)
    return
  }
  const d = smooth(pts)
  s.line(d, '#173a26', width)
  s.line(d, '#24563a', width * 0.62, `stroke-dasharray="7 9"`)
  s.line(d, '#3a7a4d', width * 0.3, `stroke-dasharray="3 13" stroke-dashoffset="5"`)
  const r = rng(seed)
  for (let i = 1; i < pts.length - 1; i += 3) {
    if (r() < 0.45) {
      const [x, y] = pts[i]!
      s.circle(x + (r() - 0.5) * width * 0.6, y + (r() - 0.5) * width * 0.4, width * 0.12, '#c8243a')
    }
  }
  if (lights) bulbs(s, pts, 2, ['#ffe1a0', '#ffd27a', '#fff0c8'], seed + 1, width * 0.16)
}

/** A red bow with two loops and two tails. */
export function bow(s: Sheet, x: number, y: number, k = 1): void {
  const red = '#c5283a'
  const dark = '#8e1626'
  s.path(`M${x} ${y}C${x - 34 * k} ${y - 26 * k} ${x - 44 * k} ${y + 14 * k} ${x} ${y}Z`, red)
  s.path(`M${x} ${y}C${x + 34 * k} ${y - 26 * k} ${x + 44 * k} ${y + 14 * k} ${x} ${y}Z`, red)
  s.path(`M${x - 4 * k} ${y + 2 * k}L${x - 20 * k} ${y + 46 * k}L${x - 8 * k} ${y + 40 * k}L${x + 2 * k} ${y + 4 * k}Z`, dark)
  s.path(`M${x + 4 * k} ${y + 2 * k}L${x + 22 * k} ${y + 44 * k}L${x + 10 * k} ${y + 40 * k}L${x - 2 * k} ${y + 4 * k}Z`, dark)
  s.circle(x, y, 8 * k, '#e0394c')
}

/** A snow-laden pine: tiers of dark needles, each with a scalloped snow cap. */
export function snowPine(s: Sheet, x: number, base: number, h: number, w: number, tone: { dark: string; mid: string; snow: string; shade: string }, seed: number): void {
  const r = rng(seed)
  s.rect(x - w * 0.05, base - h * 0.12, w * 0.1, h * 0.12, '#3a2a22')
  const tiers = 5
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1)
    const top = base - h + h * 0.78 * t * 0.92
    const bottom = top + h * 0.34
    const half = w * (0.18 + 0.32 * t)
    s.path(poly([[x, top], [x + half, bottom], [x - half, bottom]]), tone.dark)
    s.path(poly([[x, top], [x - half, bottom], [x - half * 0.2, bottom]]), tone.mid)
    // The snow sits on the upper part of each tier, with a soft scalloped edge.
    const sy = top + (bottom - top) * 0.55
    const sh = half * 0.55
    const cap: Pt[] = [[x, top + 2], [x + sh, sy]]
    for (let k = 1; k < 6; k++) cap.push([x + sh - (2 * sh * k) / 6, sy + (k % 2 ? 6 : -2) + (r() - 0.5) * 3])
    cap.push([x - sh, sy])
    s.path(smooth(cap, true), tone.snow)
    s.path(poly([[x + 2, top + 4], [x + sh, sy], [x + sh * 0.3, sy + 2]]), tone.shade, 'opacity=".7"')
  }
}

/** Random tiny stars across the upper sky, a few of them twinkling. */
export function starfield(s: Sheet, seed: number, count: number, yMax: number, xMin = 0, xMax = W): void {
  if (s.lite) return
  const r = rng(seed)
  for (let i = 0; i < count; i++) {
    const big = r() < 0.12
    const cls = big ? ` class="vt${i % 3}"` : ''
    s.circle(xMin + r() * (xMax - xMin), r() * yMax, big ? 2.6 : 1 + r() * 1.2, '#f4f1ff', `opacity="${n(0.35 + r() * 0.55)}"${cls}`)
  }
}

/** The twinkle each `vt<n>` group takes, the slow rise of chimney smoke, and a lantern's gentle sway. All slow. */
export const LIVE_CSS =
  '.vt0{animation:vtw 3.2s ease-in-out infinite}.vt1{animation:vtw 4.1s ease-in-out -1.3s infinite}.vt2{animation:vtw 2.6s ease-in-out -2s infinite}' +
  '@keyframes vtw{0%,100%{opacity:1}50%{opacity:.45}}' +
  '.vsm{animation:vsm 9s linear infinite}.vsm2{animation:vsm 9s linear -4.5s infinite}' +
  '@keyframes vsm{0%{transform:translate(0,0);opacity:0}15%{opacity:.5}100%{transform:translate(26px,-150px);opacity:0}}' +
  '.vsw{animation:vsw 6s ease-in-out infinite}.vsw2{animation:vsw 7.2s ease-in-out -2.4s infinite}' +
  '@keyframes vsw{0%,100%{transform:translate(0,0)}50%{transform:translate(5px,0)}}' +
  '.vgl{animation:vgl 5s ease-in-out infinite}@keyframes vgl{0%,100%{opacity:.75}50%{opacity:1}}'
