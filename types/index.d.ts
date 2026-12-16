// Moodglass's state contract: the values its picker pane draws from.

/** How fast a scene moves. */
export type MoodSpeed = 'calm' | 'normal' | 'lively'

/** How strongly the glass behind the app's panels is tinted with the theme's color. */
export type MoodGlass = 'clear' | 'soft' | 'frosted'

/** How much the glass behind the app's panels blurs the scene: off shows it sharp. Auto is medium over a still scene
 *  and low while weather or the scene moves, as blurring a moving scene again each frame costs the most. */
export type MoodBlur = 'auto' | 'off' | 'low' | 'medium' | 'high'

/** The weather drawn over a scene: the theme's own (auto), none, or one chosen. */
export type MoodOverlay = 'auto' | 'off' | 'snow' | 'rain' | 'sakura' | 'leaves' | 'fireflies' | 'sunbeams'

/** How much the scene is dimmed behind the chat, in percent, or the theme's own amount. */
export type MoodDim = 'auto' | 0 | 20 | 40 | 60 | 80

/** How solid the message cards are, in percent, or the theme's own amount. */
export type MoodCard = 'auto' | 40 | 60 | 80 | 100

/** How the scenes are drawn: each theme's own style (auto), pixel art, the pixels repainted with a brush, or a smooth
 *  illustration. A theme without the style asked for shows the nearest it has. */
export type MoodArt = 'auto' | 'pixel' | 'painted' | 'illustration'

/** Whether the theme colors the whole app or only puts its scene behind it. */
export type MoodChrome = 'app' | 'backdrop'

/** What the person chose. Kept across sessions in the store, mirrored here so the pane redraws. */
export type MoodSettings = {
  /** The slug of the theme on, or absent for the app's own look. */
  theme?: string
  overlay: MoodOverlay
  motion: boolean
  speed: MoodSpeed
  glass: MoodGlass
  blur: MoodBlur
  dim: MoodDim
  card: MoodCard
  chrome: MoodChrome
  art: MoodArt
}

/** The theme groups, each an accordion in the pane's gallery. */
export type MoodGroup = 'festivals' | 'snow' | 'japan' | 'china' | 'nature' | 'seasons'
export type MoodTime = 'all' | 'day' | 'night'
export type MoodSeason = 'all' | 'spring' | 'summer' | 'autumn' | 'winter'
/** The pane's two tabs: browsing the themes, or the settings. */
export type MoodSection = 'themes' | 'settings'
/** The settings' accordion sections. */
export type MoodPanel = 'appearance' | 'atmosphere' | 'layout'
/** What the pane shows: its tab, the search and filters, which group and which settings section are open
 *  ('auto' opens the group of the theme on; 'none' closes them all). */
export type MoodFilter = {
  section: MoodSection
  time: MoodTime
  season: MoodSeason
  query: string
  drawer: boolean
  open: MoodGroup | 'auto' | 'none'
  panel: MoodPanel | 'none'
}

declare module 'claude-code' {
  interface PluginState {
    moodglass: {
      settings: Shaped<MoodSettings>
      filter: Shaped<MoodFilter>
      /** Whether the pane is open, for the mark beside the message box. */
      pane: boolean
    }
  }
}
