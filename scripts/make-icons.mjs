import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const root = process.cwd()
const publicDir = path.join(root, 'public')
const iconsDir = path.join(publicDir, 'icons')
fs.mkdirSync(iconsDir, { recursive: true })

const defs = `
  <defs>
    <linearGradient id="edgeTile" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#23271c"/>
      <stop offset="1" stop-color="#000000"/>
    </linearGradient>
  </defs>
`

const glyph = `
  <path d="M43 8 L55 8 L36 56 L24 56 Z" fill="#7eb719" opacity="0.28"/>
  <path d="M18.5 14.5 H51 L48.4 23 H28.6 L27.4 27.8 H44.8 L42.2 36.2 H24.8 L23.5 41 H50.6 L48 49.5 H16.6 Z" fill="#7eb719"/>
  <path d="M22 52.6 H47.5 L46.6 56 H21 Z" fill="#ffffff"/>
`

const tile = `<rect width="64" height="64" rx="15" fill="url(#edgeTile)"/>${glyph}`
const squareTile = `<rect width="64" height="64" fill="url(#edgeTile)"/>${glyph}`

const fullSvg = (size) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64">${defs}${tile}</svg>`

const maskableSvg = (size) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 80 80">
     ${defs}
     <rect width="80" height="80" fill="url(#edgeTile)"/>
     <g transform="translate(12 12) scale(0.88)">${defs}${tile}</g>
   </svg>`

const roundedSvg = (size) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64">${defs}${tile}</svg>`

const solidSvg = (size) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64">${defs}${squareTile}</svg>`

async function writePng(svg, file, size) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(file)
  console.log('wrote', path.relative(root, file))
}

await writePng(fullSvg(192), path.join(iconsDir, 'icon-192.png'), 192)
await writePng(fullSvg(512), path.join(iconsDir, 'icon-512.png'), 512)
await writePng(maskableSvg(512), path.join(iconsDir, 'icon-maskable-512.png'), 512)
await writePng(roundedSvg(180), path.join(publicDir, 'apple-icon.png'), 180)
await writePng(roundedSvg(96), path.join(publicDir, 'favicon-96.png'), 96)

fs.writeFileSync(path.join(publicDir, 'icon.svg'), solidSvg(64))
fs.writeFileSync(path.join(publicDir, 'images', 'logo.svg'), roundedSvg(64))

// Social share crop from the hero image once it exists.
const hero = path.join(publicDir, 'images', 'hero-workshop.webp')
if (fs.existsSync(hero)) {
  await sharp(hero)
    .resize(1200, 630, { fit: 'cover', position: 'attention' })
    .jpeg({ quality: 82 })
    .toFile(path.join(publicDir, 'images', 'og.jpg'))
  console.log('wrote public/images/og.jpg')
}
