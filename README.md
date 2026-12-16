# Pixel Themes for Claude Code Desktop

![Christmas Hearth Eve](assets/wallpapers/christmas-hearth-eve.png)

Pixel-art themes for the **Code tab of the Claude desktop app**: twenty-two hand-built worlds, seasons and festivals, from a
sakura shrine at dusk to an aurora over a frozen lake. Each theme changes the app's colors and message cards, and
puts an animated pixel scene behind the chat, with weather on top: snow, rain, sakura, autumn leaves, fireflies or
sunbeams. Every theme comes in two styles you can switch between at any time: **Pixel**, and **Painted**, the
same scene repainted with soft brush edges (the two festival themes also keep their smooth **Illustration**).
Type `/pixel` and a picker pane opens beside the chat.

Built only on the official mods API (`$.theme.set`). It patches no app files, injects no extension and sets no
environment variables, so it works on the signed macOS and Windows builds and is not undone by app updates.

**In short**

- 22 themes in six groups (Festivals, Snow, Japan, China, Nature, Seasons), each with its own colors, message
  cards, scene, weather and (most of them) a quiet ambience.
- Three ways to draw a scene: Pixel, Painted, and Illustration for the festivals.
- A picker pane beside the chat, opened with `/pixel` or with **Pixel Themes** in the right-click menu of any message.
- Reads nothing of yours and goes nowhere on the network (see Privacy).

![Every scene, in Pixel style](docs/images/gallery.png)

## Install

You need the Claude desktop app with Claude Code 2.1.324 or later, and mods turned on.

In a terminal:

```
claude plugin marketplace add JirawatDonbantao/pixel-themes
claude plugin install pixel-themes@pixel-themes
```

Restart the app, open the Code tab and type `/pixel`. A new session shows its theme once you send the first message.

To update later:

```
claude plugin marketplace update pixel-themes
claude plugin update pixel-themes@pixel-themes
```

then restart the app. To remove it: `claude plugin uninstall pixel-themes@pixel-themes`, and the app goes back to its own
look.

## The themes

| Group | Theme (`/pixel <slug>`) | Window | Weather by default |
|---|---|---|---|
| Festivals · Dec 25 | `christmas-hearth-eve`: a garlanded porch on Christmas Eve, a lit tree and gifts, a snowy village below (Pixel, Painted or Illustration) | dark | snow |
| Festivals · Winter Event | `snowy-lantern-pavilion`: red lanterns under a pavilion's eaves, a stone bridge over a frozen pond (Pixel, Painted or Illustration) | dark | snow |
| Japan | `sakura-shrine-dusk`: a vermilion torii, stone lanterns, cherry blossom at dusk | dark | sakura |
| Japan | `kyoto-rain-alley`: wooden machiya, paper lanterns on wet cobbles | dark | rain |
| Japan | `bamboo-koi-morning`: a bamboo grove round a clear koi pond, morning mist | light | sunbeams |
| China | `lantern-canal-pavilion`: upswept eaves, red lanterns mirrored in a canal | dark | fireflies |
| China | `misty-guilin-peaks`: karst towers in jade mist, a raft on the river | light | none |
| China | `moonlit-lotus-bridge`: a stone bridge closing into a moon gate, lotus, a pale-gold moon | dark | fireflies |
| Snow | `snowfall-timber-cabin`: a log cabin in snowy pines, firelight, chimney smoke | dark | snow |
| Snow | `aurora-snow-valley`: aurora over snowy peaks and a frozen lake | dark | snow |
| Snow | `snowy-lantern-shrine`: snow on shrine steps and cedars, lanterns lit | light | snow |
| Snow | `winter-frost-window`: a frosted window, a candle, the town's lights beyond | dark | snow |
| Nature | `sunset-coastal-lighthouse`: a lighthouse on its cliff, waves on the rocks | light | none |
| Nature | `bioluminescent-tide`: glowing cyan breakers under the Milky Way | dark | none |
| Nature | `alpine-dawn-ridge`: rose-gold peaks above a sea of cloud | light | sunbeams |
| Nature | `firefly-pine-forest`: deep pines at midnight, fireflies over mossy stones | dark | fireflies |
| Nature | `emerald-sunbeam-woods`: a woodland clearing, light on a brook | light | sunbeams |
| Seasons | `starry-rooftop-night`: a rooftop under a crescent moon, now and then a shooting star | dark | none |
| Seasons | `clear-summer-sky`: towering cumulus over green hills | light | sunbeams |
| Seasons | `spring-tulip-meadow`: rows of tulips, a windmill on the hill | light | sakura |
| Seasons | `summer-sunflower-coast`: a sunflower field over a turquoise sea | light | sunbeams |
| Seasons | `autumn-maple-avenue`: an avenue of red and gold maples, leaves on the path | light | autumn leaves |

Each theme sets:

- **Colors**: about 100 colors of the app, worked out from the theme's own palette with the design system's
  `makeColors`. Text is at least 4.5:1 on every surface, and still is with the cards at 40%.
- **Message cards**: your bubble, Claude's reply card and the tool rows, with crisp borders.
- **Scene**: pixel art on a 320×180 grid, drawn as vector SVG with `crispEdges` and 4×4 Bayer dithering, so it
  scales sharp to any window. Some scenes move on their own: chimney smoke, aurora rays, surf, a shooting star.
- **Sound** (most themes): a quiet ambience and two soft cues, off until you press the speaker in the title bar.

## The picker

`/pixel` opens the pane in the side panel on the right (if you do not see it, open the side panel). **Pixel Themes** in the
right-click menu of any message opens or closes it too. It takes the colors of the theme on, and stays short in a narrow sidebar (260–340px):

- **Header** (always on top): a small swatch of the theme on, its name, day or night, then two icon buttons,
  **Shuffle** (`r`) and **Off**, the **style** of the scene (**Pixel** | **Painted**, and **Illustration** for the
  festival themes; the choice carries over to every theme, and one without it shows the nearest it has), and two
  tabs: **Themes** | **Settings**. The cards in the gallery are drawn in the style chosen too.
- **Themes**: a search box and a **Filter** button (a dot shows when a filter is on) that opens Time (Day, Night)
  and Season (Spring, Summer, Autumn, Winter); press a chosen one again to let it go, or **Clear**. Below, one
  section per group (Festivals, Snow, Japan, China, Nature, Seasons), one open at a time: the theme's own section
  opens first. A search or a filter shows one flat grid of what matches instead. Each theme is a 16:9 card with
  its name over the picture, day or night, the festival's date, and a check when it is on. Keys `1`–`9` pick the
  first nine shown.
- **Settings**: three sections, one open at a time, each showing its values while closed.
  **Appearance**: Backdrop dim and Card opacity (a slider with − and +, or **Auto** for the theme's own), **Blur**
  (off, low, medium, high) and **Glass** (clear, soft, frosted). **Atmosphere**: the weather as eight icon tiles,
  a **Motion** switch, **Speed** (calm, normal, lively). **Layout & chrome**: a **Theme the whole app** switch
  (off: the backdrop only, the app keeps its own colors). At the bottom, **Reset to defaults**.

In a terminal or an editor, which draw no pictures, the same controls come as plain buttons and a list.

## Commands

| Command | What it does |
|---|---|
| `/pixel` | Opens the picker (or lists the themes where no pane can open) |
| `/pixel list` | Lists the themes and the settings |
| `/pixel <name>` | Puts a theme on (the slug or the title, any case) |
| `/pixel next` / `previous` / `random` | Walks the list, or picks another at random |
| `/pixel weather auto\|off\|snow\|rain\|sakura\|leaves\|fireflies\|sunbeams` | The weather over the scene |
| `/pixel dim auto\|0\|20\|40\|60\|80` | Dims the scene |
| `/pixel cards 40\|60\|80\|100` | How solid the message cards are |
| `/pixel chrome app\|backdrop` | Whole app, or the scene alone |
| `/pixel blur auto\|off\|low\|medium\|high` | How much the scene blurs behind the chat (auto: low while the scene moves, medium when still) |
| `/pixel style auto\|pixel\|painted\|illustration` | How the scenes are drawn (auto: each theme its own) |
| `/pixel motion on\|off`, `speed calm\|normal\|lively`, `glass clear\|soft\|frosted` | Motion, and the glass tint |
| `/pixel off` | Back to the app's own look |

The choices are kept, and put back on at the start of each new session. A theme chosen in v0.4 is led to the new
theme nearest in mood (Snowfall Night becomes Snowfall Timber Cabin, and so on).

## Wallpapers

`assets/wallpapers/` holds every scene as a 1920×1080 PNG (each pixel 6×6) and as an SVG, to look at or to use as
a desktop wallpaper. The app itself draws the SVG scene: a backdrop cannot hold a picture file.

Adding another festival (New Year, Lunar New Year, Songkran, Halloween) is described at the top of
`hooks/events.ts`.

## Good to know

- **Per session**: the app holds a theme per session. Pixel Themes puts yours back on at the start of each session, and
  a new session shows it once you send the first message.
- **Desktop Code tab first**: the scenes, glass and pane are for the desktop app's Code tab. In a terminal or an
  editor you get the colors and a plain list of the controls, with no pictures.
- **Painted** is traced from the pixel scene the first time you open it, which takes a moment (under a tenth of a
  second per scene on a mid-range laptop); after that it is kept.
- **Moving scenes** cost a little GPU. Blur on **auto** lowers the blur while something moves; **Motion off** and the
  system's reduced-motion setting turn every scene into a still picture.
- **App updates**: the mods API is new, and a later app may rename a color or a rule. Then that part is skipped and
  the app keeps its own look there; nothing breaks the app or your chats. Run `claude plugin validate .` and
  `claude plugin test .` in this folder after an update to see what changed.
- **Not official**: a community mod, not made or endorsed by Anthropic. It stays inside what the mods API allows.

## What it cannot do

- **Picture backdrops**: the mods API draws vector scenes only, with no `<image>` and no data URLs, so a PNG or a
  photo cannot be a backdrop, and there is no custom wallpaper upload.
- **Chat width**: no theme setting reaches it.
- **A button among the app's own controls**: a mod cannot add to the title bar or the message box's toolbar. The
  right-click menu is the one place in the app's own chrome it uses.
- **Sliders, switches and tooltips of its own**: a mod's pane is drawn from the app's own few elements (boxes,
  text, buttons, pictures, a text box). The sliders step with − and +, and the switches and icons are small
  pictures you press.

## Privacy

Pixel Themes hooks only the session's start (to put your theme back on), its own `/pixel` command, the drawing of its
own pane, backdrop and right-click row, and the closing of its own pane. It reads no
prompt, no reply and no file, makes no network request, and stores ten small values on your machine: the theme's
slug and nine settings.

## Comfort

Nothing flashes: even at lively speed, nothing that changes brightness does so more than once a second (the
validator checks it). Rain falls at the speed of rain. If
your system asks for reduced motion, every scene rests in a still picture; Motion off does the same on demand.

## Develop

No dependencies. Node 22.18 or later runs the scripts as they are. To run a local copy instead of the published one:

```
claude plugin marketplace add <path-to-this-folder>
claude plugin install pixel-themes@pixel-themes
```

After changing the code, update it as under Install and restart the app (or run `/reload-plugins`).

```
npm run validate     # gates: schema, colors, contrast (your message at every card and glass setting), diversity,
                     # and every scene in every style with every overlay within the app's bounds
npm run preview      # writes preview/index.html, an offline gallery with a mock Code tab
npm run wallpapers   # writes assets/wallpapers/<id>.png and .svg
npm run gallery      # writes docs/images/gallery.png, every scene for this README
claude plugin validate .
claude plugin test .
```

The pixel engine is `hooks/pixel/` (canvas, drawing kit, overlays, composing), the scenes are in
`hooks/pixel/scenes/` in five batches, the Painted style in `hooks/paint/brush.ts` (each color of the pixel canvas
traced into a smooth shape, then one SVG filter over the still world for brush edges, paint streaks and glow; the
weather and anything that moves stay outside the filter), theme data in `hooks/themes.ts`, settings in `hooks/looks.ts`, the command,
pane and backdrop hooks in `hooks/register.tsx`.

## License

MIT. Claude and Claude Code belong to Anthropic; this is a community mod, not made or endorsed by Anthropic.
