// The seven atmosphere overlays drawn over any scene: off, snow, rain, sakura, autumn leaves, fireflies and
// sunbeams. Each is a few layers of pixel particles moved by one CSS animation per layer (cheap for the app), in the
// scenes' own 320 by 180 grid. Falling layers step one pixel at a time, so flakes and petals stay crisp.

import { PH, PW, rng } from './canvas'

export type Overlay = 'off' | 'snow' | 'rain' | 'sakura' | 'leaves' | 'fireflies' | 'sunbeams'
export const OVERLAYS: readonly Overlay[] = ['off', 'snow', 'rain', 'sakura', 'leaves', 'fireflies', 'sunbeams']
export const OVERLAY_TITLES: Record<Overlay, string> = {
  off: 'Off',
  snow: 'Snow',
  rain: 'Rain',
  sakura: 'Sakura',
  leaves: 'Autumn Leaves',
  fireflies: 'Fireflies',
  sunbeams: 'Sunbeams',
}

/** Colors a scene can give its overlay so it belongs: the light of its beams, the glow of its fireflies. */
export type OverlayTint = { beam?: string; firefly?: string; rain?: string; snow?: string }

type Layer = { css: string; body: string }
type R = () => number

/** One layer of particles that loops forever: drawn twice, a screen apart, and moved one screen each loop. */
function drift(
  r: R,
  id: string,
  opts: { count: number; shapes: readonly string[]; colors: readonly string[]; opacity: number; seconds: number; dx: number; dy: number; sway?: number; swaySeconds?: number; y0?: number; y1?: number },
): Layer {
  const spanX = PW + Math.abs(opts.dx) + 20
  const startX = opts.dx > 0 ? -opts.dx - 10 : -10
  const byColor = new Map<string, string>()
  for (let i = 0; i < opts.count; i++) {
    const x = Math.floor(startX + r() * spanX)
    const y = Math.floor((opts.y0 ?? 0) + r() * ((opts.y1 ?? PH) - (opts.y0 ?? 0)))
    const shape = opts.shapes[Math.floor(r() * opts.shapes.length)]!
    const color = opts.colors[Math.floor(r() * opts.colors.length)]!
    const d = `M${x} ${y}${shape}M${x - opts.dx} ${y - opts.dy}${shape}`
    byColor.set(color, (byColor.get(color) ?? '') + d)
  }
  let paths = ''
  for (const [color, d] of byColor) paths += `<path fill="${color}" d="${d}"/>`
  const steps = Math.max(Math.abs(opts.dy), Math.abs(opts.dx))
  let css = `.${id}{animation:${id} ${opts.seconds}s steps(${steps}) infinite}@keyframes ${id}{to{transform:translate(${opts.dx}px,${opts.dy}px)}}`
  let body = `<g class="${id}" opacity="${opts.opacity}">${paths}</g>`
  if (opts.sway !== undefined) {
    css += `.${id}w{animation:${id}w ${opts.swaySeconds ?? 5}s ease-in-out infinite alternate}@keyframes ${id}w{from{transform:translateX(-${opts.sway}px)}to{transform:translateX(${opts.sway}px)}}`
    body = `<g class="${id}w">${body}</g>`
  }

  return { css, body }
}

const DOT = 'h1v1h-1z'
const DOT2 = 'h2v2h-2z'
const PLUS = 'm1 0h1v1h1v1h-1v1h-1v-1h-1v-1h1z'

function snow(r: R, t: OverlayTint): Layer[] {
  const near = t.snow ?? '#ffffff'

  return [
    drift(r, 'os1', { count: 80, shapes: [DOT], colors: ['#d7e2f5', '#e8eefa'], opacity: 0.55, seconds: 48, dx: 12, dy: PH, sway: 2, swaySeconds: 7 }),
    drift(r, 'os2', { count: 44, shapes: [DOT, DOT], colors: ['#f1f5fd', near], opacity: 0.85, seconds: 27, dx: 18, dy: PH, sway: 4, swaySeconds: 5 }),
    drift(r, 'os3', { count: 16, shapes: [DOT2, PLUS], colors: [near], opacity: 0.95, seconds: 15, dx: 26, dy: PH, sway: 7, swaySeconds: 4 }),
  ]
}

function rain(r: R, t: OverlayTint): Layer[] {
  const tone = t.rain ?? '#a8c2e6'
  const streak = 'h1v3h-1zm-1 3h1v3h-1z'
  const long = 'h1v4h-1zm-1 4h1v4h-1zm-1 4h1v3h-1z'
  const splashes: string[] = []
  for (let g = 0; g < 4; g++) {
    let d = ''
    for (let i = 0; i < 9; i++) {
      const x = Math.floor(r() * PW)
      const y = 150 + Math.floor(r() * 28)
      d += `M${x - 2} ${y}h1v1h-1zM${x} ${y - 1}h1v1h-1zM${x + 2} ${y}h1v1h-1z`
    }
    splashes.push(`<path class="orp" style="animation-delay:-${g * 0.4}s" fill="${tone}" d="${d}"/>`)
  }

  return [
    drift(r, 'or1', { count: 70, shapes: [streak], colors: [tone], opacity: 0.3, seconds: 1.7, dx: -36, dy: PH }),
    drift(r, 'or2', { count: 30, shapes: [long], colors: [tone, '#d7e4f5'], opacity: 0.45, seconds: 1.05, dx: -48, dy: PH }),
    {
      css: '.orp{opacity:0;animation:orp 1.6s steps(4) infinite}@keyframes orp{0%{opacity:0}25%{opacity:.5}50%{opacity:.2}75%,100%{opacity:0}}',
      body: splashes.join(''),
    },
  ]
}

function sakura(r: R): Layer[] {
  const petal = ['h2v1h-2z', 'h1v2h-1z', 'h2v1h1v1h-2z']

  return [
    drift(r, 'ok1', { count: 26, shapes: petal, colors: ['#f6b3cb', '#fbd3e1'], opacity: 0.75, seconds: 36, dx: -70, dy: PH, sway: 3, swaySeconds: 6 }),
    drift(r, 'ok2', { count: 12, shapes: ['h3v1h-3zm1 1h2v1h-2z', 'h2v2h-2zm2 1h1v1h-1z'], colors: ['#f08db1', '#f7b9cf', '#fde6ee'], opacity: 0.95, seconds: 21, dx: -90, dy: PH, sway: 8, swaySeconds: 4.5 }),
  ]
}

function leaves(r: R): Layer[] {
  const leaf = ['h2v1h1v1h-2v-1h-1z', 'h1v1h2v1h-1v1h-1z', 'm1 0h1v1h1v1h-3v-1h1z']

  return [
    drift(r, 'ol1', { count: 16, shapes: leaf, colors: ['#b8342a', '#d8692a', '#e2a63a'], opacity: 0.8, seconds: 32, dx: -60, dy: PH, sway: 5, swaySeconds: 6.5 }),
    drift(r, 'ol2', { count: 8, shapes: ['h3v1h1v2h-1v1h-3v-1h-1v-2h1z', 'm1 0h2v1h1v1h-1v1h-2v-1h-1v-1h1z'], colors: ['#c43a2c', '#e07a2c', '#eab445'], opacity: 0.95, seconds: 19, dx: -80, dy: PH, sway: 9, swaySeconds: 4 }),
  ]
}

function fireflies(r: R, t: OverlayTint): Layer[] {
  const glow = t.firefly ?? '#ffd56b'
  const groups: string[] = []
  const timing = [
    [4.2, 0, 13],
    [5.3, -1.6, 17],
    [3.8, -2.4, 15],
    [6.1, -0.9, 19],
  ]
  let css = '@keyframes ofp{0%,100%{opacity:.12}50%{opacity:1}}'
  for (let g = 0; g < 4; g++) {
    let halo = ''
    let core = ''
    for (let i = 0; i < 7; i++) {
      const side = r() < 0.5 ? r() * 110 : 210 + r() * 110
      const x = Math.floor(r() < 0.25 ? 110 + r() * 100 : side)
      const y = Math.floor(70 + r() * 105)
      halo += `M${x - 1} ${y - 1}${PLUS}`
      core += `M${x} ${y}${DOT}`
    }
    const [pulse, delay, wander] = timing[g]!
    css +=
      `.of${g}{animation:ofp ${pulse}s ease-in-out ${delay}s infinite}` +
      `.ofw${g}{animation:ofw${g} ${wander}s ease-in-out infinite alternate}` +
      `@keyframes ofw${g}{from{transform:translate(-${2 + g}px,${g % 2 ? 3 : -2}px)}to{transform:translate(${3 + g}px,${g % 2 ? -4 : 3}px)}}`
    groups.push(`<g class="ofw${g}"><g class="of${g}"><path fill="${glow}" opacity=".4" d="${halo}"/><path fill="#fff7c8" d="${core}"/></g></g>`)
  }

  return [{ css, body: groups.join('') }]
}

function sunbeams(r: R, t: OverlayTint): Layer[] {
  const beam = t.beam ?? '#fff1c4'
  const shafts = [
    [[-20, 0], [18, 0], [120, PH], [70, PH]],
    [[30, 0], [44, 0], [150, PH], [128, PH]],
    [[250, 0], [300, 0], [250, PH], [200, PH]],
    [[312, 0], [330, 0], [300, PH], [278, PH]],
  ] as const
  let body = ''
  shafts.forEach((pts, i) => {
    body += `<polygon class="ob${i % 2}" fill="${beam}" opacity="${i % 2 ? 0.1 : 0.14}" points="${pts.map(p => p.join(',')).join(' ')}"/>`
  })
  const dust = drift(r, 'od', { count: 40, shapes: [DOT], colors: [beam, '#ffffff'], opacity: 0.55, seconds: 70, dx: 24, dy: -PH, sway: 3, swaySeconds: 8 })

  return [
    {
      css: '.ob0{animation:ob 9s ease-in-out infinite alternate}.ob1{animation:ob 12s ease-in-out -4s infinite alternate}@keyframes ob{from{opacity:.05}to{opacity:.17}}',
      body,
    },
    dust,
  ]
}

/** An overlay's CSS and markup, ready to lay over a scene. */
export function overlayOf(kind: Overlay, tint: OverlayTint = {}): { css: string; body: string } {
  const r = rng(OVERLAYS.indexOf(kind) * 7919 + 11)
  const layers =
    kind === 'snow' ? snow(r, tint)
    : kind === 'rain' ? rain(r, tint)
    : kind === 'sakura' ? sakura(r)
    : kind === 'leaves' ? leaves(r)
    : kind === 'fireflies' ? fireflies(r, tint)
    : kind === 'sunbeams' ? sunbeams(r, tint)
    : []

  return { css: layers.map(l => l.css).join(''), body: layers.map(l => l.body).join('') }
}
