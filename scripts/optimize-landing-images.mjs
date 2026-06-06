import sharp from 'sharp'
import { existsSync, mkdirSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const srcDir = join('assets', 'landing-source')
const outDir = join('public', 'landing')

const targets = [
  { name: 'hero', width: 1920, quality: 82 },
  { name: 'hero-accent', width: 960, quality: 82 },
  { name: 'counter', width: 1400, quality: 82 },
  { name: 'artisan', width: 1400, quality: 82 },
  { name: 'boutique', width: 1400, quality: 82 },
  { name: 'mobile', width: 1400, quality: 82 },
  { name: 'team', width: 1400, quality: 82 },
  { name: 'cta', width: 1600, quality: 82 },
]

mkdirSync(outDir, { recursive: true })

if (!existsSync(srcDir)) {
  console.error(`No existe ${srcDir}. Coloca los PNG fuente como landing-{nombre}.png`)
  process.exit(1)
}

const available = new Set(
  readdirSync(srcDir).map((file) => file.replace(/^landing-/, '').replace(/\.png$/i, '')),
)

for (const { name, width, quality } of targets) {
  const src = join(srcDir, `landing-${name}.png`)
  const dest = join(outDir, `${name}.webp`)

  if (!available.has(name)) {
    console.warn(`Saltando ${name}: falta landing-${name}.png`)
    continue
  }

  await sharp(src)
    .rotate()
    .resize(width, undefined, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality, effort: 6 })
    .toFile(dest)

  console.log(`OK ${name}.webp`)
}

console.log('Imágenes listas en public/landing/')
