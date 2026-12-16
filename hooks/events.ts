// The annual events the Festivals themes belong to. A theme names its event; the pane shows the event's badge on
// the theme's card.
//
// Adding a festival for another time of year (New Year, Lunar New Year, Songkran, Halloween…) takes three steps
// and no change to the engine:
//   1. Draw its scene as a painter that returns `{ vector, average }` in hooks/illustration/festivals.ts (a smooth
//      illustration on the 1600×900 sheet, kit in hooks/illustration/sheet.ts), or as a pixel canvas like the others.
//      A backdrop holds vector shapes only: a photo or PNG cannot be a scene, so the picture is drawn, not dropped in.
//   2. Add its event below: an id, a title, the short badge for the card, and when it falls.
//   3. Add the theme in hooks/themes.ts with `group: 'festivals'` and `event: '<id>'`, then run `npm run validate`.

export type FestivalEvent = {
  title: string
  /** The few words on the theme's card: a date, or a season. */
  badge: string
  /** The month it falls in (1–12), and the day when it has one. */
  month: number
  day?: number
}

export const EVENTS = {
  christmas: { title: 'Christmas', badge: 'Dec 25', month: 12, day: 25 },
  'winter-festival': { title: 'Winter Festival', badge: 'Winter Event', month: 12 },
} as const satisfies Record<string, FestivalEvent>

export type EventId = keyof typeof EVENTS
