import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const root = process.cwd()
const publicDir = path.join(root, 'public')
const iconsDir = path.join(publicDir, 'icons')
fs.mkdirSync(iconsDir, { recursive: true })

const mark = `
  <rect x="0" y="0" width="64" height="64" rx="0" fill="#111315"/>
  <path d="M64 40 L64 58 Q64 64 58 64 L40 64 Z" fill="#F6C400"/>
  <path d="M15 13 H49 V21.5 H24.5 V27.5 H44 V35 H24.5 V42.5 H49 V51 H15 Z" fill="#F5F3EC"/>
  <rect x="15" y="13" width="4" height="38" fill="#F6C400"/>
`

const fullSvg = (size) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64">${mark}</svg>`

const maskableSvg = (size) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 80 80">
     <rect width="80" height="80" fill="#111315"/>
     <g transform="translate(15 15) scale(0.78)">${mark}</g>
   </svg>`

const roundedSvg = (size) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64">
     <rect width="64" height="64" rx="10" fill="#111315"/>
     <path d="M64 40 L64 54 Q64 64 54 64 L40 64 Z" fill="#F6C400"/>
     <path d="M15 13 H49 V21.5 H24.5 V27.5 H44 V35 H24.5 V42.5 H49 V51 H15 Z" fill="#F5F3EC"/>
     <rect x="15" y="13" width="4" height="38" fill="#F6C400"/>
   </svg>`

async function writePng(svg, file, size) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(file)
  console.log('wrote', path.relative(root, file))
}

await writePng(fullSvg(192), path.join(iconsDir, 'icon-192.png'), 192)
await writePng(fullSvg(512), path.join(iconsDir, 'icon-512.png'), 512)
await writePng(maskableSvg(512), path.join(iconsDir, 'icon-maskable-512.png'), 512)
await writePng(roundedSvg(180), path.join(publicDir, 'apple-icon.png'), 180)
await writePng(roundedSvg(96), path.join(publicDir, 'favicon-96.png'), 96)

fs.writeFileSync(path.join(publicDir, 'icon.svg'), roundedSvg(64))

// Social share crop from the hero image once it exists.
const hero = path.join(publicDir, 'images', 'hero-main.webp')
if (fs.existsSync(hero)) {
  await sharp(hero).resize(1200, 630, { fit: 'cover', position: 'attention' }).jpeg({ quality: 82 }).toFile(path.join(publicDir, 'images', 'og.jpg'))
  console.log('wrote public/images/og.jpg')
}
