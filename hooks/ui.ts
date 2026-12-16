// The pane's own drawings: theme cards, the active-theme swatch, switches, slider tracks and icons. Each is a small
// SVG the pane shows through its Svg element. Plain shapes and the system's sans-serif: no fonts, no pictures, no URLs.

import { EVENTS } from './events'
import { thumbSource } from './looks'
import type { RenderStyle } from './pixel/scene'
import type { Theme } from './themes'

const NS = 'xmlns="http://www.w3.org/2000/svg"'
const FONT = `font-family="system-ui,-apple-system,'Segoe UI',sans-serif"`
/** The accent the pane uses when no theme is on: the app's own warm orange. */
export const APP_ACCENT = '#d97757'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** The theme's thumbnail in a style as a nested drawing, sized to the box given. */
function nested(theme: Theme, w: number, h: number, style: RenderStyle): string {
  return thumbSource(theme, style).replace(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" /, `<svg x="0" y="0" width="${w}" height="${h}" `)
}

// ---------- icons (24×24, stroked) ----------

const ICON_PATHS: Record<string, string> = {
  pixel: '<path d="M4 4h7v7H4zM13 13h7v7h-7zM13 4h7v7h-7zM4 13h7v7H4z"/>',
  painted: '<path d="M20 4c-3.5 1.2-7.6 5.3-9.4 8.4l1.9 1.9C15.6 12.5 19 8.4 20 4z"/><path d="M10.3 13.2c-2.2 0-3.6 1.6-3.6 3.6 0 1.3-.9 2.3-2.2 2.6 1 .8 2.4 1.1 3.7 1.1 2.7 0 4.3-1.9 4.3-4z"/>',
  illustration: '<path d="M4 20l1.2-4.5L15.8 4.9a2 2 0 0 1 2.8 0l.5.5a2 2 0 0 1 0 2.8L8.5 18.8z"/><path d="M14 6.7l3.3 3.3"/>',
  auto: '<path d="M12 3l1.8 4.6L18.5 9l-4.7 1.6L12 15l-1.8-4.4L5.5 9l4.7-1.4z"/><path d="M18 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
  off: '<circle cx="12" cy="12" r="8"/><path d="M6.5 17.5l11-11"/>',
  snow: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/><path d="M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5"/>',
  rain: '<path d="M7 4l-2 5M13 4l-2 5M19 4l-2 5M8 13l-2 5M14 13l-2 5M20 13l-2 5"/>',
  sakura: '<path d="M12 11c-2-3-2-6 0-8 2 2 2 5 0 8zM12.6 12.2c3.4-.9 6.2.2 7.2 2.8-2.7.9-5.4-.1-7.2-2.8zM11.4 12.2c-3.4-.9-6.2.2-7.2 2.8 2.7.9 5.4-.1 7.2-2.8zM12 13c1 3.4.1 6.3-2.4 7.6-1-2.6-.2-5.4 2.4-7.6zM12 13c-1 3.4-.1 6.3 2.4 7.6 1-2.6.2-5.4-2.4-7.6z"/>',
  leaves: '<path d="M5 19C5 10 11 5 20 5c0 9-5 15-15 14z"/><path d="M5 19l9-9"/>',
  fireflies: '<circle cx="7" cy="8" r="1.6"/><circle cx="16" cy="6" r="1.2"/><circle cx="12" cy="14" r="2"/><circle cx="18" cy="17" r="1.4"/><circle cx="6" cy="18" r="1"/>',
  sunbeams: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
  // categories
  festivals: '<path d="M4 10h16v10H4zM3 7h18v3H3zM12 7v13"/><path d="M12 7c-1.5-3-5-3.5-5-1.2C7 7 9.5 7 12 7zM12 7c1.5-3 5-3.5 5-1.2C17 7 14.5 7 12 7z"/>',
  japan: '<path d="M3 6c6 1 12 1 18 0M5 10h14M7 6.6V21M17 6.6V21"/>',
  china: '<path d="M12 2v3M9 5h6M7 9c0-2 2-4 5-4s5 2 5 4v6c0 2-2 4-5 4s-5-2-5-4z"/><path d="M12 19v3M7 12h10"/>',
  nature: '<path d="M2 20l7-12 4 6 3-4 6 10z"/><path d="M7.5 10.5l1.5 1.5 1.5-1.5"/>',
  seasons: '<path d="M12 3a9 9 0 1 0 0 18z"/><path d="M12 3a9 9 0 0 1 0 18"/><path d="M16 9c-2 0-3 1.5-3 3.5 2 0 3-1.5 3-3.5z"/>',
  // controls
  shuffle: '<path d="M3 7h3c4 0 6 10 10 10h4M3 17h3c1.6 0 2.8-1.6 3.8-3.5M14.2 9.5C15.2 7.6 16.4 7 18 7h2"/><path d="M17.5 4.5L20 7l-2.5 2.5M17.5 14.5L20 17l-2.5 2.5"/>',
  power: '<path d="M12 3v8"/><path d="M7 6.5a7 7 0 1 0 10 0"/>',
  filter: '<path d="M4 5h16l-6 7v6l-4 2v-8z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
  moon: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',
  minus: '<path d="M6 12h12"/>',
  plus: '<path d="M6 12h12M12 6v12"/>',
  reset: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/>',
}

/** One icon, `size` pixels square, inside a box of `w`×`h` (to give a tile its width). */
export function iconSvg(name: string, color: string, size = 16, w = size, h = size, extra = ''): string {
  const k = size / 24
  const x = (w - size) / 2
  const y = (h - size) / 2

  return `<svg ${NS} viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><g transform="translate(${x} ${y}) scale(${k})" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON_PATHS[name] ?? ''}</g>${extra}</svg>`
}

/** An icon with a small accent dot at its top right: a filter that is on. */
export function iconWithDot(name: string, color: string, dot: string, size = 16): string {
  return iconSvg(name, color, size, size + 4, size + 2, `<circle cx="${size + 1}" cy="3" r="2.6" fill="${dot}"/>`)
}

/** The chevron of an accordion row: pointing right when closed, down when open. */
export function chevronSvg(open: boolean, color: string): string {
  const d = open ? 'M5 8l5 5 5-5' : 'M8 5l5 5-5 5'

  return `<svg ${NS} viewBox="0 0 20 20" width="12" height="12"><path d="${d}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
}

// ---------- the active theme's swatch ----------

export function swatchSvg(theme: Theme | undefined, accent: string, style: RenderStyle = theme?.renderStyle ?? 'pixel'): string {
  const size = 24
  if (theme === undefined) {
    return `<svg ${NS} viewBox="0 0 ${size} ${size}" width="${size}" height="${size}"><rect x="1" y="1" width="22" height="22" rx="6" fill="none" stroke="${accent}" stroke-width="1.5" stroke-dasharray="3 3"/></svg>`
  }

  return `<svg ${NS} viewBox="0 0 ${size} ${size}" width="${size}" height="${size}"><defs><clipPath id="sw"><rect width="${size}" height="${size}" rx="6"/></clipPath></defs><g clip-path="url(#sw)">${nested(theme, 43, size, style)}</g><rect x=".5" y=".5" width="23" height="23" rx="6" fill="none" stroke="${accent}" stroke-opacity=".7"/></svg>`
}

// ---------- theme cards ----------

/** A card's size in the pane: two to a row in a sidebar 260px wide. */
export const CARD = { w: 116, h: 65 } as const
const cards = new Map<string, string>()

/** A theme's 16:9 card: the scene, its name over a dark scrim, day or night, the festival badge, and a ring with a
 *  check when it is on. */
export function cardSvg(theme: Theme, isOn: boolean, accent: string, style: RenderStyle = theme.renderStyle): string {
  const key = `${theme.id}|${isOn ? accent : ''}|${style}`
  let c = cards.get(key)
  if (c !== undefined) return c
  const W = 160
  const H = 90
  const id = `c${theme.id.replace(/[^a-z0-9]/g, '')}`
  const title = theme.title.length > 24 ? `${theme.title.slice(0, 23)}…` : theme.title
  const night = theme.timeOfDay === 'night'
  const glyph = night
    ? '<path d="M150.5 13.2a5 5 0 0 1-6.3-6.3 5 5 0 1 0 6.3 6.3z" fill="#fff"/>'
    : '<circle cx="146" cy="10" r="2.6" fill="#fff"/><path d="M146 4.6v1.4M146 14v1.4M140.6 10H142M150 10h1.4M142.2 6.2l1 1M148.8 12.8l1 1M142.2 13.8l1-1M148.8 7.2l1-1" stroke="#fff" stroke-width="1.1" stroke-linecap="round"/>'
  const event = theme.event !== undefined ? EVENTS[theme.event].badge : undefined
  const pillW = event !== undefined ? 10 + event.length * 5.2 : 0
  const badge = event !== undefined
    ? `<rect x="5" y="4" width="${pillW}" height="13" rx="6.5" fill="rgba(10,10,14,.62)" stroke="${theme.roles.accent}" stroke-opacity=".9"/><text x="${5 + pillW / 2}" y="13.4" font-size="8.4" font-weight="600" fill="#fff" text-anchor="middle" ${FONT}>${esc(event)}</text>`
    : ''
  const ring = isOn
    ? `<rect x="1.5" y="1.5" width="${W - 3}" height="${H - 3}" rx="7" fill="none" stroke="${accent}" stroke-width="3"/><circle cx="${W - 12}" cy="${H - 13}" r="7" fill="${accent}"/><path d="M${W - 15.5} ${H - 13}l2.4 2.4 4.6-4.8" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`
    : ''
  c = `<svg ${NS} viewBox="0 0 ${W} ${H}" width="${CARD.w}" height="${CARD.h}"><defs><clipPath id="${id}k"><rect width="${W}" height="${H}" rx="8"/></clipPath><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".78"/></linearGradient></defs><g clip-path="url(#${id}k)">${nested(theme, W, H, style)}<rect y="44" width="${W}" height="46" fill="url(#${id}s)"/><circle cx="146" cy="10" r="7.5" fill="rgba(10,10,14,.45)"/>${glyph}${badge}<text x="8" y="${H - 9}" font-size="11" font-weight="600" fill="#fff" ${FONT}>${esc(title)}</text></g>${ring}</svg>`
  if (cards.size > 64) cards.clear()
  cards.set(key, c)

  return c
}

// ---------- controls ----------

/** A switch, on (the accent, the knob right) or off (grey, the knob left). */
export function switchSvg(on: boolean, accent: string): string {
  return `<svg ${NS} viewBox="0 0 34 20" width="34" height="20"><rect x="1" y="1" width="32" height="18" rx="9" fill="${on ? accent : '#7c8394'}" fill-opacity="${on ? 1 : 0.45}"/><circle cx="${on ? 24 : 10}" cy="10" r="7" fill="#fff"/></svg>`
}

/** A slim slider track for a value among steps: filled to the value, a round thumb on it, a tick at each step. */
export function trackSvg(steps: readonly number[], value: number, accent: string, auto: boolean, w = 132): string {
  const min = steps[0]!
  const max = steps[steps.length - 1]!
  const pad = 8
  const x = (v: number) => pad + ((v - min) / (max - min)) * (w - pad * 2)
  const at = x(Math.min(max, Math.max(min, value)))
  const ticks = steps.map(v => `<circle cx="${x(v).toFixed(1)}" cy="10" r="1.3" fill="${v <= value ? '#fff' : '#7c8394'}" fill-opacity="${v <= value ? 0.85 : 0.7}"/>`).join('')

  return `<svg ${NS} viewBox="0 0 ${w} 20" width="${w}" height="20"><rect x="${pad}" y="8.5" width="${w - pad * 2}" height="3" rx="1.5" fill="#7c8394" fill-opacity=".38"/><rect x="${pad}" y="8.5" width="${(at - pad).toFixed(1)}" height="3" rx="1.5" fill="${accent}" fill-opacity="${auto ? 0.6 : 1}"/>${ticks}<circle cx="${at.toFixed(1)}" cy="10" r="6" fill="#fff" stroke="${accent}" stroke-width="2"/></svg>`
}
