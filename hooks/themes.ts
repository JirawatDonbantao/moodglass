import type { ThemeBackdropGlass, ThemeSound, ThemeStyle } from 'claude-code'

import { mix } from './pixel/canvas'
import type { Overlay } from './pixel/overlays'
import type { EventId } from './events'
import { christmasHearthEve, snowyLanternPavilion } from './illustration/festivals'
import type { Painter, RenderStyle } from './pixel/scene'
import { bambooKoiMorning, kyotoRainAlley, lanternCanalPavilion, mistyGuilinPeaks, moonlitLotusBridge, sakuraShrineDusk } from './pixel/scenes/east'
import { alpineDawnRidge, bioluminescentTide, emeraldSunbeamWoods, fireflyPineForest, sunsetCoastalLighthouse } from './pixel/scenes/nature'
import { autumnMapleAvenue, clearSummerSky, springTulipMeadow, starryRooftopNight, summerSunflowerCoast } from './pixel/scenes/seasons'
import { auroraSnowValley, snowfallTimberCabin, snowyLanternShrine, winterFrostWindow } from './pixel/scenes/snow'

type Hex = `#${string}`

/** The five role colors. Code is colored from them: keywords from accent, strings from success, literals from pro,
 *  names from danger, variables from warning. */
export type Roles = { accent: Hex; danger: Hex; success: Hex; warning: Hex; pro: Hex }

/** The grays of the theme's one mode, darkest surface first in both modes. */
export type Anchors = {
  'surface-0': Hex
  'surface-1': Hex
  'surface-2': Hex
  'surface-3'?: Hex
  'text-primary': Hex
  'text-secondary': Hex
  'text-muted': Hex
}

/** The gallery's tabs. A theme sits in one group, and is found under its tags too (Snow Lantern Shrine is snow and
 *  Japan). */
export type Group = 'festivals' | 'japan' | 'china' | 'snow' | 'nature' | 'seasons'
export type Season = 'spring' | 'summer' | 'autumn' | 'winter'

/** The colors a theme's UI is built from, as the person sees them. */
export type Tokens = {
  bg: Hex
  surface: Hex
  card: Hex
  border: Hex
  textPrimary: Hex
  textSecondary: Hex
  textMuted: Hex
  accent: Hex
  codeBg: Hex
  codeBorder: Hex
  user: Hex
}

export type Theme = {
  /** The slug: what `/pixel <slug>` takes. */
  id: string
  title: string
  /** One line: what the scene shows. Also the scene's alt text. */
  blurb: string
  group: Group
  /** Words the search matches beyond the title: region, landscape, season. */
  tags: readonly string[]
  season?: Season
  /** Each theme is made for one kind of window, and asks the app to show that mode. */
  mode: 'light' | 'dark'
  timeOfDay: 'day' | 'night'
  /** The overlay it is drawn with when the person leaves the overlay on Auto. */
  overlay: Overlay
  /** How much it dims its scene by default, in percent. */
  dim: number
  /** How solid its message cards are by default, in percent. */
  card: number
  /** The annual event a Festivals theme belongs to. */
  event?: EventId
  /** Pixel art (hard edges), or a smooth illustration. Must match what its painter draws: the validator checks. */
  renderStyle: RenderStyle
  tokens: Tokens
  roles: Roles
  anchors: Anchors
  /** The frosted glass over the scene, behind the app's panels. */
  glass: ThemeBackdropGlass
  style: ThemeStyle
  sound?: ThemeSound
  painter: Painter
}

// ---------- sounds ----------

const CUES: NonNullable<ThemeSound['cues']> = {
  send: { layers: [{ wave: 'sine', notes: ['C6'], gain: 0.12, attack: 0.005, release: 0.25 }] },
  done: { layers: [{ wave: 'bell', notes: ['G5', 'C6'], step: 0.14, gain: 0.22, release: 1.2 }], reverb: 0.3 },
}
const RAIN: ThemeSound = {
  ambience: {
    layers: [
      { wave: 'pink', drone: true, gain: 0.22, filter: { type: 'lowpass', hz: 1600 } },
      { wave: 'crackle', scatter: 5, gain: 0.08, release: 0.06, filter: { type: 'highpass', hz: 2200 } },
    ],
    reverb: 0.2,
  },
  cues: CUES,
}
const SEA: ThemeSound = {
  ambience: {
    layers: [
      { wave: 'brown', drone: true, gain: 0.3, tremolo: { hz: 0.09, depth: 0.6 } },
      { wave: 'pink', drone: true, gain: 0.1, filter: { type: 'bandpass', hz: 700, to: 1500 } },
    ],
    reverb: 0.25,
  },
  cues: CUES,
}
const WIND: ThemeSound = {
  ambience: { layers: [{ wave: 'pink', drone: true, gain: 0.14, filter: { type: 'bandpass', hz: 400, to: 1000 }, tremolo: { hz: 0.06, depth: 0.55 } }], reverb: 0.3 },
  cues: CUES,
}
const NIGHT: ThemeSound = {
  ambience: {
    layers: [
      { wave: 'brown', drone: true, gain: 0.1, filter: { type: 'lowpass', hz: 300 } },
      { wave: 'sine', notes: ['E7', 'D#7'], scatter: 1.2, gain: 0.04, attack: 0.01, release: 0.08, step: 0.07 },
    ],
    reverb: 0.35,
  },
  cues: CUES,
}
const FIRE: ThemeSound = {
  ambience: {
    layers: [
      { wave: 'brown', drone: true, gain: 0.12, filter: { type: 'lowpass', hz: 400 } },
      { wave: 'crackle', scatter: 1.4, gain: 0.08, release: 0.05, filter: { type: 'highpass', hz: 1200 } },
    ],
    reverb: 0.15,
  },
  cues: CUES,
}
const LEAVES: ThemeSound = {
  ambience: {
    layers: [
      { wave: 'pink', drone: true, gain: 0.12, filter: { type: 'bandpass', hz: 500, to: 1100 }, tremolo: { hz: 0.08, depth: 0.5 } },
      { wave: 'crackle', scatter: 0.6, gain: 0.07, release: 0.12, filter: { type: 'highpass', hz: 1500 } },
    ],
    reverb: 0.15,
  },
  cues: CUES,
}

// ---------- building a theme from a few colors ----------

const ROLES = {
  dark: { danger: '#ef7f7a', success: '#80d08f', warning: '#e8b860', pro: '#b8a0ec' },
  light: { danger: '#b3362c', success: '#2f7434', warning: '#8a5c0a', pro: '#6a4ca6' },
} as const

/** A theme's UI from its background and accent: surfaces stepped from the background, text tinted toward the
 *  accent, crisp borders so cards stand apart at night, and soft cards by day. */
function tokens(mode: 'light' | 'dark', bg: Hex, accent: Hex): Tokens {
  if (mode === 'dark') {
    const text = mix('#f4f6fb', accent, 0.05) as Hex

    return {
      bg,
      surface: mix(bg, '#ffffff', 0.04) as Hex,
      card: mix(bg, '#ffffff', 0.07) as Hex,
      border: mix(bg, '#ffffff', 0.18) as Hex,
      textPrimary: text,
      textSecondary: mix(text, bg, 0.22) as Hex,
      textMuted: mix(text, bg, 0.38) as Hex,
      accent,
      codeBg: mix(bg, '#000000', 0.25) as Hex,
      codeBorder: mix(bg, '#ffffff', 0.14) as Hex,
      user: mix(mix(bg, '#ffffff', 0.08), accent, 0.2) as Hex,
    }
  }
  const text = mix('#16181c', accent, 0.12) as Hex

  return {
    bg,
    surface: mix(bg, '#ffffff', 0.45) as Hex,
    card: mix(bg, '#ffffff', 0.82) as Hex,
    border: mix(bg, '#000000', 0.13) as Hex,
    textPrimary: text,
    textSecondary: mix(text, bg, 0.26) as Hex,
    textMuted: mix(text, bg, 0.4) as Hex,
    accent,
    codeBg: mix(bg, '#000000', 0.05) as Hex,
    codeBorder: mix(bg, '#000000', 0.12) as Hex,
    user: mix(mix(bg, '#ffffff', 0.6), accent, 0.14) as Hex,
  }
}

type Spec = Omit<Theme, 'tokens' | 'roles' | 'anchors' | 'glass' | 'style' | 'timeOfDay' | 'card' | 'renderStyle'> & {
  renderStyle?: RenderStyle
  bg: Hex
  accent: Hex
  font?: 'sans' | 'serif'
  card?: number
  /** Colors given outright, over the ones worked out from bg and accent. */
  colors?: Partial<Tokens>
}

function theme(spec: Spec): Theme {
  const { bg, accent, font = 'sans', card = 100, colors, renderStyle = 'pixel', ...rest } = spec
  const t = { ...tokens(spec.mode, bg, accent), ...colors }
  const dark = spec.mode === 'dark'

  return {
    ...rest,
    card,
    renderStyle,
    timeOfDay: dark ? 'night' : 'day',
    tokens: t,
    roles: { accent, ...ROLES[spec.mode] },
    anchors: {
      'surface-0': t.bg,
      'surface-1': t.surface,
      'surface-2': t.card,
      // Light mode paints surface-2 and -3 with one gray, so only dark themes give a fourth.
      ...(dark ? { 'surface-3': t.border } : {}),
      'text-primary': t.textPrimary,
      'text-secondary': t.textSecondary,
      'text-muted': t.textMuted,
    },
    glass: { blur: 16, tint: t.bg, opacity: dark ? 0.6 : 0.56 },
    style: {
      Text: { fontFamily: [font] },
      Heading: { fontWeight: 'semibold', fontFamily: ['mono'] },
      UserMessage: { color: t.textPrimary, backgroundColor: t.user, borderColor: t.border, borderWidth: 1, radius: 6, paddingX: 16, paddingY: 10, shadow: { y: 2, blur: 8, color: dark ? '#00000066' : '#00000018' } },
      AssistantMessage: { color: t.textPrimary, backgroundColor: t.card, borderColor: t.border, borderWidth: 1, radius: 6, paddingX: 18, paddingY: 12 },
      ToolUse: { color: t.textSecondary, backgroundColor: t.surface, radius: 4, paddingX: 10 },
    },
  }
}

// ---------- the twenty ----------

export const THEMES: readonly Theme[] = [
  // Festivals: smooth illustrations for the year's events
  theme({
    id: 'christmas-hearth-eve', title: 'Christmas Hearth Eve', group: 'festivals', event: 'christmas', renderStyle: 'illustration',
    tags: ['festival', 'christmas', 'holiday', 'winter', 'snow', 'village', 'tree', 'lights', 'night'], season: 'winter',
    mode: 'dark', overlay: 'snow', dim: 24, card: 76, bg: '#110f17', accent: '#f4b860',
    colors: { textPrimary: '#f7f3ec', textSecondary: '#cfc4b4', border: mix('#110f17', '#f5be6e', 0.24) as Hex, codeBg: '#0e0c14' },
    blurb: 'A garlanded wooden porch on Christmas Eve: a glowing tree hung with baubles, gifts beneath it, a snowy village lit below.',
    sound: FIRE, painter: christmasHearthEve,
  }),
  theme({
    id: 'snowy-lantern-pavilion', title: 'Snowy Lantern Pavilion', group: 'festivals', event: 'winter-festival', renderStyle: 'illustration',
    tags: ['festival', 'winter festival', 'new year', 'lanterns', 'pavilion', 'bridge', 'snow', 'winter', 'night'], season: 'winter',
    mode: 'dark', overlay: 'snow', dim: 22, card: 74, bg: '#0e1524', accent: '#ef6356',
    colors: { textPrimary: '#f3f7fc', textSecondary: '#bfd0e4', border: mix('#0e1524', '#a5cdf0', 0.24) as Hex, codeBg: '#0b111e' },
    blurb: 'A snowy garden pavilion at twilight: red lanterns glowing under its eaves, a stone bridge over a frozen pond, a crescent moon.',
    sound: WIND, painter: snowyLanternPavilion,
  }),
  // Japan and China
  theme({ id: 'sakura-shrine-dusk', title: 'Sakura Shrine Dusk', group: 'japan', tags: ['japan', 'shrine', 'torii', 'spring', 'dusk', 'blossom'], season: 'spring', mode: 'dark', overlay: 'sakura', dim: 0, bg: '#1a1730', accent: '#f293b8', blurb: 'A vermilion torii at dusk, mossy stone lanterns lit, cherry blossom heavy against a violet-pink sky.', painter: sakuraShrineDusk }),
  theme({ id: 'kyoto-rain-alley', title: 'Kyoto Rain Alley', group: 'japan', tags: ['japan', 'kyoto', 'city', 'rain', 'night', 'lanterns'], mode: 'dark', overlay: 'rain', dim: 10, bg: '#12152a', accent: '#f2a464', blurb: 'A narrow alley of wooden machiya at night, paper lanterns glowing on rain-slicked cobbles.', sound: RAIN, painter: kyotoRainAlley }),
  theme({ id: 'bamboo-koi-morning', title: 'Bamboo & Koi Morning', group: 'japan', tags: ['japan', 'forest', 'bamboo', 'pond', 'koi', 'summer', 'morning'], season: 'summer', mode: 'light', overlay: 'sunbeams', dim: 0, bg: '#eef4e6', accent: '#2c7444', font: 'serif', blurb: 'A sunlit bamboo grove around a clear koi pond, morning mist lying low on the water.', painter: bambooKoiMorning }),
  theme({ id: 'lantern-canal-pavilion', title: 'Lantern Canal Pavilion', group: 'china', tags: ['china', 'canal', 'water town', 'lanterns', 'night', 'autumn'], season: 'autumn', mode: 'dark', overlay: 'fireflies', dim: 10, bg: '#111829', accent: '#f4825a', blurb: 'A waterside town at night: upswept eaves, strings of red lanterns mirrored in the canal, a sampan drifting by.', painter: lanternCanalPavilion }),
  theme({ id: 'misty-guilin-peaks', title: 'Misty Guilin Peaks', group: 'china', tags: ['china', 'guilin', 'mountain', 'karst', 'river', 'mist', 'spring'], season: 'spring', mode: 'light', overlay: 'off', dim: 0, bg: '#f1efe4', accent: '#356a54', font: 'serif', blurb: 'Karst towers fading into jade and cream mist, a boatman poling his raft down the quiet river.', painter: mistyGuilinPeaks }),
  theme({ id: 'moonlit-lotus-bridge', title: 'Moonlit Lotus Bridge', group: 'china', tags: ['china', 'bridge', 'lotus', 'pond', 'moon', 'night', 'summer'], season: 'summer', mode: 'dark', overlay: 'fireflies', dim: 0, bg: '#0e1428', accent: '#e9cf86', font: 'serif', blurb: 'An arched stone bridge whose reflection closes into a moon gate, lotus in bloom under a huge pale-gold moon.', sound: NIGHT, painter: moonlitLotusBridge }),
  // Snow
  theme({ id: 'snowfall-timber-cabin', title: 'Snowfall Timber Cabin', group: 'snow', tags: ['snow', 'winter', 'cabin', 'pines', 'night', 'fire'], season: 'winter', mode: 'dark', overlay: 'snow', dim: 0, bg: '#151a36', accent: '#f4b462', blurb: 'A log cabin deep in snowy pines, firelight warm in its windows, smoke curling from the chimney.', sound: FIRE, painter: snowfallTimberCabin }),
  theme({ id: 'aurora-snow-valley', title: 'Aurora Snow Valley', group: 'snow', tags: ['snow', 'winter', 'aurora', 'mountain', 'lake', 'night'], season: 'winter', mode: 'dark', overlay: 'snow', dim: 0, bg: '#08122a', accent: '#52e4ac', blurb: 'Emerald and violet aurora rippling over snowy peaks, mirrored in a frozen lake.', sound: WIND, painter: auroraSnowValley }),
  theme({ id: 'snowy-lantern-shrine', title: 'Snowy Lantern Shrine', group: 'snow', tags: ['snow', 'winter', 'japan', 'shrine', 'lanterns', 'cedar', 'morning'], season: 'winter', mode: 'light', overlay: 'snow', dim: 0, bg: '#eaf1f8', accent: '#b2382a', font: 'serif', blurb: 'A pale-blue winter morning: snow thick on the shrine steps and the cedars, lanterns glowing along the path.', sound: WIND, painter: snowyLanternShrine }),
  theme({ id: 'winter-frost-window', title: 'Winter Frost Window', group: 'snow', tags: ['snow', 'winter', 'window', 'cozy', 'city', 'candle', 'night'], season: 'winter', mode: 'dark', overlay: 'snow', dim: 0, bg: '#151a30', accent: '#a0c6f2', blurb: 'Inside by a frosted window, a candle on the sill, the town’s warm lights blurred beyond the falling snow.', sound: WIND, painter: winterFrostWindow }),
  // Ocean, mountains and forest
  theme({ id: 'sunset-coastal-lighthouse', title: 'Sunset Coastal Lighthouse', group: 'nature', tags: ['sea', 'coast', 'lighthouse', 'cliff', 'sunset', 'summer'], season: 'summer', mode: 'light', overlay: 'off', dim: 0, bg: '#f8ece6', accent: '#ac4236', blurb: 'A red and white lighthouse on its cliff, a golden-coral sunset, waves breaking on the rocks below.', sound: SEA, painter: sunsetCoastalLighthouse }),
  theme({ id: 'bioluminescent-tide', title: 'Bioluminescent Tide', group: 'nature', tags: ['sea', 'beach', 'cove', 'glow', 'milky way', 'night', 'summer'], season: 'summer', mode: 'dark', overlay: 'off', dim: 0, bg: '#070d20', accent: '#3ee8e0', blurb: 'A midnight cove where the breakers glow electric cyan, the Milky Way wide overhead.', sound: SEA, painter: bioluminescentTide }),
  theme({ id: 'alpine-dawn-ridge', title: 'Alpine Dawn Ridge', group: 'nature', tags: ['mountain', 'alps', 'dawn', 'peaks', 'clouds', 'summer'], season: 'summer', mode: 'light', overlay: 'sunbeams', dim: 0, bg: '#f6ece8', accent: '#86466a', blurb: 'Jagged peaks lit rose-gold by the sunrise, standing out of a sea of pale cloud.', sound: WIND, painter: alpineDawnRidge }),
  theme({ id: 'firefly-pine-forest', title: 'Firefly Pine Forest', group: 'nature', tags: ['forest', 'pines', 'fireflies', 'moon', 'night', 'summer'], season: 'summer', mode: 'dark', overlay: 'fireflies', dim: 0, bg: '#0c1618', accent: '#ffd56b', blurb: 'A deep evergreen forest at midnight, golden fireflies hovering over mossy stones.', sound: NIGHT, painter: fireflyPineForest }),
  theme({ id: 'emerald-sunbeam-woods', title: 'Emerald Sunbeam Woods', group: 'nature', tags: ['forest', 'woods', 'brook', 'clearing', 'sunbeams', 'spring'], season: 'spring', mode: 'light', overlay: 'sunbeams', dim: 0, bg: '#eef6e2', accent: '#2a7032', blurb: 'A sunlit woodland clearing, light falling through the green canopy onto a sparkling brook.', painter: emeraldSunbeamWoods }),
  // Day, night and the seasons
  theme({ id: 'starry-rooftop-night', title: 'Starry Rooftop Night', group: 'seasons', tags: ['night', 'city', 'rooftop', 'moon', 'stars'], mode: 'dark', overlay: 'off', dim: 0, bg: '#141634', accent: '#f4b45e', blurb: 'A quiet rooftop under a crescent moon, the city’s windows twinkling, now and then a shooting star.', painter: starryRooftopNight }),
  theme({ id: 'clear-summer-sky', title: 'Clear Summer Sky', group: 'seasons', tags: ['day', 'sky', 'clouds', 'hills', 'summer'], season: 'summer', mode: 'light', overlay: 'sunbeams', dim: 0, bg: '#eaf4fc', accent: '#1a64b0', blurb: 'A bright azure sky, towering sunlit cumulus drifting over breezy green hills.', painter: clearSummerSky }),
  theme({ id: 'spring-tulip-meadow', title: 'Spring Tulip Meadow', group: 'seasons', tags: ['spring', 'tulips', 'meadow', 'windmill', 'flowers', 'day'], season: 'spring', mode: 'light', overlay: 'sakura', dim: 0, bg: '#f2f7ee', accent: '#b8304e', blurb: 'Rows of red, yellow and pink tulips under a pastel sky, a windmill on the far hill.', painter: springTulipMeadow }),
  theme({ id: 'summer-sunflower-coast', title: 'Summer Sunflower Coast', group: 'seasons', tags: ['summer', 'sunflowers', 'sea', 'coast', 'day'], season: 'summer', mode: 'light', overlay: 'sunbeams', dim: 0, bg: '#f1f7f4', accent: '#0a6e7c', blurb: 'A golden sunflower field above a sparkling turquoise sea, a white sail far out.', sound: SEA, painter: summerSunflowerCoast }),
  theme({ id: 'autumn-maple-avenue', title: 'Autumn Maple Avenue', group: 'seasons', tags: ['autumn', 'maple', 'avenue', 'leaves', 'dusk'], season: 'autumn', mode: 'light', overlay: 'leaves', dim: 0, bg: '#f9efe2', accent: '#a8402a', blurb: 'An avenue of crimson, orange and gold maples, the path carpeted in leaves, late sun at its end.', sound: LEAVES, painter: autumnMapleAvenue }),
]

/** The slugs of the v0.4 themes, each led to the new theme nearest in mood, so a choice kept from before the update
 *  still puts a theme on. */
const LEGACY: Record<string, string> = {
  'rain-window': 'kyoto-rain-alley',
  'morning-mist': 'misty-guilin-peaks',
  'spring-bloom': 'spring-tulip-meadow',
  'summer-noon': 'clear-summer-sky',
  'autumn-drift': 'autumn-maple-avenue',
  'sea-breeze': 'summer-sunflower-coast',
  'snowfall-night': 'snowfall-timber-cabin',
  'golden-dusk': 'sunset-coastal-lighthouse',
  'moonlit-night': 'moonlit-lotus-bridge',
  'forest-fireflies': 'firefly-pine-forest',
}

const slug = (text: string) => text.trim().toLowerCase().replace(/&/g, '').replace(/\s+/g, '-').replace(/-+/g, '-')

export function themeOf(id: string | undefined): Theme | undefined {
  if (id === undefined) return undefined
  const key = slug(id)
  const target = LEGACY[key] ?? key

  return THEMES.find(t => t.id === target || slug(t.title) === target)
}
