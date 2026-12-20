// Склеивает снимки в один лист: node scripts/sheet.mjs out a b c
import sharp from 'sharp'
const [out, height, ...names] = process.argv.slice(2)
const images = await Promise.all(names.map((n) => sharp(`.shots/${n}.png`).resize({ height: Number(height) }).toBuffer({ resolveWithObject: true })))
let left = 0
const layers = images.map(({ data, info }) => { const l = { input: data, left, top: 0 }; left += info.width + 12; return l })
await sharp({ create: { width: left, height: Number(height), channels: 3, background: '#888' } }).composite(layers).png().toFile(`.shots/${out}.png`)
