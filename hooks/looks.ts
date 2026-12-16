import type { ThemeBackdropGlass, ThemeColors, ThemeMessageRule, ThemeSetArgs, ThemeStyle } from 'claude-code'

import type { MoodArt, MoodBlur, MoodGlass, MoodSettings, MoodSpeed } from '../types'
import { makeColors } from './make-colors.js'
import { OVERLAYS } from './pixel/overlays'
import type { Overlay } from './pixel/overlays'
import { compose, paintOnce, styleFor, thumb } from './pixel/scene'
import type { RenderStyle } from './pixel/scene'
import { THEMES, themeOf } from './themes'
import type { Theme } from './themes'

export const DEFAULT_SETTINGS: MoodSettings = { overlay: 'auto', motion: true, speed: 'normal', glass: 'soft', blur: 'auto', dim: 'auto', card: 'auto', chrome: 'app', art: 'auto' }

/** How long each animation runs, against normal: calm is slower, lively quicker. Lively stops at 0.7 so no scene
 *  gets near the app's flashing limit. */
export const SPEED_FACTOR: Record<MoodSpeed, number> = { calm: 1.6, normal: 1, lively: 0.7 }

// A scene's name carries how it is drawn, read back by the backdrop hook: the slug, then `o-<overlay>`, then
// `still`, `calm` or `lively` (none for normal speed), then `d<percent>` when dimmed, then `a-<style>` when drawn in
// a style other than the theme's own.
export type SceneChoice = { theme: Theme; overlay: Overlay; motion: boolean; speed: MoodSpeed; dim: number; style: RenderStyle }

const STYLES: readonly RenderStyle[] = ['pixel', 'painted', 'illustration']

/** The style a theme is drawn in as chosen: its own for auto, else the one asked for or the nearest it has. */
export function artOf(theme: Theme, s: Pick<MoodSettings, 'art'> | MoodArt): RenderStyle {
  const art = typeof s === 'string' ? s : s.art

  return art === 'auto' ? theme.renderStyle : styleFor(theme.painter, art)
}

export function overlayOf(theme: Theme, s: MoodSettings): Overlay {
  return s.overlay === 'auto' ? theme.overlay : s.overlay
}

export function cardOf(theme: Theme, s: MoodSettings): number {
  return s.card === 'auto' ? theme.card : s.card
}

export function dimOf(theme: Theme, s: MoodSettings): number {
  return s.dim === 'auto' ? theme.dim : s.dim
}

export function sceneName(theme: Theme, s: MoodSettings): string {
  const parts = [theme.id, `o-${overlayOf(theme, s)}`]
  if (!s.motion) parts.push('still')
  else if (s.speed !== 'normal') parts.push(s.speed)
  const dim = dimOf(theme, s)
  if (dim > 0) parts.push(`d${dim}`)
  const style = artOf(theme, s)
  if (style !== theme.renderStyle) parts.push(`a-${style}`)

  return parts.join('--')
}

/** Reads a scene's name back; undefined for a name this mod did not give. */
export function parseSceneName(name: string): SceneChoice | undefined {
  const [slug = '', ...codes] = name.split('--')
  const theme = themeOf(slug)
  if (theme === undefined) return undefined
  const choice: SceneChoice = { theme, overlay: theme.overlay, motion: true, speed: 'normal', dim: 0, style: theme.renderStyle }
  const seen = new Set<string>()

  for (const code of codes) {
    const kind = code.startsWith('o-') ? 'o' : code.startsWith('a-') ? 'a' : code.startsWith('d') && /^d\d+$/.test(code) ? 'd' : 'm'
    if (seen.has(kind)) return undefined
    seen.add(kind)
    if (kind === 'o') {
      const o = code.slice(2) as Overlay
      if (!OVERLAYS.includes(o)) return undefined
      choice.overlay = o
    } else if (kind === 'a') {
      const a = code.slice(2) as RenderStyle
      if (!STYLES.includes(a) || styleFor(theme.painter, a) !== a) return undefined
      choice.style = a
    } else if (kind === 'd') {
      const d = Number(code.slice(1))
      if (d < 0 || d > 80) return undefined
      choice.dim = d
    } else if (code === 'still') choice.motion = false
    else if (code === 'calm' || code === 'lively') choice.speed = code
    else return undefined
  }

  return choice
}

type Built = { colors: ThemeColors; problems: string[] }

const colorCache = new Map<string, Built>()

/** The theme's ~100 design-system colors, from its few anchors and roles. Worked out once per theme. */
export function colorsOf(theme: Theme): Built {
  const cached = colorCache.get(theme.id)
  if (cached !== undefined) return cached

  const mode = { gray: { anchors: theme.anchors } }
  const { theme: colors, problems } = makeColors({
    label: theme.title,
    id: `mg-${theme.id}`.slice(0, 32),
    roles: theme.roles,
    ...(theme.mode === 'light' ? { light: mode } : { dark: mode }),
    only: theme.mode,
  })
  const built = { colors, problems }
  colorCache.set(theme.id, built)

  return built
}

/** How far each blur setting blurs the scene behind the panels, in points. Medium is the app's own. */
export const BLUR_POINTS: Record<Exclude<MoodBlur, 'auto'>, number> = { off: 0, low: 6, medium: 16, high: 30 }

/** Whether the scene behind the glass moves: weather that falls, or the scene's own motion, with motion on. */
export function isMoving(theme: Theme, s: Pick<MoodSettings, 'overlay' | 'motion'>): boolean {
  if (!s.motion) return false

  return overlayOf(theme, s as MoodSettings) !== 'off' || paintOnce(theme.painter).live !== undefined
}

/** The blur a setting stands for: auto is low over a moving scene and medium over a still one. */
export function blurOf(blur: MoodBlur, moving: boolean): Exclude<MoodBlur, 'auto'> {
  return blur !== 'auto' ? blur : moving ? 'low' : 'medium'
}

/** The theme's glass: its tint made lighter or heavier, and blurred as the person chose. Soft and medium are the
 *  theme's own. */
export function glassOf(theme: Theme, glass: MoodGlass, blur: Exclude<MoodBlur, 'auto'> = 'medium'): ThemeBackdropGlass {
  const opacity = theme.glass.opacity ?? 0.6
  const tint = glass === 'clear' ? round(opacity * 0.6) : glass === 'frosted' ? round(Math.min(0.88, opacity * 1.35)) : opacity

  return { ...theme.glass, opacity: tint, blur: BLUR_POINTS[blur] }
}

function round(value: number): number {
  return Math.round(value * 100) / 100
}

/** A six-digit color with an alpha byte for the card opacity. */
function alpha(color: unknown, card: number): unknown {
  if (card === 100 || typeof color !== 'string' || !/^#[0-9a-f]{6}$/i.test(color)) return color

  return color + Math.round((card / 100) * 255).toString(16).padStart(2, '0')
}

/** The theme's message styles with their cards made as solid as the person chose. */
export function styleOf(theme: Theme, card: number): ThemeStyle {
  if (card === 100) return theme.style
  const fade = (rule: ThemeStyle['AssistantMessage']) =>
    rule === undefined || Array.isArray(rule) ? rule : ({ ...(rule as ThemeMessageRule), backgroundColor: alpha((rule as ThemeMessageRule).backgroundColor, card) } as ThemeMessageRule)

  return {
    ...theme.style,
    UserMessage: fade(theme.style.UserMessage),
    AssistantMessage: fade(theme.style.AssistantMessage),
    ToolUse: theme.style.ToolUse !== undefined ? { ...theme.style.ToolUse, backgroundColor: alpha(theme.style.ToolUse.backgroundColor, card) as never } : undefined,
  }
}

/** The whole look, in the order the engine is asked for it: everything, then without sound, then without style
 *  (an older build refuses a whole set that names an attribute it does not know). Backdrop only keeps the app's
 *  own colors and puts just the scene behind them. */
export function looksOf(theme: Theme, s: MoodSettings): ThemeSetArgs[] {
  const backdrop = { scene: sceneName(theme, s), glass: glassOf(theme, s.glass, blurOf(s.blur, isMoving(theme, s))) }
  if (s.chrome === 'backdrop') return [{ backdrop, overrideColorScheme: theme.mode }]
  const base: ThemeSetArgs = { colors: colorsOf(theme).colors, overrideColorScheme: theme.mode, backdrop }
  const styled: ThemeSetArgs = { ...base, style: styleOf(theme, cardOf(theme, s)) }
  const tries: ThemeSetArgs[] = []

  if (theme.sound !== undefined) tries.push({ ...styled, sound: theme.sound })
  tries.push(styled, base)

  return tries
}

// The last few scenes built, newest last. Each is up to ~100K, and every change of weather, dim or speed makes
// another, so only a handful are kept.
const sceneCache = new Map<string, string>()
const SCENES_KEPT = 6

/** The scene's SVG as chosen. */
export function sceneSource(c: SceneChoice): string {
  const key = `${c.theme.id}|${c.overlay}|${c.motion ? c.speed : 'still'}|${c.dim}|${c.style}`
  const cached = sceneCache.get(key)
  if (cached !== undefined) {
    sceneCache.delete(key)
    sceneCache.set(key, cached)

    return cached
  }
  const source = compose(c.theme.painter, {
    overlay: c.overlay,
    dim: c.dim,
    dimColor: c.theme.mode === 'dark' ? '#000000' : c.theme.tokens.bg,
    motion: c.motion,
    speed: SPEED_FACTOR[c.speed],
    style: c.style,
  })
  sceneCache.set(key, source)
  while (sceneCache.size > SCENES_KEPT) sceneCache.delete(sceneCache.keys().next().value!)

  return source
}

/** A small still picture of a theme's scene in a style, for the gallery. */
export function thumbSource(theme: Theme, style: RenderStyle = theme.renderStyle): string {
  return thumb(theme.painter, style)
}

export { THEMES }
