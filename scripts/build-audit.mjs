// Builds preview/audit.html: every scene still, side by side, with the Code tab's zones drawn over it (sidebar, the
// reading column, the message box), so composition can be judged against where the words sit.
// Run: node --import ./scripts/ts-resolve.mjs scripts/build-audit.mjs
import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { THEMES } from '../hooks/themes.ts'
import { sceneSource } from '../hooks/looks.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const only = process.argv[2]?.startsWith('--') ? undefined : process.argv[2]
const img = svg => `<img src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}">`
const cells = THEMES.filter(t => !only || only.split(',').includes(t.id)).map(t => `<figure><div class="f">${img(sceneSource({ theme: t, overlay: 'off', motion: process.argv.includes('--moving'), speed: 'normal', dim: 0 }))}
<div class="z side"></div><div class="z col"></div><div class="z foot"></div></div><figcaption>${t.id}</figcaption></figure>`).join('')
const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Pixel Themes audit</title><style>
body{margin:0;background:#0d0f13;color:#ccc;font:13px system-ui}main{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;padding:10px}
figure{margin:0}.f{position:relative;aspect-ratio:16/10;overflow:hidden;border-radius:6px}.f img{position:absolute;inset:0;width:100%;height:100%}
.z{position:absolute;border:1.5px dashed rgba(255,255,255,.55)}.side{left:0;top:0;bottom:0;width:15%}.col{left:24%;right:12%;top:8%;bottom:16%}
.foot{left:24%;right:12%;bottom:3%;height:9%}body.clean .z{display:none}</style></head><body${process.argv.includes('--clean') ? ' class="clean"' : ''}><main>${cells}</main></body></html>`
mkdirSync(join(root, 'preview'), { recursive: true })
writeFileSync(join(root, 'preview', 'audit.html'), html)
console.log('preview/audit.html written')
