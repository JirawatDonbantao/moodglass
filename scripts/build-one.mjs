// Writes preview/one.html: one scene, still, at full window size, for a close look. Usage: build-one.mjs <slug>
import { writeFileSync } from 'node:fs'
import { THEMES } from '../hooks/themes.ts'
import { sceneSource } from '../hooks/looks.ts'

const t = THEMES.find(x => x.id === process.argv[2]) ?? THEMES[0]
const moving = process.argv.includes('--moving')
const src = sceneSource({ theme: t, overlay: t.overlay, motion: moving, speed: 'normal', dim: 0 })
const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${t.id}</title><style>html,body{margin:0;height:100%;background:#000}img{width:100%;height:100%;object-fit:cover;display:block}</style></head><body><img alt="" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(src)}"></body></html>`
writeFileSync(process.argv.includes('--named') ? `preview/one-${t.id}.html` : 'preview/one.html', html)
console.log(`preview/one.html: ${t.id}, ${(src.length / 1024).toFixed(1)} KB`)
