// Batch 4: day, night and the four seasons.

import { Canvas, rng } from '../canvas'
import { between, cloud, crown, land, moon, pick, rollLine, stars, streak, trunk } from '../kit'
import type { Painted } from '../scene'

// ---------- 16. Starry Rooftop Night ----------

export function starryRooftopNight(): Painted {
  const r = rng(1616)
  const c = new Canvas('#161a3c')
  c.gradient(['#0e1232', '#1a1c48', '#2c2858', '#4a3a66', '#6a4a62'], 0, 150)
  stars(c, r, 90, 1, 100, ['#e0e4ff', '#a8b0e0', '#ffe2b0'])
  moon(c, 248, 34, 10, '#fff2c8', '#efdca8', '#b89ad0', '#1d1f4c')
  // The city far off: towers in indigo with warm and teal windows.
  for (let x = 0; x < 320; x += 6 + Math.floor(r() * 10)) {
    const w = 8 + Math.floor(r() * 14)
    const top = 96 + Math.floor(r() * 40) - (x > 110 && x < 210 ? 0 : 14)
    c.rect(x, top, w, 150 - top, x % 3 ? '#262a58' : '#2e2e60')
    for (let y = top + 3; y < 148; y += 4) {
      for (let wx = x + 2; wx < x + w - 1; wx += 3) if (r() < 0.22) c.set(wx, y, pick(r, ['#f2b25a', '#f6d08a', '#7ad0d8', '#f2b25a']))
    }
    if (r() < 0.2) c.rect(x + w / 2, top - 6, 1, 6, '#262a58')
  }
  c.glow(160, 150, 200, '#e09a6a', 5, 26)
  // The rooftop in front: a parapet, a water tank, vents, an antenna, a line of fairy lights.
  c.rect(0, 150, 320, 30, '#12142e')
  c.rect(0, 150, 320, 2, '#262850')
  for (let x = 0; x < 320; x += 16) c.rect(x, 152, 1, 6, '#1c1e40')
  c.rect(28, 108, 30, 30, '#1a1c3c')
  c.rect(28, 108, 30, 2, '#2e3060')
  for (const x of [32, 52]) c.rect(x, 138, 3, 12, '#1a1c3c')
  c.poly([[24, 108], [43, 98], [62, 108]], '#1a1c3c')
  c.rect(272, 104, 2, 46, '#1a1c3c')
  c.rect(262, 112, 22, 1, '#1a1c3c')
  c.rect(266, 120, 14, 1, '#1a1c3c')
  c.set(273, 103, '#e8505a')
  c.rect(232, 134, 18, 16, '#1a1c3c')
  c.rect(234, 130, 14, 4, '#22244a')
  for (let i = 0; i <= 50; i++) {
    const t = i / 50
    const x = 58 + (272 - 58) * t
    const y = 116 + (112 - 116) * t + 16 * 4 * t * (1 - t) * 0.5
    c.set(x, y, '#2a2c50')
    if (i % 5 === 2) {
      const col = pick(r, ['#ffd27a', '#f6a6c8', '#a8e8f0'])
      c.glow(x, y + 1, 4, col, 6)
      c.set(x, y + 1, col)
    }
  }

  return { canvas: c, live: shootingStar(), tint: { firefly: '#ffd27a' } }
}

/** Now and then a shooting star crosses the upper sky. */
function shootingStar(): { css: string; body: string } {
  return {
    css: '.lss{opacity:0;animation:lss 14s linear infinite}@keyframes lss{0%,86%{opacity:0;transform:translate(0,0)}88%{opacity:1}96%{opacity:0;transform:translate(-70px,26px)}100%{opacity:0}}',
    body: '<path class="lss" fill="#ffffff" d="M210 18h2v1h-2zM212 17h3v1h-3zM215 16h3v1h-3z" />',
  }
}

// ---------- 17. Clear Summer Sky ----------

/** A towering cumulus: a broad base and a heap of puffs climbing above it. */
function tower(c: Canvas, r: () => number, cx: number, base: number, w: number, h: number): void {
  const tones = { light: '#ffffff', mid: '#eef6fc', shade: '#c4daf0' }
  for (let k = 0; k < 4; k++) {
    const t = k / 3
    cloud(c, r, cx + (r() - 0.5) * w * 0.2, base - h * t, w * (1 - t * 0.55), tones, 0.55)
  }
}

export function clearSummerSky(): Painted {
  const r = rng(1717)
  const c = new Canvas('#6ab4ee')
  c.gradient(['#2e86dc', '#4ea0e8', '#7cbcf2', '#b4dcf8', '#d8eefa'], 0, 140)
  tower(c, r, 46, 116, 96, 70)
  tower(c, r, 280, 110, 104, 80)
  for (const [x, y, w] of [[150, 40, 30], [196, 62, 24], [120, 84, 20]] as const) cloud(c, r, x, y, w, { light: '#ffffff', mid: '#f0f7fd', shade: '#cfe2f4' }, 0.35)
  // Breezy green hills and one tree on the far rise.
  land(c, rollLine(320, 124, [[6, 50, 0.5], [3, 19, 2]]), '#7cc65a', { bottom: 180, lit: '#a8e07a', shade: '#5aa848', rim: 2 })
  land(c, rollLine(320, 146, [[8, 60, 2.5], [3, 23, 1]]), '#5aae46', { bottom: 180, lit: '#8ad062', shade: '#3e8e3a', rim: 2 })
  trunk(c, 228, 112, 126, 3, '#5a4a32', '#7a6440')
  crown(c, r, 228, 108, 9, ['#8ad062', '#4e9a3e', '#2e7432'], 5)
  for (let i = 0; i < 80; i++) c.set(between(r, 0, 320), between(r, 150, 180), pick(r, ['#a8e07a', '#4a9a3e', '#ffffff', '#ffe27a']))

  return { canvas: c, tint: { beam: '#fffbe0' } }
}

// ---------- 18. Spring Tulip Meadow ----------

export function springTulipMeadow(): Painted {
  const r = rng(1818)
  const c = new Canvas('#cfe6f6')
  c.gradient(['#9cc8ee', '#b8d8f4', '#d6eaf8', '#ecf5fb'], 0, 118)
  for (const [x, y, w] of [[60, 34, 34], [240, 26, 40], [170, 52, 24]] as const) cloud(c, r, x, y, w, { light: '#ffffff', mid: '#f4f9fd', shade: '#d6e6f4' }, 0.32)
  land(c, rollLine(320, 104, [[6, 46, 0.4], [3, 15, 1]]), '#a8d48a', { bottom: 180, lit: '#c8e8a6', rim: 1 })
  land(c, rollLine(320, 118, [[5, 40, 2], [2, 13, 0]]), '#8cc470', { bottom: 180, lit: '#aedc88', rim: 1 })
  // A windmill on the far rise.
  const wx = 262
  const wy = 100
  c.poly([[wx - 6, wy + 14], [wx - 4, wy - 10], [wx + 4, wy - 10], [wx + 6, wy + 14]], '#f4ece0')
  c.poly([[wx + 1, wy + 14], [wx + 4, wy - 10], [wx + 6, wy + 14]], '#d8ccbc')
  c.poly([[wx - 6, wy - 10], [wx, wy - 16], [wx + 6, wy - 10]], '#a8504a')
  c.rect(wx - 1, wy + 8, 3, 6, '#7a5a4a')
  for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]] as const) {
    for (let k = 2; k < 18; k++) c.set(wx + dx * k * 0.8, wy - 12 + dy * k * 0.8, '#7a5a4a')
    for (let k = 6; k < 18; k += 2) c.set(wx + dx * k * 0.8 + dx, wy - 12 + dy * k * 0.8 - dy, '#e8dccb')
  }
  // Rows of tulips, small and far to big and near.
  c.gradient(['#7ab85e', '#5a9a46'], 126, 180)
  const colors = [['#e8443a', '#b02a2a'], ['#f6c43a', '#d89a1e'], ['#f27aa8', '#c8507e'], ['#ffffff', '#d8d0e0']] as const
  for (let row = 0; row < 9; row++) {
    const y = 128 + row * row * 0.62 + row * 1.2
    const s = 1 + row * 0.45
    const [petal, shade] = colors[row % 4]!
    for (let x = -4 + (row % 2) * s * 1.6; x < 324; x += s * 3.4) {
      if (row < 4 && x > 120 && x < 200) continue
      c.rect(x, y, Math.max(1, s * 0.3), s * 1.6, '#3e7e36')
      c.rect(x - s * 0.6, y - s * 1.2, s * 1.4, s * 1.2, petal)
      c.rect(x + s * 0.3, y - s * 1.2, Math.max(1, s * 0.5), s * 1.2, shade)
      if (s > 2) c.rect(x - s * 0.6, y - s * 1.6, 1, s * 0.5, petal)
      if (s > 2) c.rect(x + s * 0.7, y - s * 1.6, 1, s * 0.5, shade)
    }
  }

  return { canvas: c, tint: { beam: '#fffbe8' } }
}

// ---------- 19. Summer Sunflower Coast ----------

/** A sunflower: a stem with a leaf, a ring of petals, a dark seed head. */
function sunflower(c: Canvas, x: number, y: number, s: number): void {
  c.rect(x - Math.max(0.5, s * 0.12), y, Math.max(1, s * 0.25), 180 - y, '#4a8a32')
  c.poly([[x, y + s * 2.2], [x + s * 1.4, y + s * 1.7], [x + s * 0.4, y + s * 2.6]], '#5aa83a')
  c.poly([[x, y + s * 3.2], [x - s * 1.3, y + s * 2.8], [x - s * 0.3, y + s * 3.6]], '#4a9a32')
  c.disc(x, y, s, '#f8c42e')
  c.disc(x + s * 0.15, y + s * 0.15, s * 0.82, '#e8a41e')
  c.disc(x, y, s * 0.78, '#f8c42e')
  c.disc(x, y, s * 0.42, '#5a3a1a')
  c.disc(x - s * 0.1, y - s * 0.1, s * 0.2, '#7a5426')
}

export function summerSunflowerCoast(): Painted {
  const r = rng(1919)
  const c = new Canvas('#8ccef4')
  const sea = 100
  c.gradient(['#3a96e6', '#5cb0ee', '#8ccef4', '#bce4f8'], 0, sea)
  for (const [x, y, w] of [[60, 28, 40], [250, 40, 46]] as const) cloud(c, r, x, y, w, { light: '#ffffff', mid: '#f2f9fd', shade: '#cde4f4' }, 0.4)
  // A turquoise sea sparkling to the horizon, a white sail far out.
  c.gradient(['#4ac8d0', '#2aaec4', '#1a90b0'], sea, 130)
  c.rect(0, sea, 320, 1, '#e8fbff')
  for (let i = 0; i < 70; i++) c.rect(between(r, 0, 320), between(r, sea + 2, 130), 1 + Math.floor(r() * 4), 1, pick(r, ['#e8fbff', '#9ae8ec']))
  c.poly([[150, 104], [154, 96], [154, 104]], '#ffffff')
  c.rect(148, 104, 9, 1, '#2a4a5a')
  // The field rising from the shore, gold and green.
  land(c, rollLine(320, 124, [[3, 40, 0], [1.5, 11, 1]]), '#8ab83e', { bottom: 180, lit: '#b8d858', rim: 1 })
  c.gradient(['#7aa83a', '#5a8a2e'], 132, 180)
  for (let row = 0; row < 5; row++) {
    const y = 128 + row * 6
    const s = 1.4 + row * 0.6
    for (let x = (row % 2) * 4; x < 320; x += s * 3.2 + r() * 2) {
      if (row < 3 && x > 110 && x < 210) continue
      c.disc(x, y, s, '#f8c42e')
      c.set(x, y, '#5a3a1a')
    }
  }
  // Tall sunflowers close by, on both sides.
  for (const [x, y, s] of [[18, 112, 11], [50, 128, 9], [76, 142, 8], [10, 150, 8], [298, 108, 12], [268, 124, 9], [244, 140, 8], [312, 150, 8]] as const) sunflower(c, x, y, s)

  return { canvas: c, tint: { beam: '#fff4c8' } }
}

// ---------- 20. Autumn Maple Avenue ----------

export function autumnMapleAvenue(): Painted {
  const r = rng(2020)
  const c = new Canvas('#f6cc98')
  const vx = 160
  const vy = 104
  c.gradient(['#f2b47e', '#f6c690', '#f9d8a8', '#fbe6c0'], 0, 112)
  c.glow(vx, vy, 80, '#fff0c8', 10, 30)
  for (const [x, y, w] of [[120, 50, 40], [176, 40, 30]] as const) streak(c, x, y, w, '#fbe0c0', '#e8a878')
  // The avenue: a path narrowing to the light, the ground carpeted in leaves.
  c.rect(0, vy, 320, 76, '#b86a3a')
  c.poly([[vx - 4, vy], [vx + 4, vy], [250, 180], [70, 180]], '#c89a70')
  for (let i = 0; i < 700; i++) {
    const y = between(r, vy, 180)
    const t = (y - vy) / (180 - vy)
    const x = between(r, 0, 320)
    const onPath = Math.abs(x - vx) < 4 + t * 90
    if (onPath && r() < 0.6) continue
    c.set(x, y, pick(r, ['#c43a2c', '#e07a2c', '#eab445', '#a83226', '#f29a3a']))
    if (t > 0.5) c.set(x + 1, y, pick(r, ['#c43a2c', '#e07a2c', '#eab445']))
  }
  // Rows of maples on both sides, nearer ones taller, their crowns crimson, orange and gold.
  const crowns: readonly (readonly [string, string, string])[] = [
    ['#f29a3a', '#d8602a', '#9a3424'],
    ['#f6c04a', '#e08a2a', '#a85a24'],
    ['#e8584a', '#c03a2c', '#7a2420'],
  ]
  for (let k = 7; k >= 0; k--) {
    const t = k / 7
    const scale = 1 - t * 0.85
    for (const side of [-1, 1]) {
      const x = vx + side * (8 + (1 - t) * 150) * (0.6 + 0.4 * (1 - t))
      const base = vy + (1 - t) * 74
      const h = 12 + scale * 86
      trunk(c, x, base - h * 0.6, base, Math.max(1, scale * 7), '#3a2420', '#5a3a2c')
      const tones = crowns[(k + (side > 0 ? 1 : 0)) % 3]!
      crown(c, r, x - side * scale * 6, base - h * 0.72, 6 + scale * 26, tones, 6)
    }
  }
  c.glow(vx, vy + 4, 20, '#fff4d4', 8, 8)

  return { canvas: c, tint: { beam: '#ffe0a8' } }
}

