#!/usr/bin/env node
/**
 * Generates the PWA icon set from one inline SVG source.
 *
 * The icons are built rather than drawn so the mark has a single definition:
 * public/manifest.json names `/icon-192.png` and `/icon-512.png`, iOS wants its
 * own `apple-touch-icon.png`, and Android launchers want a `maskable` variant
 * with a wider safe zone. Four files that must not drift apart are four
 * rasterisations of one path, and this script is where that path lives.
 *
 * Re-run after editing the mark:  node scripts/make-pwa-icons.mjs
 *
 * `sharp` is already a dependency (Next.js image optimisation), so this adds
 * no package. The outputs are committed — a build must not need a rasteriser.
 */
import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const PUBLIC = join(dirname(fileURLToPath(new URL('.', import.meta.url))), 'public')

// Brand colours, taken from manifest.json and layout.tsx rather than re-chosen:
// `theme_color` #4f46e5 and the indigo-500 it sits next to in the Tailwind scale.
const INK = '#4f46e5'

/**
 * An open book, drawn symmetrically about x=256 in a 512 box.
 *
 * `inset` is the margin left around the glyph. A `maskable` icon is cropped to
 * a circle 80% of the icon's width on most Android launchers, so its glyph has
 * to clear a much wider margin than the same mark needs when it is shown square.
 */
function svg({ inset = 0, radius = 96 } = {}) {
  const s = (512 - inset * 2) / 512
  const page = (dir) => {
    const x = (v) => 256 + dir * v
    return `<path d="M 256 188 C ${x(48)} 163, ${x(108)} 154, ${x(154)} 160
      L ${x(154)} 341 C ${x(108)} 335, ${x(48)} 343, 256 367 Z" fill="#ffffff"/>`
  }
  // Three lines of text per page, shortest at the bottom so the block reads as
  // a paragraph ending rather than as a grid.
  const lines = (dir) => [
    [214, 96], [249, 86], [284, 62],
  ].map(([y, len]) => {
    const near = 256 + dir * 34
    const x = dir > 0 ? near : near - len
    return `<rect x="${x}" y="${y}" width="${len}" height="15" rx="7.5"
      fill="${INK}" opacity="0.45"/>`
  }).join('\n      ')

  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#6366f1"/>
      <stop offset="1" stop-color="#4338ca"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="${radius}" fill="url(#bg)"/>
  <g transform="translate(${inset} ${inset}) scale(${s})">
    ${page(-1)}
    ${page(1)}
    ${lines(-1)}
    ${lines(1)}
    <rect x="250" y="188" width="12" height="179" rx="6" fill="${INK}" opacity="0.25"/>
  </g>
</svg>`
}

/**
 * `any` icons keep the rounded-square silhouette the platform expects to show
 * as-is. The maskable one is square to the edge — a launcher supplies the
 * shape, and a rounded corner inside a circular crop shows as a notch.
 */
const TARGETS = [
  { file: 'icon-192.png', size: 192, svg: svg() },
  { file: 'icon-512.png', size: 512, svg: svg() },
  { file: 'icon-maskable-512.png', size: 512, svg: svg({ inset: 64, radius: 0 }) },
  { file: 'apple-touch-icon.png', size: 180, svg: svg({ radius: 0 }) },
  // For the tab strip. Declared through `metadata.icons` rather than shipped as
  // favicon.ico: a PNG renamed .ico is not an ICO container, and building a real
  // one would mean a rasteriser outside sharp for one 32px square.
  { file: 'favicon.png', size: 32, svg: svg({ radius: 0 }) },
]

for (const { file, size, svg: src } of TARGETS) {
  const png = await sharp(Buffer.from(src)).resize(size, size).png().toBuffer()
  writeFileSync(join(PUBLIC, file), png)
  console.log(`${file}  ${size}x${size}  ${png.length} bytes`)
}
