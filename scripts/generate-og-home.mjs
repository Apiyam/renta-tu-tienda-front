import sharp from 'sharp'
import { existsSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

const W = 1200
const H = 630
const outDir = join('public', 'og')
mkdirSync(outDir, { recursive: true })

const heroPath = join('public', 'landing', 'hero.webp')
const logoPath = join('public', 'logo.png')

const overlaySvg = `
<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="shade" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0a0a0b" stop-opacity="0.88"/>
      <stop offset="55%" stop-color="#0a0a0b" stop-opacity="0.72"/>
      <stop offset="100%" stop-color="#161618" stop-opacity="0.55"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#shade)"/>
  <rect x="72" y="420" width="120" height="6" fill="#b8734a" rx="1"/>
  <text x="72" y="200" font-family="Arial, Helvetica, sans-serif" font-size="58" font-weight="700" fill="#ffffff">
    Renta tu tienda
  </text>
  <text x="72" y="270" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="500" fill="#d4956c">
    Tu WhatsApp como punto de venta
  </text>
  <text x="72" y="330" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="400" fill="#ffffff" opacity="0.82">
    Catálogo en línea · Pedidos por WhatsApp · Listo en minutos
  </text>
</svg>
`

const layers = []

if (existsSync(heroPath)) {
  layers.push({
    input: await sharp(heroPath).resize(W, H, { fit: 'cover' }).toBuffer(),
  })
}

layers.push({ input: Buffer.from(overlaySvg), blend: 'over' })

if (existsSync(logoPath)) {
  const logo = await sharp(logoPath)
    .resize(120, 120, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
    .png()
    .toBuffer()

  layers.push({ input: logo, top: 72, left: 72 })
}

await sharp({
  create: {
    width: W,
    height: H,
    channels: 3,
    background: { r: 10, g: 10, b: 11 },
  },
})
  .composite(layers)
  .jpeg({ quality: 90, mozjpeg: true })
  .toFile(join(outDir, 'home.jpg'))

await sharp(join(outDir, 'home.jpg'))
  .webp({ quality: 88 })
  .toFile(join(outDir, 'home.webp'))

console.log('OG home generado en public/og/home.jpg y home.webp')
