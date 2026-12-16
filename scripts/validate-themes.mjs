// Audits every Pixel Themes theme against five gates, and exits 1 on any failure.
// Run: node --import ./scripts/ts-resolve.mjs scripts/validate-themes.mjs   (or: npm run validate)
//
// 1. Schema and uniqueness   2. Color compliance (makeColors)   3. Contrast (WCAG: text 4.5:1, UI and code 3:1),
// also with the message cards at 40% over the scene through clear glass   4. Visual diversity
// 5. Scene hygiene and size, with every overlay. Plus range checks on style and sound.

import { THEMES } from '../hooks/themes.ts'
import { DEFAULT_SETTINGS, colorsOf, glassOf, looksOf, sceneSource } from '../hooks/looks.ts'
import { checkColors } from '../hooks/make-colors.js'
import { OVERLAYS } from '../hooks/pixel/overlays.ts'
import { paintOnce, renderStyleOf, stylesOf } from '../hooks/pixel/scene.ts'
import { EVENTS } from '../hooks/events.ts'

const errors = []
const notes = []
const fail = (id, gate, msg) => errors.push(`✗ [${gate}] ${id}: ${msg}`)

// ---------- color math ----------
function rgb(hex) {
  const h = hex.slice(1, 7)
  return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16))
}
const hex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('')
const over = (top, bottom, a) => hex(rgb(top).map((v, i) => v * a + rgb(bottom)[i] * (1 - a)))
function lum(h) {
  const [r, g, b] = rgb(h).map(v => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
function contrast(a, b) {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
function dist(a, b) {
  const [x, y] = [rgb(a), rgb(b)]
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2])
}
const HEX6 = /^#[0-9a-f]{6}$/i

// ---------- gate 1: schema and uniqueness ----------
const REQUIRED = ['id', 'title', 'blurb', 'group', 'tags', 'mode', 'timeOfDay', 'overlay', 'dim', 'card', 'renderStyle', 'tokens', 'roles', 'anchors', 'glass', 'style', 'painter']
const seen = { id: new Set(), title: new Set() }
const pixelCount = THEMES.filter(t => t.group !== 'festivals').length
if (pixelCount !== 20) fail('all', 'schema', `${pixelCount} pixel themes, the suite has 20`)

for (const t of THEMES) {
  for (const key of REQUIRED) if (t[key] === undefined) fail(t.id ?? '?', 'schema', `missing ${key}`)
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(t.id) || t.id.length > 50) fail(t.id, 'schema', 'slug must be kebab-case, ≤ 50')
  if (!['light', 'dark'].includes(t.mode)) fail(t.id, 'schema', `mode ${t.mode}`)
  if (!OVERLAYS.includes(t.overlay)) fail(t.id, 'schema', `overlay ${t.overlay}`)
  if (t.renderStyle !== renderStyleOf(t.painter)) fail(t.id, 'schema', `says ${t.renderStyle}, its painter draws ${renderStyleOf(t.painter)}`)
  if (t.group === 'festivals') {
    if (t.event === undefined || !(t.event in EVENTS)) fail(t.id, 'schema', `festival theme needs a known event, has ${t.event}`)
    if (t.renderStyle !== 'illustration') fail(t.id, 'schema', 'a festival theme is drawn as an illustration')
  }
  if (t.dim < 0 || t.dim > 80) fail(t.id, 'schema', `dim ${t.dim} not in 0..80`)
  if (t.card < 40 || t.card > 100) fail(t.id, 'schema', `card ${t.card} not in 40..100`)
  for (const k of ['id', 'title']) {
    if (seen[k].has(t[k])) fail(t.id, 'schema', `duplicate ${k} "${t[k]}"`)
    seen[k].add(t[k])
  }
  for (const [k, v] of [...Object.entries(t.roles), ...Object.entries(t.anchors), ...Object.entries(t.tokens)]) {
    if (!HEX6.test(v)) fail(t.id, 'schema', `${k} is not six-digit hex: ${v}`)
  }
}

// ---------- gate 2: color compliance ----------
for (const t of THEMES) {
  const { colors, problems } = colorsOf(t)
  const unpainted = problems.filter(p => p.startsWith("Desktop won't paint"))
  for (const line of unpainted) fail(t.id, 'colors', line)
  for (const line of checkColors(colors)) {
    if (!/:1 in (light|dark) mode/.test(line)) fail(t.id, 'colors', `checkColors: ${line}`)
  }
  notes.push(`${t.id}: ${problems.length - unpainted.length} design-system notes (paint), 0 blocking`)
}

// ---------- gate 3: contrast ----------
// The scene's average color, as the glass sees it.
function sceneAverage(t) {
  const p = paintOnce(t.painter)
  if (p.canvas === undefined) {
    if (!/^#[0-9a-f]{6}$/i.test(p.average ?? '')) fail(t.id, 'contrast', 'an illustration must give its average color')
    return p.average ?? '#808080'
  }
  const px = p.canvas.rgb()
  const sum = [0, 0, 0]
  for (let i = 0; i < px.length; i += 3) for (let k = 0; k < 3; k++) sum[k] += px[i + k]
  return hex(sum.map(v => v / (px.length / 3)))
}
const worst = []
for (const t of THEMES) {
  const k = t.tokens
  const check = (what, fg, bg, min) => {
    const c = contrast(fg, bg)
    worst.push([c / min, `${t.id} ${what} ${c.toFixed(2)}:1`])
    if (c < min) fail(t.id, 'contrast', `${what} is ${c.toFixed(2)}:1, needs ${min}:1`)
  }
  for (const [name, bg] of [['bg', k.bg], ['surface', k.surface], ['card', k.card]]) {
    check(`text on ${name}`, k.textPrimary, bg, 4.5)
    check(`secondary text on ${name}`, k.textSecondary, bg, 4.5)
    check(`muted text on ${name}`, k.textMuted, bg, 3)
    check(`border on ${name}`, k.border, bg, 1.2)
  }
  check('accent on bg', k.accent, k.bg, 3)
  check('accent on card', k.accent, k.card, 3)
  check('text on code', k.textPrimary, k.codeBg, 4.5)
  check('code border on bg', k.codeBorder, k.bg, 1.15)
  check('text on your message', k.textPrimary, k.user, 4.5)
  // The cards at 40% over the scene, seen through the clearest glass.
  const glass = glassOf(t, 'clear')
  const behind = over(glass.tint, sceneAverage(t), glass.opacity)
  check('text on card at 40% (clear glass)', k.textPrimary, over(k.card, behind, 0.4), 4.5)
  check('text on your message at 40%', k.textPrimary, over(k.user, behind, 0.4), 4.5)
  check('secondary text on card at 40%', k.textSecondary, over(k.card, behind, 0.4), 4.5)
  const own = t.card / 100
  check(`text on card at its own ${t.card}%`, k.textPrimary, over(k.card, behind, own), 4.5)
  check(`secondary text on card at its own ${t.card}%`, k.textSecondary, over(k.card, behind, own), 4.5)
  check(`code text on code at ${t.card}%`, k.textPrimary, over(k.codeBg, behind, Math.max(own, 0.9)), 4.5)
}
// The person's message as the app draws it in Whole App mode: the UserMessage rule the mod actually sends, at every
// card setting and through every glass. Under 3:1 the app gives up the style and draws its own gray bubble; the bar
// here is 4.5:1.
let userWorst = [Infinity, '']
for (const t of THEMES) {
  for (const card of ['auto', 40, 60, 80, 100]) {
    for (const glassName of ['clear', 'soft', 'frosted']) {
      const s = { ...DEFAULT_SETTINGS, theme: t.id, chrome: 'app', card, glass: glassName }
      const looks = looksOf(t, s)
      const rule = looks[0]?.style?.UserMessage
      if (rule === undefined || Array.isArray(rule)) {
        fail(t.id, 'contrast', 'Whole App mode sends no UserMessage rule')
        continue
      }
      const bg = String(rule.backgroundColor ?? '')
      const glass = looks[0].backdrop.glass
      const behind = over(glass.tint, sceneAverage(t), glass.opacity)
      const a = bg.length === 9 ? parseInt(bg.slice(7), 16) / 255 : 1
      const c = contrast(String(rule.color), over(bg.slice(0, 7), behind, a))
      if (c < userWorst[0]) userWorst = [c, `${t.id} cards ${card} ${glassName} glass`]
      if (c < 4.5) fail(t.id, 'contrast', `your message at cards ${card}, ${glassName} glass is ${c.toFixed(2)}:1, needs 4.5:1`)
    }
  }
}
notes.push(`your message (UserMessage), every card and glass: lowest ${userWorst[0].toFixed(2)}:1 (${userWorst[1]})`)

worst.sort((a, b) => a[0] - b[0])
const tx = worst.filter(w => /40%/.test(w[1]))
notes.push(`tightest at 40% cards: ${tx.slice(0, 3).map(w => w[1]).join(" · ")}`)
for (const id of THEMES.filter(t => t.group === "festivals").map(t => t.id)) notes.push(`${id}: ${worst.filter(w => w[1].startsWith(id + " ") && /text/.test(w[1])).sort((a, b) => a[0] - b[0]).slice(0, 4).map(w => w[1].slice(id.length + 1)).join(" · ")}`)
notes.push(`tightest contrast: ${worst.slice(0, 3).map(w => w[1]).join(' · ')}`)

// ---------- gate 4: visual diversity ----------
for (let i = 0; i < THEMES.length; i++) {
  for (let j = i + 1; j < THEMES.length; j++) {
    const [a, b] = [THEMES[i], THEMES[j]]
    if (a.mode === b.mode && dist(a.tokens.bg, b.tokens.bg) < 3 && dist(a.tokens.accent, b.tokens.accent) < 40) {
      fail(a.id, 'diversity', `too close to ${b.id}`)
    }
  }
}
const groups = Map.groupBy(THEMES, t => t.group)
for (const [g, list] of groups) notes.push(`${g}: ${list.length} themes`)
notes.push(`day ${THEMES.filter(t => t.timeOfDay === 'day').length} · night ${THEMES.filter(t => t.timeOfDay === 'night').length}`)

// ---------- gate 5: scene hygiene and size ----------
const LIMIT = 110_000
const MAX_PATTERNS = 220
const BANNED = [
  [/<image\b/i, '<image>'],
  [/<foreignObject/i, '<foreignObject>'],
  [/<script/i, '<script>'],
  [/\bhref\s*=\s*["'](?!#)/i, 'an outside href'],
  [/url\(\s*["']?(?!#)/i, 'an outside url()'],
  [/data:/i, 'a data: URL'],
  [/@import/i, '@import'],
]
// Only the Painted style uses filters, and only over the still world: anything that moves stays outside them, or it
// would be filtered again every frame.
const MAX_FE = 64
// The app's own bounds: 256 patterns, masks, clip paths and markers together, and 131,072 characters once it has
// written the markup out again (`<rect/>` becomes `<rect></rect>`, `#f00` becomes `rgb(255, 0, 0)`).
const MAX_LINKED = 256
const MAX_REWRITTEN = 131_072
const rewritten = src =>
  src.length +
  [...src.matchAll(/<([a-zA-Z]+)\b[^>]*\/>/g)].reduce((n, m) => n + m[1].length + 2, 0) +
  (src.match(/#[0-9a-fA-F]{6}\b/g) ?? []).length * 11 +
  (src.match(/#[0-9a-fA-F]{3}\b/g) ?? []).length * 14
let biggest = ['', 0]
let mostRewritten = ['', 0]
let mostLinked = ['', 0]
const counts = { pixel: 0, painted: 0, illustration: 0 }
for (const t of THEMES) {
  const styles = stylesOf(t.painter)
  if (!styles.includes('pixel') || !styles.includes('painted')) fail(t.id, 'scene', `can be shown only as ${styles.join(', ')}: every theme needs Pixel and Painted`)
  for (const style of styles) counts[style]++
  for (const style of styles) for (const overlay of OVERLAYS) {
    for (const motion of [true, false]) {
      const src = sceneSource({ theme: t, overlay, motion, speed: 'normal', dim: 40, style })
      const name = `${t.id} (${style}) + ${overlay}`
      if (src.length > LIMIT) fail(t.id, 'scene', `${style} with ${overlay} is ${src.length} chars, over ${LIMIT}`)
      if (src.length > biggest[1]) biggest = [name, src.length]
      const fe = (src.match(/<fe[A-Z]/g) ?? []).length
      if (style !== 'painted' && fe > 0) fail(t.id, 'scene', `${style} has filter primitives`)
      if (fe > MAX_FE) fail(t.id, 'scene', `${fe} filter primitives, over ${MAX_FE}`)
      if (style === 'painted') {
        // The filtered group is the world: it must close before the overlay, the scene's motion or the dim veil.
        const at = src.indexOf('filter="url(#')
        const inner = at < 0 ? '' : src.slice(at, src.indexOf('</g>', src.indexOf('</g>', at) + 4))
        if (/class="|animation|<animate/.test(inner)) fail(t.id, 'scene', 'something that moves sits under the brush filter')
      }
      const patterns = (src.match(/<pattern\b/g) ?? []).length
      if (patterns > MAX_PATTERNS) fail(t.id, 'scene', `${patterns} patterns, over ${MAX_PATTERNS}`)
      const linked = (src.match(/<(pattern|mask|clipPath|marker)\b/g) ?? []).length
      if (linked > MAX_LINKED) fail(t.id, 'scene', `${linked} patterns, masks, clip paths and markers, over ${MAX_LINKED}`)
      if (linked > mostLinked[1]) mostLinked = [name, linked]
      const out = rewritten(src)
      if (out > MAX_REWRITTEN) fail(t.id, 'scene', `about ${out} characters once the app writes it out, over ${MAX_REWRITTEN}`)
      if (out > mostRewritten[1]) mostRewritten = [name, out]
      for (const [re, what] of BANNED) if (re.test(src)) fail(t.id, 'scene', `has ${what}`)
      if (!motion && !/animation:none/.test(src)) fail(t.id, 'scene', 'still scene still animates')
      if (motion && !/prefers-reduced-motion/.test(src)) fail(t.id, 'scene', 'ignores reduced motion')
      const open = (src.match(/<[a-zA-Z][^>]*[^/]>/g) ?? []).length
      const close = (src.match(/<\/[a-zA-Z]+>/g) ?? []).length
      if (open !== close) fail(t.id, 'scene', `with ${overlay}: ${open} open tags, ${close} closed`)
    }
  }
}
// Comfort: anything that changes brightness (an opacity keyframe) takes at least a second, even at lively speed.
// Falling rain and drifting snow move, they do not flash, so they are not held to it.
let quickest = Infinity
for (const t of THEMES) {
  for (const overlay of OVERLAYS) {
    const src = sceneSource({ theme: t, overlay, motion: true, speed: 'lively', dim: 0 })
    const blinking = new Set([...src.matchAll(/@keyframes ([\w-]+)\{((?:[^{}]*\{[^{}]*\})*)\}/g)].filter(m => m[2].includes('opacity')).map(m => m[1]))
    for (const m of src.matchAll(/animation:([\w-]+) (\d*\.?\d+)s/g)) {
      if (!blinking.has(m[1])) continue
      quickest = Math.min(quickest, Number(m[2]))
      if (Number(m[2]) < 1) fail(t.id, 'comfort', `${m[1]} blinks every ${m[2]}s at lively, under 1s`)
    }
  }
}
notes.push(`quickest blink at lively: ${quickest}s`)
notes.push(`largest scene: ${biggest[0]}, ${(biggest[1] / 1024).toFixed(1)} KB`)
notes.push(`largest once the app writes it out: ${mostRewritten[0]}, about ${mostRewritten[1].toLocaleString('en')} of ${MAX_REWRITTEN.toLocaleString('en')} characters · most patterns, masks and clips: ${mostLinked[0]}, ${mostLinked[1]} of ${MAX_LINKED}`)
notes.push(`styles: pixel ${counts.pixel} · painted ${counts.painted} · illustration ${counts.illustration}`)

// ---------- ranges the engine enforces at run time ----------
function within(id, what, v, lo, hi) {
  if (v !== undefined && (typeof v !== 'number' || v < lo || v > hi)) fail(id, 'ranges', `${what} ${v} not in ${lo}..${hi}`)
}
const NOTE = /^[A-G][#b]?[0-9]$/
for (const t of THEMES) {
  within(t.id, 'glass.blur', t.glass.blur, 0, 64)
  within(t.id, 'glass.opacity', t.glass.opacity, 0, 1)
  for (const [part, rule] of Object.entries(t.style)) {
    for (const r of Array.isArray(rule) ? rule : [rule]) {
      within(t.id, `${part}.radius`, r.radius, 0, 64)
      for (const p of ['padding', 'paddingX', 'paddingY', 'paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight']) {
        within(t.id, `${part}.${p}`, r[p], 0, 48)
      }
      within(t.id, `${part}.fontSize`, r.fontSize, 11, 28)
      within(t.id, `${part}.lineHeight`, r.lineHeight, 12, 48)
      within(t.id, `${part}.rotate`, r.rotate, -3, 3)
      if (r.shadow && r.shadow !== 'none') {
        within(t.id, `${part}.shadow.x`, r.shadow.x, -16, 16)
        within(t.id, `${part}.shadow.y`, r.shadow.y, -16, 16)
        within(t.id, `${part}.shadow.blur`, r.shadow.blur, 0, 32)
      }
    }
  }
  const layers = [
    ...(t.sound?.ambience?.layers ?? []),
    ...Object.values(t.sound?.cues ?? {}).flatMap(c => c.layers),
  ]
  for (const l of layers) {
    within(t.id, 'sound.gain', l.gain, 0, 1)
    within(t.id, 'sound.pan', l.pan, -1, 1)
    within(t.id, 'sound.scatter', l.scatter, 0.02, 10)
    within(t.id, 'sound.attack', l.attack, 0.002, 2)
    within(t.id, 'sound.release', l.release, 0.01, 4)
    within(t.id, 'sound.step', l.step, 0, 2)
    within(t.id, 'sound.filter.hz', l.filter?.hz, 20, 10000)
    within(t.id, 'sound.filter.to', l.filter?.to, 20, 10000)
    within(t.id, 'sound.tremolo.hz', l.tremolo?.hz, 0.05, 30)
    within(t.id, 'sound.tremolo.depth', l.tremolo?.depth, 0, 1)
    for (const note of l.notes ?? []) {
      if (typeof note === 'string' ? !NOTE.test(note) : note !== 0 && (note < 20 || note > 10000)) {
        fail(t.id, 'ranges', `note ${note}`)
      }
    }
  }
}

// ---------- report ----------
console.log(`Pixel Themes: ${THEMES.length} themes checked\n`)
for (const line of notes) console.log(`  · ${line}`)
console.log('')
if (errors.length) {
  for (const line of errors) console.log(line)
  console.log(`\n${errors.length} error(s).`)
  process.exit(1)
}
console.log('All gates passed: 0 errors.')
