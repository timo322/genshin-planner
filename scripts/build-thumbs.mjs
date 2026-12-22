// Roster thumbnails: the wish splash of every character, cropped exactly like
// the profile card (src/index.css, .tcg__splash: height 124%, top -6%,
// centred, 2:3 card) and saved small as WebP in public/thumbs/.
// A splash is ~2 MB; a thumbnail ~25 KB, so the roster can show all of them.
// Existing files are kept: run again after `npm run data` adds characters.
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const OUT = new URL('../public/thumbs/', import.meta.url)
const { characters } = JSON.parse(readFileSync(new URL('../src/data/game-data.json', import.meta.url), 'utf8'))
const W = 320, H = 480

/** Crop box of a 2048x1024 splash that the profile card shows. */
function cardBox(width, height) {
  const cardH = height / 1.24
  const cardW = (cardH * 2) / 3
  return {
    left: Math.round(width / 2 - cardW / 2),
    top: Math.round(cardH * 0.06),
    width: Math.round(cardW),
    height: Math.round(Math.min(cardH, height - cardH * 0.06)),
  }
}

mkdirSync(OUT, { recursive: true })
const splashes = [...new Set(Object.values(characters).map((c) => c.splash))]
let made = 0, failed = 0
for (const splash of splashes) {
  const file = fileURLToPath(new URL(`${splash}.webp`, OUT))
  if (existsSync(file)) continue
  const res = await fetch(`https://gi.yatta.moe/assets/UI/${splash}.png`)
  if (!res.ok) { console.warn(`skip ${splash}: HTTP ${res.status}`); failed++; continue }
  const img = sharp(Buffer.from(await res.arrayBuffer()))
  const { width, height } = await img.metadata()
  await img.extract(cardBox(width, height)).resize(W, H).webp({ quality: 78, effort: 6 }).toFile(file)
  made++
  process.stdout.write(`\r${made} made`)
}
console.log(`\nthumbs: ${made} made, ${splashes.length - made - failed} kept, ${failed} failed`)
if (failed) process.exitCode = 1
