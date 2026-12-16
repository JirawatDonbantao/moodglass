// The Festivals scenes: smooth vector illustrations of annual events, drawn on a 1600×900 sheet. Original scenes:
// places and decorations only, no figures. The middle of each sheet, where the chat sits, is kept quieter.

import { rng } from '../pixel/canvas'
import { christmasHearthCanvas, snowyPavilionCanvas } from '../pixel/scenes/festivals'
import type { Painted } from '../pixel/scene'
import { H, LIVE_CSS, Sheet, W, bow, bulbs, garland, n, poly, ridge, smooth, snowPine, starfield, swag } from './sheet'
import type { Pt } from './sheet'

const SNOW = { dark: '#1d3a33', mid: '#2a4d42', snow: '#e9eef8', shade: '#b9c5dc' }

// ---------- Christmas Hearth Eve ----------

/** A half-timbered house in snow: walls, timbers, a snowy gable roof, lit windows, a chimney with smoke. */
function house(s: Sheet, x: number, base: number, w: number, h: number, roof: number, haze: number, seed: number): void {
  const r = rng(seed)
  const wall = haze > 0.3 ? '#7f7488' : '#9a8676'
  const timber = haze > 0.3 ? '#4b4256' : '#4a3328'
  const top = base - h
  s.rect(x, top, w, h, wall)
  // Timbers: posts, a beam at mid height and braces.
  const lw = Math.max(3, w * 0.022)
  let posts = ''
  for (let k = 0; k <= 4; k++) posts += `M${n(x + (w * k) / 4 - lw / 2)} ${n(top)}h${n(lw)}v${n(h)}h${n(-lw)}Z`
  posts += `M${n(x)} ${n(top + h * 0.48)}h${n(w)}v${n(lw)}h${n(-w)}Z`
  s.path(posts, timber)
  s.line(`M${n(x)} ${n(top + h * 0.48)}L${n(x + w / 4)} ${n(top)}M${n(x + w)} ${n(top + h * 0.48)}L${n(x + (w * 3) / 4)} ${n(top)}`, timber, lw)
  // Windows: two rows, warm.
  const ww = w * 0.12
  const wh = h * 0.22
  for (const row of [0.14, 0.62]) {
    for (const col of [0.18, 0.44, 0.7]) {
      if (r() < 0.2) continue
      const wx = x + w * col
      const wy = top + h * row
      s.glow(wx + ww / 2, wy + wh / 2, ww * 1.6, '#ffb54a', 0.5 * (1 - haze))
      s.rect(wx - 2, wy - 2, ww + 4, wh + 4, timber)
      s.rect(wx, wy, ww, wh, haze > 0.3 ? '#e9b56a' : '#ffd27a')
      s.rect(wx + ww / 2 - 1, wy, 2, wh, timber)
    }
  }
  // Chimney and smoke, before the roof so the roof covers its foot.
  const cx = x + w * 0.72
  s.rect(cx, top - roof * 0.95, w * 0.09, roof * 0.7, '#5c4038')
  s.rect(cx - 3, top - roof * 0.98, w * 0.09 + 6, 8, '#eef3fb')
  const smoke = smooth([[cx + w * 0.045, top - roof], [cx + w * 0.02, top - roof - 40], [cx + w * 0.07, top - roof - 80], [cx + w * 0.03, top - roof - 120]])
  if (!s.lite) s.line(smoke, '#cfd3e6', w * 0.07, `opacity=".16" class="vsm"`)
  if (!s.lite) s.line(smoke, '#dfe2ef', w * 0.04, `opacity=".14" class="vsm2"`)
  // The gable roof: snow on top, a dark eave line under it, lights along the eave.
  const eave: Pt[] = [[x - w * 0.08, top + 6], [x + w / 2, top - roof], [x + w * 1.08, top + 6]]
  s.path(poly([[x - w * 0.08, top + 6], [x + w / 2, top - roof], [x + w * 1.08, top + 6], [x + w * 1.08, top + 14], [x - w * 0.08, top + 14]]), '#3b2b25')
  s.path(poly([[x - w * 0.1, top + 4], [x + w / 2, top - roof - 6], [x + w * 1.1, top + 4], [x + w * 0.5, top - roof * 0.2]]), '#eef3fb')
  s.path(poly([[x + w / 2, top - roof - 6], [x + w * 1.1, top + 4], [x + w * 0.62, top - roof * 0.15]]), '#c3cde3')
  s.path(smooth([[x - w * 0.1, top + 4], [x + w * 0.2, top + 12], [x + w * 0.5, top + 8], [x + w * 0.8, top + 13], [x + w * 1.1, top + 4]]), '#e3e9f5')
  if (haze < 0.3) bulbs(s, swag(eave[0]!, eave[1]!, 0, 10).concat(swag(eave[1]!, eave[2]!, 0, 10)), 1, ['#ffe1a0', '#ffd27a'], seed + 3, 2.6)
}

function streetLamp(s: Sheet, x: number, base: number, h: number): void {
  s.rect(x - 2.5, base - h, 5, h, '#2b2733')
  s.glow(x, base - h - 8, h * 0.55, '#ffc46b', 0.7, 'vgl')
  s.path(poly([[x - 9, base - h - 18], [x + 9, base - h - 18], [x + 6, base - h], [x - 6, base - h]]), '#ffe2a6')
  s.rect(x - 11, base - h - 22, 22, 5, '#2b2733')
}

/** A decorated tree: tiers of needles, snow on the tips, gold tinsel, baubles, lights and a star. */
function christmasTree(s: Sheet, cx: number, top: number, bottom: number, half: number, seed: number): void {
  const r = rng(seed)
  s.glow(cx, (top + bottom) / 2 + 60, half * 2.2, '#ffb347', 0.35)
  s.rect(cx - 26, bottom - 30, 52, 60, '#4a2c1c')
  const tiers = 7
  const span = bottom - top
  const shape: [number, number, number][] = []
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1)
    const ty = top + 40 + span * 0.78 * t
    const by = ty + span * 0.24
    const hw = half * (0.22 + 0.78 * t)
    shape.push([ty, by, hw])
  }
  for (const [ty, by, hw] of shape) {
    const pts: Pt[] = [[cx, ty]]
    const teeth = 7
    for (let k = 0; k <= teeth; k++) pts.push([cx + hw - (2 * hw * k) / teeth, by - (k % 2 ? 18 : 0) + (r() - 0.5) * 8])
    s.path(poly(pts), '#163a2c')
    s.path(poly([[cx, ty], [cx - hw * 0.15, by - 10], [cx - hw, by]]), '#225a40', 'opacity=".8"')
    // Snow on the tips.
    for (let k = 0; k < 4; k++) {
      const tx = cx + (r() - 0.5) * hw * 1.6
      s.ellipse(tx, by - 14 - r() * 20, 16 + r() * 12, 6, '#eef3fb', 'opacity=".9"')
    }
  }
  // Tinsel: gold swags across the tree.
  for (let i = 1; i < tiers; i++) {
    const [ty, by, hw] = shape[i]!
    const y = (ty + by) / 2
    s.line(smooth([[cx - hw * 0.85, y - 18], [cx - hw * 0.3, y + 10], [cx + hw * 0.3, y + 4], [cx + hw * 0.85, y - 22]]), '#e6b64a', 5, 'opacity=".9"')
  }
  // Baubles and lights inside the outline.
  const inside = (): Pt => {
    for (;;) {
      const y = top + 70 + r() * (span - 90)
      const t = (y - top) / span
      const hw = half * 0.92 * t
      const x = cx + (r() * 2 - 1) * hw
      if (Math.abs(x - cx) < hw) return [x, y]
    }
  }
  const baubles = ['#c4313b', '#e2a93b', '#cfd6df', '#b8323e', '#f0c35a']
  for (let i = 0; i < 26; i++) {
    const [x, y] = inside()
    const rad = 9 + r() * 8
    s.circle(x, y, rad, baubles[i % baubles.length]!)
    s.circle(x - rad * 0.35, y - rad * 0.35, rad * 0.3, '#ffffff', 'opacity=".7"')
  }
  const lights: Pt[] = []
  for (let i = 0; i < 28; i++) lights.push(inside())
  bulbs(s, lights, 1, ['#fff0c0', '#ffd27a', '#ffe9a8'], seed + 9, 3.6)
  // The star.
  const star: Pt[] = []
  for (let k = 0; k < 10; k++) {
    const a = -Math.PI / 2 + (k * Math.PI) / 5
    const rr = k % 2 ? 14 : 34
    star.push([cx + Math.cos(a) * rr, top + 10 + Math.sin(a) * rr])
  }
  s.glow(cx, top + 10, 110, '#ffd66b', 0.75, 'vgl')
  s.path(poly(star), '#ffd45c')
}

function gift(s: Sheet, x: number, y: number, w: number, h: number, box: string, ribbon: string): void {
  s.rect(x, y, w, h, box)
  s.rect(x, y, w, h * 0.22, box, 'opacity=".85"')
  s.rect(x + w / 2 - 6, y, 12, h, ribbon)
  s.rect(x, y + h * 0.1, w, 8, ribbon)
  s.path(`M${x + w / 2} ${y}C${x + w / 2 - 30} ${y - 26} ${x + w / 2 - 34} ${y + 6} ${x + w / 2} ${y}C${x + w / 2 + 30} ${y - 26} ${x + w / 2 + 34} ${y + 6} ${x + w / 2} ${y}Z`, ribbon)
}

export function christmasHearthEve(): Painted {
  return {
    canvas: christmasHearthCanvas(),
    average: '#73655d',
    tint: { snow: '#f4f1ff', firefly: '#ffd27a', beam: '#ffe0b0' },
    live: { css: LIVE_CSS, body: '' },
    vector: (prefix, lite) => {
      const s = new Sheet(prefix, lite)
      // Sky, moonglow, stars.
      s.rect(0, 0, W, H, s.lin('sky', [[0, '#161a3d'], [0.42, '#2f2c5e'], [0.62, '#5a4876'], [0.75, '#7d5f84']]))
      s.glow(1060, 420, 420, '#f2c9a8', 0.35)
      starfield(s, 11, 55, 360)
      // Far and near mountains with snowy shoulders.
      const far = ridge(3, 360, 70, 120)
      s.path(`${smooth(far)}L${W + 40} ${H}L-40 ${H}Z`, '#4a4776')
      s.line(smooth(far), '#8d8fb8', 4, 'opacity=".45"')
      const near = ridge(7, 420, 50, 90)
      s.path(`${smooth(near)}L${W + 40} ${H}L-40 ${H}Z`, '#353763')
      const r = rng(21)
      // The far pines, all in one shape, and their snowy tips in another.
      let pines = ''
      let tips = ''
      for (let x = -20; x < W; x += 26 + r() * 20) {
        const y = 430 - r() * 40
        const h = 26 + r() * 30
        pines += poly([[x, y - h], [x + h * 0.32, y], [x - h * 0.32, y]])
        tips += poly([[x, y - h], [x + h * 0.14, y - h * 0.55], [x - h * 0.14, y - h * 0.55]])
      }
      s.path(pines, '#262a4d')
      s.path(tips, '#a9b0cf', 'opacity=".7"')
      // The snowy ground of the village.
      s.rect(0, 455, W, H - 455, s.lin('ground', [[0, '#b7c1dc'], [1, '#e3e9f5']]))
      // The far village in the middle, hazed, then nearer houses at the sides.
      for (const [x, w, h] of [[560, 120, 80], [680, 100, 70], [790, 130, 86], [930, 110, 74]] as const) house(s, x, 470, w, h, h * 0.62, 0.45, x)
      streetLamp(s, 600, 520, 70)
      streetLamp(s, 960, 516, 66)
      snowPine(s, 1010, 520, 300, 150, SNOW, 5)
      snowPine(s, 470, 500, 210, 110, SNOW, 6)
      house(s, 160, 500, 260, 170, 130, 0, 31)
      house(s, 1170, 505, 250, 160, 125, 0, 37)
      house(s, 1440, 500, 200, 150, 110, 0, 41)
      snowPine(s, 40, 540, 400, 190, SNOW, 9)
      streetLamp(s, 440, 560, 90)
      // Snow drifts against the far side of the railing.
      s.path(smooth([[0, 560], [300, 540], [700, 556], [1100, 538], [1600, 552], [1600, 600], [0, 600]], true), '#e8edf7')

      // ---- the porch ----
      const wood = s.lin('wood', [[0, '#8e5f39'], [0.5, '#6b4428'], [1, '#3f2616']], [0, 0, 1, 0])
      // Ceiling and top beam.
      s.path(poly([[980, 0], [W, 0], [W, 40], [980, 40]]), '#3a2417')
      let joists = ''
      for (let x = 1000; x < W; x += 60) joists += `M${x} 0h6v40h-6Z`
      s.path(joists, '#2a190f')
      s.rect(0, 40, W, 42, wood)
      s.rect(0, 78, W, 6, '#2a190f')
      // Posts and braces.
      for (const [x, w, to] of [[80, 74, H], [690, 58, 745], [1110, 54, 700]] as const) {
        s.rect(x, 0, w, to, wood)
        s.rect(x + w - 8, 0, 8, to, '#2f1c10', 'opacity=".6"')
      }
      s.path(poly([[154, 84], [154, 130], [300, 84]]), '#5a3822')
      s.path(poly([[690, 84], [690, 124], [580, 84]]), '#5a3822')
      s.path(poly([[748, 84], [748, 124], [860, 84]]), '#5a3822')
      // Garlands along the beam, with bows where they meet the posts.
      garland(s, swag([154, 92], [690, 92], 70), 1)
      garland(s, swag([748, 92], [1110, 92], 55), 2)
      garland(s, swag([1164, 92], [W + 20, 92], 50), 3)
      garland(s, [[118, 100], [96, 220], [140, 340], [98, 460], [134, 560]], 4, 24)
      bow(s, 118, 98, 1.1)
      bow(s, 718, 98, 1)
      bow(s, 1136, 98, 1)
      // A lantern hanging from the middle post.
      s.line('M748 150L812 150L812 176', '#24160d', 6)
      s.glow(812, 214, 150, '#ffc46b', 0.6, 'vgl')
      s.path(poly([[790, 180], [834, 180], [828, 246], [796, 246]]), '#ffe0a0')
      s.rect(784, 172, 56, 10, '#24160d')
      s.rect(790, 244, 44, 8, '#24160d')
      s.rect(810, 180, 4, 66, '#24160d', 'opacity=".6"')
      // The railing: top rail with snow, balusters, bottom rail.
      let balusters = ''
      for (let x = 10; x < W; x += 44) balusters += `M${x} 574h14v150h-14Z`
      s.path(balusters, '#6b4428')
      s.rect(0, 548, W, 28, wood)
      s.path(smooth([[0, 548], [200, 540], [420, 546], [690, 540], [900, 546], [1200, 540], [W, 546], [W, 552], [0, 552]], true), '#eef3fb')
      s.rect(0, 718, W, 22, '#5a3822')
      garland(s, swag([154, 572], [690, 572], 46), 5, 24)
      garland(s, swag([748, 572], [1110, 572], 40), 6, 24)
      bow(s, 420, 560, 0.9)
      bow(s, 930, 560, 0.9)
      // The deck, warm with lamplight, planks running away from us.
      s.path(poly([[0, 740], [W, 740], [W, H], [0, H]]), s.lin('deck', [[0, '#5c3a24'], [1, '#7c5033']]))
      let planks = ''
      for (let k = -10; k <= 20; k++) {
        const bx = k * 110
        planks += `M${n(800 + (bx - 800) * 0.25)} 740L${n(bx)} ${H}`
      }
      s.line(planks, '#3e2516', 3, 'opacity=".55"')
      s.glow(1300, 820, 520, '#ffb347', 0.3, '', 160)
      s.glow(760, 790, 380, '#ffc46b', 0.18, '', 110)
      s.path(smooth([[0, 742], [260, 752], [520, 746], [800, 756], [1100, 748], [1100, 760], [800, 768], [400, 762], [0, 770]], true), '#e8edf7', 'opacity=".55"')
      s.path(smooth([[0, 840], [70, 850], [130, 880], [110, H], [0, H]], true), '#e8edf7', 'opacity=".5"')
      // The tree and its gifts.
      christmasTree(s, 1385, 70, 830, 250, 77)
      gift(s, 1170, 800, 110, 80, '#b8283a', '#f0c35a')
      gift(s, 1300, 815, 130, 85, '#e0b048', '#c8283a')
      gift(s, 1460, 790, 110, 95, '#a8202f', '#f0c35a')

      return s.done()
    },
  }
}

// ---------- Snowy Lantern Pavilion ----------

/** A round paper lantern, red with gold caps and a tassel, glowing; it sways a little. */
function lantern(s: Sheet, x: number, y: number, k: number, cls: string): void {
  s.line(`M${x} ${y - 70 * k}L${x} ${y - 40 * k}`, '#2a1a14', 3)
  s.group(`class="${cls}"`)
  s.glow(x, y, 120 * k, '#ff7a4a', 0.55, 'vgl')
  s.ellipse(x, y, 38 * k, 44 * k, '#d8402e')
  s.ellipse(x, y, 26 * k, 44 * k, '#ef5f3c', 'opacity=".8"')
  s.ellipse(x, y, 12 * k, 44 * k, '#ff9a5a', 'opacity=".55"')
  for (const dx of [-22, 0, 22]) s.line(`M${n(x + dx * k)} ${n(y - 42 * k)}Q${n(x + dx * 1.4 * k)} ${n(y)} ${n(x + dx * k)} ${n(y + 42 * k)}`, '#9c2a1e', 1.6, 'opacity=".7"')
  s.rect(x - 18 * k, y - 48 * k, 36 * k, 9 * k, '#d9a441')
  s.rect(x - 18 * k, y + 40 * k, 36 * k, 9 * k, '#d9a441')
  s.line(`M${x} ${y + 49 * k}L${x} ${y + 92 * k}`, '#c8402e', 5 * k)
  s.end()
}

/** A stone lantern with a lit window and a snowy cap. */
function stoneLantern(s: Sheet, x: number, base: number, h: number): void {
  const k = h / 100
  s.rect(x - 9 * k, base - 46 * k, 18 * k, 46 * k, '#8d92a6')
  s.rect(x - 24 * k, base - 8 * k, 48 * k, 8 * k, '#7a7f94')
  s.rect(x - 20 * k, base - 76 * k, 40 * k, 30 * k, '#8d92a6')
  s.glow(x, base - 61 * k, 60 * k, '#ffc46b', 0.6, 'vgl')
  s.rect(x - 10 * k, base - 72 * k, 20 * k, 22 * k, '#ffd88a')
  s.path(poly([[x - 34 * k, base - 76 * k], [x, base - 100 * k], [x + 34 * k, base - 76 * k]]), '#6f7489')
  s.path(smooth([[x - 36 * k, base - 76 * k], [x - 12 * k, base - 98 * k], [x, base - 104 * k], [x + 12 * k, base - 98 * k], [x + 36 * k, base - 76 * k]]), '#eef3fb')
}

/** An upswept tiled roof from x0 to x1 at height y, its corners lifting; snow along its top. */
function upswept(s: Sheet, x0: number, x1: number, y: number, depth: number, color: string): void {
  const mid = (x0 + x1) / 2
  // A hipped roof: a ridge on top, two sweeping slopes whose eaves lift at both corners.
  const ridgeY = y - depth
  s.path(`M${x0 + 50} ${ridgeY}L${x1 - 50} ${ridgeY}L${x1 + 10} ${y - 4}Q${x1 + 34} ${y - 2} ${x1 + 44} ${y - 22}L${x1 + 30} ${y + 14}Q${mid} ${y + 26} ${x0 - 30} ${y + 14}L${x0 - 44} ${y - 22}Q${x0 - 34} ${y - 2} ${x0 - 10} ${y - 4}Z`, color)
  for (let x = x0; x < x1; x += 16) s.line(`M${x} ${ridgeY + 6}L${x + (x - mid) * 0.08} ${y + 14}`, '#1d2133', 2, 'opacity=".6"')
  // Snow on the slopes, thicker at the top.
  s.path(`M${x0 + 46} ${ridgeY - 6}L${x1 - 46} ${ridgeY - 6}L${x1} ${y - 14}Q${mid} ${y - depth * 0.3} ${x0} ${y - 14}Z`, '#e9eef8', 'opacity=".92"')
  s.rect(x0 + 40, ridgeY - 10, x1 - x0 - 80, 10, '#30364c')
  s.line(`M${x0 - 30} ${y + 14}Q${mid} ${y + 26} ${x1 + 30} ${y + 14}`, '#eef3fb', 5, 'opacity=".8"')
}

export function snowyLanternPavilion(): Painted {
  return {
    canvas: snowyPavilionCanvas(),
    average: '#7b788a',
    tint: { snow: '#f2f5ff', firefly: '#ffb46a', beam: '#ffd4a8' },
    live: { css: LIVE_CSS, body: '' },
    vector: (prefix, lite) => {
      const s = new Sheet(prefix, lite)
      s.rect(0, 0, W, H, s.lin('sky', [[0, '#111a3a'], [0.4, '#27305e'], [0.6, '#4b4778'], [0.72, '#7a6a92']]))
      starfield(s, 13, 80, 320, 700)
      // A crescent moon.
      s.glow(1200, 130, 170, '#f6eed2', 0.4)
      s.path('M1200 86A44 44 0 1 1 1200 174A36 44 0 1 0 1200 86Z', '#f6eed2')
      // Misty far trees.
      const far = ridge(17, 390, 60, 60, 600)
      s.path(`${smooth(far)}L${W + 40} 470L600 470Z`, '#3d4373', 'opacity=".85"')
      s.line(smooth(far), '#9aa3cc', 3, 'opacity=".5"')
      // The courtyard wall with its tiled cap and round lattice windows.
      s.rect(560, 386, W, 92, s.lin('wall', [[0, '#cfd3e3'], [1, '#a9aec6']]))
      s.rect(540, 370, W, 18, '#2b3148')
      s.path(smooth([[540, 372], [900, 364], [1300, 370], [W, 364], [W, 374], [540, 378]], true), '#eef3fb')
      for (const cx of [1000, 1170]) {
        s.circle(cx, 430, 26, '#3b4058')
        for (const d of [-12, 0, 12]) {
          s.rect(cx + d - 1.5, 406, 3, 48, '#a9aec6')
          s.rect(cx - 24, 430 + d - 1.5, 48, 3, '#a9aec6')
        }
      }
      // A bare tree behind the wall on the right, snow along its branches.
      const branches = ['M1480 480C1478 400 1470 330 1490 250', 'M1484 380C1440 340 1420 300 1380 290', 'M1488 320C1530 280 1560 260 1600 250', 'M1486 270C1460 230 1450 200 1420 180', 'M1488 260C1510 220 1540 200 1570 170']
      for (const b of branches) {
        s.line(b, '#2e2a36', 7)
        s.line(b, '#e6ebf6', 2.5, 'opacity=".7" transform="translate(0 -3)"')
      }
      // The gate hall at the right, two roofs, a warm doorway, red lanterns.
      s.rect(1290, 290, 310, 190, '#6b2f2a')
      s.rect(1330, 210, 240, 90, '#7a3530')
      s.glow(1420, 420, 120, '#ffb45a', 0.5)
      s.rect(1385, 360, 72, 120, '#ffc778')
      s.rect(1419, 360, 4, 120, '#7a3530')
      upswept(s, 1340, 1560, 214, 70, '#3a4160')
      upswept(s, 1300, W + 60, 300, 56, '#3a4160')
      lantern(s, 1330, 352, 0.55, 'vsw')
      lantern(s, 1530, 352, 0.55, 'vsw2')
      // The frozen pond with lotus leaves.
      s.path(smooth([[780, 590], [1000, 560], [1300, 570], [1600, 560], [1600, 730], [1200, 740], [860, 720]], true), s.lin('ice', [[0, '#8b9ec2'], [1, '#b4c4de']]))
      s.line('M900 640L980 620L1060 650M1180 600L1260 640L1330 625M1400 680L1480 650', '#e4ebf7', 2, 'opacity=".6"')
      const lr = rng(5)
      for (let i = 0; i < 9; i++) {
        const x = 880 + lr() * 680
        const y = 600 + lr() * 110
        s.ellipse(x, y, 26 + lr() * 14, 9, '#2f5a4a')
        s.ellipse(x - 4, y - 3, 16, 4, '#e9eef8', 'opacity=".8"')
      }
      s.ellipse(1240, 652, 8, 12, '#f0b6c8')
      s.line('M1240 664L1240 690', '#2f5a4a', 3)
      // The stone bridge, an arch with a snowy rail.
      s.path('M820 600C880 520 1100 520 1170 590L1170 610C1100 560 880 560 820 620Z', '#8a8fa3')
      s.path('M860 610C920 556 1070 556 1130 606L1130 640L860 640Z', '#2c3147', 'opacity=".55"')
      s.line('M820 596C880 516 1100 516 1170 586', '#eef3fb', 9)
      for (let t = 0; t <= 6; t++) {
        const x = 830 + t * 55
        const y = 590 - Math.sin((t / 6) * Math.PI) * 70
        s.rect(x - 5, y - 36, 10, 36, '#7a7f94')
        s.ellipse(x, y - 38, 8, 4, '#eef3fb')
      }
      s.line(smooth(Array.from({ length: 7 }, (_, t) => [830 + t * 55, 560 - Math.sin((t / 6) * Math.PI) * 70] as Pt)), '#7a7f94', 6)
      // A snowy pine with layered pads, between the pavilion and the bridge.
      s.line('M830 520C800 460 860 420 820 360C790 310 840 280 830 230', '#3a2a24', 14)
      for (const [x, y, w] of [[760, 320, 90], [880, 300, 100], [700, 380, 80], [900, 380, 90], [820, 240, 80], [800, 420, 110]] as const) {
        s.ellipse(x, y, w, w * 0.32, '#21403a')
        s.ellipse(x - 6, y - w * 0.16, w * 0.88, w * 0.18, '#eef3fb')
      }
      stoneLantern(s, 780, 600, 110)
      stoneLantern(s, 1210, 570, 90)
      // The snowy ground and steps.
      s.path(smooth([[0, 600], [400, 590], [780, 600], [860, 720], [1200, 742], [W, 730], [W, H], [0, H]], true), s.lin('snow', [[0, '#c7d0e6'], [1, '#e2e8f4']]))
      for (let k = 0; k < 3; k++) {
        s.rect(80 + k * 40, 620 + k * 34, 640 - k * 60, 30, '#9da3b8')
        s.rect(80 + k * 40, 616 + k * 34, 640 - k * 60, 10, '#eef3fb')
      }
      // The stone balustrade along the front right.
      s.rect(760, 740, W - 760, 18, '#8d92a6')
      s.rect(760, 780, W - 760, 14, '#7a7f94')
      for (let x = 780; x < W; x += 34) s.rect(x, 756, 14, 26, '#7a7f94')
      for (let x = 760; x < W; x += 210) {
        s.rect(x, 714, 30, 90, '#8d92a6')
        s.ellipse(x + 15, 712, 20, 8, '#eef3fb')
      }
      s.path(smooth([[760, 742], [1000, 734], [1300, 742], [W, 734], [W, 744], [760, 746]], true), '#eef3fb')
      stoneLantern(s, 1020, 730, 80)

      // ---- the pavilion on the left ----
      const pillar = s.lin('pillar', [[0, '#8a4429'], [0.5, '#6a3520'], [1, '#3e1d12']], [0, 0, 1, 0])
      s.rect(296, 190, 30, 430, '#4a2516')
      // Railing and bench.
      s.rect(0, 470, 720, 18, '#6a3a24')
      for (let x = 10; x < 720; x += 36) s.rect(x, 486, 12, 80, '#5a2f1d')
      s.rect(0, 560, 720, 22, '#5a2f1d')
      s.path(smooth([[0, 470], [200, 462], [460, 468], [720, 462], [720, 472], [0, 474]], true), '#eef3fb')
      s.rect(40, 520, 640, 16, '#7a4429')
      for (const x of [30, 520]) {
        s.rect(x, 190, 46, 450, pillar)
      }
      // The roof: a deep sweeping eave lifting at its tip, tiled, with snow along the top.
      s.path('M-40 0L760 0C820 0 880 10 940 -10L960 20C900 80 820 130 700 150L-40 176Z', '#2a2f44')
      for (let x = -20; x < 900; x += 22) s.line(`M${x} ${n(10 + x * 0.02)}L${x} ${n(150 - x * 0.02)}`, '#1d2133', 3, 'opacity=".6"')
      s.path('M-40 176L700 150C820 130 900 80 960 20L972 34C912 100 830 150 704 170L-40 200Z', '#e9eef8')
      s.path('M-40 200L704 170L700 196L-40 222Z', '#6a3520')
      for (let x = 0; x < 700; x += 40) s.rect(x, 178 + (700 - x) * 0.028, 22, 12, '#8a4a2a', 'opacity=".7"')
      // String lights under the eave and the lanterns.
      bulbs(s, swag([0, 230], [700, 206], 40, 40), 1, ['#ffe1a0', '#ffd27a'], 8, 3.2)
      lantern(s, 70, 290, 1, 'vsw')
      lantern(s, 220, 340, 0.8, 'vsw2')
      lantern(s, 420, 310, 0.9, 'vsw')
      lantern(s, 600, 280, 0.85, 'vsw2')
      // Snowy shrubs at the front left.
      const sr = rng(9)
      for (let i = 0; i < 7; i++) {
        const x = sr() * 420
        const y = 800 + sr() * 70
        s.ellipse(x, y, 60 + sr() * 30, 34, '#20403a')
        s.ellipse(x - 6, y - 16, 50 + sr() * 20, 16, '#eef3fb')
      }

      return s.done()
    },
  }
}
