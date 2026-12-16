// Batch 2: the snow showcase. Cool blue-violet shadows against warm amber light, snow heavy on every roof and bough.

import { Canvas, mix, rng } from '../canvas'
import { between, crown, land, litWindow, moon, peak, pick, pine, ridgeLine, rollLine, snowCaps, stars } from '../kit'
import type { Painted } from '../scene'

const SNOW = { lit: '#e4ebfb', mid: '#b8c4e6', shade: '#8591c2', deep: '#5d6698' }

/** A snowfield under a height line: lit crests, cooler hollows. */
function snowfield(c: Canvas, ys: readonly number[], tones = SNOW, bottom = 180): void {
  land(c, ys, tones.mid, { bottom, lit: tones.lit, shade: tones.shade, rim: 2 })
}

/** Snow pines in a row, nearer ones larger. */
function snowPines(c: Canvas, r: () => number, xs: readonly number[], base: number, h: number, dark: string, mid: string): void {
  for (const x of xs) pine(c, x + (r() - 0.5) * 4, base + r() * 3, h * (0.8 + r() * 0.4), { dark, mid, snow: '#e8eefc', snowShade: '#a9b5dc', trunk: '#2a2030' })
}

/** Rising chimney smoke: dithered puffs that climb, drift and fade, one animation each. */
function smoke(x: number, y: number, color: string): { css: string; body: string } {
  let body = ''
  for (let i = 0; i < 5; i++) {
    body += `<g class="lsm" style="animation-delay:-${i * 2.4}s"><rect x="${x - 2}" y="${y - 3}" width="4" height="3" fill="${color}"/><rect x="${x - 1}" y="${y - 5}" width="3" height="2" fill="${color}"/></g>`
  }

  return {
    css: '.lsm{opacity:0;animation:lsm 12s linear infinite}@keyframes lsm{0%{opacity:0;transform:translate(0,0)}12%{opacity:.55}100%{opacity:0;transform:translate(14px,-42px)}}',
    body,
  }
}

// ---------- 7. Snowfall Timber Cabin ----------

export function snowfallTimberCabin(): Painted {
  const r = rng(707)
  const c = new Canvas('#151a3a')
  c.gradient(['#0f1430', '#1b2148', '#2c3262', '#454a7c'], 0, 132)
  stars(c, r, 50, 2, 70, ['#c9d0f4', '#9aa3d8'])
  moon(c, 70, 30, 9, '#eef0ff', '#cfd4ee', '#9aa4dc')
  // Far ridges, then layered snowfields.
  land(c, ridgeLine(r, 320, 104, 26, 0.55), '#3a4374', { bottom: 140, lit: '#56609a', rim: 1 })
  snowfield(c, rollLine(320, 118, [[5, 44, 0.4], [2, 15, 2]]), { lit: '#aab5e0', mid: '#7e89c0', shade: '#636da4', deep: '#4c5688' })
  snowPines(c, r, [8, 20, 34, 132, 150, 176, 300, 314], 124, 26, '#1b2646', '#2a3a62')
  snowfield(c, rollLine(320, 140, [[4, 60, 1.2], [2, 19, 0.3]]))
  // The cabin on the right: log walls, a steep roof under deep snow, a stone chimney.
  const cx = 214
  const base = 150
  c.rect(cx, base - 30, 66, 30, '#5a3a2c')
  for (let y = base - 30; y < base; y += 3) {
    c.rect(cx, y + 2, 66, 1, '#3e2820')
    c.rect(cx, y, 66, 1, '#6e4834')
  }
  for (let y = base - 30; y < base; y += 3) {
    c.rect(cx - 2, y, 3, 2, '#7a5038')
    c.rect(cx + 65, y, 3, 2, '#4a3024')
  }
  c.rect(cx + 50, base - 58, 9, 26, '#5d5a6e')
  for (let y = base - 58; y < base - 32; y += 3) c.rect(cx + 50 + ((y / 3) % 2 ? 0 : 4), y, 4, 1, '#43405a')
  c.rect(cx + 49, base - 60, 11, 3, '#e8eefc')
  // Roof: dark eaves with a thick snow blanket and drips.
  c.poly([[cx - 10, base - 28], [cx + 33, base - 62], [cx + 76, base - 28], [cx + 72, base - 25], [cx + 33, base - 56], [cx - 6, base - 25]], '#2a1c1a')
  c.poly([[cx - 12, base - 30], [cx + 33, base - 66], [cx + 78, base - 30], [cx + 74, base - 27], [cx + 33, base - 60], [cx - 8, base - 27]], '#e4ebfb')
  c.poly([[cx + 33, base - 66], [cx + 78, base - 30], [cx + 74, base - 27], [cx + 33, base - 60]], '#b8c4e6')
  for (let x = cx - 8; x < cx + 74; x += 4 + Math.floor(r() * 4)) c.rect(x, base - 27 , 1, 1 + Math.floor(r() * 3), '#c9d3f0')
  // The gable: a round attic window.
  c.poly([[cx + 6, base - 30], [cx + 33, base - 54], [cx + 60, base - 30]], '#4e3226')
  c.disc(cx + 33, base - 39, 4, '#ffc76a')
  c.rect(cx + 33, base - 43, 1, 8, '#4e3226')
  // Warm windows and the door, with light pooling on the snow.
  c.glow(cx + 16, base + 8, 26, '#f2a35a', 10, 9)
  c.glow(cx + 50, base + 8, 22, '#f2a35a', 8, 8)
  litWindow(c, cx + 8, base - 22, 14, 11, '#ffc76a', '#5a3a2c', '#f0a050')
  litWindow(c, cx + 42, base - 22, 12, 11, '#ffc76a', '#5a3a2c', '#f0a050')
  c.rect(cx + 7, base - 23, 16, 1, '#e8eefc')
  c.rect(cx + 41, base - 23, 14, 1, '#e8eefc')
  c.rect(cx + 27, base - 20, 9, 20, '#3a2418')
  c.rect(cx + 28, base - 19, 7, 1, '#7a5038')
  c.set(cx + 33, base - 10, '#e6b05a')
  // Snow piled against the walls, a path to the door, a fence with caps.
  snowfield(c, rollLine(320, 150, [[2, 18, 0.4], [1, 7, 2]]))
  c.poly([[cx + 26, 150], [cx + 36, 150], [cx + 14, 180], [cx - 2, 180]], '#9aa6d6')
  for (let y = 154; y < 180; y += 5) c.rect(cx + 20 - (y - 150) * 0.5 + (y % 10 ? 2 : -2), y, 2, 1, '#7a86bc')
  for (let x = 150; x < 206; x += 9) {
    c.rect(x, 140, 2, 12, '#3e2820')
    c.rect(x - 1, 139, 4, 2, '#e8eefc')
  }
  c.rect(150, 144, 56, 1, '#3e2820')
  // Near pines framing the left, heavy with snow.
  snowPines(c, r, [-4, 22, 48, 86], 176, 62, '#141e3a', '#22305a')
  snowPines(c, r, [306, 324], 178, 54, '#141e3a', '#22305a')
  for (let i = 0; i < 60; i++) c.set(between(r, 0, 320), between(r, 150, 180), pick(r, ['#ffffff', '#cdd6f4']))

  return { canvas: c, live: smoke(cx + 54, base - 62, '#9aa2c8'), tint: { snow: '#ffffff' } }
}

// ---------- 8. Aurora Snow Valley ----------

const AURORA = new Set(['#3fe0a0', '#8a5ae0', '#5af0b8', '#b07ae8'])

/** An aurora curtain: columns rising from a wavy foot, green at the foot fading to violet and then to sky. */
function aurora(c: Canvas, foot: (x: number) => number, height: (x: number) => number, x0: number, x1: number, green: string, violet: string): void {
  for (let x = x0; x < x1; x++) {
    const y0 = Math.round(foot(x))
    const h = Math.max(4, height(x))
    for (let y = Math.max(0, Math.round(y0 - h)); y <= y0; y++) {
      const t = (y0 - y) / h
      const cur = c.inks[c.inkAt(x, y)]!
      if (cur.level > 0 && AURORA.has(cur.b)) continue
      const base = c.color(x, y)
      const color = t < 0.45 ? green : violet
      const rays = 0.72 + 0.28 * Math.sin(x * 0.33 + Math.sin(x * 0.07) * 3)
      const level = (t < 0.1 ? 12 * (t / 0.1) : 12 * (1 - t) ** 1.2) * rays
      if (level >= 2) c.set(x, y, c.ink(base, color, level))
    }
  }
}

export function auroraSnowValley(): Painted {
  const r = rng(808)
  const c = new Canvas('#060b1e')
  c.gradient(['#04081a', '#081430', '#0d2140', '#173052'], 0, 128)
  stars(c, r, 90, 1, 110, ['#d6e2ff', '#93a6d6', '#fefcff'])
  aurora(c, x => 66 + Math.sin(x / 34) * 12 + Math.sin(x / 11) * 3, x => 34 + Math.sin(x / 23 + 1) * 12, 0, 320, '#3fe0a0', '#8a5ae0')
  aurora(c, x => 44 + Math.sin(x / 26 + 2) * 9, x => 24 + Math.sin(x / 17) * 8, 150, 320, '#5af0b8', '#b07ae8')
  // Alpine peaks: big jagged mountains on both sides, smaller ones far off in the middle.
  for (const [x, h, w] of [[150, 30, 70], [196, 36, 80], [122, 26, 60], [236, 44, 90]] as const) {
    peak(c, r, x, 130, h, w, { lit: '#33466a', shade: '#1e2a46', snow: '#c8d9f0', snowShade: '#7f94bc' }, 0.42)
  }
  for (const [x, h, w] of [[34, 92, 150], [-20, 70, 120], [92, 62, 110], [292, 96, 150], [338, 74, 120], [248, 58, 100]] as const) {
    peak(c, r, x, 130, h, w, { lit: '#2c3c5e', shade: '#18223a', snow: '#e6eefb', snowShade: '#93a7cc' }, 0.4)
  }
  // The frozen lake: the sky and aurora mirrored in ice, crossed by pale cracks.
  c.rect(0, 128, 320, 2, '#9fb2d8')
  c.reflect(130, '#0a1830', 0.4, r)
  for (let i = 0; i < 14; i++) {
    let x = between(r, 20, 300)
    let y = between(r, 134, 176)
    for (let k = 0; k < 12; k++) {
      c.set(x, y, '#6f88b4')
      x += r() < 0.5 ? 1 : 2
      y += r() < 0.3 ? 1 : 0
    }
  }
  // Snowbanks and pines on both shores.
  snowfield(c, rollLine(320, 160, [[6, 30, 0]]).map((y, x) => (x > 70 && x < 250 ? 200 : y)), SNOW)
  snowPines(c, r, [4, 18, 34, 52], 166, 48, '#0f1a32', '#1c2c4e')
  snowPines(c, r, [272, 290, 306, 320], 168, 52, '#0f1a32', '#1c2c4e')

  return { canvas: c, live: auroraShimmer(), tint: { snow: '#e8fff4' } }
}

/** Faint rays that brighten and dim slowly over the aurora. */
function auroraShimmer(): { css: string; body: string } {
  let body = ''
  for (let i = 0; i < 9; i++) {
    const x = 20 + i * 34
    body += `<rect class="lau" style="animation-delay:-${(i * 1.7) % 9}s" x="${x}" y="${30 + (i % 3) * 6}" width="${2 + (i % 2)}" height="${30 + (i % 4) * 5}" fill="${i % 3 ? '#5af0b8' : '#a87ae8'}"/>`
  }

  return { css: '.lau{opacity:.05;animation:lau 9s ease-in-out infinite alternate}@keyframes lau{from{opacity:.04}to{opacity:.22}}', body }
}

// ---------- 9. Snowy Lantern Shrine ----------

export function snowyLanternShrine(): Painted {
  const r = rng(909)
  const c = new Canvas('#e3edf8')
  c.gradient(['#cddff2', '#dce8f5', '#e9f1f9', '#f2f6fb'], 0, 120)
  c.disc(70, 26, 9, '#fffaf0')
  c.glow(70, 26, 30, '#fffaf0', 8)
  // Far hills in snow, cedar forest behind the shrine.
  land(c, rollLine(320, 96, [[6, 40, 0.2], [3, 13, 1]]), '#c3d2e6', { bottom: 130, lit: '#d9e4f1', rim: 1 })
  for (let x = 140; x < 320; x += 7) pine(c, x + r() * 4, 112 + r() * 4, 30 + r() * 12, { dark: '#5f7a76', mid: '#7a948e', snow: '#f4f8fc', snowShade: '#c3d1e4' })
  // The shrine hall at the top of the steps: red posts, a snow-covered roof.
  const hx = 214
  const hy = 92
  c.rect(hx, hy, 56, 22, '#6a4a3a')
  c.rect(hx + 4, hy + 4, 48, 16, '#3a2a24')
  for (const x of [hx + 2, hx + 18, hx + 34, hx + 50]) c.rect(x, hy, 4, 22, '#c4432f')
  litWindow(c, hx + 22, hy + 7, 12, 8, '#ffd99a', '#6a4a3a')
  c.poly([[hx - 12, hy + 2], [hx + 28, hy - 22], [hx + 68, hy + 2], [hx + 64, hy + 5], [hx + 28, hy - 16], [hx - 8, hy + 5]], '#2f3640')
  c.poly([[hx - 14, hy], [hx + 28, hy - 26], [hx + 70, hy], [hx + 66, hy + 2], [hx + 28, hy - 20], [hx - 10, hy + 2]], '#f6f9fd')
  c.poly([[hx + 28, hy - 26], [hx + 70, hy], [hx + 66, hy + 2], [hx + 28, hy - 20]], '#d3deee')
  // Stone steps rising to it, each tread under snow, lanterns along both sides.
  for (let i = 0; i < 12; i++) {
    const y = 176 - i * 6
    const half = 34 - i * 1.6
    const x = 236 - i * 0.6
    c.rect(x - half, y - 6, half * 2, 6, '#8e98a8')
    c.rect(x - half, y - 6, half * 2, 2, '#f6f9fd')
    c.rect(x - half, y - 4, half * 2, 1, '#cfdaea')
    if (i % 3 === 1) {
      for (const sx of [x - half - 6, x + half + 6]) {
        const s = 3.6 - i * 0.18
        c.glow(sx, y - s * 4, s * 3.5, '#ffcf8a', 6)
        c.rect(sx - s * 0.4, y - s * 2.6, s * 0.8, s * 2.4, '#9ca6b6')
        c.rect(sx - s * 0.7, y - s * 3.8, s * 1.4, s * 1.2, '#6f7888')
        c.rect(sx - s * 0.3, y - s * 3.6, s * 0.6, s * 0.7, '#ffcf7a')
        c.poly([[sx - s * 1.3, y - s * 3.8], [sx, y - s * 4.8], [sx + s * 1.3, y - s * 3.8]], '#f6f9fd')
      }
    }
  }
  // Snow over everything else.
  land(c, rollLine(320, 132, [[4, 50, 0.3], [2, 17, 2]]).map((y, x) => (x > 196 && x < 276 ? 200 : y)), '#e4ebf5', { lit: '#fbfdff', shade: '#c5d2e6', rim: 2 })
  // Great cedars on the left, boughs bowed with snow.
  for (const [x, h] of [[18, 110], [52, 96], [84, 84], [116, 60], [304, 80], [322, 96]] as const) {
    pine(c, x, 178, h, { dark: '#2f4a44', mid: '#44645a', snow: '#f8fbff', snowShade: '#c9d6ea', trunk: '#4a3a32' })
  }
  // Blue shadows of the trees across the snow.
  for (const [x, w] of [[0, 60], [60, 40], [100, 30]] as const) {
    for (let y = 168; y < 180; y++) for (let xx = x; xx < x + w; xx++) if (c.color(xx, y) === '#e4ebf5') c.set(xx, y, c.ink('#e4ebf5', '#b9c8e0', 8))
  }
  for (let i = 0; i < 40; i++) c.set(between(r, 0, 320), between(r, 130, 180), '#ffffff')

  return { canvas: c, tint: { snow: '#ffffff', beam: '#fffaf0' } }
}

// ---------- 10. Winter Frost Window ----------

export function winterFrostWindow(): Painted {
  const r = rng(1010)
  const c = new Canvas('#141a34')
  // The night outside: a deep blue sky, a snowy town of blurred warm lights.
  c.gradient(['#0f1430', '#1c2350', '#2e3466', '#3e3a68'], 0, 180)
  land(c, ridgeLine(r, 320, 120, 30, 0.6), '#232a52', { bottom: 180 })
  for (let i = 0; i < 46; i++) {
    const x = between(r, 0, 320)
    const y = between(r, 100, 150)
    const s = 2 + r() * 5
    const col = pick(r, ['#f2b25a', '#f08a5a', '#ffd58a', '#7ad0d8', '#e86a7a'])
    c.glow(x, y, s * 2.2, col, 8)
    c.disc(x, y, s * 0.6, mix(col, '#ffffff', 0.25))
  }
  land(c, rollLine(320, 150, [[3, 40, 0.6]]), '#5d6698', { lit: '#7e89c0', rim: 1 })
  // Frost creeping in from the corners of the glass.
  const frost = (x: number, y: number, rad: number) => {
    c.glow(x, y, rad, '#c6d8f4', 9, rad * 0.9)
    for (let k = 0; k < 7; k++) {
      let fx = x
      let fy = y
      const a = Math.atan2(90 - y, 160 - x) + (r() - 0.5) * 1.8
      for (let s = 0; s < rad * (0.45 + r() * 0.35); s++) {
        fx += Math.cos(a)
        fy += Math.sin(a)
        c.set(fx, fy, '#e8f1ff')
        if (s % 4 === 2) {
          c.set(fx + Math.sin(a) * 2, fy - Math.cos(a) * 2, '#d6e4fa')
          c.set(fx - Math.sin(a) * 2, fy + Math.cos(a) * 2, '#d6e4fa')
        }
      }
    }
  }
  // The window frame: four panes in dark wood, a deep sill below.
  const wood = '#3a2620'
  const woodLit = '#5a3a2c'
  frost(26, 22, 50)
  frost(296, 22, 46)
  frost(26, 150, 44)
  frost(296, 150, 48)
  c.rect(0, 0, 320, 12, wood)
  c.rect(0, 0, 16, 180, wood)
  c.rect(304, 0, 16, 180, wood)
  c.rect(154, 0, 12, 160, wood)
  c.rect(0, 82, 320, 8, wood)
  c.rect(0, 11, 320, 1, woodLit)
  c.rect(15, 0, 1, 160, woodLit)
  c.rect(154, 0, 1, 160, woodLit)
  c.rect(0, 82, 320, 1, woodLit)
  // Snow drifted on the outer ledges of each pane.
  for (const [x0, x1, y] of [[16, 154, 82], [166, 304, 82], [16, 154, 160], [166, 304, 160]] as const) {
    for (let x = x0; x < x1; x++) c.rect(x, y - 2 - Math.round(Math.abs(Math.sin(x / 9)) * 2), 1, 2 + Math.round(Math.abs(Math.sin(x / 9)) * 2), x % 7 ? '#e4ebfb' : '#b8c4e6')
  }
  // The sill, a candle and a mug, warm against the cold.
  c.rect(0, 160, 320, 20, '#4a3024')
  c.rect(0, 160, 320, 2, '#6e4834')
  c.rect(0, 166, 320, 1, '#2e1c16')
  c.glow(44, 146, 30, '#f6a85a', 9, 22)
  c.rect(40, 146, 7, 14, '#efe2cc')
  c.rect(46, 146, 1, 14, '#c9b89c')
  c.rect(43, 143, 1, 3, '#2a1c16')
  c.rect(42, 138, 3, 5, '#ffd27a')
  c.set(43, 137, '#fff2c0')
  c.rect(266, 148, 12, 12, '#b85a4a')
  c.rect(266, 148, 12, 2, '#d8786a')
  c.rect(278, 151, 3, 6, '#b85a4a')
  c.rect(279, 152, 1, 4, '#4a3024')
  c.glow(272, 140, 10, '#e9edf8', 6, 8)
  // A sprig of holly by the candle.
  crown(c, r, 64, 156, 5, ['#4f8a4a', '#2f6a3a', '#1f4a2a'], 4)
  c.set(62, 154, '#d83a3a')
  c.set(64, 155, '#d83a3a')
  c.set(66, 153, '#e85a4a')

  return { canvas: c, live: flicker(43, 139), tint: { snow: '#f4f8ff' } }
}

/** The candle flame trembling. */
function flicker(x: number, y: number): { css: string; body: string } {
  return {
    css: '.lfl{animation:lfl 1.8s steps(3) infinite}@keyframes lfl{0%{opacity:.9}50%{opacity:.6}100%{opacity:.95}}',
    body: `<rect class="lfl" x="${x - 1}" y="${y - 2}" width="3" height="2" fill="#ffe9a0"/>`,
  }
}

