// Рисует иконки приложения из одного SVG: npm run icons
import { writeFile } from 'node:fs/promises'
import sharp from 'sharp'

// Тот же колодец света, что на главной: кольца заката вокруг сердцевины (радиус, цвет у края, цвет внутри).
const RINGS = [
  [330, '#2A0A2E', '#4A1040'],
  [262, '#6E1450', '#A01F52'],
  [204, '#C42F4C', '#E84A4A'],
  [154, '#FF6E4A', '#FF9A62'],
  [104, '#FFE3C4', '#FFF3E2'],
]
const orb = (radius) => `
  <defs>
    <clipPath id="tile"><rect width="512" height="512" rx="${radius}"/></clipPath>
    ${RINGS.map(([, edge, inner], i) => `<radialGradient id="r${i}"><stop offset=".45" stop-color="${inner}"/><stop offset="1" stop-color="${edge}"/></radialGradient>`).join('\n    ')}
  </defs>
  <g clip-path="url(#tile)">
    <rect width="512" height="512" fill="#12050C"/>
    ${RINGS.map(([r], i) => `<circle cx="256" cy="256" r="${r}" fill="url(#r${i})"/>`).join('\n    ')}
  </g>`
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
