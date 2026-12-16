// Builds preview/index.html: a standalone, offline gallery of the twenty pixel-art themes, drawn with the mod's own
// scenes, overlays and colors, under a mock of the desktop app's Code tab so readability can be judged by eye.
// Run: node --import ./scripts/ts-resolve.mjs scripts/build-preview.mjs   (or: npm run preview)
//
// The mock is an approximation in plain HTML: the real app paints ~100 colors this page does not. What it shows
// faithfully is the scene, the weather over it, the dim, the glass, the theme's grays, accent and message cards.

import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { THEMES } from '../hooks/themes.ts'
import { EVENTS } from '../hooks/events.ts'
import { BLUR_POINTS, glassOf, isMoving } from '../hooks/looks.ts'
import { OVERLAYS, OVERLAY_TITLES } from '../hooks/pixel/overlays.ts'
import { compose, overlaySvg, paintOnce, stylesOf, thumb } from '../hooks/pixel/scene.ts'
import { cardSvg, chevronSvg, iconSvg } from '../hooks/ui.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

const data = THEMES.map(t => ({
  id: t.id,
  title: t.title,
  blurb: t.blurb,
  group: t.group,
  tags: t.tags,
  season: t.season ?? '',
  time: t.timeOfDay,
  mode: t.mode,
  overlay: t.overlay,
  dim: t.dim,
  card: t.card,
  badge: t.event !== undefined ? EVENTS[t.event].badge : '',
  render: t.renderStyle,
  tokens: t.tokens,
  hasSound: t.sound !== undefined,
  live: isMoving(t, { overlay: 'off', motion: true }),
  glasses: { clear: glassOf(t, 'clear'), soft: glassOf(t, 'soft'), frosted: glassOf(t, 'frosted') },
  // Each style the theme has: its full scene, the swatch and the card.
  styles: stylesOf(t.painter),
  worlds: Object.fromEntries(stylesOf(t.painter).map(st => [st, compose(t.painter, { overlay: 'off', dim: 0, dimColor: '#000', motion: true, style: st })])),
  thumbs: Object.fromEntries(stylesOf(t.painter).map(st => [st, thumb(t.painter, st)])),
  arts: Object.fromEntries(stylesOf(t.painter).map(st => [st, cardSvg(t, false, t.roles.accent, st)])),
}))
// Each overlay once, in the colors of a theme that tints it, else plain.
const overlays = Object.fromEntries(
  OVERLAYS.filter(o => o !== 'off').map(o => [o, overlaySvg(o)]),
)
const tinted = Object.fromEntries(
  THEMES.filter(t => paintOnce(t.painter).tint !== undefined).map(t => [
    t.id,
    Object.fromEntries(OVERLAYS.filter(o => o !== 'off').map(o => [o, overlaySvg(o, paintOnce(t.painter).tint)])),
  ]),
)
// Keep the page small: a tinted overlay is kept only where it differs from the plain one.
for (const [id, set] of Object.entries(tinted)) {
  for (const o of Object.keys(set)) if (set[o] === overlays[o]) delete set[o]
  if (Object.keys(set).length === 0) delete tinted[id]
}

// The panel's icons, in the text color so CSS can tint them.
const icons = Object.fromEntries(['pixel', 'painted', 'illustration', 'auto', 'off', ...OVERLAYS.filter(o => o !== 'off'), 'festivals', 'snow', 'japan', 'china', 'nature', 'seasons', 'shuffle', 'power', 'filter', 'reset'].map(n => [n, iconSvg(n, 'currentColor', 16)]))
icons.chevron = chevronSvg(false, 'currentColor')

const json = v => JSON.stringify(v).replace(/</g, '\\u003c')

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Moodglass for Claude: pixel-art worlds, seasons and festivals</title>
<meta name="claude:search" content="A gallery of twenty pixel-art themes for the Claude desktop Code tab: Japan, China, snow, ocean, mountains, forest and the four seasons. Pick a scene to see it animated under a mock of the Code tab, with weather overlays (snow, rain, sakura, autumn leaves, fireflies, sunbeams), dim, glass, card opacity and backdrop-only settings, and copy its /mood command.">
<style>
:root { color-scheme: dark; --ui: #1b1c20; --ui2: #24262b; --line: #34363d; --ink: #eceef2; --ink2: #a9adb7; --hot: #e0905a; --side: 320px; }
* { box-sizing: border-box; }
html, body { margin: 0; height: 100%; }
body { font: 13px/1.45 system-ui, -apple-system, "Segoe UI", sans-serif; background: var(--ui); color: var(--ink); display: grid; grid-template-columns: var(--side) 1fr; }
button { font: inherit; color: inherit; background: none; border: 0; padding: 0; cursor: pointer; }
button:focus-visible, input:focus-visible { outline: 2px solid var(--hot); outline-offset: 1px; }
/* The panel: the theme's own surface, text and accent, as the app's side panel would wear them. */
aside { --hair: color-mix(in srgb, var(--ink) 9%, transparent); --soft: color-mix(in srgb, var(--ink) 6%, transparent); --tint: color-mix(in srgb, var(--hot) 20%, transparent);
  background: var(--ui); color: var(--ink); border-right: 1px solid var(--hair); display: flex; flex-direction: column; min-height: 0; height: 100vh; min-width: 0; }
.sticky { padding: 10px 12px 8px; border-bottom: 1px solid var(--hair); display: grid; gap: 8px; }
.status { display: flex; align-items: center; gap: 8px; height: 36px; min-width: 0; }
.swatch { width: 24px; height: 24px; border-radius: 6px; overflow: hidden; flex: none; box-shadow: 0 0 0 1px color-mix(in srgb, var(--hot) 70%, transparent); }
.swatch svg { width: 100%; height: 100%; display: block; }
.who { flex: 1; min-width: 0; }
.who b, .who small { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.who b { font-size: 13px; font-weight: 600; }
.who small { font-size: 11px; color: var(--ink2); }
.icon { width: 28px; height: 28px; border-radius: 7px; display: grid; place-items: center; color: var(--ink2); border: 1px solid var(--hair); position: relative; flex: none; }
.icon:hover { color: var(--ink); border-color: var(--hot); }
.icon svg { width: 16px; height: 16px; }
.icon[aria-pressed="true"] { color: var(--hot); border-color: var(--hot); }
.icon .dot { position: absolute; top: 3px; right: 3px; width: 6px; height: 6px; border-radius: 50%; background: var(--hot); }
.icon[data-tip]:hover::after { content: attr(data-tip); position: absolute; top: 32px; right: 0; white-space: nowrap; font-size: 11px; background: #000d; color: #fff; padding: 2px 6px; border-radius: 5px; z-index: 5; }
.seg { display: flex; padding: 2px; border-radius: 8px; background: var(--soft); border: 1px solid var(--hair); position: relative; }
.seg button { flex: 1; font-size: 12px; padding: 4px 6px; border-radius: 6px; color: var(--ink2); transition: background .18s, color .18s; white-space: nowrap; }
.seg button:hover { color: var(--ink); }
.seg button[aria-pressed="true"] { background: var(--tint); color: var(--ink); font-weight: 600; box-shadow: 0 0 0 1px color-mix(in srgb, var(--hot) 45%, transparent); }
.seg.wrap { flex-wrap: wrap; }
.seg.off { opacity: .5; }
.scroll { flex: 1; min-height: 0; overflow-y: auto; overflow-x: hidden; padding: 10px 12px 16px; display: grid; gap: 8px; align-content: start; }
.searchRow { display: flex; gap: 6px; align-items: center; }
input[type=search] { flex: 1; min-width: 0; font: inherit; font-size: 12px; color: var(--ink); background: var(--soft); border: 1px solid var(--hair); border-radius: 8px; padding: 6px 9px; }
.drawer { display: grid; gap: 6px; padding: 8px; border: 1px solid var(--hair); border-radius: 10px; animation: open .18s ease; }
.drawer .seg button { padding: 4px 2px; }
.drawer .lab { font-size: 11px; color: var(--ink2); }
.link { font-size: 11px; color: var(--hot); justify-self: start; }
.count { font-size: 11px; color: var(--ink2); }
.acc { border-radius: 9px; }
.accHead { width: 100%; display: flex; align-items: center; gap: 8px; height: 36px; padding: 0 8px; border-radius: 9px; color: var(--ink); }
.accHead:hover { background: var(--soft); }
.acc.open > .accHead { background: var(--tint); }
.chev { width: 12px; height: 12px; color: var(--ink2); transition: transform .18s; flex: none; }
.acc.open .chev { transform: rotate(90deg); }
.accHead .ic { width: 16px; height: 16px; color: var(--ink2); flex: none; }
.acc.open .accHead .ic { color: var(--hot); }
.accHead b { font-size: 12.5px; font-weight: 600; flex: 1; text-align: left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.accHead .sum { font-size: 11px; color: var(--ink2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 55%; }
.pill { font-size: 10.5px; color: var(--ink2); background: var(--soft); border-radius: 999px; padding: 0 7px; }
.accHead .here { width: 6px; height: 6px; border-radius: 50%; background: var(--hot); }
.accBody { padding: 8px 2px 4px; display: grid; gap: 10px; animation: open .18s ease; }
@keyframes open { from { opacity: 0; transform: translateY(-3px); } }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.card { position: relative; border-radius: 8px; overflow: hidden; aspect-ratio: 16/9; display: block; width: 100%; box-shadow: 0 0 0 1px var(--hair); }
.card svg { width: 100%; height: 100%; display: block; transition: transform .25s ease; }
.card[data-render="pixel"] svg { image-rendering: pixelated; }
.card:hover svg { transform: scale(1.04); }
.card[aria-pressed="true"] { box-shadow: 0 0 0 2px var(--hot); }
.card .check { position: absolute; right: 5px; bottom: 5px; width: 16px; height: 16px; border-radius: 50%; background: var(--hot); display: none; place-items: center; box-shadow: 0 0 8px var(--hot); }
.card[aria-pressed="true"] .check { display: grid; }
.card kbd { position: absolute; left: 5px; bottom: 22px; font: 9px ui-monospace, monospace; color: #fff; background: #0008; border-radius: 3px; padding: 0 3px; opacity: 0; transition: opacity .15s; }
.card:hover kbd { opacity: 1; }
.empty { color: var(--ink2); padding: 12px 2px; font-size: 12px; }
.field { display: grid; gap: 5px; }
.field .top { display: flex; justify-content: space-between; align-items: baseline; font-size: 12px; }
.field .top output { color: var(--hot); font-weight: 600; font-variant-numeric: tabular-nums; font-size: 11.5px; }
.slideRow { display: flex; gap: 8px; align-items: center; }
input[type=range] { -webkit-appearance: none; appearance: none; flex: 1; min-width: 0; height: 16px; background: none; margin: 0; }
input[type=range]::-webkit-slider-runnable-track { height: 3px; border-radius: 2px; background: linear-gradient(var(--hot), var(--hot)) 0 / var(--fill, 50%) 100% no-repeat, color-mix(in srgb, var(--ink) 22%, transparent); }
input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 13px; height: 13px; border-radius: 50%; background: #fff; border: 2px solid var(--hot); margin-top: -5px; box-shadow: 0 1px 3px #0006; }
input[type=range]::-moz-range-track { height: 3px; border-radius: 2px; background: color-mix(in srgb, var(--ink) 22%, transparent); }
input[type=range]::-moz-range-progress { height: 3px; border-radius: 2px; background: var(--hot); }
input[type=range]::-moz-range-thumb { width: 11px; height: 11px; border-radius: 50%; background: #fff; border: 2px solid var(--hot); }
.chip { font-size: 11px; padding: 2px 8px; border-radius: 999px; border: 1px solid var(--hair); color: var(--ink2); }
.chip[aria-pressed="true"] { border-color: var(--hot); color: var(--ink); background: var(--tint); }
.tiles { display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; }
.tile { display: grid; justify-items: center; gap: 2px; padding: 6px 2px 5px; border-radius: 8px; border: 1px solid var(--hair); color: var(--ink2); font-size: 10.5px; min-width: 0; }
.tile svg { width: 18px; height: 18px; }
.tile:hover { border-color: var(--hot); color: var(--ink); }
.tile[aria-pressed="true"] { border-color: var(--hot); background: var(--tint); color: var(--ink); font-weight: 600; }
.tile[aria-pressed="true"] svg { color: var(--hot); }
.switchRow { display: flex; align-items: center; gap: 10px; font-size: 12px; }
.switchRow div { flex: 1; min-width: 0; }
.switchRow small { display: block; color: var(--ink2); font-size: 11px; }
.switch { width: 34px; height: 20px; border-radius: 999px; background: color-mix(in srgb, var(--ink) 25%, transparent); position: relative; flex: none; transition: background .2s; }
.switch::after { content: ""; position: absolute; top: 3px; left: 3px; width: 14px; height: 14px; border-radius: 50%; background: #fff; transition: transform .2s; box-shadow: 0 1px 2px #0005; }
.switch[aria-checked="true"] { background: var(--hot); }
.switch[aria-checked="true"]::after { transform: translateX(14px); }
.hint { font-size: 11px; color: var(--ink2); }
.foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; border-top: 1px solid var(--hair); padding-top: 10px; margin-top: 4px; font-size: 11px; color: var(--ink2); }
.ghost { font-size: 11px; color: var(--ink2); border: 1px solid var(--hair); border-radius: 7px; padding: 3px 8px; display: inline-flex; gap: 5px; align-items: center; }
.ghost:hover { color: var(--ink); border-color: var(--hot); }
.ghost svg { width: 12px; height: 12px; }
.brand { font-size: 10.5px; color: var(--ink2); padding: 6px 12px 8px; border-top: 1px solid var(--hair); }
.copy button { background: #000a; color: #fff; border-radius: 6px; padding: 4px 8px; font-size: 12px; }
main { position: relative; overflow: hidden; height: 100vh; }
.stage, .stage > div { position: absolute; inset: 0; }
.stage svg { width: 100%; height: 100%; display: block; }
#veil { pointer-events: none; }
.app { position: absolute; inset: 22px; display: grid; grid-template-columns: 200px 1fr; border-radius: 12px; overflow: hidden; box-shadow: 0 20px 60px #0007; }
.app .pane { backdrop-filter: blur(var(--blur)); -webkit-backdrop-filter: blur(var(--blur)); background: var(--glass); }
.side { border-right: 1px solid var(--border); padding: 14px 10px; color: var(--text2); font-size: 12px; display: grid; gap: 4px; align-content: start; }
.side .item { padding: 6px 8px; border-radius: 6px; }
.side .item.on { background: var(--surface); color: var(--text); }
.side .label { color: var(--muted); font-size: 11px; text-transform: uppercase; letter-spacing: .06em; margin: 8px 8px 2px; }
.chat { display: flex; flex-direction: column; min-width: 0; }
.chat .top { padding: 10px 18px; border-bottom: 1px solid var(--border); color: var(--text); font-weight: 600; display: flex; gap: 8px; align-items: center; }
.chat .top i { font-style: normal; color: var(--muted); font-weight: 400; font-size: 12px; }
.msgs { flex: 1; overflow: auto; padding: 18px; display: flex; flex-direction: column; gap: 12px; }
.msg { max-width: 640px; border: 1px solid var(--border); border-radius: 6px; color: var(--text); }
.msg.user { align-self: flex-end; background: var(--userCard); padding: 10px 16px; }
.msg.bot { background: var(--card); padding: 12px 18px; }
.msg h3 { margin: 0 0 4px; font: 600 13px ui-monospace, monospace; color: var(--text); }
.msg p { margin: 0 0 8px; }
.msg .dim { color: var(--text2); }
.msg .mute { color: var(--muted); font-size: 12px; }
.msg code, .msg pre { font: 12px/1.5 ui-monospace, "Cascadia Code", monospace; }
.msg pre { background: var(--codeBg); border: 1px solid var(--codeBorder); border-radius: 4px; padding: 8px 10px; margin: 6px 0 0; overflow: auto; }
.k { color: var(--accent); } .s { color: var(--ok); } .n { color: var(--num); }
.tool { align-self: flex-start; background: var(--toolCard); color: var(--text2); border-radius: 4px; padding: 4px 10px; font: 12px ui-monospace, monospace; }
.tool b { color: var(--accent); font-weight: 600; }
.prompt { margin: 0 18px 18px; border: 1px solid var(--border); border-radius: 10px; background: var(--card); color: var(--muted); padding: 10px 14px; display: flex; justify-content: space-between; }
.prompt kbd { color: var(--accent); font: 12px ui-monospace, monospace; }
.copy { position: absolute; right: 34px; bottom: 34px; display: flex; gap: 6px; align-items: center; }
.copy code { background: #000a; color: #fff; padding: 4px 8px; border-radius: 6px; font: 12px ui-monospace, monospace; }
.note { position: absolute; left: 34px; bottom: 30px; color: #fff; background: #000a; padding: 3px 8px; border-radius: 6px; font-size: 11px; max-width: 46%; }
@media (max-width: 900px) { body { grid-template-columns: 1fr; } aside { height: auto; } main { height: 70vh; } .app { grid-template-columns: 1fr; } .side { display: none; } }
@media (prefers-reduced-motion: reduce) { .stage * { animation: none !important; } }
</style>
</head>
<body>
<aside id="side">
  <div class="sticky">
    <div class="status">
      <span class="swatch" id="swatch"></span>
      <div class="who"><b id="nowTitle"></b><small id="nowSub"></small></div>
      <button class="icon" id="shuffle" data-tip="Shuffle (R)" aria-label="Shuffle (R)"></button>
      <button class="icon" id="off" data-tip="Turn the theme off" aria-label="Turn the theme off"></button>
    </div>
    <div class="seg" id="styles" aria-label="Style"></div>
    <div class="seg" id="tabs" role="tablist"></div>
  </div>
  <div class="scroll" id="body"></div>
  <div class="brand">Moodglass for Claude · preview of the /mood panel</div>
</aside>
<main>
  <div class="stage"><div id="world"></div><div id="veil"></div><div id="weather"></div></div>
  <div class="app" id="app">
    <div class="side pane">
      <div class="label">Sessions</div>
      <div class="item on">Pixel-art theme suite</div>
      <div class="item">Fix the flaky upload test</div>
      <div class="item">Draft the release notes</div>
      <div class="label">Today</div>
      <div class="item">Review the Kyoto alley PR</div>
    </div>
    <div class="chat pane">
      <div class="top">claude-theme-studio <i id="modeTag"></i></div>
      <div class="msgs">
        <div class="msg user">Can you make the snow layer drift a little slower?</div>
        <div class="tool"><b>Read</b> hooks/pixel/overlays.ts</div>
        <div class="msg bot">
          <h3>Snow, three depths</h3>
          <p>The far layer now takes 48 seconds to fall, the near one 15, so the flakes part like real snow.</p>
          <p class="dim">Secondary text reads like this, and <span class="mute">muted notes like this.</span></p>
          <pre><span class="k">const</span> far = layer({ count: <span class="n">80</span>, seconds: <span class="n">48</span>, tint: <span class="s">'#e8f0ff'</span> })</pre>
        </div>
        <div class="tool"><b>Edit</b> hooks/pixel/overlays.ts · +3 −2</div>
        <div class="msg user">Looks calm. Ship it to the preview.</div>
      </div>
      <div class="prompt"><span>Reply to Claude…</span><kbd>/mood</kbd></div>
    </div>
  </div>
  <div class="note" id="note"></div>
  <div class="copy"><code id="cmd"></code><button id="copyBtn">Copy</button></div>
</main>
<script>
const THEMES = ${json(data)};
const OVERLAYS = ${json(overlays)};
const TINTED = ${json(tinted)};
const OVERLAY_TITLES = ${json(OVERLAY_TITLES)};
const SPEED = { calm: 1.6, normal: 1, lively: 0.7 };
const BLUR = ${json(BLUR_POINTS)};
const ICONS = ${json(icons)};
const WEATHER = ${json(OVERLAYS.filter(o => o !== 'off'))};
const S = { theme: THEMES[0].id, overlay: 'auto', motion: 'on', speed: 'normal', glass: 'soft', blur: 'auto', dim: 'auto', card: 'auto', chrome: 'app', art: 'auto' };
const STYLE_TITLES = { pixel: 'Pixel', painted: 'Painted', illustration: 'Illustration' };
const DEFAULTS = { ...S };
const F = { section: 'themes', time: 'all', season: 'all', q: '', drawer: false, open: 'auto', panel: 'appearance' };
const GROUPS = ['festivals', 'snow', 'japan', 'china', 'nature', 'seasons'];
const GROUP_TITLES = { festivals: 'Festivals', snow: 'Snow', japan: 'Japan', china: 'China', nature: 'Nature', seasons: 'Seasons' };
const GROUP_NOTES = { festivals: 'Annual events', snow: 'Winter scenes', japan: 'Shrines, rain, koi', china: 'Lanterns, peaks, bamboo', nature: 'Ocean, mountains, forest', seasons: 'Day, night, four seasons' };
const PANEL_TITLES = { appearance: 'Appearance', atmosphere: 'Atmosphere', layout: 'Layout & chrome' };
const $ = id => document.getElementById(id);
const cap = w => w.charAt(0).toUpperCase() + w.slice(1);
const current = () => THEMES.find(t => t.id === S.theme);
// The style a theme shows as chosen: its own for auto, else the one asked for, else the nearest smooth one.
const styleOf = t => { const a = S.art === 'auto' ? t.render : S.art; if (t.styles.includes(a)) return a; if (a === 'illustration' && t.styles.includes('painted')) return 'painted'; if (a === 'painted' && t.styles.includes('illustration')) return 'illustration'; return t.render; };
const alpha = (hex, pct) => pct >= 100 ? hex : hex + Math.round(pct / 100 * 255).toString(16).padStart(2, '0');
const speedUp = (svg, f) => f === 1 ? svg : svg.replace(/(\\d*\\.?\\d+)s\\b/g, (_, v) => Math.round(v * f * 100) / 100 + 's');
const stillIf = svg => S.motion === 'off' ? svg.replace('</style>', '*{animation:none !important}</style>') : svg;
const h = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === 'on') e.onclick = v; else if (k === 'html') e.innerHTML = v; else if (v !== undefined && v !== false) e.setAttribute(k, v === true ? '' : v); } e.append(...kids.filter(k => k !== undefined && k !== null)); return e; };
const dimNow = () => S.dim === 'auto' ? current().dim : S.dim;
const cardNow = () => S.card === 'auto' ? current().card : S.card;
let visible = [];

function seg(values, value, pick, show = v => cap(String(v)), cls = '') {
  const box = h('div', { class: 'seg ' + cls });
  for (const v of values) box.append(h('button', { 'aria-pressed': String(v === value), on: () => pick(v) }, show(v)));
  return box;
}
function narrowed() { return F.q.trim() !== '' || F.time !== 'all' || F.season !== 'all'; }
function matches(t) {
  const words = F.q.trim().toLowerCase().split(/\\s+/).filter(Boolean);
  return (F.time === 'all' || t.time === F.time) && (F.season === 'all' || t.season === F.season) &&
    words.every(w => (t.title + ' ' + t.id + ' ' + t.group + ' ' + t.tags.join(' ') + ' ' + t.season + ' ' + t.time).toLowerCase().includes(w));
}
function grid(list) {
  const g = h('div', { class: 'grid' });
  list.forEach(t => {
    const i = visible.push(t);
    const b = h('button', { class: 'card', title: t.blurb, 'data-render': styleOf(t), 'aria-pressed': String(t.id === S.theme), 'aria-label': t.title, html: t.arts[styleOf(t)] }, i <= 9 ? h('kbd', {}, String(i)) : undefined, h('span', { class: 'check', html: '<svg viewBox="0 0 16 16" width="10" height="10"><path d="M3.5 8.2l2.6 2.6 6-6.3" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' }));
    b.onclick = () => { S.theme = t.id; draw(); };
    g.append(b);
  });
  return g;
}
function accordion(key, title, open, onToggle, right, icon, here) {
  const head = h('button', { class: 'accHead', 'aria-expanded': String(open), on: onToggle, html: ICONS.chevron.replace('<svg', '<svg class="chev"') + (icon ? ICONS[icon].replace('<svg', '<svg class="ic"') : '') });
  head.append(h('b', {}, title));
  if (here) head.append(h('span', { class: 'here', title: 'The theme on is in here' }));
  head.append(typeof right === 'number' ? h('span', { class: 'pill' }, String(right)) : h('span', { class: 'sum' }, right));
  return h('div', { class: 'acc' + (open ? ' open' : ''), 'data-key': key }, head);
}

function drawThemes(body) {
  const row = h('div', { class: 'searchRow' });
  const q = h('input', { type: 'search', placeholder: 'Search themes…', 'aria-label': 'Search themes' });
  q.value = F.q; q.oninput = () => { F.q = q.value; drawBody(); const n = $('q'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); };
  q.id = 'q';
  const filterOn = F.time !== 'all' || F.season !== 'all';
  const fb = h('button', { class: 'icon', 'data-tip': F.drawer ? 'Hide filters' : 'Filters', 'aria-label': 'Filters', 'aria-pressed': String(F.drawer), html: ICONS.filter, on: () => { F.drawer = !F.drawer; drawBody(); } }, filterOn ? h('span', { class: 'dot' }) : undefined);
  row.append(q, fb); body.append(row);
  if (F.drawer) {
    body.append(h('div', { class: 'drawer' },
      h('span', { class: 'lab' }, 'Time'), seg(['day', 'night'], F.time, v => { F.time = F.time === v ? 'all' : v; drawBody(); }),
      h('span', { class: 'lab' }, 'Season'), seg(['spring', 'summer', 'autumn', 'winter'], F.season, v => { F.season = F.season === v ? 'all' : v; drawBody(); }),
      filterOn || F.q ? h('button', { class: 'link', on: () => { F.time = 'all'; F.season = 'all'; F.q = ''; drawBody(); } }, 'Clear') : undefined));
  }
  visible = [];
  if (narrowed()) {
    const list = THEMES.filter(matches);
    body.append(h('div', { class: 'count' }, list.length + (list.length === 1 ? ' result' : ' results') + ' · 1–9 pick · R shuffle'));
    body.append(list.length ? grid(list) : h('div', { class: 'empty' }, 'No scene matches. Clear the search or the filters.'));
    return;
  }
  const open = F.open === 'none' ? undefined : F.open === 'auto' ? (current() ? current().group : 'festivals') : F.open;
  for (const g of GROUPS) {
    const list = THEMES.filter(t => t.group === g);
    const isOpen = g === open;
    const acc = accordion(g, GROUP_TITLES[g], isOpen, () => { F.open = isOpen ? 'none' : g; drawBody(); }, isOpen ? GROUP_NOTES[g] : list.length, g, !isOpen && current().group === g);
    if (isOpen) acc.append(h('div', { class: 'accBody' }, grid(list)));
    body.append(acc);
  }
}

function slider(name, min, max, step, value, isAuto, onSet, onAuto) {
  const out = h('output', {}, (isAuto ? 'Auto · ' : '') + value + '%');
  const r = h('input', { type: 'range', min, max, step, 'aria-label': name });
  r.value = value;
  const fill = () => r.style.setProperty('--fill', ((r.value - min) / (max - min) * 100) + '%');
  fill();
  r.oninput = () => { fill(); out.textContent = r.value + '%'; onSet(+r.value); };
  r.onchange = () => drawBody();
  return h('div', { class: 'field' }, h('div', { class: 'top' }, h('span', {}, name), out),
    h('div', { class: 'slideRow' }, r, h('button', { class: 'chip', 'aria-pressed': String(isAuto), on: onAuto }, 'Auto')));
}
function toggle(name, on, flip, note) {
  return h('div', { class: 'switchRow' }, h('div', {}, name, note ? h('small', {}, note) : undefined),
    h('button', { class: 'switch', role: 'switch', 'aria-checked': String(on), 'aria-label': name, on: flip }));
}
function drawSettings(body) {
  const t = current();
  const sums = {
    appearance: dimNow() + '% · ' + cardNow() + '% · ' + cap(S.glass),
    atmosphere: S.overlay === 'off' ? 'Off' : (S.overlay === 'auto' ? 'Auto' : OVERLAY_TITLES[S.overlay]) + ' · ' + (S.motion === 'on' ? cap(S.speed) : 'Still'),
    layout: S.chrome === 'app' ? 'Whole app' : 'Backdrop only',
  };
  const set = patch => { Object.assign(S, patch); draw(); };
  const bodies = {
    appearance: () => [
      slider('Backdrop dim', 0, 80, 1, dimNow(), S.dim === 'auto', v => { S.dim = v; drawStage(); }, () => set({ dim: 'auto' })),
      slider('Card opacity', 40, 100, 1, cardNow(), S.card === 'auto', v => { S.card = v; drawApp(); }, () => set({ card: 'auto' })),
      h('div', { class: 'field' }, h('div', { class: 'top' }, h('span', {}, 'Blur')), seg(['auto', 'off', 'low', 'medium', 'high'], S.blur, v => set({ blur: v }))),
      h('div', { class: 'field' }, h('div', { class: 'top' }, h('span', {}, 'Glass')), seg(['clear', 'soft', 'frosted'], S.glass, v => set({ glass: v }))),
      S.blur === 'off' && cardNow() < 80 ? h('div', { class: 'hint' }, 'With blur off, cards at 80% or more keep the words easy to read.') : undefined,
    ],
    atmosphere: () => {
      const tiles = h('div', { class: 'tiles' });
      for (const v of ['auto', 'off', ...WEATHER]) {
        const name = v === 'auto' ? 'Auto' : v === 'off' ? 'Off' : v === 'leaves' ? 'Autumn' : OVERLAY_TITLES[v];
        tiles.append(h('button', { class: 'tile', 'aria-pressed': String(S.overlay === v), title: name, html: ICONS[v], on: () => set({ overlay: v }) }, h('span', {}, name)));
      }
      return [
        h('div', { class: 'field' }, h('div', { class: 'top' }, h('span', {}, 'Weather')), tiles, h('div', { class: 'hint' }, 'Auto gives each scene its own weather.')),
        toggle('Motion', S.motion === 'on', () => set({ motion: S.motion === 'on' ? 'off' : 'on' }), S.motion === 'on' ? undefined : 'Everything holds still.'),
        h('div', { class: 'field' }, h('div', { class: 'top' }, h('span', {}, 'Speed')), seg(['calm', 'normal', 'lively'], S.speed, v => set({ speed: v, motion: 'on' }), undefined, S.motion === 'on' ? '' : 'off')),
      ];
    },
    layout: () => [toggle('Theme the whole app', S.chrome === 'app', () => set({ chrome: S.chrome === 'app' ? 'backdrop' : 'app' }), S.chrome === 'app' ? 'Colors, cards and the scene.' : 'Only the scene; the app keeps its colors.')],
  };
  for (const p of ['appearance', 'atmosphere', 'layout']) {
    const isOpen = F.panel === p;
    const acc = accordion(p, PANEL_TITLES[p], isOpen, () => { F.panel = isOpen ? 'none' : p; drawBody(); }, sums[p]);
    if (isOpen) acc.append(h('div', { class: 'accBody' }, ...bodies[p]().filter(Boolean)));
    body.append(acc);
  }
  body.append(h('div', { class: 'foot' }, h('span', {}, '1–9 themes · R shuffle'),
    h('button', { class: 'ghost', html: ICONS.reset + 'Reset to defaults', on: () => { Object.assign(S, DEFAULTS, { theme: S.theme }); draw(); } })));
}

function drawHeader() {
  const t = current();
  $('swatch').innerHTML = t.thumbs[styleOf(t)];
  const styles = $('styles'); styles.innerHTML = '';
  styles.append(...seg(t.styles, styleOf(t), v => { S.art = v; draw(); }, v => STYLE_TITLES[v]).childNodes);
  $('nowTitle').textContent = t.title;
  $('nowSub').textContent = [t.time === 'night' ? '☾ Night' : '☀ Day', GROUP_TITLES[t.group], t.season ? cap(t.season) : ''].filter(Boolean).join(' · ');
  const tabs = $('tabs'); tabs.innerHTML = '';
  tabs.append(...seg(['themes', 'settings'], F.section, v => { F.section = v; drawBody(); drawHeader(); }).childNodes);
}
function drawBody() {
  const body = $('body'); const top = body.scrollTop; body.innerHTML = '';
  F.section === 'settings' ? drawSettings(body) : drawThemes(body);
  body.scrollTop = top;
}

function drawStage() {
  const t = current();
  const f = SPEED[S.speed];
  $('world').innerHTML = stillIf(speedUp(t.worlds[styleOf(t)], f));
  const o = S.overlay === 'auto' ? t.overlay : S.overlay;
  $('weather').innerHTML = o === 'off' ? '' : stillIf(speedUp((TINTED[t.id] || {})[o] || OVERLAYS[o], f));
  const dim = S.dim === 'auto' ? t.dim : S.dim;
  $('veil').style.background = t.mode === 'dark' ? '#000' : t.tokens.bg;
  $('veil').style.opacity = dim / 100;
  $('cmd').textContent = '/mood ' + t.id;
  $('note').textContent = t.blurb;
}

const NEUTRAL = { dark: { bg: '#1f1e1d', surface: '#262624', card: '#30302e', border: '#3e3e3b', textPrimary: '#f5f4ef', textSecondary: '#c3c2b7', textMuted: '#9a9893', accent: '#d97757', codeBg: '#191918', codeBorder: '#3a3a37', user: '#3a3936' },
                  light: { bg: '#faf9f5', surface: '#f5f4ed', card: '#ffffff', border: '#dedcd1', textPrimary: '#141413', textSecondary: '#3d3d3a', textMuted: '#6b6a65', accent: '#c6613f', codeBg: '#f0eee6', codeBorder: '#dedcd1', user: '#efeee6' } };
function drawApp() {
  const t = current();
  const k = S.chrome === 'app' ? t.tokens : NEUTRAL[t.mode];
  const g = t.glasses[S.glass];
  const st = $('app').style;
  const set = (n, v) => st.setProperty('--' + n, v);
  set('glass', alpha(S.chrome === 'app' ? g.tint : k.bg, Math.round(g.opacity * 100)));
  const moving = S.motion === 'on' && ((S.overlay === 'auto' ? t.overlay : S.overlay) !== 'off' || t.live);
  set('blur', BLUR[S.blur === 'auto' ? (moving ? 'low' : 'medium') : S.blur] + 'px');
  set('border', k.border); set('surface', k.surface);
  set('text', k.textPrimary); set('text2', k.textSecondary); set('muted', k.textMuted); set('accent', k.accent);
  set('codeBg', k.codeBg); set('codeBorder', k.codeBorder);
  const pct = S.chrome === 'app' ? (S.card === 'auto' ? t.card : S.card) : 100;
  set('card', alpha(k.card, pct)); set('userCard', alpha(k.user, pct)); set('toolCard', alpha(k.surface, pct));
  set('ok', t.mode === 'dark' ? '#80d08f' : '#2f7434'); set('num', t.mode === 'dark' ? '#b8a0ec' : '#6a4ca6');
  document.body.style.colorScheme = t.mode;
  $('modeTag').textContent = t.mode + ' · ' + cap(t.group) + (t.season ? ' · ' + cap(t.season) : '') + (t.hasSound ? ' · ambience' : '');
  // The panel wears the theme too: its surface, text and accent, as the app's side panel would.
  const side = $('side').style;
  side.setProperty('--ui', k.surface); side.setProperty('--ink', k.textPrimary); side.setProperty('--ink2', k.textSecondary); side.setProperty('--hot', k.accent);
  $('side').style.colorScheme = t.mode;
}

function draw() { drawHeader(); drawBody(); drawStage(); drawApp(); }

$('shuffle').innerHTML = ICONS.shuffle;
$('off').innerHTML = ICONS.power;
$('shuffle').onclick = () => { const from = narrowed() ? THEMES.filter(matches) : THEMES; const pool = from.filter(t => t.id !== S.theme); const list = pool.length ? pool : THEMES; S.theme = list[Math.floor(Math.random() * list.length)].id; F.open = 'auto'; draw(); };
$('off').onclick = () => { $('world').innerHTML = ''; $('weather').innerHTML = ''; $('veil').style.opacity = 0; $('note').textContent = "The app's own look"; };
$('copyBtn').onclick = () => navigator.clipboard && navigator.clipboard.writeText($('cmd').textContent);
document.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'r' || e.key === 'R') $('shuffle').click();
  const n = Number(e.key);
  if (n >= 1 && n <= 9) { const t = visible[n - 1]; if (t) { S.theme = t.id; draw(); } }
});
// ?w=260 shows the panel at another sidebar width.
const w = Number(new URLSearchParams(location.search).get('w'));
if (w >= 220 && w <= 480) document.body.style.setProperty('--side', w + 'px');
draw();
</script>
</body>
</html>
`

mkdirSync(join(root, 'preview'), { recursive: true })
writeFileSync(join(root, 'preview', 'index.html'), html, 'utf8')
console.log(`preview/index.html written: ${THEMES.length} themes, ${(html.length / 1024).toFixed(0)} KB`)
