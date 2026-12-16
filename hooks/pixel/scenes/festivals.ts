// The Festivals scenes as pixel art: the same two places as the illustrations, drawn on the 320 by 180 grid so the
// festival themes can be shown in the Pixel and Painted styles too. The middle, where the chat sits, is kept quiet.

import { Canvas, mix, rng } from '../canvas'
import { between, land, lantern, litWindow, moon, pick, pine, ridgeLine, rollLine, snowCaps, stars } from '../kit'

const SNOW = '#e6ecfb'
const SNOW_SHADE = '#aab4dc'

/** A row of string lights: a sagging wire with bulbs in turn. */
function lights(c: Canvas, x0: number, x1: number, y: number, sag: number, wire: string, bulbs: readonly string[], step = 4): void {
  for (let x = x0; x <= x1; x++) {
    const t = (x - x0) / Math.max(1, x1 - x0)
    c.set(x, y + Math.sin(t * Math.PI) * sag, wire)
  }
  let i = 0
  for (let x = x0 + 2; x < x1 - 1; x += step) {
    const t = (x - x0) / Math.max(1, x1 - x0)
    const by = y + Math.sin(t * Math.PI) * sag + 1
    const color = bulbs[i++ % bulbs.length]!
    c.glow(x, by, 3, color, 6)
    c.set(x, by, color)
  }
}

/** A gift box with a ribbon cross and a bow. */
function gift(c: Canvas, x: number, base: number, w: number, h: number, body: string, shade: string, ribbon: string): void {
  c.rect(x, base - h, w, h, body)
  c.rect(x + w - 2, base - h, 2, h, shade)
  c.rect(x + Math.floor(w / 2), base - h, 1, h, ribbon)
  c.rect(x, base - h + Math.floor(h / 2), w, 1, ribbon)
  c.rect(x + Math.floor(w / 2) - 2, base - h - 2, 2, 2, ribbon)
  c.rect(x + Math.floor(w / 2) + 1, base - h - 2, 2, 2, ribbon)
}

/** A small village house: a wall, a snowy roof and a lit window or two. */
function house(c: Canvas, x: number, base: number, w: number, h: number, wall: string, roof: string): void {
  const peak = base - h - Math.round(w * 0.45)
  c.rect(x, base - h, w, h, wall)
  c.poly([[x - 2, base - h + 1], [x + w / 2, peak], [x + w + 2, base - h + 1]], roof)
  c.poly([[x - 2, base - h], [x + w / 2, peak - 1], [x + w / 2, peak + 2], [x, base - h + 1]], SNOW)
  c.poly([[x + w / 2, peak - 1], [x + w + 2, base - h], [x + w, base - h + 1], [x + w / 2, peak + 2]], SNOW_SHADE)
  litWindow(c, x + 2, base - h + 3, 2, 2, '#ffcf78', '#ffcf78', '#e0904a')
  if (w > 8) litWindow(c, x + w - 4, base - h + 3, 2, 2, '#ffcf78', '#ffcf78')
}

// ---------- Christmas Hearth Eve ----------

/** A garlanded porch on Christmas Eve, looking out over a snowy village; the tree glowing on the right. */
export function christmasHearthCanvas(): Canvas {
  const r = rng(2412)
  const c = new Canvas('#16142e')
  c.gradient(['#0b0a1c', '#141433', '#221f48', '#3a3160', '#55427a'], 0, 116)
  stars(c, r, 60, 14, 80, ['#d6d8fa', '#9ea2d8', '#ffe4b0'])
  moon(c, 236, 34, 8, '#f4f0ff', '#d4d2ee', '#8c8cc8')
  // Far mountains with snowy shoulders, then the far pines.
  const ridge = ridgeLine(r, 320, 92, 22, 0.55)
  land(c, ridge, '#2c2b56', { bottom: 120, lit: '#3e3d6e', rim: 1 })
  snowCaps(c, r, ridge, 86, '#b8bee6', '#8a90c4')
  land(c, rollLine(320, 108, [[3, 50, 0.3], [1.5, 17, 1.1]]), '#7c84b8', { bottom: 124, lit: '#9aa2d0', rim: 1 })
  for (let x = 4; x < 320; x += 7 + Math.floor(r() * 6)) {
    pine(c, x, 112 + r() * 3, 12 + r() * 8, { dark: '#18203e', mid: '#232d52', snow: '#cdd4f0', snowShade: '#9aa2d0' })
  }
  // The village in the middle, small and hazed, windows lit.
  land(c, rollLine(320, 118, [[2, 40, 0.8], [1, 13, 2.2]]), '#9aa2d2', { bottom: 140, lit: '#c2c8ea', rim: 1 })
  const homes: [number, number, number][] = [[64, 9, 7], [80, 12, 9], [98, 8, 6], [118, 11, 8], [196, 10, 8], [212, 13, 9], [232, 9, 7]]
  for (const [x, w, h] of homes) house(c, x, 120 + Math.round(r() * 2), w, h, pick(r, ['#4a3a52', '#56405a', '#40364e']), '#2a2236')
  // A little church with a lit steeple.
  c.rect(150, 104, 14, 16, '#5a4660')
  c.poly([[148, 105], [157, 96], [166, 105]], SNOW)
  c.rect(155, 88, 5, 10, '#5a4660')
  c.poly([[154, 89], [157.5, 80], [161, 89]], SNOW)
  litWindow(c, 156, 108, 3, 5, '#ffd88a', '#ffd88a', '#f0a050')
  litWindow(c, 156, 91, 2, 3, '#ffd88a', '#ffd88a')
  // Snow in front of the village.
  land(c, rollLine(320, 128, [[2, 60, 1.4], [1, 21, 0.4]]), '#b4bce4', { bottom: 150, lit: SNOW, rim: 2 })

  // ---- the porch ----
  const WOOD = '#3c2418'
  const WOOD_LIT = '#5e3a26'
  const WOOD_DARK = '#24140e'
  // Ceiling and beam.
  c.rect(0, 0, 320, 9, WOOD_DARK)
  for (let x = 0; x < 320; x += 12) c.rect(x, 0, 1, 9, '#1a0e0a')
  c.rect(0, 9, 320, 4, WOOD)
  c.rect(0, 9, 320, 1, WOOD_LIT)
  // Posts.
  for (const [x, w] of [[0, 9], [311, 9]] as const) {
    c.rect(x, 0, w, 156, WOOD)
    c.rect(x === 0 ? w - 2 : x, 0, 2, 156, WOOD_LIT)
  }
  // Braces in the corners.
  c.poly([[9, 13], [26, 13], [9, 30]], WOOD)
  c.poly([[311, 13], [294, 13], [311, 30]], WOOD)
  // The garland along the beam, with lights and bows.
  for (let x = 0; x < 320; x++) {
    const y = 13 + Math.round(Math.abs(Math.sin((x / 320) * Math.PI * 4)) * 5)
    c.rect(x, y - 1, 1, 3, x % 3 === 0 ? '#2a5a3a' : '#1c4430')
  }
  let bulb = 0
  for (let x = 4; x < 316; x += 6) {
    const y = 14 + Math.round(Math.abs(Math.sin((x / 320) * Math.PI * 4)) * 5)
    const color = ['#ff6a5a', '#ffd46a', '#7ec8ff', '#8cf0a8'][bulb++ % 4]!
    if (bulb % 3 === 0) c.glow(x, y + 1, 3, color, 6)
    c.set(x, y + 1, color)
  }
  for (const x of [9, 80, 160, 240, 311]) {
    c.rect(x - 3, 12, 3, 3, '#c8323a')
    c.rect(x + 1, 12, 3, 3, '#c8323a')
    c.rect(x - 1, 13, 2, 2, '#e04a4a')
    c.rect(x - 1, 15, 1, 4, '#a82830')
    c.rect(x + 1, 15, 1, 3, '#a82830')
  }
  // A lantern hanging near the left post.
  c.rect(42, 19, 1, 12, '#1a0e0a')
  lantern(c, 42, 37, 8, 11, '#ffcf7a', '#e8a050', WOOD_DARK, '#f0a050')
  // The railing: top rail with snow, balusters, bottom rail.
  c.rect(0, 136, 320, 4, WOOD)
  c.rect(0, 136, 320, 1, WOOD_LIT)
  for (let x = 0; x < 320; x++) c.rect(x, 133 + (x % 7 === 0 ? 1 : 0), 1, 3 - (x % 7 === 0 ? 1 : 0), SNOW)
  for (let x = 12; x < 310; x += 9) {
    c.rect(x, 140, 3, 12, WOOD)
    c.rect(x, 140, 1, 12, WOOD_LIT)
  }
  c.rect(0, 150, 320, 3, WOOD)
  // The deck, warm with lamplight, planks running away from us.
  c.gradient(['#4a2c1e', '#5c3624', '#6c4028'], 153, 180)
  for (let i = -12; i <= 12; i++) {
    const x0 = 160 + i * 10
    const x1 = 160 + i * 24
    for (let y = 153; y < 180; y++) c.set(x0 + ((x1 - x0) * (y - 153)) / 27, y, '#3a2216')
  }
  c.glow(270, 170, 46, '#f2a058', 9, 14)
  c.glow(42, 168, 30, '#f2a058', 7, 10)
  // Firewood stacked by the left post.
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 4 - row; i++) {
      const x = 16 + i * 7 + row * 3
      const y = 170 - row * 5
      c.disc(x, y, 3, '#6a4428')
      c.disc(x, y, 1.6, '#b88a5a')
    }
  }

  // ---- the tree ----
  const tx = 268
  const base = 166
  const h = 104
  c.glow(tx, base - 40, 50, '#ffcc78', 4, 52)
  c.rect(tx - 4, base - 8, 8, 8, '#4a2c1a')
  const tiers = 6
  for (let t = 0; t < tiers; t++) {
    const top = base - h + 6 + t * ((h - 18) / tiers)
    const bottom = top + (h - 18) / tiers + 10
    const half = 8 + t * 6.4
    c.poly([[tx, top], [tx + half, bottom], [tx - half, bottom]], '#173e28')
    c.poly([[tx, top], [tx - 1, bottom], [tx - half, bottom]], '#225636')
    c.poly([[tx - half * 0.2, top + 4], [tx - half * 0.55, bottom - 3], [tx - half * 0.85, bottom]], '#2e6e44')
    for (let x = Math.round(tx - half); x < tx + half; x += 3) c.set(x, bottom - (x % 2), SNOW_SHADE)
  }
  // Tinsel swags.
  for (let s = 0; s < 4; s++) {
    const y0 = base - h + 30 + s * 17
    const span = 10 + s * 8
    for (let x = -span; x <= span; x++) c.set(tx + x, y0 + (x + span) * 0.35 + Math.sin(x / 3), '#f6d27a')
  }
  // Baubles and lights.
  const baubles = ['#e2443e', '#f4c04e', '#5aa8f0', '#e86aa8', '#f4f0e8']
  for (let i = 0; i < 42; i++) {
    const t = r()
    const y = base - h + 20 + t * (h - 30)
    const half = 6 + t * 36
    const x = tx + (r() * 2 - 1) * half * 0.9
    const color = pick(r, baubles)
    if (i % 7 === 0) c.glow(x, y, 3, color, 6)
    c.set(x, y, color)
    if (i % 4 === 0) c.set(x + 1, y, mix(color, '#ffffff', 0.4))
  }
  // The star.
  const sy = base - h + 2
  c.glow(tx, sy, 12, '#ffe08a', 10)
  c.rect(tx - 1, sy - 4, 2, 9, '#ffe08a')
  c.rect(tx - 4, sy - 1, 9, 2, '#ffe08a')
  c.rect(tx - 2, sy - 2, 4, 4, '#fff4c8')
  // Gifts beneath.
  gift(c, 236, 168, 14, 10, '#c8323a', '#9a2228', '#f4d06a')
  gift(c, 251, 170, 11, 8, '#2a7a4a', '#1c5a36', '#f4f0e8')
  gift(c, 276, 169, 13, 9, '#3a6ac8', '#2a4e9a', '#f4d06a')
  gift(c, 290, 171, 10, 7, '#f4c04e', '#c8962e', '#c8323a')
  // A few flakes caught in the light.
  for (let i = 0; i < 40; i++) c.set(between(r, 10, 310), between(r, 40, 130), pick(r, ['#ffffff', '#cfd6f6']))

  return c
}

// ---------- Snowy Lantern Pavilion ----------

/** A snowy garden at twilight: a pavilion hung with red lanterns, a stone bridge over a frozen pond. */
export function snowyPavilionCanvas(): Canvas {
  const r = rng(1802)
  const c = new Canvas('#1a2240')
  c.gradient(['#0f1736', '#1e2752', '#353a6c', '#55507e', '#7a6a92'], 0, 104)
  stars(c, r, 36, 4, 56, ['#dfe4fc', '#a8b0e0'])
  moon(c, 226, 28, 7, '#f6f2ff', '#dcd8f0', '#9a9ad0', '#2a3260')
  // Misty far trees.
  land(c, ridgeLine(r, 320, 88, 10, 0.6), '#4c4c78', { bottom: 104 })
  for (let x = 0; x < 320; x += 9 + Math.floor(r() * 5)) pine(c, x, 98 + r() * 4, 14 + r() * 10, { dark: '#3e3f68', mid: '#4a4a74', snow: '#8a8eb8', snowShade: '#6e72a0' })
  c.rect(0, 98, 320, 6, mix('#4c4c78', '#7a6a92', 0.3))
  // The courtyard wall with its tiled cap and round lattice windows.
  c.rect(96, 92, 224, 22, '#c4c8de')
  c.rect(96, 92, 224, 1, '#dfe2f0')
  c.rect(94, 88, 226, 4, '#34344e')
  c.rect(94, 86, 226, 2, SNOW)
  for (let x = 96; x < 320; x += 3) c.set(x, 91, '#28283e')
  for (const x of [138, 186]) {
    c.disc(x, 102, 6, '#5a5c80')
    c.rect(x - 5, 102, 11, 1, '#c4c8de')
    c.rect(x, 97, 1, 11, '#c4c8de')
    c.rect(x - 3, 99, 7, 1, '#9a9cc0')
    c.rect(x - 3, 105, 7, 1, '#9a9cc0')
  }
  // A bare tree behind the wall, snow along its branches.
  const bx = 236
  c.rect(bx, 54, 3, 34, '#3a3048')
  for (const [dx, dy, len] of [[-1, 60, -16], [2, 66, 18], [0, 72, -12], [2, 58, 12], [0, 76, 10]] as const) {
    for (let i = 0; i <= Math.abs(len); i++) {
      const x = bx + dx + Math.sign(len) * i
      const y = dy - i * 0.6
      c.set(x, y, '#3a3048')
      if (i % 2 === 0) c.set(x, y - 1, '#d4daf2')
    }
  }
  // The gate hall at the right: two roofs, a warm doorway, red lanterns.
  c.rect(266, 70, 54, 44, '#8a2e2c')
  c.rect(266, 70, 54, 2, '#a83a34')
  c.rect(284, 88, 18, 26, '#ffcf7a')
  c.rect(292, 88, 1, 26, '#c8823e')
  c.glow(293, 112, 24, '#f2a058', 8, 8)
  c.poly([[256, 72], [272, 56], [318, 56], [334, 72], [320, 68], [270, 68]], '#2a2440')
  c.poly([[256, 71], [272, 54], [318, 54], [334, 71], [330, 70], [316, 58], [274, 58], [260, 70]], SNOW)
  c.poly([[262, 56], [276, 44], [314, 44], [328, 56]], '#2a2440')
  c.poly([[262, 55], [276, 42], [314, 42], [328, 55], [324, 54], [312, 46], [278, 46], [266, 54]], SNOW)
  for (const x of [270, 314]) {
    c.rect(x, 72, 1, 4, '#1a1428')
    lantern(c, x, 81, 7, 9, '#e8443a', '#b8302c', '#2a1c20', '#ff7a5a')
  }
  // The frozen pond with lotus leaves under snow.
  c.gradient(['#9cb0d4', '#7e92bc', '#6a7eaa'], 114, 150)
  for (let i = 0; i < 26; i++) c.rect(between(r, 20, 300), between(r, 118, 146), 4 + Math.floor(r() * 10), 1, '#b8c8e6')
  for (const [x, y, w] of [[30, 140, 9], [58, 132, 7], [222, 138, 8], [250, 130, 6], [290, 142, 9], [118, 146, 7]] as const) {
    c.ellipse(x, y, w / 2, w / 5, '#3e5a62')
    c.ellipse(x - 1, y - 1, w / 3, w / 7, '#e4ebfb')
  }
  // The stone bridge: an arch with a snowy rail.
  const B0 = 112
  const B1 = 212
  for (let x = B0; x <= B1; x++) {
    const t = (x - B0) / (B1 - B0)
    const top = 128 - Math.sin(t * Math.PI) * 16
    c.rect(x, top, 1, 6, '#7a7c9c')
    c.set(x, top, '#9a9cba')
    c.rect(x, top - 5, 1, 1, '#5e6080')
    c.rect(x, top - 7, 1, 2, SNOW)
    if (x % 10 === 2) c.rect(x, top - 5, 2, 5, '#5e6080')
    // Its reflection in the ice, softened.
    c.set(x, 150 - (top - 112) * 0.3, mix('#7e92bc', '#5e6080', 0.5))
  }
  for (let x = B0 + 18; x <= B1 - 18; x++) {
    const t = (x - B0 - 18) / (B1 - B0 - 36)
    const arch = 134 - Math.sin(t * Math.PI) * 10
    c.rect(x, arch, 1, 134 - arch + 2, '#2e3456')
  }
  // A snowy pine between the pavilion and the bridge.
  pine(c, 96, 150, 46, { dark: '#1e2c46', mid: '#2a3c58', snow: SNOW, snowShade: SNOW_SHADE, trunk: '#2a2030' })
  // The snowy ground and its rim.
  land(c, rollLine(320, 152, [[2, 60, 0.4], [1, 19, 2.1]]), '#c8d0ec', { lit: SNOW, rim: 2 })
  c.gradient(['#c8d0ec', '#aab4dc'], 162, 180)
  // The stone balustrade along the front right.
  c.rect(196, 160, 124, 3, '#8a8caa')
  c.rect(196, 158, 124, 2, SNOW)
  for (let x = 200; x < 320; x += 12) {
    c.rect(x, 160, 4, 14, '#7a7c9c')
    c.rect(x, 157, 4, 2, SNOW)
  }
  c.rect(196, 172, 124, 3, '#8a8caa')

  // ---- the pavilion on the left ----
  const RED = '#8a2a28'
  const RED_LIT = '#b03a32'
  for (const x of [6, 66]) {
    c.rect(x, 64, 5, 96, RED)
    c.rect(x, 64, 1, 96, RED_LIT)
  }
  c.rect(0, 62, 82, 5, '#5a1e20')
  c.rect(0, 120, 82, 3, RED)
  for (let x = 12; x < 66; x += 6) c.rect(x, 123, 2, 14, '#6a2224')
  c.rect(0, 136, 82, 3, RED)
  c.rect(0, 118, 82, 2, SNOW)
  c.rect(0, 158, 90, 8, '#6a6c8c')
  c.rect(0, 156, 90, 2, SNOW)
  // The roof: a deep sweeping eave lifting at its tip, tiled, snow along the top.
  c.poly([[-6, 40], [58, 36], [100, 54], [96, 58], [84, 56], [80, 64], [-6, 64]], '#2a2240')
  for (let x = 0; x < 84; x += 3) c.rect(x, 50 + (x / 84) * 6, 1, 8, '#1c1630')
  c.poly([[-6, 38], [58, 33], [100, 52], [96, 54], [58, 38], [-6, 43]], SNOW)
  c.poly([[58, 33], [100, 52], [96, 54], [58, 38]], SNOW_SHADE)
  c.poly([[-6, 30], [30, 24], [60, 34], [-6, 38]], '#2a2240')
  c.poly([[-6, 28], [30, 22], [62, 33], [56, 34], [30, 26], [-6, 32]], SNOW)
  // String lights under the eave and the red lanterns.
  lights(c, 2, 92, 62, 5, '#1a1428', ['#ffd46a', '#ff8a5a'])
  for (const [x, y] of [[24, 76], [50, 80], [88, 70]] as const) {
    c.rect(x, 64, 1, y - 69, '#1a1428')
    lantern(c, x, y, 8, 10, '#e8443a', '#b8302c', '#2a1c20', '#ff7a5a')
    c.rect(x, y + 6, 1, 3, '#f4c04e')
  }
  // Snowy shrubs at the front left.
  for (const [x, y, s] of [[10, 170, 12], [32, 174, 9], [118, 172, 8]] as const) {
    c.ellipse(x, y, s, s * 0.55, '#2c3e4a')
    c.ellipse(x - 1, y - s * 0.25, s * 0.85, s * 0.35, SNOW)
    c.ellipse(x + s * 0.3, y - s * 0.15, s * 0.4, s * 0.2, SNOW_SHADE)
  }
  for (let i = 0; i < 40; i++) c.set(between(r, 0, 320), between(r, 30, 150), pick(r, ['#ffffff', '#d4dcf6']))

  return c
}
