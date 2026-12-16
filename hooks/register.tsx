import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { MoodArt, MoodBlur, MoodCard, MoodChrome, MoodDim, MoodFilter, MoodGlass, MoodGroup, MoodOverlay, MoodPanel, MoodSeason, MoodSettings, MoodSpeed, MoodTime } from '../types'
import { DEFAULT_SETTINGS, artOf, cardOf, dimOf, isMoving, looksOf, parseSceneName, sceneSource } from './looks'
import { stylesOf } from './pixel/scene'
import type { RenderStyle } from './pixel/scene'
import { APP_ACCENT, CARD, cardSvg, chevronSvg, iconSvg, iconWithDot, swatchSvg, switchSvg, trackSvg } from './ui'
import { OVERLAY_TITLES } from './pixel/overlays'
import { THEMES, themeOf } from './themes'
import type { Theme } from './themes'

// Pixel Themes: twenty pixel-art themes and the Festivals illustrations for the Claude desktop Code tab. `/pixel` opens a picker pane: search, tabs and
// filters, a gallery of the scenes, and settings for the weather, motion, glass, dim, cards and how much of the app
// the theme colors. `/pixel <name>` and the other words work too. The choice is kept across sessions in the mod's
// own store and put on again at each session's start.
//
// Privacy: the mod hooks the session's start, its own command, and the drawing of its own pane and backdrop. It
// reads no prompt, no reply, no file, and sends nothing anywhere. It stores ten small values: the theme's slug and
// the nine settings.

const PLUGIN = 'pixel-themes'
const COMMAND = 'pixel'
const PANE = 'pixel-themes'
const KEYS = ['theme', 'overlay', 'motion', 'speed', 'glass', 'blur', 'dim', 'card', 'chrome', 'style'] as const
// Kept by v0.4 and read no more (the style is kept as `style` now): deleted when the choices are next kept.
const OLD_KEYS = ['art'] as const

const OVERLAY_CHOICES: readonly MoodOverlay[] = ['auto', 'off', 'snow', 'rain', 'sakura', 'leaves', 'fireflies', 'sunbeams']
const SPEEDS: readonly MoodSpeed[] = ['calm', 'normal', 'lively']
const GLASSES: readonly MoodGlass[] = ['clear', 'soft', 'frosted']
const BLURS: readonly MoodBlur[] = ['auto', 'off', 'low', 'medium', 'high']
const DIMS: readonly MoodDim[] = ['auto', 0, 20, 40, 60, 80]
const CARDS: readonly MoodCard[] = ['auto', 40, 60, 80, 100]
const CHROMES: readonly MoodChrome[] = ['app', 'backdrop']
const ARTS: readonly MoodArt[] = ['auto', 'pixel', 'painted', 'illustration']
const STYLE_TITLES: Record<RenderStyle, string> = { pixel: 'Pixel', painted: 'Painted', illustration: 'Illustration' }
// The gallery's accordions, in order, with their titles.
const GROUPS: readonly MoodGroup[] = ['festivals', 'snow', 'japan', 'china', 'nature', 'seasons']
const GROUP_TITLES: Record<MoodGroup, string> = { festivals: 'Festivals', snow: 'Snow', japan: 'Japan', china: 'China', nature: 'Nature', seasons: 'Seasons' }
const GROUP_NOTES: Record<MoodGroup, string> = { festivals: 'Annual events', snow: 'Winter scenes', japan: 'Shrines, rain, koi', china: 'Lanterns, peaks, bamboo', nature: 'Ocean, mountains, forest', seasons: 'Day, night, four seasons' }
const PANELS: readonly MoodPanel[] = ['appearance', 'atmosphere', 'layout']
const PANEL_TITLES: Record<MoodPanel, string> = { appearance: 'Appearance', atmosphere: 'Atmosphere', layout: 'Layout & chrome' }
const DIM_STEPS = [0, 20, 40, 60, 80] as const
const CARD_STEPS = [40, 60, 80, 100] as const
const TIMES: readonly MoodTime[] = ['all', 'day', 'night']
const SEASONS: readonly MoodSeason[] = ['all', 'spring', 'summer', 'autumn', 'winter']
const HOTKEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9']
const DEFAULT_FILTER: MoodFilter = { section: 'themes', time: 'all', season: 'all', query: '', drawer: false, open: 'auto', panel: 'appearance' }

// What the pane draws from. Mirrors the store, so a change redraws the pane at once.
const settingsAtom = atom({ plugin: 'pixel-themes', key: 'settings' } as const, DEFAULT_SETTINGS, { shape: 'settings-6' })
const filterAtom = atom({ plugin: 'pixel-themes', key: 'filter' } as const, DEFAULT_FILTER, { shape: 'filter-5' })
const paneAtom = atom({ plugin: 'pixel-themes', key: 'pane' } as const, false)

const among = <T,>(list: readonly T[]) => (v: unknown): v is T => list.includes(v as T)
const isOverlay = among(OVERLAY_CHOICES)
const isSpeed = among(SPEEDS)
const isGlass = among(GLASSES)
const isBlur = among(BLURS)
const isChrome = among(CHROMES)
const isArt = among(ARTS)
const dimFrom = (v: unknown): MoodDim | undefined => (v === 'auto' ? 'auto' : DIMS.find(d => d !== 'auto' && String(d) === String(v)))
const cardFrom = (v: unknown): MoodCard | undefined => CARDS.find(c => String(c) === String(v).replace('%', ''))
const label = (word: string) => word.charAt(0).toUpperCase() + word.slice(1)

/** The person's choices, from the store. Anything missing or unknown is the default. */
async function storedSettings($: EngineInterface): Promise<MoodSettings> {
  const [theme, overlay, motion, speed, glass, blur, dim, card, chrome, style] = await Promise.all(KEYS.map(k => $.store.get(k)))
  const known = typeof theme === 'string' ? themeOf(theme) : undefined

  return {
    ...(known !== undefined ? { theme: known.id } : {}),
    overlay: isOverlay(overlay) ? overlay : DEFAULT_SETTINGS.overlay,
    motion: motion !== 'off',
    speed: isSpeed(speed) ? speed : DEFAULT_SETTINGS.speed,
    glass: isGlass(glass) ? glass : DEFAULT_SETTINGS.glass,
    blur: isBlur(blur) ? blur : DEFAULT_SETTINGS.blur,
    dim: dimFrom(dim) ?? DEFAULT_SETTINGS.dim,
    card: cardFrom(card) ?? DEFAULT_SETTINGS.card,
    chrome: isChrome(chrome) ? chrome : DEFAULT_SETTINGS.chrome,
    art: isArt(style) ? style : DEFAULT_SETTINGS.art,
  }
}

/** Keeps the choices: in the store for later sessions, in the state for the pane. Defaults are deleted, not kept. */
async function keep($: EngineInterface, s: MoodSettings): Promise<void> {
  const value: Record<(typeof KEYS)[number], string | undefined> = {
    theme: s.theme,
    overlay: s.overlay !== DEFAULT_SETTINGS.overlay ? s.overlay : undefined,
    motion: s.motion ? undefined : 'off',
    speed: s.speed !== DEFAULT_SETTINGS.speed ? s.speed : undefined,
    glass: s.glass !== DEFAULT_SETTINGS.glass ? s.glass : undefined,
    blur: s.blur !== DEFAULT_SETTINGS.blur ? s.blur : undefined,
    dim: s.dim !== DEFAULT_SETTINGS.dim ? String(s.dim) : undefined,
    card: s.card !== DEFAULT_SETTINGS.card ? String(s.card) : undefined,
    chrome: s.chrome !== DEFAULT_SETTINGS.chrome ? s.chrome : undefined,
    style: s.art !== DEFAULT_SETTINGS.art ? s.art : undefined,
  }
  await Promise.all([
    ...KEYS.map(k => (value[k] !== undefined ? $.store.set(k, value[k]) : $.store.delete(k))),
    ...OLD_KEYS.map(k => $.store.delete(k)),
  ])
  await update($, settingsAtom, () => s)
}

/** Puts a theme on, trying the full look first and falling back for an older build. Answers a note for the person
 *  when the window can't draw it. */
async function apply($: EngineInterface, theme: Theme, s: MoodSettings): Promise<string> {
  let lastError: unknown

  for (const look of looksOf(theme, s)) {
    try {
      const set = await $.theme.set(look)

      return set.isDrawn ? '' : ` (This window may not draw themes: ${set.reason})`
    } catch (error) {
      lastError = error
    }
  }

  throw lastError
}

/** Opens the pane with the kept choices in it. */
async function openPane($: EngineInterface): Promise<boolean> {
  const s = await storedSettings($)
  await update($, settingsAtom, () => s)
  const opened = await $.ui.open({ id: PANE, title: 'Pixel Themes', focus: true, closeOnEscape: true })
  await update($, paneAtom, () => opened.isPlaced)

  return opened.isPlaced
}

/** Whether the pane is open: the engine's record, which outlives a reload of this module, else the mod's own. */
async function isPaneOpen($: EngineInterface): Promise<boolean> {
  try {
    return (await $.ui.panes()).some(p => p.id === PANE)
  } catch {
    return read($, paneAtom)
  }
}

/** Closes the pane if it is open, else opens it; says whether it is open now. */
async function togglePane($: EngineInterface): Promise<boolean> {
  if (await isPaneOpen($)) {
    await $.ui.close({ id: PANE })
    await update($, paneAtom, () => false)

    return false
  }

  return openPane($)
}

/** Changes the choices, puts the look that follows on (or takes it off), and keeps them. */
async function change($: EngineInterface, patch: Partial<MoodSettings>, clear = false): Promise<MoodSettings & { note: string }> {
  const before = await storedSettings($)
  const after: MoodSettings = { ...before, ...patch }
  if (clear) delete after.theme
  const theme = after.theme !== undefined ? themeOf(after.theme) : undefined
  let note = ''

  if (theme !== undefined) note = await apply($, theme, after)
  else if (clear) await $.theme.clear()
  await keep($, after)

  return { ...after, note }
}

function nextTheme(current: string | undefined, step: 1 | -1 = 1): Theme {
  const at = current === undefined ? (step === 1 ? -1 : 0) : THEMES.findIndex(t => t.id === current)

  return THEMES[(at + step + THEMES.length) % THEMES.length] ?? THEMES[0]!
}

function randomTheme(current: string | undefined, from: readonly Theme[] = THEMES): Theme {
  const others = from.filter(t => t.id !== current)
  const pool = others.length > 0 ? others : THEMES.filter(t => t.id !== current)

  return pool[Math.floor(Math.random() * pool.length)] ?? THEMES[0]!
}

/** Whether the search or a filter is on: then the gallery is one flat grid of what matches. */
export const isNarrowed = (f: Pick<MoodFilter, 'time' | 'season' | 'query'>) => f.query.trim() !== '' || f.time !== 'all' || f.season !== 'all'

/** The themes that match the search and filters: by group, time, season, and words in the title or tags. */
export function shownThemes(f: Pick<MoodFilter, 'time' | 'season' | 'query'> & { group?: MoodGroup }): Theme[] {
  const words = f.query.trim().toLowerCase().split(/\s+/).filter(w => w !== '')

  return THEMES.filter(t => {
    if (f.group !== undefined && t.group !== f.group) return false
    if (f.time !== 'all' && t.timeOfDay !== f.time) return false
    if (f.season !== 'all' && t.season !== f.season) return false
    const hay = `${t.title} ${t.id} ${t.group} ${t.tags.join(' ')} ${t.season ?? ''} ${t.timeOfDay}`.toLowerCase()

    return words.every(w => hay.includes(w))
  })
}

function settingsLine(s: MoodSettings): string {
  return `Style ${s.art} · weather ${s.overlay} · motion ${s.motion ? 'on' : 'off'} · speed ${s.speed} · glass ${s.glass} · blur ${s.blur} · dim ${s.dim} · cards ${s.card === 'auto' ? 'auto' : `${s.card}%`} · ${s.chrome === 'app' ? 'whole app' : 'backdrop only'}.`
}

function listText(s: MoodSettings): string {
  const rows = THEMES.map(t => `${t.id === s.theme ? '▸' : ' '} ${t.id.padEnd(26)} ${t.title} · ${t.group} · ${t.timeOfDay}`)

  return [
    'Pixel Themes: twenty-two themes, each in Pixel and Painted (the festivals also as Illustration)',
    ...rows,
    '',
    settingsLine(s),
    'Use /pixel to open the picker, or /pixel <name>, random, next, off,',
    'weather auto|off|snow|rain|sakura|leaves|fireflies|sunbeams, motion on|off, speed calm|normal|lively,',
    'glass clear|soft|frosted, blur auto|off|low|medium|high, dim auto|0|20|40|60|80, cards auto|40|60|80|100, chrome app|backdrop,',
    'style auto|pixel|painted|illustration.',
  ].join('\n')
}

const HELP_WORDS = ['list', 'help']

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    try {
      await $.command.register({
        name: COMMAND,
        description: 'Open the Pixel Themes picker, or name a theme: "kyoto-rain-alley", "random", "next", "off"…',
      })
    } catch (error) {
      $.ui.log(`pixel-themes: /${COMMAND} is not available (${String(error)})`)
    }

    // Put the chosen theme back on. A fault here must never cost the person their session.
    try {
      const s = await storedSettings($)
      await update($, settingsAtom, () => s)
      const theme = s.theme !== undefined ? themeOf(s.theme) : undefined

      if (theme !== undefined) await apply($, theme, s)
    } catch (error) {
      $.ui.log(`pixel-themes: could not put the theme on (${String(error)})`)
    }

    return next(e)
  })

  on('command.run', { command: 'pixel' }, async ($, e) => {
    const words = e.args.trim().toLowerCase().split(/\s+/).filter(w => w !== '')
    const [first, second] = words
    const s = await storedSettings($)

    if (first === undefined) {
      const isPlaced = await openPane($)

      return { text: isPlaced ? 'Pixel Themes opened in the side panel on the right. If you do not see it, open the side panel.' : listText(s) }
    }

    if (HELP_WORDS.includes(first)) return { text: listText(s) }

    if (first === 'off') {
      await change($, {}, true)

      return { text: 'Pixel Themes is off. The app is back to its own look.' }
    }

    if (first === 'weather' || first === 'overlay') {
      const o = second === 'leaves' || second === 'autumn' ? 'leaves' : second
      if (!isOverlay(o)) return { text: `Weather is ${s.overlay}. Use /pixel weather ${OVERLAY_CHOICES.join('|')}.` }
      const done = await change($, { overlay: o })

      return { text: `Weather ${o === 'auto' ? 'auto (each theme its own)' : o}.${done.note}` }
    }

    if (first === 'blur') {
      if (!isBlur(second)) return { text: `Blur is ${s.blur}. Use /pixel blur auto, off, low, medium or high.` }
      const done = await change($, { blur: second })

      return { text: `Blur ${second}${second === 'off' ? ': the scene shows sharp behind the chat' : ''}.${done.note}` }
    }

    if (first === 'dim') {
      const d = dimFrom(second)
      if (d === undefined) return { text: `Dim is ${s.dim}. Use /pixel dim auto, 0, 20, 40, 60 or 80.` }
      const done = await change($, { dim: d })

      return { text: `Dim ${d === 'auto' ? 'auto' : `${d}%`}.${done.note}` }
    }

    if (first === 'cards' || first === 'card') {
      const c = cardFrom(second)
      if (c === undefined) return { text: `Cards are ${s.card === 'auto' ? 'auto' : `${s.card}%`}. Use /pixel cards auto, 40, 60, 80 or 100.` }
      const done = await change($, { card: c })

      return { text: `Cards ${c === 'auto' ? 'auto (each theme its own)' : `${c}%`}.${done.note}` }
    }

    if (first === 'chrome') {
      if (!isChrome(second)) return { text: `Chrome is ${s.chrome}. Use /pixel chrome app or /pixel chrome backdrop.` }
      const done = await change($, { chrome: second })

      return { text: `${second === 'app' ? 'The theme colors the whole app.' : 'Only the scene, behind the app’s own colors.'}${done.note}` }
    }

    if (first === 'style' || first === 'art') {
      if (!isArt(second)) return { text: `Style is ${s.art}. Use /pixel style auto, pixel, painted or illustration.` }
      const done = await change($, { art: second })
      const themeOn = s.theme !== undefined ? themeOf(s.theme) : undefined
      const shown = themeOn !== undefined ? artOf(themeOn, second) : undefined
      const note = themeOn !== undefined && second !== 'auto' && shown !== second ? ` ${themeOn.title} has no ${second} version, so it shows ${shown}.` : ''

      return { text: `Style ${second === 'auto' ? 'auto (each theme its own)' : second}.${note}${done.note}` }
    }

    if (first === 'motion') {
      if (second !== 'on' && second !== 'off') {
        return { text: `Motion is ${s.motion ? 'on' : 'off'}. Use /pixel motion on or /pixel motion off.` }
      }
      const done = await change($, { motion: second === 'on' })

      return { text: `Motion ${second}.${done.note}` }
    }

    if (first === 'speed') {
      if (!isSpeed(second)) return { text: `Speed is ${s.speed}. Use /pixel speed calm, normal or lively.` }
      const done = await change($, { speed: second, motion: true })

      return { text: `Speed ${second}.${done.note}` }
    }

    if (first === 'glass') {
      if (!isGlass(second)) return { text: `Glass is ${s.glass}. Use /pixel glass clear, soft or frosted.` }
      const done = await change($, { glass: second })

      return { text: `Glass ${second}.${done.note}` }
    }

    const theme =
      first === 'random' ? randomTheme(s.theme)
      : first === 'next' ? nextTheme(s.theme, 1)
      : first === 'previous' || first === 'prev' ? nextTheme(s.theme, -1)
      : themeOf(words.join('-'))

    if (theme === undefined) {
      return { text: `No theme named "${e.args.trim()}".\n\n${listText(s)}` }
    }

    const done = await change($, { theme: theme.id })

    return { text: `${theme.title} is on. ${theme.blurb}${done.note}` }
  }).catch(() => ({ text: 'Pixel Themes could not do that just now. Try /pixel list, or /pixel off.' }))

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const s = await read($, settingsAtom)
    const filter = await read($, filterAtom)
    const elements = $.ui.resolve(e)
    const { Box, Button, Text } = elements
    // The terminal has no Svg: it gets plain text controls and a list of the themes instead.
    const Svg = (e.surface === 'desktop' || e.surface === 'mobile') && 'Svg' in elements ? elements.Svg : undefined
    const Input = 'Input' in elements ? elements.Input : undefined
    const current = s.theme !== undefined ? themeOf(s.theme) : undefined
    // The pane takes the colors of the theme on: its accent marks what is chosen, its secondary text the icons.
    const accent = current?.roles.accent ?? APP_ACCENT
    const ink = current?.tokens.textSecondary ?? '#9aa3b2'
    const tint = `${accent}2e`

    const pick = (t: Theme) => () => change($, { theme: t.id })
    const set = (patch: Partial<MoodSettings>) => () => change($, patch)
    const view = (patch: Partial<MoodFilter>) => () => update($, filterAtom, f => ({ ...f, ...patch }))

    // Minimized: the theme's name and a way on to the next.
    if (e.props.placement === 'widget') {
      return (
        <Box flexDirection="row" alignItems="center" gap="sm">
          <Text weight="semibold">{current?.title ?? 'Pixel Themes'}</Text>
          <Button key="next" label="Next" onPress={() => change($, { theme: nextTheme(s.theme).id })} />
        </Box>
      )
    }

    // ---------- building blocks ----------

    /** An icon button: the icon alone, its name for a reader (and the terminal). */
    const iconButton = (key: string, name: string, source: string, onPress: () => unknown, hotkey?: string) =>
      Svg !== undefined ? (
        <Button key={key} plain label={name} hotkey={hotkey} onPress={onPress}>
          <Box key={`${key}-box`} padding="xs" borderStyle="round" borderColor="subtle" hover={{ borderColor: accent }}>
            <Svg source={source} alt={name} />
          </Box>
        </Button>
      ) : (
        <Button key={key} label={name} hotkey={hotkey} onPress={onPress} />
      )

    /** A segmented control: the choices side by side in one rounded bar, the chosen one filled with the accent. */
    const segmented = <T extends string | number>(name: string, values: readonly T[], value: T | undefined, onPick: (v: T) => () => unknown, show: (v: T) => string = v => label(String(v)), quiet = false) => (
      <Box key={`seg-${name}`} flexDirection="row" flexWrap="wrap" gap={0} padding={0} borderStyle="round" borderColor="subtle">
        {values.map(v => {
          const isOn = v === value

          return Svg !== undefined ? (
            <Button key={`${name}-${v}`} plain label={show(v)} onPress={onPick(v)}>
              <Box key={`${name}-${v}-box`} paddingX="sm" paddingY="xs" backgroundColor={isOn ? tint : undefined} hover={{ backgroundColor: isOn ? tint : `${accent}14` }}>
                <Text size="caption" weight={isOn ? 'semibold' : 'regular'} dimColor={!isOn && quiet}>{show(v)}</Text>
              </Box>
            </Button>
          ) : (
            <Button key={`${name}-${v}`} label={show(v)} variant={isOn ? 'primary' : 'secondary'} onPress={onPick(v)} />
          )
        })}
      </Box>
    )

    /** A switch with its name to the left. */
    const toggle = (key: string, name: string, isOn: boolean, onPress: () => unknown, note?: string) => (
      <Box key={`row-${key}`} flexDirection="row" alignItems="center" gap="sm">
        <Box flexDirection="column" flexGrow={1} flexShrink={1}>
          <Text size="footnote">{name}</Text>
          {note !== undefined ? <Text size="caption" dimColor>{note}</Text> : undefined}
        </Box>
        {Svg !== undefined ? (
          <Button key={key} plain label={`${name}: ${isOn ? 'on' : 'off'}`} onPress={onPress}>
            <Box>
              <Svg source={switchSvg(isOn, accent)} alt={isOn ? 'On' : 'Off'} />
            </Box>
          </Button>
        ) : (
          <Button key={key} label={isOn ? 'On' : 'Off'} onPress={onPress} />
        )}
      </Box>
    )

    /** A stepped slider: its name and value, then −, the track, + and an Auto chip. */
    const slider = (key: string, name: string, steps: readonly number[], value: number, isAuto: boolean, onStep: (v: number | 'auto') => () => unknown) => {
      const lower = steps.filter(v => v < value).at(-1)
      const higher = steps.find(v => v > value)

      return (
        <Box key={`row-${key}`} flexDirection="column" gap={0}>
          <Box flexDirection="row" alignItems="center">
            <Box flexGrow={1}>
              <Text size="footnote">{name}</Text>
            </Box>
            <Text size="caption" tabular color={accent} weight="semibold">{isAuto ? `Auto · ${value}%` : `${value}%`}</Text>
          </Box>
          <Box flexDirection="row" alignItems="center" gap="xs" flexWrap="wrap">
            {iconButton(`${key}-down`, `${name} lower`, iconSvg('minus', ink, 12), onStep(lower ?? steps[0]!))}
            {Svg !== undefined ? <Svg source={trackSvg(steps, value, accent, isAuto)} alt={`${name} ${value}%`} /> : undefined}
            {iconButton(`${key}-up`, `${name} higher`, iconSvg('plus', ink, 12), onStep(higher ?? steps[steps.length - 1]!))}
            {Svg !== undefined ? (
              <Button key={`${key}-auto`} plain label={`${name}: auto`} onPress={onStep('auto')}>
                <Box paddingX="sm" borderStyle="round" borderColor={isAuto ? accent : 'subtle'} backgroundColor={isAuto ? tint : undefined}>
                  <Text size="caption" weight={isAuto ? 'semibold' : 'regular'}>Auto</Text>
                </Box>
              </Button>
            ) : (
              <Button key={`${key}-auto`} label="Auto" variant={isAuto ? 'primary' : 'secondary'} onPress={onStep('auto')} />
            )}
          </Box>
        </Box>
      )
    }

    /** An accordion row: chevron, icon, title, a muted summary or count on the right. Opening one closes the rest. */
    const accordionRow = (key: string, title: string, open: boolean, onPress: () => unknown, right: string, icon?: string, dot = false) =>
      Svg !== undefined ? (
        <Button key={key} plain label={`${title}, ${right}`} onPress={onPress}>
          <Box key={`${key}-box`} flexDirection="row" alignItems="center" gap="sm" paddingX="sm" paddingY="xs" backgroundColor={open ? tint : undefined} hover={{ backgroundColor: `${accent}1f` }}>
            <Svg source={chevronSvg(open, ink)} alt="" />
            {icon !== undefined ? <Svg source={iconSvg(icon, open ? accent : ink, 16)} alt="" /> : undefined}
            <Box flexGrow={1} flexShrink={1}>
              <Text size="footnote" weight="semibold" wrap="truncate">{title}</Text>
            </Box>
            {dot ? <Text size="caption" color={accent}>●</Text> : undefined}
            <Text size="caption" dimColor wrap="truncate">{right}</Text>
          </Box>
        </Button>
      ) : (
        <Button key={key} plain label={`${open ? '▾' : '▸'} ${title} · ${right}`} onPress={onPress} />
      )

    /** The cards for some themes: two to a row, keys 1–9 on the first nine shown. */
    const grid = (list: readonly Theme[]) =>
      Svg !== undefined ? (
        <Box flexDirection="row" flexWrap="wrap" gap="xs">
          {list.map((t, i) => {
            const isOn = t.id === current?.id

            return (
              <Button key={`pick-${t.id}`} plain label={t.title} hotkey={HOTKEYS[i]} onPress={pick(t)}>
                <Box key={`pick-${t.id}-box`} borderStyle="round" borderColor={isOn ? accent : 'subtle'} hover={{ borderColor: t.roles.accent }}>
                  <Svg source={cardSvg(t, isOn, accent, artOf(t, s))} alt={`${t.title}: ${t.blurb}`} width={CARD.w} height={CARD.h} />
                </Box>
              </Button>
            )
          })}
        </Box>
      ) : (
        <Box flexDirection="column">
          {list.map((t, i) => (
            <Button key={`pick-${t.id}`} plain label={`${t.id === current?.id ? '● ' : ''}${t.title} · ${t.timeOfDay}`} hotkey={HOTKEYS[i]} onPress={pick(t)} />
          ))}
        </Box>
      )

    // ---------- the sticky header: the theme on, Shuffle, Off, then the two tabs ----------

    const narrowed = isNarrowed(filter)
    const pool = shownThemes(filter)
    const header = (
      <Box flexDirection="column" gap="sm">
        <Box flexDirection="row" alignItems="center" gap="sm">
          {Svg !== undefined ? <Svg source={swatchSvg(current, accent, current !== undefined ? artOf(current, s) : undefined)} alt={current?.title ?? 'No theme'} /> : undefined}
          <Box flexDirection="column" flexGrow={1} flexShrink={1}>
            <Text weight="semibold" wrap="truncate">{current !== undefined ? current.title : "The app's own look"}</Text>
            <Text size="caption" dimColor wrap="truncate">
              {current !== undefined ? [current.timeOfDay === 'night' ? '☾ Night' : '☀ Day', GROUP_TITLES[current.group], current.season !== undefined ? label(current.season) : undefined].filter(Boolean).join(' · ') : 'Pick a scene below'}
            </Text>
          </Box>
          {iconButton('random', 'Shuffle (R)', iconSvg('shuffle', ink, 16), () => change($, { theme: randomTheme(s.theme, narrowed ? pool : THEMES).id }), 'r')}
          {iconButton('off', 'Turn the theme off', iconSvg('power', ink, 16), () => change($, {}, true))}
        </Box>
        {segmented('style', current !== undefined ? stylesOf(current.painter) : (['pixel', 'painted', 'illustration'] as const), current !== undefined ? artOf(current, s) : s.art === 'auto' ? undefined : s.art, v => () => change($, { art: v }), v => STYLE_TITLES[v])}
        {segmented('tab', ['themes', 'settings'] as const, filter.section, v => view({ section: v }), v => (v === 'themes' ? 'Themes' : 'Settings'))}
      </Box>
    )

    // ---------- Themes: search, the filter drawer, then the accordions (or one flat grid while narrowed) ----------

    const filterOn = filter.time !== 'all' || filter.season !== 'all'
    const openGroup: MoodGroup | undefined = filter.open === 'none' ? undefined : filter.open === 'auto' ? (current?.group ?? 'festivals') : filter.open
    const themes = (
      <Box flexDirection="column" gap="sm">
        <Box flexDirection="row" alignItems="center" gap="xs">
          {Input !== undefined ? (
            <Box flexGrow={1} flexShrink={1}>
              <Input
                key="search"
                placeholder="Search themes…"
                value={filter.query}
                submitLabel="search"
                onInput={v => update($, filterAtom, f => ({ ...f, query: v }))}
                onSubmit={v => update($, filterAtom, f => ({ ...f, query: v }))}
              />
            </Box>
          ) : undefined}
          {iconButton('filters', filter.drawer ? 'Hide filters' : 'Filters', filterOn ? iconWithDot('filter', filter.drawer ? accent : ink, accent) : iconSvg('filter', filter.drawer ? accent : ink, 16), view({ drawer: !filter.drawer }))}
        </Box>
        {filter.drawer ? (
          <Box flexDirection="column" gap="xs" padding="sm" borderStyle="round" borderColor="subtle">
            <Box flexDirection="row" alignItems="center" gap="sm" flexWrap="wrap">
              <Text size="caption" dimColor>Time</Text>
              {segmented('time', TIMES.filter(v => v !== 'all'), filter.time, v => view({ time: filter.time === v ? 'all' : v }))}
            </Box>
            <Box flexDirection="row" alignItems="center" gap="sm" flexWrap="wrap">
              <Text size="caption" dimColor>Season</Text>
              {segmented('season', SEASONS.filter(v => v !== 'all'), filter.season, v => view({ season: filter.season === v ? 'all' : v }))}
            </Box>
            {filterOn || filter.query !== '' ? (
              <Button key="clear" plain dimColor label="Clear filters" onPress={view({ time: 'all', season: 'all', query: '' })} />
            ) : undefined}
          </Box>
        ) : undefined}
        {narrowed ? (
          <Box flexDirection="column" gap="xs">
            <Text size="caption" dimColor>{`${pool.length} ${pool.length === 1 ? 'result' : 'results'} · 1–9 pick · R shuffle`}</Text>
            {pool.length > 0 ? grid(pool) : <Text size="footnote" dimColor>No scene matches. Clear the search or the filters.</Text>}
          </Box>
        ) : (
          <Box flexDirection="column" gap="xs">
            {GROUPS.map(g => {
              const list = THEMES.filter(t => t.group === g)
              const isOpen = g === openGroup

              return (
                <Box key={`group-${g}`} flexDirection="column" gap="xs">
                  {accordionRow(`open-${g}`, GROUP_TITLES[g], isOpen, view({ open: isOpen ? 'none' : g }), isOpen ? GROUP_NOTES[g] : String(list.length), g, !isOpen && current?.group === g)}
                  {isOpen ? grid(list) : undefined}
                </Box>
              )
            })}
          </Box>
        )}
      </Box>
    )

    // ---------- Settings: three accordion sections, each with its values summed up on the right ----------

    const dimNow = current !== undefined ? dimOf(current, s) : s.dim === 'auto' ? 20 : s.dim
    const cardNow = current !== undefined ? cardOf(current, s) : s.card === 'auto' ? 100 : s.card
    const summaries: Record<MoodPanel, string> = {
      appearance: `${dimNow}% · ${cardNow}% · ${label(s.glass)}`,
      atmosphere: s.overlay === 'off' ? 'Off' : `${s.overlay === 'auto' ? 'Auto' : OVERLAY_TITLES[s.overlay]} · ${s.motion ? label(s.speed) : 'Still'}`,
      layout: s.chrome === 'app' ? 'Whole app' : 'Backdrop only',
    }
    const bodies = {
      appearance: () => (
        <Box flexDirection="column" gap="sm">
          {slider('dim', 'Backdrop dim', DIM_STEPS, dimNow, s.dim === 'auto', v => set({ dim: v as MoodDim }))}
          {slider('cards', 'Card opacity', CARD_STEPS, cardNow, s.card === 'auto', v => set({ card: v as MoodCard }))}
          <Box flexDirection="column" gap="xs">
            <Text size="footnote">Blur</Text>
            {segmented('blur', BLURS, s.blur, v => set({ blur: v }))}
          </Box>
          <Box flexDirection="column" gap="xs">
            <Text size="footnote">Glass</Text>
            {segmented('tint', GLASSES, s.glass, v => set({ glass: v }))}
          </Box>
          {s.blur === 'auto' && current !== undefined ? <Text size="caption" dimColor>{isMoving(current, s) ? 'Auto: low while the scene moves, to keep it smooth.' : 'Auto: medium over a still scene.'}</Text> : undefined}
          {s.blur === 'off' && cardNow < 80 ? <Text size="caption" dimColor>With blur off, cards at 80% or more keep the words easy to read.</Text> : undefined}
        </Box>
      ),
      atmosphere: () => (
        <Box flexDirection="column" gap="sm">
          <Text size="footnote">Weather</Text>
          <Box flexDirection="row" flexWrap="wrap" gap="xs">
            {OVERLAY_CHOICES.map(v => {
              const isOn = v === s.overlay
              const name = v === 'auto' ? 'Auto' : v === 'off' ? 'Off' : v === 'leaves' ? 'Autumn' : OVERLAY_TITLES[v]

              return Svg !== undefined ? (
                <Button key={`weather-${v}`} plain label={name} onPress={set({ overlay: v })}>
                  <Box key={`weather-${v}-box`} flexDirection="column" alignItems="center" gap={0} paddingY="xs" borderStyle="round" borderColor={isOn ? accent : 'subtle'} backgroundColor={isOn ? tint : undefined} hover={{ borderColor: accent }}>
                    <Svg source={iconSvg(v, isOn ? accent : ink, 18, 50, 20)} alt="" />
                    <Text size="caption" weight={isOn ? 'semibold' : 'regular'}>{name}</Text>
                  </Box>
                </Button>
              ) : (
                <Button key={`weather-${v}`} label={name} variant={isOn ? 'primary' : 'secondary'} onPress={set({ overlay: v })} />
              )
            })}
          </Box>
          <Text size="caption" dimColor>Auto gives each scene its own weather.</Text>
          {toggle('motion', 'Motion', s.motion, set({ motion: !s.motion }), s.motion ? undefined : 'Everything holds still.')}
          <Box flexDirection="column" gap="xs">
            <Text size="footnote" dimColor={!s.motion}>Speed</Text>
            {segmented('speed', SPEEDS, s.speed, v => set({ speed: v, motion: true }), undefined, !s.motion)}
          </Box>
        </Box>
      ),
      layout: () => (
        <Box flexDirection="column" gap="sm">
          {toggle('chrome', 'Theme the whole app', s.chrome === 'app', set({ chrome: s.chrome === 'app' ? 'backdrop' : 'app' }), s.chrome === 'app' ? 'Colors, cards and the scene.' : 'Only the scene; the app keeps its colors.')}
        </Box>
      ),
    }
    const settings = (
      <Box flexDirection="column" gap="xs">
        {PANELS.map(p => {
          const isOpen = filter.panel === p

          return (
            <Box key={`panel-${p}`} flexDirection="column" gap="xs">
              {accordionRow(`panel-${p}`, PANEL_TITLES[p], isOpen, view({ panel: isOpen ? 'none' : p }), summaries[p])}
              {isOpen ? <Box paddingX="sm" paddingBottom="xs">{bodies[p]()}</Box> : undefined}
            </Box>
          )
        })}
        <Box flexDirection="row" alignItems="center" gap="sm" paddingTop="sm">
          <Box flexGrow={1} flexShrink={1}>
            <Text size="caption" dimColor wrap="truncate">1–9 themes · R shuffle</Text>
          </Box>
          <Button key="reset" plain dimColor label="Reset to defaults" onPress={() => change($, { ...DEFAULT_SETTINGS, theme: s.theme })} />
        </Box>
      </Box>
    )

    return (
      <Box flexDirection="column" gap="sm" padding="sm">
        {header}
        <Box flexDirection="column" overflowY="scroll">
          {filter.section === 'settings' ? settings : themes}
        </Box>
      </Box>
    )
  })

  // One click opens or closes the pane: a mark beside the message box, and a row in the transcript's right-click menu.
  on('ui.close', ($, e, next) => {
    if (e.id !== PANE) return next(e)

    return update($, paneAtom, () => false).then(() => next(e))
  }).catch(($, e, next) => next(e))

  on('ui.render', { component: 'ContextMenu' }, async ($, e) => {
    const { Box, Button, Text } = $.ui.resolve(e)
    const isOpen = await read($, paneAtom)

    return (
      <Box flexDirection="column">
        <Button key="pixel-themes-toggle" onPress={() => togglePane($)}>
          {isOpen ? 'Close Pixel Themes' : 'Pixel Themes'} <Text dimColor>{isOpen ? 'Hides the theme pane' : 'Themes, weather and style'}</Text>
        </Button>
      </Box>
    )
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    // The desktop and mobile apps draw scenes; the terminal and editors draw none.
    if (e.props.plugin !== PLUGIN || (e.surface !== 'desktop' && e.surface !== 'mobile')) return next(e)

    const chosen = parseSceneName(e.props.scene)
    if (chosen === undefined) return next(e)

    const { Svg } = $.ui.resolve(e)

    return <Svg isInteractive alt={`${chosen.theme.title}: ${chosen.theme.blurb}`} source={sceneSource(chosen)} />
  })
}
