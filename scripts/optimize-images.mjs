import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const dir = path.join(process.cwd(), 'public', 'images')

const targets = {
  'hero-main': [1600, 1200],
  'hero-detail': [900, 1200],
  workshop: [1600, 1000],
  roadside: [1600, 1000],
  'svc-diagnostics': [1200, 900],
  'svc-engine': [1200, 900],
  'svc-transmission': [1200, 900],
  'svc-brakes': [1200, 900],
  'svc-ac': [1200, 900],
  'svc-cooling': [1200, 900],
  'svc-tyres': [1200, 900],
  'svc-bodywork': [1200, 900],
  'svc-inspection': [1200, 900],
  'svc-emergency': [1200, 900],
  'veh-sedan': [1200, 800],
  'veh-suv': [1200, 800],
  'veh-pickup': [1200, 800],
  'veh-ev': [1200, 800],
  'veh-hatch': [1200, 800],
  'veh-van': [1200, 800],
}

for (const [name, [width, height]] of Object.entries(targets)) {
  const source = path.join(dir, `${name}.png`)
  if (!fs.existsSync(source)) {
    if (fs.existsSync(path.join(dir, `${name}.webp`))) continue
    console.log('missing source for', name)
    continue
  }
  const meta = await sharp(source).metadata()
  await sharp(source)
    .resize(width, height, { fit: 'cover', position: sharp.strategy.attention })
    .webp({ quality: 82, effort: 5 })
    .toFile(path.join(dir, `${name}.webp`))
  console.log(`${name}: ${meta.width}x${meta.height} -> ${width}x${height} webp`)
  fs.unlinkSync(source)
}

const hero = path.join(dir, 'hero-main.webp')
if (fs.existsSync(hero)) {
  await sharp(hero).resize(1200, 630, { fit: 'cover', position: 'attention' }).jpeg({ quality: 82 }).toFile(path.join(dir, 'og.jpg'))
  console.log('wrote og.jpg')
}
