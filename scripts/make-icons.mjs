// Рисует иконки приложения из одного SVG: npm run icons
import { writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const orb = (radius) => `
  <defs>
    <linearGradient id="sky" x1="0.1" y1="0" x2="0.9" y2="1">
      <stop offset="0" stop-color="#0B1030"/><stop offset=".55" stop-color="#241A58"/><stop offset="1" stop-color="#0E3A49"/>
    </linearGradient>
    <radialGradient id="halo"><stop offset="0" stop-color="#2A86C8" stop-opacity=".9"/><stop offset=".6" stop-color="#2A86C8" stop-opacity=".22"/><stop offset="1" stop-color="#2A86C8" stop-opacity="0"/></radialGradient>
    <radialGradient id="body" cx=".5" cy=".38" r=".68"><stop offset="0" stop-color="#E4FFFA"/><stop offset=".5" stop-color="#58C9CF"/><stop offset="1" stop-color="#2A86C8"/></radialGradient>
  </defs>
  <rect width="512" height="512" rx="${radius}" fill="url(#sky)"/>
  <circle cx="256" cy="256" r="230" fill="url(#halo)"/>
  <circle cx="256" cy="256" r="112" fill="url(#body)"/>
  <circle cx="256" cy="256" r="152" fill="none" stroke="#EEF0FB" stroke-opacity=".5" stroke-width="5" stroke-linecap="round" stroke-dasharray="560 395" transform="rotate(-90 256 256)"/>`
const svg = (radius) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">${orb(radius)}</svg>`

const png = (radius, size, file) => sharp(Buffer.from(svg(radius))).resize(size).png().toFile(`public/${file}`)

await writeFile('public/favicon.svg', svg(120))
await Promise.all([
  png(112, 192, 'icon-192.png'),
  png(112, 512, 'icon-512.png'),
  png(0, 512, 'icon-maskable-512.png'),
  png(0, 180, 'apple-touch-icon.png'),
])
