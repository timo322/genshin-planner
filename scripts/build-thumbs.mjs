// Roster thumbnails: the wish splash of every character, cropped exactly like
// the profile card (src/index.css, .tcg__splash: height 124%, top -6%,
// centred, 2:3 card) and saved small as WebP in public/thumbs/.
// A splash is ~2 MB; a thumbnail ~25 KB, so the roster can show all of them.
// Also a 1200 px wide copy in public/splash/ for the banners billboard.
// Existing files are kept: run again after `npm run data` adds characters.
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const OUT = new URL('../public/thumbs/', import.meta.url)
// Wide splash for full-screen use (banners billboard): ~180 KB instead of ~2 MB.
const WIDE = new URL('../public/splash/', import.meta.url)
const WIDE_W = 1200
const { characters } = JSON.parse(readFileSync(new URL('../src/data/game-data.json', import.meta.url), 'utf8'))
const W = 320, H = 480

/**
 * Crop box of a 2048x1024 splash that the profile card shows, moved up when
 * the figure's head (first opaque row, `figureTop`) would touch the edge:
 * full-height poses such as the Travelers keep some air above the head.
 */
function cardBox(width, height, figureTop) {
  const cardH = height / 1.24
  const cardW = (cardH * 2) / 3
  const top = Math.max(0, Math.min(cardH * 0.06, figureTop - cardH * 0.05))
  return {
    left: Math.round(width / 2 - cardW / 2),
    top: Math.round(top),
    width: Math.round(cardW),
    height: Math.round(Math.min(cardH, height - top)),
  }
}

/** First row (px) with a clearly opaque pixel: where the figure starts. */
async function figureTop(img, width, height) {
  const alpha = await img.clone().ensureAlpha().extractChannel(3).raw().toBuffer()
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) if (alpha[y * width + x] > 40) return y
  }
  return height
}

mkdirSync(OUT, { recursive: true })
mkdirSync(WIDE, { recursive: true })
const splashes = [...new Set(Object.values(characters).map((c) => c.splash))]
let made = 0, failed = 0
for (const splash of splashes) {
  const file = fileURLToPath(new URL(`${splash}.webp`, OUT))
  const wide = fileURLToPath(new URL(`${splash}.webp`, WIDE))
  if (existsSync(file) && existsSync(wide)) continue
  const res = await fetch(`https://gi.yatta.moe/assets/UI/${splash}.png`)
  if (!res.ok) { console.warn(`skip ${splash}: HTTP ${res.status}`); failed++; continue }
  const img = sharp(Buffer.from(await res.arrayBuffer()))
  const { width, height } = await img.metadata()
  if (!existsSync(file)) await img.clone().extract(cardBox(width, height, await figureTop(img, width, height))).resize(W, H).webp({ quality: 78, effort: 6 }).toFile(file)
  if (!existsSync(wide)) await img.clone().resize(WIDE_W).webp({ quality: 70, effort: 6, smartSubsample: true }).toFile(wide)
  made++
  process.stdout.write(`\r${made} made`)
}
console.log(`\nthumbs: ${made} made, ${splashes.length - made - failed} kept, ${failed} failed`)
if (failed) process.exitCode = 1
