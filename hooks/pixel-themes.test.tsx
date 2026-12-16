import type { ThemeSetArgs } from 'claude-code'
import { expect, test } from 'claude-code/testing'
import type { TestBody } from 'claude-code/testing'

import { stylesOf } from './pixel/scene'
import { THEMES } from './themes'

type Engine = Parameters<TestBody>[0]
type On = Parameters<TestBody>[1]

/** Runs /pixel as the person would type it. The kit fills in where the run came from. */
function mood($: Engine, args: string) {
  return $.command.run({ command: 'pixel', args } as never)
}

/** What a window that draws themes answers. */
const DRAWN = { value: { isDrawn: true } } as never

/** Stands in for the store a session keeps across sessions. */
function memoryStore(on: On, seed: Record<string, unknown> = {}) {
  const store = new Map<string, unknown>(Object.entries(seed))
  on('store.get', (_, e) => ({ value: store.get(e.key) }))
  on('store.set', (_, e) => {
    store.set(e.key, e.value)

    return { value: { isSet: true, version: 1 } } as never
  })
  on('store.delete', (_, e) => ({ value: { isDeleted: store.delete(e.key), version: 1 } }) as never)
  on('ui.log', () => ({ value: undefined }) as never)

  return store
}

/** Records every theme the mod sets, and answers as a window that draws themes. */
function recorder(on: On) {
  memoryStore(on)
  const sets: ThemeSetArgs[] = []
  let clears = 0
  on('theme.set', (_, e) => {
    sets.push(e)

    return DRAWN
  })
  on('theme.clear', () => {
    clears++

    return { value: { isDrawn: false, reason: 'cleared' } } as never
  })

  return { sets, clears: () => clears }
}

// The picker pane, as `/pixel` opens it.
const PANE = {
  plugin: 'pixel-themes',
  component: 'Pane',
  requestId: 'pixel-themes',
  props: {
    title: 'Pixel Themes',
    isFocused: true,
    bodyColumns: 80,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 40 },
    view: {},
  },
} as const

const sceneOf = (look: ThemeSetArgs | undefined) => (look?.backdrop as { scene?: string } | undefined)?.scene

/** The SVG the backdrop hook draws for a scene name. */
async function sourceOf($: Engine, scene: string): Promise<string> {
  const ui = await $.ui.mount({ plugin: 'pixel-themes', surface: 'desktop', component: 'Backdrop', props: { scene, plugin: 'pixel-themes', glass: false } })
  const svg = await ui.find({ type: 'Svg' })
  await ui.unmount()

  return String((svg?.props as { source?: string } | undefined)?.source ?? '')
}

const picks = async (ui: { findAll: (q: { type: string }) => Promise<readonly { key?: unknown }[]> }) =>
  (await ui.findAll({ type: 'Button' })).map(b => String(b.key ?? '')).filter(k => k.startsWith('pick-'))
const groupOf = (id: string) => THEMES.find(t => t.id === id)!.group

test('twenty pixel themes, ten by day and ten by night, and two festival illustrations', () => {
  const pixel = THEMES.filter(t => t.renderStyle === 'pixel')
  expect(pixel.length).toBe(20)
  expect(pixel.filter(t => t.timeOfDay === 'day').length).toBe(10)
  expect(THEMES.filter(t => t.group === 'festivals').map(t => t.id)).toEqual(['christmas-hearth-eve', 'snowy-lantern-pavilion'])
  expect(THEMES.filter(t => t.group === 'festivals').every(t => t.renderStyle === 'illustration' && t.event !== undefined)).toBe(true)
})

test('a festival theme goes on with its own snow, dim and card opacity', async ($, on) => {
  const { sets } = recorder(on)
  await mood($, 'christmas-hearth-eve')
  expect(sceneOf(sets.at(-1))).toBe('christmas-hearth-eve--o-snow--d24')
  // 76% of 255 is 194, c2 in hex.
  expect((sets.at(-1)?.style?.AssistantMessage as { backgroundColor?: string }).backgroundColor).toMatch(/c2$/)
  await mood($, 'Snowy Lantern Pavilion')
  expect(sceneOf(sets.at(-1))).toBe('snowy-lantern-pavilion--o-snow--d22')
  await mood($, 'cards 100')
  expect((sets.at(-1)?.style?.AssistantMessage as { backgroundColor?: string }).backgroundColor).toMatch(/^#[0-9a-f]{6}$/)
})

test('an illustration is drawn smooth, with the weather over it still in crisp pixels', async $ => {
  const smoothScene = await sourceOf($, 'christmas-hearth-eve--o-snow')
  expect(smoothScene.slice(0, 200)).not.toContain('crispEdges')
  expect(smoothScene).toContain('<g shape-rendering="crispEdges">')
  expect(smoothScene).not.toMatch(/<image|data:|<fe[A-Z]/)
  expect((await sourceOf($, 'kyoto-rain-alley')).slice(0, 200)).toContain('crispEdges')
})

test('with no theme on, the Festivals section opens first, its cards carrying their event badges', async ($, on) => {
  recorder(on)
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await picks(ui)).toEqual(['pick-christmas-hearth-eve', 'pick-snowy-lantern-pavilion'])
  const sources = (await ui.findAll({ type: 'Svg' })).map(v => String((v.props as { source?: string }).source ?? '')).join('')
  expect(sources).toContain('Dec 25')
  expect(sources).toContain('Winter Event')
  await ui.unmount()
})

test('/pixel <name> puts the whole look on, with its own weather', async ($, on) => {
  const { sets } = recorder(on)
  const answer = await mood($, 'kyoto-rain-alley')

  expect(sets.length).toBe(1)
  const look = sets[0]
  expect(look?.overrideColorScheme).toBe('dark')
  expect(sceneOf(look)).toBe('kyoto-rain-alley--o-rain--d10')
  expect(look?.style?.UserMessage).toBeDefined()
  expect(look?.sound?.ambience).toBeDefined()
  expect(look?.colors).toBeDefined()
  expect(JSON.stringify(answer)).toContain('Kyoto Rain Alley is on')
})

test('a title works as a name, in any case, with an ampersand', async ($, on) => {
  const { sets } = recorder(on)
  await mood($, 'Bamboo & Koi Morning')

  expect(sceneOf(sets[0])).toBe('bamboo-koi-morning--o-sunbeams')
})

test('motion off holds the scene still, and the choice is kept', async ($, on) => {
  const { sets } = recorder(on)
  await mood($, 'misty-guilin-peaks')
  await mood($, 'motion off')
  expect(sceneOf(sets.at(-1))).toBe('misty-guilin-peaks--o-off--still')

  await mood($, 'clear-summer-sky')
  expect(sceneOf(sets.at(-1))).toBe('clear-summer-sky--o-sunbeams--still')
})

test('/pixel off clears the look', async ($, on) => {
  const { clears } = recorder(on)
  await mood($, 'aurora-snow-valley')
  await mood($, 'off')

  expect(clears()).toBe(1)
})

test('an unknown name sets nothing and lists the themes', async ($, on) => {
  const { sets } = recorder(on)
  const answer = await mood($, 'tornado')

  expect(sets.length).toBe(0)
  expect(JSON.stringify(answer)).toContain('No theme named')
  expect(JSON.stringify(answer)).toContain('autumn-maple-avenue')
})

test('next walks the list in order', async ($, on) => {
  const { sets } = recorder(on)
  await mood($, 'next')
  await mood($, 'next')

  expect(sets.map(s => sceneOf(s)?.split('--')[0])).toEqual([THEMES[0]?.id, THEMES[1]?.id])
})

test('a new session puts the kept theme and settings back on', async ($, on) => {
  const store = memoryStore(on, { theme: 'autumn-maple-avenue', motion: 'off', overlay: 'snow', dim: '40' })
  const sets: ThemeSetArgs[] = []
  on('theme.set', (_, e) => {
    sets.push(e)

    return DRAWN
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: 'D:/work', surface: 'desktop', isInteractive: true })

  expect(store.get('theme')).toBe('autumn-maple-avenue')
  expect(sceneOf(sets[0])).toBe('autumn-maple-avenue--o-snow--still--d40')
})

test('an older build that refuses sound still gets the look', async ($, on) => {
  memoryStore(on)
  const sets: ThemeSetArgs[] = []
  on('theme.set', (_, e) => {
    if (e.sound !== undefined) return { deny: 'sound is not a known attribute' } as never
    sets.push(e)

    return DRAWN
  })
  await mood($, 'snowfall-timber-cabin')

  expect(sets.length).toBe(1)
  expect(sets[0]?.style).toBeDefined()
})

test('the backdrop draws every scene on the desktop, with every overlay', async $ => {
  for (const theme of THEMES) {
    const source = await sourceOf($, `${theme.id}--o-${theme.overlay}`)
    expect(source.startsWith('<svg')).toBe(true)
    expect(source).toContain('crispEdges')
  }
  for (const o of ['snow', 'rain', 'sakura', 'leaves', 'fireflies', 'sunbeams']) {
    expect((await sourceOf($, `snowfall-timber-cabin--o-${o}`)).length).toBeGreaterThan((await sourceOf($, 'snowfall-timber-cabin--o-off')).length)
  }
})

test('/pixel alone opens the picker pane', async ($, on) => {
  recorder(on)
  const opened: string[] = []
  on('ui.open', (_, e) => {
    opened.push(e.id)

    return { value: { isPlaced: true } } as never
  })
  const answer = await mood($, '')

  expect(opened).toEqual(['pixel-themes'])
  expect(JSON.stringify(answer)).toContain('opened in the side panel')
})

test('where no pane can be placed, /pixel lists the themes instead', async ($, on) => {
  recorder(on)
  on('ui.open', () => ({ value: { isPlaced: false } }) as never)
  const answer = await mood($, '')

  expect(JSON.stringify(answer)).toContain('kyoto-rain-alley')
})

test('the sections hold a card for each theme, one section open at a time, and a press puts it on', async ($, on) => {
  const { sets } = recorder(on)
  for (const surface of ['desktop', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...PANE, surface })
    const seen = new Set<string>()
    for (const g of ['snow', 'japan', 'china', 'nature', 'seasons', 'festivals']) {
      await ui.press({ key: `open-${g}` })
      const shown = await picks(ui)
      expect(shown.length).toBe(THEMES.filter(t => t.group === g).length)
      shown.forEach(k => seen.add(k))
    }
    expect(seen.size).toBe(THEMES.length)
    await ui.press({ key: `open-${groupOf('moonlit-lotus-bridge')}` })
    await ui.press({ key: 'pick-moonlit-lotus-bridge' })
    expect(sceneOf(sets.at(-1))).toBe('moonlit-lotus-bridge--o-fireflies')
    expect(await ui.find({ type: 'Text', text: /^Moonlit Lotus Bridge$/ })).toBeDefined()
    await ui.unmount()
  }
})

test('the settings switch the weather, speed, motion, dim, blur, glass and cards', async ($, on) => {
  const { sets } = recorder(on)
  await mood($, 'sakura-shrine-dusk')
  const theme = THEMES.find(t => t.id === 'sakura-shrine-dusk')!
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await ui.press({ key: 'tab-settings' })

  await ui.press({ key: 'panel-atmosphere' })
  await ui.press({ key: 'weather-snow' })
  expect(sceneOf(sets.at(-1))).toBe('sakura-shrine-dusk--o-snow')
  await ui.press({ key: 'speed-calm' })
  expect(sceneOf(sets.at(-1))).toBe('sakura-shrine-dusk--o-snow--calm')
  await ui.press({ key: 'motion' })
  expect(sceneOf(sets.at(-1))).toBe('sakura-shrine-dusk--o-snow--still')

  await ui.press({ key: 'panel-appearance' })
  const up = [0, 20, 40, 60, 80].find(v => v > theme.dim)!
  await ui.press({ key: 'dim-up' })
  expect(sceneOf(sets.at(-1))).toBe(`sakura-shrine-dusk--o-snow--still--d${up}`)

  const soft = (sets.at(-1)?.backdrop as { glass?: { blur?: number } }).glass?.blur ?? 0
  await ui.press({ key: 'blur-high' })
  const high = (sets.at(-1)?.backdrop as { glass?: { blur?: number } }).glass?.blur ?? 0
  expect(high).toBeGreaterThan(soft)
  await ui.press({ key: 'blur-off' })
  expect((sets.at(-1)?.backdrop as { glass?: { blur?: number } }).glass?.blur).toBe(0)
  const tint = () => (sets.at(-1)?.backdrop as { glass?: { opacity?: number } }).glass?.opacity ?? 0
  const before = tint()
  await ui.press({ key: 'tint-frosted' })
  expect(tint()).toBeGreaterThan(before)

  // Cards start at the theme's own 100%; one step down is 80%, cc in hex.
  await ui.press({ key: 'cards-down' })
  expect((sets.at(-1)?.style?.AssistantMessage as { backgroundColor?: string }).backgroundColor).toMatch(/^#[0-9a-f]{6}cc$/)
  await ui.press({ key: 'cards-auto' })
  expect((sets.at(-1)?.style?.AssistantMessage as { backgroundColor?: string }).backgroundColor).toMatch(/^#[0-9a-f]{6}$/)

  await ui.press({ key: 'reset' })
  expect(sceneOf(sets.at(-1))).toBe('sakura-shrine-dusk--o-sakura')
  await ui.unmount()
})

test('backdrop only keeps the app colors and puts the scene behind them', async ($, on) => {
  const { sets } = recorder(on)
  await mood($, 'firefly-pine-forest')
  await mood($, 'chrome backdrop')

  const look = sets.at(-1)
  expect(look?.colors).toBeUndefined()
  expect(look?.style).toBeUndefined()
  expect(sceneOf(look)).toBe('firefly-pine-forest--o-fireflies')
})

test('a filter or the search flattens the sections into one grid of what matches', async ($, on) => {
  recorder(on)
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ type: 'Button', key: 'time-day' } as never)).toBeUndefined()
  await ui.press({ key: 'filters' })
  await ui.press({ key: 'time-day' })
  expect((await picks(ui)).length).toBe(THEMES.filter(t => t.timeOfDay === 'day').length)
  await ui.press({ key: 'season-autumn' })
  expect((await picks(ui)).length).toBe(THEMES.filter(t => t.timeOfDay === 'day' && t.season === 'autumn').length)
  expect(await ui.find({ type: 'Text', text: /results?/ })).toBeDefined()
  await ui.press({ key: 'clear' })
  expect(await picks(ui)).toEqual(['pick-christmas-hearth-eve', 'pick-snowy-lantern-pavilion'])
  await ui.unmount()
})

test('the search finds themes by name, region, landscape or season', async ($, on) => {
  recorder(on)
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await ui.input({ key: 'search', text: 'lantern', kind: 'change' } as never)
  expect(await picks(ui)).toEqual(['pick-snowy-lantern-pavilion', 'pick-kyoto-rain-alley', 'pick-lantern-canal-pavilion', 'pick-snowy-lantern-shrine'])
  await ui.unmount()
})

test('the terminal and the editor get a list they can press', async ($, on) => {
  const { sets } = recorder(on)
  for (const surface of ['terminal', 'vscode'] as const) {
    const ui = await $.ui.mount({ ...PANE, surface })

    expect(await ui.find({ type: 'Svg' })).toBeUndefined()
    if (!(await picks(ui)).includes('pick-bioluminescent-tide')) await ui.press({ key: `open-${groupOf('bioluminescent-tide')}` })
    await ui.press({ key: 'pick-bioluminescent-tide' })
    expect(sceneOf(sets.at(-1))).toBe('bioluminescent-tide--o-off')
    await ui.unmount()
  }
})

test("the pane's Off button takes the theme off", async ($, on) => {
  const { clears } = recorder(on)
  await mood($, 'starry-rooftop-night')
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await ui.press({ key: 'off' })

  expect(clears()).toBe(1)
  expect(await ui.find({ type: 'Text', text: /app's own look/ })).toBeDefined()
  await ui.unmount()
})

test('a calm scene runs slower than a normal one', async $ => {
  const total = (source: string) => [...source.matchAll(/(\d*\.?\d+)s\b/g)].reduce((sum, m) => sum + Number(m[1]), 0)

  expect(total(await sourceOf($, 'snowfall-timber-cabin--o-snow--calm'))).toBeGreaterThan(total(await sourceOf($, 'snowfall-timber-cabin--o-snow')))
})

test('a scene name the mod did not give is left to the engine', async ($, on) => {
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>engine</Text>
  })
  for (const scene of ['kyoto-rain-alley--sideways', 'kyoto-rain-alley--o-hail', 'kyoto-rain-alley--d90', 'kyoto-rain-alley--a-illustration', 'kyoto-rain-alley--a-oil', 'tornado-alley']) {
    const ui = await $.ui.mount({ plugin: 'pixel-themes', surface: 'desktop', component: 'Backdrop', props: { scene, plugin: 'pixel-themes', glass: false } })
    expect(await ui.find({ type: 'Svg' })).toBeUndefined()
    await ui.unmount()
  }
})

test('a minimized pane shows the theme and a next button', async ($, on) => {
  const { sets } = recorder(on)
  await mood($, 'kyoto-rain-alley')
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop', props: { ...PANE.props, placement: 'widget' } } as never)
  expect(await ui.find({ type: 'Text', text: 'Kyoto Rain Alley' })).toBeDefined()
  expect((await ui.findAll({ type: 'Svg' })).length).toBe(0)
  await ui.press({ key: 'next' })
  expect(sceneOf(sets.at(-1))?.startsWith('bamboo-koi-morning')).toBe(true)
  await ui.unmount()
})

test('two tabs: the themes, or the settings in sections that open one at a time', async ($, on) => {
  recorder(on)
  await mood($, 'kyoto-rain-alley')
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  const keys = async () => (await ui.findAll({ type: 'Button' })).map(b => String(b.key ?? ''))

  // The section of the theme on opens by itself; opening another closes it.
  let shown = await keys()
  expect(shown.includes('pick-kyoto-rain-alley')).toBe(true)
  expect(shown.includes('weather-snow') || shown.includes('dim-up')).toBe(false)
  expect(shown.indexOf('tab-settings')).toBeLessThan(shown.indexOf('pick-kyoto-rain-alley'))
  await ui.press({ key: 'open-snow' })
  shown = await keys()
  expect(shown.includes('pick-kyoto-rain-alley')).toBe(false)
  expect(shown.includes('pick-snowfall-timber-cabin')).toBe(true)

  await ui.press({ key: 'tab-settings' })
  shown = await keys()
  expect(['dim-up', 'cards-auto', 'blur-off', 'tint-clear', 'panel-atmosphere', 'panel-layout', 'reset'].every(k => shown.includes(k))).toBe(true)
  expect(shown.some(k => k.startsWith('pick-'))).toBe(false)
  expect(await ui.find({ type: 'Text', text: /Whole app/ })).toBeDefined()

  await ui.press({ key: 'panel-layout' })
  shown = await keys()
  expect(shown.includes('chrome') && !shown.includes('dim-up')).toBe(true)
  await ui.unmount()
})

test('a theme kept by v0.4 is led to its new counterpart, and the old look setting is cleared', async ($, on) => {
  const store = memoryStore(on, { theme: 'snowfall-night', art: 'painted', glass: 'frosted' })
  const sets: ThemeSetArgs[] = []
  on('theme.set', (_, e) => {
    sets.push(e)

    return DRAWN
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: 'D:/work', surface: 'desktop', isInteractive: true })
  expect(sceneOf(sets[0])).toBe('snowfall-timber-cabin--o-snow')

  await mood($, 'blur off')
  expect(store.get('art')).toBeUndefined()
  expect(store.get('theme')).toBe('snowfall-timber-cabin')
  expect(store.get('blur')).toBe('off')
})

test('/pixel blur sets how much the glass blurs', async ($, on) => {
  const { sets } = recorder(on)
  await mood($, 'clear-summer-sky')
  const answer = await mood($, 'blur off')
  expect((sets.at(-1)?.backdrop as { glass?: { blur?: number } }).glass?.blur).toBe(0)
  expect(JSON.stringify(answer)).toContain('sharp')
  expect(JSON.stringify(await mood($, 'blur sideways'))).toContain('Use /pixel blur')
})

test('blur auto is low over a moving scene and medium over a still one, and a chosen blur stands', async ($, on) => {
  const { sets } = recorder(on)
  const blur = () => (sets.at(-1)?.backdrop as { glass?: { blur?: number } }).glass?.blur
  await mood($, 'clear-summer-sky')
  await mood($, 'weather snow')
  expect(blur()).toBe(6)
  await mood($, 'motion off')
  expect(blur()).toBe(16)
  await mood($, 'motion on')
  await mood($, 'blur high')
  expect(blur()).toBe(30)
  await mood($, 'blur auto')
  expect(blur()).toBe(6)
})

test('settings by name: weather, dim, cards', async ($, on) => {
  const { sets } = recorder(on)
  await mood($, 'emerald-sunbeam-woods')
  await mood($, 'weather fireflies')
  await mood($, 'dim 20')
  expect(sceneOf(sets.at(-1))).toBe('emerald-sunbeam-woods--o-fireflies--d20')
  await mood($, 'weather auto')
  await mood($, 'dim auto')
  expect(sceneOf(sets.at(-1))).toBe('emerald-sunbeam-woods--o-sunbeams')
  await mood($, 'cards 80')
  expect((sets.at(-1)?.style?.UserMessage as { backgroundColor?: string }).backgroundColor).toMatch(/cc$/)
})

test('every theme comes in Pixel and Painted, and the festivals in Illustration too', () => {
  for (const t of THEMES) {
    expect(stylesOf(t.painter)).toEqual(t.group === 'festivals' ? ['pixel', 'painted', 'illustration'] : ['pixel', 'painted'])
  }
})

test('/pixel style repaints the scene, falls back to the nearest style a theme has, and is kept', async ($, on) => {
  const { sets } = recorder(on)
  await mood($, 'emerald-sunbeam-woods')
  await mood($, 'style painted')
  expect(sceneOf(sets.at(-1))).toBe('emerald-sunbeam-woods--o-sunbeams--a-painted')
  const painted = await sourceOf($, 'emerald-sunbeam-woods--o-sunbeams--a-painted')
  expect(painted.slice(0, 200)).not.toContain('crispEdges')
  expect(painted).toContain('<feTurbulence')
  expect(painted).not.toMatch(/<image|data:/)
  // Painted carries over to the next theme; a festival theme is painted from its pixel scene.
  await mood($, 'christmas-hearth-eve')
  expect(sceneOf(sets.at(-1))).toBe('christmas-hearth-eve--o-snow--d24--a-painted')
  await mood($, 'style pixel')
  expect(sceneOf(sets.at(-1))).toBe('christmas-hearth-eve--o-snow--d24--a-pixel')
  expect((await sourceOf($, 'christmas-hearth-eve--o-snow--a-pixel')).slice(0, 200)).toContain('crispEdges')
  await mood($, 'style illustration')
  expect(sceneOf(sets.at(-1))).toBe('christmas-hearth-eve--o-snow--d24')
  // A pixel theme has no illustration, so the nearest smooth style stands in, and the answer says so.
  await mood($, 'kyoto-rain-alley')
  expect(sceneOf(sets.at(-1))).toBe('kyoto-rain-alley--o-rain--d10--a-painted')
  expect(JSON.stringify(await mood($, 'style illustration'))).toContain('no illustration version')
  await mood($, 'style auto')
  expect(sceneOf(sets.at(-1))).toBe('kyoto-rain-alley--o-rain--d10')
  expect(JSON.stringify(await mood($, 'style oil'))).toContain('Use /pixel style')
})

test('the chosen style comes back in a new session', async ($, on) => {
  memoryStore(on, { theme: 'misty-guilin-peaks', style: 'painted' })
  const sets: ThemeSetArgs[] = []
  on('theme.set', (_, e) => {
    sets.push(e)

    return DRAWN
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: 'D:/work', surface: 'desktop', isInteractive: true })
  expect(sceneOf(sets[0])).toBe('misty-guilin-peaks--o-off--a-painted')
})

test("the pane's style switch offers the styles a theme has, and the cards follow it", async ($, on) => {
  const { sets } = recorder(on)
  await mood($, 'sakura-shrine-dusk')
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  const keys = (await ui.findAll({ type: 'Button' })).map(b => String(b.key ?? ''))
  expect(keys.filter(k => k.startsWith('style-'))).toEqual(['style-pixel', 'style-painted'])
  const cardsOf = async () => (await ui.findAll({ type: 'Svg' })).map(v => String((v.props as { source?: string }).source ?? '')).join('')
  expect(await cardsOf()).not.toContain('<feTurbulence')
  await ui.press({ key: 'style-painted' })
  expect(sceneOf(sets.at(-1))).toBe('sakura-shrine-dusk--o-sakura--a-painted')
  expect(await cardsOf()).toContain('<feTurbulence')
  await ui.unmount()

  await mood($, 'snowy-lantern-pavilion')
  const festive = await $.ui.mount({ ...PANE, surface: 'desktop' })
  const festiveKeys = (await festive.findAll({ type: 'Button' })).map(b => String(b.key ?? ''))
  expect(festiveKeys.filter(k => k.startsWith('style-'))).toEqual(['style-pixel', 'style-painted', 'style-illustration'])
  await festive.press({ key: 'style-illustration' })
  expect(sceneOf(sets.at(-1))).toBe('snowy-lantern-pavilion--o-snow--d22')
  await festive.unmount()
})

test('one click opens and closes the pane from the right-click row', async ($, on) => {
  recorder(on)
  let up = false
  // The kit seats no panes: these stand for the app opening, closing and listing them.
  on('ui.open', (_, e) => {
    if (e.id === 'pixel-themes') up = true

    return { value: { isPlaced: true } } as never
  })
  on('ui.close', (_, e) => {
    if (e.id === 'pixel-themes') up = false

    return { value: undefined } as never
  })
  const isUp = async () => up
  const menu = await $.ui.mount({ plugin: 'pixel-themes', surface: 'desktop', component: 'ContextMenu', props: {} })
  await menu.press({ key: 'pixel-themes-toggle' })
  expect(await isUp()).toBe(true)
  await menu.press({ key: 'pixel-themes-toggle' })
  expect(await isUp()).toBe(false)
  await menu.unmount()
})
