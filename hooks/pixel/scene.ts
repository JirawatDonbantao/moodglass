// Puts a painted canvas, its overlay and the dim veil together into the scene's SVG, and keeps each one built once.

import { brushSvg } from '../paint/brush'
import { Canvas, PH, PW } from './canvas'
import { overlayOf } from './overlays'
import type { Overlay, OverlayTint } from './overlays'

/** What a scene's painter hands back. A pixel scene gives its canvas; an illustration gives smooth vector art drawn
 *  on a 1600×900 sheet (ids made unique by the prefix it is given) and the average color of its picture, which the
 *  contrast check reads. Either may add its own small motion and its overlay colors. */
export type Painted = {
  canvas?: Canvas
  vector?: (prefix: string, lite?: boolean) => { defs: string; body: string }
  average?: string
  live?: { css: string; body: string }
  tint?: OverlayTint
}

/** How a scene is drawn: hard-edged pixels, the pixels repainted with a brush, or a smooth illustration. */
export type RenderStyle = 'pixel' | 'painted' | 'illustration'
/** The style a scene was first drawn in: an illustration if it has one, else pixel art. */
export const renderStyleOf = (painter: Painter): RenderStyle => (paintOnce(painter).vector !== undefined ? 'illustration' : 'pixel')
/** Every style a scene can be shown in: a pixel canvas gives Pixel and Painted, vector art gives Illustration. */
export function stylesOf(painter: Painter): RenderStyle[] {
  const p = paintOnce(painter)
  const out: RenderStyle[] = []
  if (p.canvas !== undefined) out.push('pixel', 'painted')
  if (p.vector !== undefined) out.push('illustration')

  return out
}
/** The style asked for if the scene has it; otherwise the nearest it has (Painted stands in for Illustration and the
 *  other way round, as both are smooth), and last its own. */
export function styleFor(painter: Painter, wanted: RenderStyle): RenderStyle {
  const has = stylesOf(painter)
  if (has.includes(wanted)) return wanted
  if (wanted === 'illustration' && has.includes('painted')) return 'painted'
  if (wanted === 'painted' && has.includes('illustration')) return 'illustration'

  return renderStyleOf(painter)
}

/** The side of an illustration's sheet, which is drawn at five times the pixel grid. */
export const SHEET = { w: 1600, h: 900 }
export type Painter = () => Painted

const painted = new Map<Painter, Painted>()
const prefixes = new Map<Painter, string>()

/** Pattern ids unique to each scene, so two scenes on one page never borrow each other's dithers. */
function prefixOf(painter: Painter): string {
  let p = prefixes.get(painter)
  if (p === undefined) {
    p = `p${prefixes.size.toString(36)}d`
    prefixes.set(painter, p)
  }

  return p
}
const worlds = new Map<Painter, Map<RenderStyle, { defs: string; body: string }>>()

export function paintOnce(painter: Painter): Painted {
  let p = painted.get(painter)
  if (p === undefined) {
    p = painter()
    painted.set(painter, p)
  }

  return p
}

function worldOf(painter: Painter, style: RenderStyle): { defs: string; body: string } {
  let byStyle = worlds.get(painter)
  if (byStyle === undefined) worlds.set(painter, (byStyle = new Map()))
  let w = byStyle.get(style)
  if (w === undefined) {
    const p = paintOnce(painter)
    if (style === 'illustration' && p.vector !== undefined) {
      const v = p.vector(prefixOf(painter))
      w = { defs: v.defs, body: `<g transform="scale(${PW / SHEET.w})">${v.body}</g>` }
    } else if (style === 'painted') w = brushSvg(p.canvas!, `${prefixOf(painter)}b`)
    else w = p.canvas!.toSvg(prefixOf(painter))
    byStyle.set(style, w)
  }

  return w
}

const ROOT = (w: number, h: number, crisp = true) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice"${crisp ? ' shape-rendering="crispEdges"' : ''}>`

/** The full scene: the world, a dim veil over it, then the overlay and the scene's own motion. */
export function compose(painter: Painter, opts: { overlay: Overlay; dim: number; dimColor: string; motion: boolean; speed?: number; style?: RenderStyle }): string {
  const style = styleFor(painter, opts.style ?? renderStyleOf(painter))
  const world = worldOf(painter, style)
  const p = paintOnce(painter)
  const over = overlayOf(opts.overlay, p.tint)
  let css = (p.live?.css ?? '') + over.css
  if (opts.speed !== undefined && opts.speed !== 1) {
    const f = opts.speed
    css = css.replace(/(\d*\.?\d+)s\b/g, (_, v: string) => `${Math.round(Number(v) * f * 100) / 100}s`)
  }
  css += opts.motion ? '@media (prefers-reduced-motion: reduce){*{animation:none !important}}' : '*{animation:none !important}'
  const veil = opts.dim > 0 ? `<rect width="${PW}" height="${PH}" fill="${opts.dimColor}" opacity="${opts.dim / 100}"/>` : ''

  // Pixel scenes keep hard edges; painted and illustrated ones are drawn smooth. The overlays are pixels either way.
  const crisp = style === 'pixel'
  const overBody = crisp ? over.body : `<g shape-rendering="crispEdges">${over.body}</g>`

  return `${ROOT(PW, PH, crisp)}<defs>${world.defs}</defs><style>${css}</style>${world.body}${p.live?.body ?? ''}${veil}${overBody}</svg>`
}

const thumbs = new Map<string, string>()
const thumbIds = new Map<Painter, number>()

/** A small still picture in a style: pixels shrunk by four (each dither read as its solid color), the canvas shrunk
 *  by two and repainted, or the illustration itself drawn light. */
export function thumb(painter: Painter, wanted: RenderStyle = renderStyleOf(painter)): string {
  const style = styleFor(painter, wanted)
  let id = thumbIds.get(painter)
  if (id === undefined) thumbIds.set(painter, (id = thumbIds.size))
  const key = `${id}|${style}`
  let t = thumbs.get(key)
  if (t === undefined) {
    const p = paintOnce(painter)
    if (style === 'illustration') {
      // An illustration's thumbnail is the picture itself, still, with ids of its own.
      const v = p.vector!(`t${prefixOf(painter)}`, true)
      t = `${ROOT(SHEET.w, SHEET.h, false)}<defs>${v.defs}</defs>${v.body}</svg>`
    } else if (style === 'painted') {
      const small = p.canvas!.shrink(2)
      const b = brushSvg(small, `t${prefixOf(painter)}b`, { budget: 16_000, wobble: 0.8, from: 2 })
      t = `${ROOT(small.w, small.h, false)}<defs>${b.defs}</defs>${b.body}</svg>`
    } else {
      const small = p.canvas!.shrink(4)
      const { body } = small.toSvg()
      t = `${ROOT(small.w, small.h)}${body}</svg>`
    }
    thumbs.set(key, t)
  }

  return t
}

/** One overlay alone, on a clear ground, for the preview page to lay over any scene. */
export function overlaySvg(kind: Overlay, tint?: OverlayTint): string {
  const over = overlayOf(kind, tint)

  return `${ROOT(PW, PH)}<style>${over.css}@media (prefers-reduced-motion: reduce){*{animation:none !important}}</style>${over.body}</svg>`
}
