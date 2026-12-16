# Moodglass for Claude design guide

How the scenes and colors are designed, and why. Written 2026-12-16 after studying wallpaper and theme design. Every
scene follows it; `npm run validate` checks the parts a script can check, and `preview/audit.html` (built by
`node --import ./scripts/ts-resolve.mjs scripts/build-audit.mjs`) draws the app's zones over every scene for the rest.

## 1. What a theme scene is for

A desktop wallpaper is looked at for a second; a theme scene is lived with for hours, **behind words**. So the order of
what matters is:

1. **The words stay readable.** Message boxes are solid; the scene never fights them.
2. **It is calm.** Slow, sparse motion; nothing flashes; still is a finished picture.
3. **It is beautiful at a glance**, and still pleasant after a day.

## 2. Wallpaper styles surveyed

| Style | What makes it | Fits a theme behind text? |
|---|---|---|
| Layered minimalist landscape | flat silhouettes in 4–6 layers, atmospheric perspective, gradient sky | **Yes, chosen.** Calm, deep, vector-light, crops to any window |
| Gradient / mesh gradient | soft fields of color, no subject | Yes, but says no place or season |
| Flat illustration | clean shapes, bold color, outlines | Can turn into clipart; too loud for hours |
| Low poly | faceted triangles | Busy edges everywhere, fights text |
| Synthwave / retrowave | neon grid, sunset, 80s | One mood only, high contrast |
| Lo-fi illustrated room | a desk, a window, a cat | Detail sits in the middle; better as a still |
| Painterly / watercolor | brush texture, soft edges | Needs bitmaps or heavy filters |
| Photographic | real photo | Not allowed (no `<image>`), and busy |
| Bokeh / abstract light | blurred discs of light | Good as one layer (used in Rain on the Window) |

Moodglass uses **one style for all ten**: layered landscapes with soft light. One style makes the set look like a
family, the way a good icon set does.

## 3. Composition: where the app sits

The Code tab lays out over the scene as:

- a **sidebar** on the left (behind glass),
- the **reading column** in the middle, where messages scroll,
- the **message box** at the foot, centered.

Rules:

- **Calm middle.** The middle of the picture is sky, mist or water: smooth gradients, low contrast, no subject.
- **Frame with the edges.** Ridges, trees and cliffs rise toward the left and right edges (a valley shape), so the
  middle opens up and the eye is led inward.
- **Subject in a third, off the foot.** The sun, moon or a lit window sits in an upper corner or a side third, never
  under the message box.
- **Particles thin out in the middle.** Rain, snow, petals, leaves and fireflies are scattered with fewer in the
  reading column (`edgeX` in the kit).
- **Crops safely.** The root slices to fill (`xMidYMid slice`): a phone keeps the middle, a wide screen shows more
  edge, and nothing important lives in the outer 5%.

## 4. Depth: atmospheric perspective

Far things take on the color of the air. Each landscape has 4–6 layers; for each one back from the viewer:

- mix the layer's color **toward the sky color near the horizon** (lighter in day, bluer at night),
- lower its contrast and detail (smoother ridges, no trees),
- lay a **haze band** (a gradient from sky color to clear) on its base, so layers part like mist in a valley.

The near layer is darkest and most saturated and carries the detail: trees, grass, a cabin.

## 5. Light

- One **light source** per scene (sun, moon, lamp, window), with a wide soft **bloom** (radial gradient), and the sky
  brightest around it.
- Sky gradients shift **hue**, not only lightness (night: navy to teal; dusk: violet to rose to amber), 4–6 stops so
  there is no banding.
- A soft **vignette** darkens the corners a little and settles the middle.
- **No clipart signs**: no spiked sun rays, no outlined cartoon clouds, no grass drawn as spikes in the middle.
  Clouds are soft (radial-gradient puffs), light is a glow.

## 6. Color

- Each theme has one **palette of 5–7 colors** from its scene: sky, light, far, mid, near, accent.
- The app's grays are **tinted from the scene** (surfaces of the sky's hue), so the panels feel cut from the same air.
- The **accent** is the scene's light (the dusk amber, the moon's gold, the firefly green), so buttons glow like it.
- Words: `text-primary` ≥ 7:1, secondary and muted ≥ 4.5:1 on every surface (checked by `npm run validate`).
- Code colors keep meaning: danger red, success green, warning amber, each tuned toward the palette.

## 7. Motion

- Only a few things move, and slowly: clouds and mist drift (minutes per pass), particles fall (seconds per pass),
  lights breathe (8–20 s).
- No cycle shorter than 1 s at any speed; no flashing (a spot changing light more than 3 times a second).
- Motion lives at the edges more than the middle.
- Every moving part rests in a good place when motion is off or reduced motion is asked for.

## 8. Using it

- Glass over the scene behind the panels: **soft** by default; clear shows more scene, frosted hides more.
- A theme sets its own light or dark mode, because the scene is made for one kind of light.
- The picker shows each scene as a still thumbnail, so the gallery itself is calm.

## Sources

- KDE wallpaper design guidelines: community.kde.org/Design/Wallpapers/Wallpaper_design_guidelines
- Skinbase, composition for wallpapers: skinbase.org/academy/lessons/composition-for-wallpapers
- Nielsen Norman Group, text over images: nngroup.com/articles/text-over-images/
- W3C cognitive accessibility, unobscured foreground: w3.org/WAI/WCAG2/supplemental/patterns/o3p11-unobscured-foreground
- Webflow accessibility checklist, avoid excessive motion behind text
- Claude Code mods guide (look.md, bundled with the engine): keep the subject away from the middle and the foot

## Pixel look (v0.4)

Studied from the MIT-licensed [antigravity-ascii-wallpapers](https://github.com/erlttt0/antigravity-ascii-wallpapers)
mod, which the person held up as the bar. What makes it read so well:

- **Soft sky, crisp subject.** A smooth pastel or night gradient fills the middle; the subject (a blossom branch, a
  tree, a block of towers) is drawn in square cells with thin darker seams, in one corner or edge.
- **Few subjects, large.** One tree or two branches, big enough that the cells read as a texture, not noise.
- **Lit windows as single cells.** Towers become grids, and a lit window is one whole warm cell.
- **A compact picker.** A strip of thumbnails and a short row of actions, with the settings out of the way.

We cannot run a canvas as they do (a scene here is pure SVG with CSS motion). Version 0.4 made the cells with an
SVG filter over painted scenes; v0.5 replaced that with real pixel art (below), and the filter code is gone. What
the filter taught still holds:

- Filter **still** layers only. A moving part under a filter is filtered again every frame; the validator fails a
  scene that puts one there. The Painted style (v0.8, `hooks/paint/brush.ts`) keeps to this: its one filter lies
  over the still world, and the weather and the scene's own motion are drawn above it.
- Keep far hills smooth. Cells across the whole lower half look like a net; cells on the near subjects alone look
  like the reference.

## Pixel-art suite (v0.5)

From v0.5 every scene is real pixel art, not a filter over a painting.

- **Grid**: 320×180, one cell per pixel, drawn as SVG rectangles with `shape-rendering="crispEdges"`, so the scene
  stays sharp at any window size and crops with `xMidYMid slice`.
- **Dithering**: blends are 4×4 Bayer patterns at 2, 4, 8 or 12 of 16, the levels pixel artists use; finer levels
  cost size and show as stripes. Light shafts are left to the Sunbeams overlay for that reason.
- **Palette**: each scene keeps to a few ramps (sky, far, mid, near, accent light). Distance is lighter and cooler.
- **Composition**: as before, subjects sit at the edges and the lower third; the middle stays sky, mist or water.
- **Motion**: whole layers move with one `steps()` animation each, so pixels jump cleanly; weather is an overlay, so
  any scene can take any weather. Brightness never changes faster than once a second, even at lively speed.
- **Size**: a scene with any overlay stays under 110K characters and 220 patterns (the validator checks every pair).
- **UI colors**: from two colors per theme (background and accent): surfaces step from the background, text is tinted
  toward the accent, cards have crisp borders. Text keeps 4.5:1 even with cards at 40% over the scene.
