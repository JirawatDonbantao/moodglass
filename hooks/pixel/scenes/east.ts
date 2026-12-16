// Batch 1: Japanese and Chinese scenes. Each keeps its subjects to the sides and leaves the middle quiet for words.

import { Canvas, mix, rng } from '../canvas'
import { between, crown, lantern, land, litWindow, moon, pick, ridgeLine, rollLine, stars, trunk, water } from '../kit'
import type { Painted } from '../scene'

// ---------- shared pieces ----------

/** A torii: two pillars, a tie beam, and the upswept top beam over a black one. */
function torii(c: Canvas, x: number, base: number, w: number, h: number, red: string, shade: string, black: string): void {
  const pillar = Math.max(3, Math.round(w / 11))
  const inset = Math.round(w * 0.18)
  for (const px of [x + inset, x + w - inset - pillar]) {
    c.rect(px, base - h + 6, pillar, h - 6, red)
    c.rect(px + pillar - 1, base - h + 6, 1, h - 6, shade)
    c.rect(px - 1, base - 3, pillar + 2, 3, black)
  }
  c.rect(x + inset - 3, base - h + 14, w - 2 * inset + 6, 3, red)
  c.rect(x + inset - 3, base - h + 16, w - 2 * inset + 6, 1, shade)
  c.rect(x + w / 2 - 2, base - h + 6, 4, 8, red)
  // The top beam curves up at both ends.
  c.poly([[x - 4, base - h - 3], [x + w / 2, base - h + 1], [x + w + 4, base - h - 3], [x + w + 2, base - h + 3], [x + w / 2, base - h + 5], [x - 2, base - h + 3]], black)
  c.poly([[x - 1, base - h + 3], [x + w / 2, base - h + 6], [x + w + 1, base - h + 3], [x + w - 1, base - h + 7], [x + w / 2, base - h + 9], [x + 1, base - h + 7]], red)
  c.rect(x + 2, base - h + 8, w - 4, 1, shade)
}

/** A stone lantern (toro): base, post, fire box with a lit window, wide hat and knob. */
function toro(c: Canvas, x: number, base: number, s: number, stone: string, dark: string, fire: string, halo: string): void {
  c.glow(x, base - s * 3.3, s * 4, halo, 10)
  c.rect(x - s, base - s * 0.6, s * 2, s * 0.6, stone)
  c.rect(x - s * 0.35, base - s * 2.4, s * 0.7, s * 1.8, stone)
  c.rect(x - s * 0.8, base - s * 2.8, s * 1.6, s * 0.4, stone)
  c.rect(x - s * 0.6, base - s * 3.8, s * 1.2, s, dark)
  c.rect(x - s * 0.3, base - s * 3.6, s * 0.6, s * 0.6, fire)
  c.poly([[x - s * 1.3, base - s * 3.8], [x, base - s * 4.7], [x + s * 1.3, base - s * 3.8]], stone)
  c.rect(x - s * 1.3, base - s * 3.85, s * 2.6, 1, dark)
  c.rect(x - 1, base - s * 5.1, 2, s * 0.5, stone)
}

/** A curved tiled roof with upturned eaves, from x0 to x1, its ridge at `top` and eaves at `eave`. */
function upturnedRoof(c: Canvas, x0: number, x1: number, top: number, eave: number, tile: string, edge: string, lift = 4): void {
  const pts: [number, number][] = [[x0 - 4, eave - lift]]
  for (let i = 0; i <= 10; i++) {
    const t = i / 10
    pts.push([x0 + 2 + (x1 - x0 - 4) * t, eave - 1 + Math.sin(Math.PI * t) * 1.5])
  }
  pts.push([x1 + 4, eave - lift], [x1 - (x1 - x0) * 0.2, top], [x0 + (x1 - x0) * 0.2, top])
  c.poly(pts, tile)
  for (let x = x0; x < x1; x += 3) c.rect(x, top + 2, 1, eave - top - 3, mix(tile, edge, 0.35))
  c.rect(x0 + (x1 - x0) * 0.2 - 1, top - 1, (x1 - x0) * 0.6 + 2, 2, edge)
  c.poly([[x0 - 4, eave - lift], [x0 + 3, eave], [x0 + 3, eave + 1], [x0 - 5, eave - lift + 1]], edge)
  c.poly([[x1 + 4, eave - lift], [x1 - 3, eave], [x1 - 3, eave + 1], [x1 + 5, eave - lift + 1]], edge)
  c.rect(x0 + 2, eave, x1 - x0 - 4, 1, edge)
}

/** A sakura crown: deep rose shadow, pink body, pale blossom tops, a few petals loose at the edge. */
function blossom(c: Canvas, r: () => number, cx: number, cy: number, rad: number, tones: readonly [string, string, string], puffs = 6): void {
  crown(c, r, cx, cy, rad, tones, puffs)
  for (let i = 0; i < rad * 1.2; i++) {
    const a = r() * Math.PI * 2
    const d = rad * (0.2 + r() * 0.7)
    c.set(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.7, tones[0])
  }
}

/** A branch as a stepped line of pixels, thinning toward its tip. */
function branch(c: Canvas, x0: number, y0: number, x1: number, y1: number, w0: number, color: string): void {
  const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0))
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const w = Math.max(1, Math.round(w0 * (1 - t * 0.75)))
    c.rect(x0 + (x1 - x0) * t - w / 2, y0 + (y1 - y0) * t - w / 2, w, w, color)
  }
}

// ---------- 1. Sakura Shrine Dusk ----------

export function sakuraShrineDusk(): Painted {
  const r = rng(101)
  const c = new Canvas('#1a1836')
  c.gradient(['#1a1836', '#2f2551', '#5a3466', '#a2507a', '#e0827f', '#f2ad8c'], 0, 128)
  stars(c, r, 50, 2, 50, ['#cfc6f2', '#f4e9ff', '#9d93cf'])
  // Far hills and a temple roof between them.
  land(c, rollLine(320, 112, [[5, 40, 1], [3, 17, 2]]), '#4a2d58', { bottom: 130 })
  land(c, rollLine(320, 120, [[4, 30, 0.5], [2, 11, 3]]), '#33224a', { bottom: 134, lit: '#5b3a63', rim: 1 })
  upturnedRoof(c, 186, 214, 108, 114, '#231a36', '#3a2c52', 3)
  c.rect(190, 114, 20, 6, '#2a1f3e')
  litWindow(c, 197, 115, 6, 4, '#f6b36e', '#2a1f3e', '#e98a63')
  // Ground: a mossy dusk floor with a stone path toward the torii.
  c.gradient(['#2e2440', '#221b33', '#1a1528'], 128, 180)
  c.poly([[238, 180], [292, 180], [270, 136], [256, 136]], '#3b3050')
  for (let y = 140; y < 180; y += 6) {
    const half = 7 + (y - 136) * 0.6
    c.rect(263 - half, y, half * 2, 1, '#2a2240')
  }
  // Torii and lanterns.
  c.glow(263, 110, 70, '#e7876d', 6, 34)
  torii(c, 234, 138, 58, 52, '#d0432f', '#8f2a26', '#1e1520')
  toro(c, 220, 150, 4, '#6c6280', '#3b3350', '#ffcf7a', '#f19a5f')
  toro(c, 306, 152, 4, '#6c6280', '#3b3350', '#ffcf7a', '#f19a5f')
  toro(c, 92, 154, 5, '#5f5674', '#352e48', '#ffcf7a', '#f19a5f')
  // Sakura: a big tree on the left, boughs reaching in from the top right.
  const pink: [string, string, string] = ['#fbc8da', '#e58fb0', '#9c4d76']
  trunk(c, 26, 40, 160, 9, '#2a1b2a', '#4b3141')
  branch(c, 26, 70, 70, 38, 5, '#2a1b2a')
  branch(c, 24, 58, 2, 30, 4, '#2a1b2a')
  branch(c, 30, 95, 62, 80, 3, '#2a1b2a')
  for (const [x, y, s] of [[10, 18, 22], [48, 10, 20], [84, 24, 17], [30, 42, 18], [66, 48, 15], [4, 60, 14], [108, 12, 12], [56, 78, 10], [92, 52, 11], [26, 0, 16], [74, 0, 14]] as const) blossom(c, r, x, y, s, pink, 9)
  branch(c, 330, 26, 262, 20, 5, '#2a1b2a')
  branch(c, 300, 22, 286, 48, 3, '#2a1b2a')
  for (const [x, y, s] of [[312, 8, 18], [280, 6, 15], [294, 36, 13], [252, 8, 11], [320, 46, 11], [266, 26, 9]] as const) blossom(c, r, x, y, s, pink, 9)
  // Petals already on the ground.
  for (let i = 0; i < 90; i++) {
    const x = r() < 0.6 ? between(r, 0, 130) : between(r, 200, 320)
    c.set(x, between(r, 140, 180), pick(r, ['#e58fb0', '#fbc8da', '#b8628a']))
  }

  return { canvas: c, tint: { beam: '#ffc9a8', firefly: '#ffc27a' } }
}

// ---------- 2. Kyoto Rain Alley ----------

export function kyotoRainAlley(): Painted {
  const r = rng(202)
  const c = new Canvas('#10142a')
  const vx = 160
  const vy = 100
  // A strip of rainy night sky between the roofs.
  c.gradient(['#0d1226', '#1b2340', '#2c3555'], 0, 100)
  // The far end: a warm lit doorway where the alley turns.
  c.rect(146, 82, 28, 24, '#1a1626')
  litWindow(c, 152, 88, 16, 14, '#f5c07a', '#4a2c22', '#e9935a')
  c.glow(vx, 96, 40, '#e9935a', 7, 18)

  const sides = [
    { edge: 0, sign: 1 },
    { edge: 320, sign: -1 },
  ]
  for (const { edge, sign } of sides) {
    const inner = vx - sign * 14
    const at = (t: number) => edge + (inner - edge) * t
    const top = (t: number) => -6 + (82 - -6) * t
    const foot = (t: number) => 176 + (108 - 176) * t
    // Wall of the machiya row.
    c.poly([[edge, top(0)], [inner, top(1)], [inner, foot(1)], [edge, foot(0)]], '#2a1d1a')
    // Lattice bays, narrowing into the distance.
    let t = 0
    let bay = 0
    while (t < 0.97) {
      const nt = Math.min(1, t + 0.24 * (1 - t) + 0.02)
      const x0 = at(t)
      const x1 = at(nt)
      const yTop = top(t) + 18 * (1 - t)
      const yFoot = foot(t)
      const x0r = Math.round(Math.min(x0, x1))
      const x1r = Math.round(Math.max(x0, x1))
      // Each bay: a lattice front over a warm lit room for some, dark for others.
      const lit = bay % 2 === 0
      c.poly([[x0, yTop], [x1, top(nt) + 18 * (1 - nt)], [x1, foot(nt) - 6 * (1 - nt)], [x0, yFoot - 6 * (1 - t)]], lit ? '#d99a55' : '#3a2620')
      const step = Math.max(2, Math.round((x1r - x0r) / (lit ? 7 : 5)))
      for (let x = x0r; x <= x1r; x += step) {
        const tt = (x - edge) / (inner - edge)
        c.rect(x, top(tt) + 18 * (1 - tt), 1, foot(tt) - 6 * (1 - tt) - (top(tt) + 18 * (1 - tt)), '#2a1a16')
      }
      // A post between bays.
      c.poly([[x0, top(t)], [x0 + sign * 2.5 * (1 - t) + sign, top(t)], [x0 + sign * 2.5 * (1 - t) + sign, yFoot], [x0, yFoot]], '#1c1210')
      // A lantern hanging at each bay, size by depth.
      const s = Math.max(2, 11 * (1 - t))
      const lx = x0 + sign * (x1 - x0) * 0.5 * sign * sign
      const ly = top(t) + 20 * (1 - t) + s
      const red = bay % 3 !== 1
      lantern(c, lx, ly, s * 0.9, s * 1.3, red ? '#d8452f' : '#f3dca2', red ? '#a8301f' : '#d9b978', '#1a1212', red ? '#ff7a4a' : '#ffd590')
      // Its reflection lies long on the wet stones below.
      const gy = foot(t) + (foot(t) - ly) * 0.18
      c.glow(lx, Math.min(178, gy + s), s * 1.1, red ? '#c0503a' : '#d9b46e', 9, s * 3)
      t = nt
      bay++
    }
    // The eaves along the top: dark tiles with a pale edge.
    c.poly([[edge, top(0) + 2], [inner + sign * 6, top(1) - 6], [inner + sign * 6, top(1) - 2], [edge, top(0) + 20]], '#161926')
    c.poly([[edge, top(0) + 18], [inner + sign * 6, top(1) - 3], [inner + sign * 6, top(1) - 1], [edge, top(0) + 22]], '#3e465e')
  }
  // Wet cobbles: dark stones with lighter seams converging on the far end.
  c.poly([[26, 180], [294, 180], [176, 106], [144, 106]], '#1a1f2e')
  for (let k = 0; k < 9; k++) {
    const y = 108 + (180 - 108) * ((k + 1) / 9) ** 1.6
    const half = 16 + (y - 106) * 1.81
    c.rect(vx - half, Math.round(y), half * 2, 1, '#2b3246')
  }
  for (let k = -5; k <= 5; k++) c.poly([[vx + k * 3, 106], [vx + k * 3 + 1, 106], [vx + k * 26 + 1, 180], [vx + k * 26, 180]], '#252b3d')
  // Puddle glints from the lanterns.
  for (let i = 0; i < 70; i++) {
    const y = between(r, 112, 180)
    const half = 16 + (y - 106) * 1.8
    c.rect(vx + between(r, -half, half), y, 1 + Math.floor(r() * 3), 1, pick(r, ['#c86a48', '#e0b070', '#4a5672', '#3a4462']))
  }

  return { canvas: c, tint: { rain: '#9fb6dc' } }
}

// ---------- 3. Bamboo & Koi Morning ----------

export function bambooKoiMorning(): Painted {
  const r = rng(303)
  const c = new Canvas('#eef5e6')
  c.gradient(['#f7f6e4', '#eaf3e0', '#dcebd6', '#cfe3cb'], 0, 140)
  // Far bamboo in the haze, then nearer stalks on the sides.
  const stalk = (x: number, w: number, top: number, tones: readonly [string, string, string]) => {
    c.rect(x, top, w, 180 - top, tones[1])
    c.rect(x, top, 1, 180 - top, tones[0])
    if (w > 2) c.rect(x + w - 1, top, 1, 180 - top, tones[2])
    for (let y = top + 6 + Math.floor(r() * 10); y < 180; y += 13 + Math.floor(r() * 6)) {
      c.rect(x - (w > 3 ? 1 : 0), y, w + (w > 3 ? 2 : 0), 1, tones[2])
      c.rect(x, y + 1, w, 1, tones[0])
    }
  }
  const sprig = (x: number, y: number, dir: number, tone: string, n = 5) => {
    for (let i = 0; i < n; i++) {
      const lx = x + dir * i * 2
      const ly = y + i * 1.5
      c.rect(lx, ly, 1, 4, tone)
      c.rect(lx + dir, ly + 3, 1, 3, tone)
    }
  }
  for (let i = 0; i < 26; i++) {
    const x = r() < 0.5 ? between(r, 0, 120) : between(r, 200, 320)
    stalk(Math.round(x), 2, 0, ['#c8ddb9', '#b6d1a6', '#a3c393'])
  }
  for (let i = 0; i < 40; i++) sprig(between(r, 0, 320), between(r, 0, 60), r() < 0.5 ? 1 : -1, pick(r, ['#a6c897', '#b9d6a7']), 4)
  const near: [number, number][] = [
    [6, 6], [22, 5], [40, 7], [58, 5], [78, 4], [96, 3],
    [214, 3], [232, 4], [250, 6], [270, 5], [290, 7], [308, 6],
  ]
  for (const [x, w] of near) stalk(x, w, 0, w >= 6 ? ['#5aa560', '#3d8a4a', '#2a6a39'] : ['#7cbc6f', '#5aa25c', '#3f8549'])
  for (let i = 0; i < 70; i++) {
    const side = r() < 0.5 ? between(r, -10, 120) : between(r, 200, 330)
    sprig(side, between(r, -4, 70), side < 160 ? 1 : -1, pick(r, ['#2f7a3e', '#4f9a52', '#7dbb6a', '#3f8a46']), 4 + Math.floor(r() * 3))
  }
  // Mossy ground and the stones around the pond.
  land(c, rollLine(320, 138, [[3, 40, 0.3], [1.5, 13, 1]]), '#8fbf74', { lit: '#b5d996', rim: 1 })
  c.gradient(['#8cbc72', '#6ea65c'], 150, 180, 0, 100)
  c.gradient(['#8cbc72', '#6ea65c'], 150, 180, 220, 320)
  c.ellipse(165, 162, 74, 19, '#7c857a')
  c.ellipse(165, 162, 70, 16, '#5d9fa0')
  c.ellipse(165, 163, 66, 13, '#4d8f98')
  c.ellipse(165, 165, 50, 8, '#3f7f8c')
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2
    const x = 165 + Math.cos(a) * 72
    const y = 162 + Math.sin(a) * 17
    c.ellipse(x, y, 4 + r() * 3, 2.5, '#9aa39a')
    c.rect(x - 2, y - 2, 3, 1, '#c3c9bf')
  }
  for (let i = 0; i < 26; i++) c.rect(between(r, 110, 220), between(r, 150, 175), 3 + Math.floor(r() * 4), 1, '#8fc4c3')
  // Lily pads and koi.
  for (const [x, y] of [[118, 158], [130, 168], [206, 156], [214, 168], [190, 172]] as const) {
    c.ellipse(x, y, 5, 2.5, '#3f8f4e')
    c.rect(x - 2, y - 2, 4, 1, '#62ad62')
    c.set(x + 3, y, '#5d9fa0')
  }
  const koi = (x: number, y: number, dir: number, body: string, spot: string) => {
    c.rect(x, y, 6, 2, body)
    c.rect(x + (dir > 0 ? 5 : -1), y - 1, 2, 4, body)
    c.rect(x + (dir > 0 ? -2 : 6), y, 2, 2, mix(body, '#4d8f98', 0.4))
    c.rect(x + 2, y, 2, 1, spot)
  }
  koi(148, 160, 1, '#f08a3c', '#fff3e2')
  koi(170, 166, -1, '#fff3e2', '#e0562c')
  koi(184, 159, 1, '#f39b47', '#f8efe0')
  // Morning mist over the pond.
  c.glow(160, 146, 160, '#ffffff', 7, 14)
  c.glow(160, 120, 140, '#fbf8e6', 6, 30)

  return { canvas: c, tint: { beam: '#fff6cf' } }
}

// ---------- 4. Lantern Canal Pavilion ----------

export function lanternCanalPavilion(): Painted {
  const r = rng(404)
  const c = new Canvas('#101830')
  const waterY = 124
  c.gradient(['#0b1128', '#16203d', '#243152', '#3a3a5a'], 0, waterY)
  stars(c, r, 40, 2, 60, ['#c9d4f2', '#8d9bcf', '#f2f0ff'])
  // Far town roofs across the canal.
  for (let x = 92; x < 236; x += 18 + Math.floor(r() * 10)) {
    const w = 14 + Math.floor(r() * 10)
    const top = 104 + Math.floor(r() * 6)
    c.rect(x, top, w, waterY - top, '#1d2440')
    upturnedRoof(c, x, x + w, top - 5, top, '#151a2e', '#2e3554', 2)
    if (r() < 0.7) litWindow(c, x + 3, top + 4, 4, 3, '#e8a45e', '#1d2440', '#c9784a')
  }
  // Left: a whitewashed house with a dark tiled roof, upturned at the eaves.
  c.rect(0, 64, 96, waterY - 64, '#5d5a68')
  c.rect(0, 64, 96, 3, '#4a4756')
  upturnedRoof(c, -6, 100, 44, 64, '#1c2032', '#3a405a', 6)
  for (const [x, y] of [[14, 78], [44, 78], [72, 78], [14, 100], [72, 100]] as const) litWindow(c, x, y, 10, 10, '#f0b066', '#5a3a2a', '#e0874c')
  c.rect(42, 96, 14, waterY - 96, '#2a1e1e')
  c.rect(0, waterY - 3, 100, 3, '#3a3848')
  // Right: a pavilion on posts over the water, two upswept roofs.
  for (const x of [232, 252, 276, 300]) c.rect(x, 88, 3, waterY - 88 + 4, '#4a1e1c')
  c.rect(224, 98, 96, 3, '#6a2a24')
  for (let x = 228; x < 320; x += 4) c.rect(x, 101, 1, 6, '#5a2420')
  c.rect(224, 106, 96, 2, '#6a2a24')
  upturnedRoof(c, 222, 322, 62, 88, '#1c2032', '#3e4662', 7)
  upturnedRoof(c, 240, 304, 40, 58, '#1c2032', '#3e4662', 6)
  c.rect(248, 58, 48, 6, '#7a2e26')
  c.rect(268, 30, 2, 12, '#3e4662')
  c.glow(272, 94, 40, '#e07a48', 7, 16)
  // Lantern strings across the canal, sagging between the house and the pavilion.
  const string = (x0: number, y0: number, x1: number, y1: number, sag: number, count: number) => {
    for (let i = 0; i <= 80; i++) {
      const t = i / 80
      c.set(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t), '#2a2030')
    }
    for (let i = 1; i < count; i++) {
      const t = i / count
      const x = x0 + (x1 - x0) * t
      const y = y0 + (y1 - y0) * t + sag * 4 * t * (1 - t) + 4
      lantern(c, x, y, 4, 5, '#d8402e', '#a02a1e', '#2a1414', '#ff8a52')
    }
  }
  string(96, 52, 226, 70, 22, 9)
  string(96, 66, 226, 84, 14, 8)
  // The canal: everything above mirrored in rippling dark water.
  c.reflect(waterY, '#0a1226', 0.42, r)
  for (let i = 0; i < 60; i++) c.rect(between(r, 0, 320), between(r, waterY + 2, 180), 2 + Math.floor(r() * 5), 1, pick(r, ['#1c2a48', '#22304e', '#141e36']))
  // A sampan drifting by, with its own small lantern.
  c.poly([[118, 150], [178, 150], [172, 156], [126, 156]], '#2a1c18')
  c.rect(122, 149, 52, 1, '#4a3428')
  c.poly([[134, 149], [136, 140], [156, 138], [160, 149]], '#3a2a22')
  c.rect(138, 141, 18, 1, '#5a4030')
  lantern(c, 164, 142, 3, 4, '#ffb060', '#c07a3a', '#2a1414', '#ffb060')
  c.rect(118, 157, 60, 1, '#16203a')

  return { canvas: c, tint: { firefly: '#ffb46a' } }
}

// ---------- 5. Misty Guilin Peaks ----------

/** A karst tower: a tall rounded column, swollen a little at its middle, with dark scrub on its face. */
function karst(c: Canvas, r: () => number, cx: number, base: number, w: number, h: number, body: string, lit: string, scrub?: string): void {
  const top = base - h
  const lean = (r() - 0.5) * w * 0.35
  let wl = 0
  let wr = 0
  const notch = 0.3 + r() * 0.4
  for (let y = Math.max(0, Math.floor(top)); y < base; y++) {
    const t = (y - top) / h
    wl = Math.max(-3, Math.min(3, wl + (r() - 0.5) * 1.4))
    wr = Math.max(-3, Math.min(3, wr + (r() - 0.5) * 1.4))
    const shape = Math.min(1, Math.sqrt(t * 3.4)) * (1 + 0.14 * Math.sin(t * 6 + cx)) * (Math.abs(t - notch) < 0.05 ? 0.9 : 1)
    const half = (w / 2) * shape
    const x0 = cx + lean * (1 - t) ** 2 - half + wl * shape
    const x1 = cx + lean * (1 - t) ** 2 + half + wr * shape
    c.rect(x0, y, x1 - x0, 1, body)
    c.rect(x0, y, Math.max(1, (x1 - x0) * 0.28), 1, lit)
    if (scrub !== undefined) {
      if (r() < 0.55) c.rect(x0 + r() * (x1 - x0), y, 1 + Math.floor(r() * 3), 1, scrub)
      if (r() < 0.25) c.rect(x0 + (x1 - x0) * 0.62, y, 1, 2, scrub)
    }
  }
}

export function mistyGuilinPeaks(): Painted {
  const r = rng(505)
  const c = new Canvas('#f3efe0')
  c.gradient(['#f6f0dc', '#eff0e0', '#e2ebdf', '#d6e4da'], 0, 150)
  c.disc(250, 34, 11, '#fbf3d6')
  c.glow(250, 34, 34, '#fff8e4', 8)
  const layers: [number, string, string, string | undefined, number][] = [
    [112, '#cfdcd2', '#dbe5dc', undefined, 7],
    [128, '#a8c0b1', '#bccfc1', '#9cb6a6', 6],
    [146, '#71927f', '#86a593', '#5e8270', 5],
    [168, '#3f6252', '#557a67', '#33533f', 4],
  ]
  layers.forEach(([base, body, lit, scrub, n], li) => {
    const xs = li === 0 ? [40, 92, 150, 196, 240, 290] : li === 1 ? [10, 62, 116, 214, 262, 312] : li === 2 ? [-6, 40, 88, 236, 284, 330] : [-12, 30, 300, 340]
    for (const x of xs.slice(0, n + 2)) {
      const w = (li === 3 ? 44 : 22 + li * 6) * (0.8 + r() * 0.4)
      karst(c, r, x + (r() - 0.5) * 10, base, w, (52 + li * 18) * (0.75 + r() * 0.45), body, lit, scrub)
    }
    // A band of mist settles at each layer's foot.
    c.gradient(['#ffffff', '#ffffff'], base - 8, base + 2)
    for (let y = base - 14; y < base + 2; y++) {
      for (let x = 0; x < 320; x++) {
        const lvl = 14 * (1 - Math.abs(y - (base - 5)) / 9)
        if (lvl > 2) c.set(x, y, c.ink(c.color(x, y), '#f7f6ec', lvl))
      }
    }
  })
  // The Li river: pale, still, with the near peaks faintly mirrored.
  water(c, r, 160, '#d8e6dc', '#bcd3c6', '#eef5ee', 34)
  c.rect(0, 160, 320, 1, '#c6dacd')
  // A bamboo raft with a boatman in a conical hat.
  c.rect(104, 168, 30, 2, '#7a5a34')
  c.rect(104, 170, 30, 1, '#5a4024')
  c.rect(116, 160, 2, 8, '#2e3a34')
  c.poly([[112, 160], [117, 156], [122, 160]], '#c9a868')
  c.rect(110, 162, 1, 1, '#2e3a34')
  branch(c, 120, 162, 134, 176, 1, '#5a4024')
  c.rect(100, 171, 38, 1, '#c6dacd')
  // Birds far off.
  for (const [x, y] of [[178, 52], [186, 48], [192, 54]] as const) {
    c.set(x - 1, y - 1, '#6f857a')
    c.set(x, y, '#6f857a')
    c.set(x + 1, y - 1, '#6f857a')
  }

  return { canvas: c, tint: { beam: '#fff8e0' } }
}

// ---------- 6. Moonlit Lotus Bridge ----------

export function moonlitLotusBridge(): Painted {
  const r = rng(606)
  const c = new Canvas('#0c1228')
  const waterY = 120
  c.gradient(['#080d22', '#0f1734', '#1b2648', '#2a355a'], 0, waterY)
  stars(c, r, 70, 2, 90, ['#c8d2f0', '#8e9bd0', '#f3efff', '#ffe9b8'])
  moon(c, 252, 42, 22, '#f6e6ae', '#e4cf8e', '#e9cf86')
  // Willows and far shore.
  land(c, ridgeLine(r, 320, 112, 8, 0.5), '#141c34', { bottom: waterY })
  for (const x of [14, 34, 296, 312]) {
    crown(c, r, x, 88, 16, ['#24324a', '#1a2540', '#121a30'], 6)
    for (let i = 0; i < 12; i++) {
      const sx = x - 14 + r() * 28
      c.rect(sx, 92 + r() * 6, 1, 10 + r() * 14, '#1e2a44')
    }
  }
  // The arched stone bridge: a high semicircle, whose reflection closes its opening into a full moon-gate.
  const bx = 106
  const outer = 54
  const open = 34
  const deck = (x: number) => Math.max(82, waterY - Math.sqrt(Math.max(0, outer * outer - (x - bx) ** 2)) * 0.82)
  for (let x = bx - outer - 14; x <= bx + outer + 14; x++) {
    const inside = Math.abs(x - bx) < outer
    const y = inside ? deck(x) : waterY - 6 + Math.min(6, (Math.abs(x - bx) - outer) * 0.4)
    c.rect(x, y, 1, waterY - y, '#4c5370')
    c.rect(x, y, 1, 2, '#7d86a8')
    c.rect(x, y - 6, 1, 1, '#5d6584')
    if ((x - bx + 200) % 7 === 0) c.rect(x, y - 6, 2, 6, '#6b7392')
  }
  c.ellipse(bx, waterY, open, open, '#0b1230')
  for (let a = 0; a <= 60; a++) {
    const t = Math.PI * (a / 60)
    c.set(bx - Math.cos(t) * (open + 1), waterY - Math.sin(t) * (open + 1), '#6b7392')
    c.set(bx - Math.cos(t) * (open + 3), waterY - Math.sin(t) * (open + 3), '#3e4460')
  }
  for (let k = -2; k <= 2; k++) c.rect(bx + k * 9 - 1, waterY - open - 4 + Math.abs(k) * 2, 2, 2, '#3e4460')
  // Water: the sky and bridge mirrored, then a road of moonlight.
  c.reflect(waterY, '#060b1e', 0.35, r)
  for (let y = waterY + 2; y < 180; y += 2) {
    const half = 4 + (y - waterY) * 0.4
    c.rect(252 - half + (r() - 0.5) * 6, y, between(r, half * 0.4, half * 1.3), 1, pick(r, ['#e9cf86', '#b8a472', '#f6e6ae']))
  }
  // Lotus pads and flowers in the foreground.
  const pad = (x: number, y: number, s: number) => {
    c.ellipse(x, y, s, s * 0.38, '#1f4a3a')
    c.ellipse(x - s * 0.2, y - 0.5, s * 0.6, s * 0.2, '#2e6a4c')
    c.rect(x, y - s * 0.38, 1, s * 0.38, '#0f2a24')
  }
  const flower = (x: number, y: number, s: number) => {
    c.rect(x, y, 1, s * 1.6, '#2a5a40')
    c.poly([[x - s, y - s * 0.4], [x, y - s * 1.6], [x + s, y - s * 0.4], [x, y + 0.4]], '#d9799c')
    c.poly([[x - s * 0.5, y - s * 0.5], [x, y - s * 1.4], [x + s * 0.5, y - s * 0.5], [x, y]], '#f2a6c0')
    c.set(x, y - s * 1.3, '#ffe3ec')
    c.glow(x, y - s, s * 3, '#f2a6c0', 5)
  }
  for (const [x, y, s] of [[20, 146, 10], [46, 160, 12], [8, 170, 9], [74, 174, 10], [196, 168, 9], [230, 150, 8], [262, 172, 12], [300, 158, 11], [312, 176, 9], [150, 176, 7]] as const) pad(x, y, s)
  for (const [x, y, s] of [[34, 150, 4], [60, 162, 5], [286, 158, 5], [244, 166, 4], [16, 168, 3]] as const) flower(x, y, s)

  return { canvas: c, tint: { firefly: '#d8f29a' } }
}
