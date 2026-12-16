// Batch 3: ocean, mountains and forest.

import { Canvas, rng } from '../canvas'
import { between, cloud, crown, land, moon, peak, pick, pine, rollLine, stars, streak, trunk, water } from '../kit'
import type { Painted } from '../scene'

// ---------- 11. Sunset Coastal Lighthouse ----------

export function sunsetCoastalLighthouse(): Painted {
  const r = rng(1111)
  const c = new Canvas('#f2b49a')
  const sea = 112
  c.gradient(['#7a86c8', '#b89ac4', '#ec9fa0', '#f6b88a', '#fbd690'], 0, sea)
  c.glow(186, 104, 90, '#ffe2a8', 8, 40)
  c.disc(186, 104, 13, '#fff0c4')
  c.disc(186, 104, 10, '#fff8dc')
  for (const [x, y, w] of [[20, 30, 60], [64, 40, 44], [200, 26, 70], [120, 58, 50], [236, 64, 56], [10, 76, 40]] as const) streak(c, x, y, w, '#f6c4b0', '#c88aa8')
  // The sea: coral near the sun, cooling to violet, a road of light across it.
  c.gradient(['#f0a68a', '#c88aa0', '#7c78b0', '#5a5c98'], sea, 180)
  c.rect(0, sea, 320, 1, '#fff0c4')
  for (let y = sea + 1; y < 180; y += 2) {
    const half = 6 + (y - sea) * 0.5
    c.rect(186 - half + (r() - 0.5) * 8, y, between(r, half * 0.5, half * 1.6), 1, pick(r, ['#fff0c4', '#ffd890', '#f8c0a0']))
  }
  for (let i = 0; i < 50; i++) c.rect(between(r, 0, 320), between(r, sea + 3, 180), 2 + Math.floor(r() * 5), 1, pick(r, ['#9a88b8', '#e8a898', '#6a6aa8']))
  // The cliff on the right, lit coral on its sea face.
  const cliff = (y: number) => 214 + Math.max(0, (y - 78) * 0.25) + Math.sin(y / 5) * 3
  for (let y = 78; y < 180; y++) {
    const x0 = cliff(y)
    c.rect(x0, y, 320 - x0, 1, '#4e3650')
    c.rect(x0, y, 5 + Math.sin(y / 3) * 2, 1, '#b8706e')
    c.rect(x0 + 6, y, 2, 1, '#6e4a62')
    if (r() < 0.25) c.rect(x0 + 10 + r() * 80, y, 3, 1, '#3e2a42')
  }
  c.rect(210, 74, 110, 5, '#5e7a48')
  c.rect(210, 73, 110, 1, '#8aa860')
  // The lighthouse: banded tower, gallery, glowing lantern room.
  const lx = 268
  for (let y = 24; y < 76; y++) {
    const half = 6 + (y - 24) * 0.1
    const band = Math.floor((y - 24) / 9) % 2 === 0
    c.rect(lx - half, y, half * 2, 1, band ? '#d8463a' : '#f6eee2')
    c.rect(lx + half - 3, y, 3, 1, band ? '#a8322c' : '#d6c8bc')
  }
  c.rect(lx - 9, 21, 18, 3, '#3a2a34')
  c.glow(lx, 14, 30, '#fff2b0', 10, 20)
  c.rect(lx - 5, 10, 10, 11, '#fff2b0')
  c.rect(lx - 5, 10, 1, 11, '#3a2a34')
  c.rect(lx + 4, 10, 1, 11, '#3a2a34')
  c.poly([[lx - 7, 10], [lx, 3], [lx + 7, 10]], '#a8322c')
  c.rect(lx, 1, 1, 3, '#3a2a34')
  c.rect(lx + 14, 62, 22, 12, '#f6eee2')
  c.poly([[lx + 12, 62], [lx + 25, 54], [lx + 38, 62]], '#a8322c')
  c.rect(lx + 22, 66, 5, 4, '#ffd890')
  // Rocks at the cliff foot, the surf breaking white.
  for (let i = 0; i < 9; i++) {
    const x = 196 + i * 12 + r() * 6
    const y = 150 + r() * 20
    c.ellipse(x, y, 7 + r() * 4, 4, '#3e2a42')
    c.rect(x - 4, y - 3, 6, 1, '#8a5a6a')
  }
  for (let i = 0; i < 40; i++) c.rect(between(r, 186, 260), between(r, 140, 178), 2 + Math.floor(r() * 4), 1, pick(r, ['#fff4e8', '#f8dcd0']))
  // A small headland far left.
  land(c, rollLine(320, 106, [[3, 9, 1]]).map((y, x) => (x < 64 ? y : 200)), '#7a5a7e', { bottom: sea, lit: '#c48a92', rim: 1 })

  return { canvas: c, live: surf(), tint: { beam: '#ffe6b8' } }
}

/** Foam rising and falling against the rocks. */
function surf(): { css: string; body: string } {
  let d = ''
  for (const [x, y, w] of [[200, 144, 9], [214, 150, 12], [230, 146, 8], [246, 156, 10], [206, 164, 7], [238, 170, 9]] as const) d += `M${x} ${y}h${w}v1h-${w}zM${x + 2} ${y - 1}h${w - 4}v1h-${w - 4}z`

  return { css: '.lsf{animation:lsf 6s ease-in-out infinite alternate}@keyframes lsf{from{opacity:.15}to{opacity:.85}}', body: `<path class="lsf" fill="#ffffff" d="${d}"/>` }
}

// ---------- 12. Bioluminescent Tide ----------

export function bioluminescentTide(): Painted {
  const r = rng(1212)
  const c = new Canvas('#060a1c')
  c.gradient(['#04071a', '#0a1230', '#101c40', '#14244a'], 0, 120)
  // The Milky Way: a lighter dithered band across the sky, thick with stars.
  for (let x = 0; x < 320; x++) {
    const cy = 20 + x * 0.22
    for (let y = Math.max(0, Math.floor(cy - 16)); y < cy + 16; y++) {
      const d = Math.abs(y - cy) / 16
      const lvl = 8 * (1 - d) * (0.7 + 0.3 * Math.sin(x / 9))
      if (lvl >= 2) c.set(x, y, c.ink(c.color(x, y), '#3a4a7a', lvl))
    }
  }
  stars(c, r, 110, 1, 110, ['#e6ecff', '#9aaad8', '#c8d2f6', '#ffe8c8'])
  stars(c, r, 120, 1, 110, ['#c8d2f6', '#ffffff'], (x, y) => Math.abs(y - (20 + x * 0.22)) < 12)
  // Dark headlands framing the cove.
  land(c, rollLine(320, 98, [[10, 14, 0.4], [4, 6, 1]]).map((y, x) => (x < 70 ? y + x * 0.25 : 200)), '#0a1024', { bottom: 140 })
  land(c, rollLine(320, 92, [[8, 12, 2], [3, 5, 1]]).map((y, x) => (x > 250 ? y + (320 - x) * 0.25 : 200)), '#0a1024', { bottom: 140 })
  // The sea, then glowing breakers curling onto the sand.
  c.gradient(['#0a1630', '#081228', '#060e20'], 118, 150)
  c.rect(0, 118, 320, 1, '#1a2c50')
  const shore = (x: number) => 150 + Math.sin(x / 40) * 6 + Math.sin(x / 13) * 2
  c.gradient(['#1a1a30', '#2a283e', '#3a3450'], 150, 180)
  for (let x = 0; x < 320; x++) c.rect(x, 140, 1, shore(x) - 140, '#081830')
  for (let k = 0; k < 4; k++) {
    const yOff = k * 7
    for (let x = 0; x < 320; x++) {
      const y = shore(x) - 4 - yOff + Math.sin(x / 7 + k) * 1.5
      const bright = 0.5 + 0.5 * Math.sin(x / 11 + k * 2)
      c.glow(x, y, 4, '#22d8e0', 6 * bright, 2)
      if (bright > 0.35) c.set(x, y, k === 0 ? '#9af8f4' : '#3ae8e8')
    }
  }
  for (let x = 0; x < 320; x++) if (r() < 0.6) c.set(x, shore(x), '#7af0ee')
  for (let i = 0; i < 40; i++) c.set(between(r, 0, 320), between(r, 152, 180), pick(r, ['#2adcdc', '#16a8b8']))
  for (const [x, y] of [[40, 168], [282, 164], [150, 174]] as const) {
    c.ellipse(x, y, 9, 4, '#141628')
    c.rect(x - 5, y - 3, 6, 1, '#2a2c44')
  }

  return { canvas: c, live: glowTide(shore), tint: { firefly: '#5af0e8' } }
}

/** The edge of the tide brightening and fading like breathing. */
function glowTide(shore: (x: number) => number): { css: string; body: string } {
  let d = ''
  for (let x = 0; x < 320; x += 3) d += `M${x} ${Math.round(shore(x)) - 2}h3v1h-3z`

  return { css: '.ltd{animation:ltd 7s ease-in-out infinite alternate}@keyframes ltd{from{opacity:.1}to{opacity:.7}}', body: `<path class="ltd" fill="#9af8f4" d="${d}"/>` }
}

// ---------- 13. Alpine Dawn Ridge ----------

export function alpineDawnRidge(): Painted {
  const r = rng(1313)
  const c = new Canvas('#f2c4b4')
  c.gradient(['#8ea4d8', '#b8b0d8', '#f0b8b4', '#f8d2a8', '#fbe4c0'], 0, 130)
  c.glow(70, 120, 110, '#fff0c8', 9, 40)
  c.disc(70, 122, 10, '#fff6dc')
  for (const [x, y, w] of [[150, 22, 60], [210, 34, 44], [30, 40, 50]] as const) streak(c, x, y, w, '#fbd8c8', '#d8a8b8')
  // Peaks catching the first light: rose-gold on their eastern faces, violet in shadow.
  for (const [x, h, w] of [[120, 50, 90], [176, 44, 80], [220, 60, 96]] as const) {
    peak(c, r, x, 130, h, w, { lit: '#d8a0a8', shade: '#8a7ca8', snow: '#fbe6dc', snowShade: '#c4b0cc' }, 0.5)
  }
  for (const [x, h, w] of [[30, 104, 150], [-30, 80, 120], [276, 112, 150], [334, 86, 120]] as const) {
    peak(c, r, x, 140, h, w, { lit: '#c88a8e', shade: '#6a5c8e', snow: '#fff0e6', snowShade: '#b8a4c8' }, 0.42)
  }
  // A sea of cloud filling the valleys, peaks rising out of it.
  c.gradient(['#fbeee8', '#f4dcd8', '#e8ccd4'], 132, 180)
  for (let x = -10; x < 330; x += 16) {
    cloud(c, r, x + r() * 8, 140 + r() * 6, 26 + r() * 14, { light: '#fff8f2', mid: '#f6e4e0', shade: '#dcc0cc' }, 0.35)
  }
  for (let x = 0; x < 320; x += 22) cloud(c, r, x + r() * 10, 166 + r() * 6, 34, { light: '#fffaf6', mid: '#f8eae6', shade: '#e4ccd4' }, 0.3)

  return { canvas: c, tint: { beam: '#ffe4c8' } }
}

// ---------- 14. Firefly Pine Forest ----------

export function fireflyPineForest(): Painted {
  const r = rng(1414)
  const c = new Canvas('#0a1418')
  c.gradient(['#081018', '#0e1c26', '#142a30', '#162e2c'], 0, 180)
  moon(c, 236, 22, 8, '#e8f0e8', '#c4d4cc', '#7a9a98')
  // Layers of pines, far to near, each darker.
  const rows: [number, number, string, string, number][] = [
    [120, 40, '#1a3434', '#20403e', 12],
    [138, 56, '#12282a', '#183632', 16],
    [160, 76, '#0c1c1e', '#122a26', 24],
  ]
  for (const [base, h, dark, mid, step] of rows) {
    for (let x = -10; x < 330; x += step + Math.floor(r() * step * 0.6)) {
      if (base === 160 && x > 90 && x < 230) continue
      pine(c, x, base + r() * 4, h * (0.8 + r() * 0.4), { dark, mid })
    }
    c.rect(0, base, 320, 180 - base, dark)
  }
  // Mossy stones in the clearing.
  for (const [x, y, s] of [[120, 166, 10], [146, 172, 7], [196, 168, 12], [226, 174, 8], [90, 176, 9]] as const) {
    c.ellipse(x, y, s, s * 0.55, '#2a3a36')
    c.ellipse(x - s * 0.2, y - s * 0.25, s * 0.7, s * 0.3, '#3e6a4e')
    c.rect(x - s * 0.5, y - s * 0.45, s * 0.6, 1, '#5a8a60')
  }
  c.rect(0, 178, 320, 2, '#08140e')
  // Fireflies already glowing low over the stones.
  for (let i = 0; i < 22; i++) {
    const x = between(r, 70, 260)
    const y = between(r, 120, 170)
    c.glow(x, y, 4, '#ffd56b', 8)
    c.set(x, y, '#fff2b0')
  }
  // Near trunks framing the view.
  for (const [x, w] of [[8, 10], [30, 6], [296, 12], [276, 6]] as const) {
    c.rect(x, 0, w, 180, '#060e10')
    c.rect(x + w - 2, 0, 1, 180, '#14262a')
  }

  return { canvas: c, tint: { firefly: '#ffd56b' } }
}

// ---------- 15. Emerald Sunbeam Woods ----------

export function emeraldSunbeamWoods(): Painted {
  const r = rng(1515)
  const c = new Canvas('#e6f4d4')
  c.gradient(['#f4f8d8', '#e2f0c8', '#cce6b0'], 0, 140)
  // Far trees in a soft green haze.
  for (let x = 0; x < 320; x += 14) crown(c, r, x + r() * 6, 98 + r() * 10, 16, ['#bcdca0', '#a6cc8c', '#90ba7a'], 5)
  c.rect(0, 108, 320, 32, '#9cc488')
  // The clearing: bright grass, a brook winding through it, flowers.
  land(c, rollLine(320, 126, [[3, 40, 0], [1.5, 11, 2]]), '#86c860', { lit: '#b4e080', rim: 2 })
  c.gradient(['#86c860', '#6aae4e'], 140, 180)
  const brook = (y: number) => 160 + Math.sin(y / 9) * 22 + (y - 130) * 0.6
  for (let y = 130; y < 180; y++) {
    const w = 3 + (y - 130) * 0.32
    c.rect(brook(y) - w / 2, y, w, 1, '#6ac4d8')
    c.rect(brook(y) - w / 2, y, 1, 1, '#4a9a8a')
    if (r() < 0.5) c.rect(brook(y) - w / 4 + r() * w * 0.3, y, 2, 1, '#e8fbff')
  }
  for (let i = 0; i < 70; i++) c.set(between(r, 0, 320), between(r, 132, 180), pick(r, ['#fff6a0', '#ffffff', '#f6a6c8', '#b4e080']))
  // Big trees on both sides, their crowns meeting across the top.
  for (const [x, w] of [[22, 10], [62, 7], [262, 8], [298, 11]] as const) trunk(c, x, 30, 180, w, '#4a3a2a', '#7a6040')
  const leaf: [string, string, string] = ['#9ad06a', '#5aa846', '#2f7a36']
  for (const [x, y, s] of [[10, 10, 30], [56, 4, 26], [96, 0, 22], [130, -8, 18], [30, 46, 22], [78, 34, 18], [190, -6, 18], [228, 2, 24], [270, 8, 28], [312, 14, 30], [292, 48, 20], [246, 36, 16]] as const) crown(c, r, x, y, s, leaf, 7)
  return { canvas: c, tint: { beam: '#fffbe0' } }
}

