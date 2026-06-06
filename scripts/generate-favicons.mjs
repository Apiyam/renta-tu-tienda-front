import sharp from 'sharp'
import { join } from 'node:path'

const src = join('public', 'logo.png')
const sizes = [
  [16, 'favicon-16x16.png'],
  [32, 'favicon-32x32.png'],
  [48, 'favicon-48x48.png'],
  [192, 'favicon-192.png'],
  [512, 'favicon-512.png'],
]

for (const [size, filename] of sizes) {
  await sharp(src)
    .resize(size, size, {
      fit: 'contain',
      background: { r: 255, g: 255, b: 255, alpha: 1 },
    })
    .png()
    .toFile(join('public', filename))
}

await sharp(src)
  .resize(32, 32, {
    fit: 'contain',
    background: { r: 255, g: 255, b: 255, alpha: 1 },
  })
  .toFile(join('public', 'favicon.ico'))

console.log('Favicons generados en public/')
