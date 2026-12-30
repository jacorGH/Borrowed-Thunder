// Bake the entire adventure valley before packaging.
import { deflateSync } from 'node:zlib'
import fs from 'node:fs'
import { height, pathDist } from '../web/js/road/land.js'

let seed = 81
function rand() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296
}
const w = 960,
  h = 1200,
  stride = w * 3 + 1
const pixels = Buffer.alloc(h * stride)
const mix = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f)
const sat = (f) => Math.max(0, Math.min(1, f))
const { sin, cos, abs } = Math
const cells = Float32Array.from(
  { length: 256 * 256 },
  () => rand() - 0.5
)
function value(x, y) {
  const i = Math.floor(x),
    j = Math.floor(y)
  const at = (dx, dy) =>
    cells[((j + dy) & 255) * 256 + ((i + dx) & 255)]
  const mx = (x - i) ** 2 * (3 - 2 * (x - i)),
    my = (y - j) ** 2 * (3 - 2 * (y - j))
  return (
    (1 - my) * ((1 - mx) * at(0, 0) + mx * at(1, 0)) +
    my * ((1 - mx) * at(0, 1) + mx * at(1, 1))
  )
}

for (let j = 0; j < h; j++) {
  const y = 105 - j / 10
  for (let i = 0; i < w; i++) {
    const x = i / 10 - 20
    const leaf = value(x * 0.36, y * 0.43),
      patch = value(x / 9, y / 7),
      grain = value(x * 1.15, y * 1.3),
      fleck = rand()
    const mottled = grain * 0.27 + patch * 0.81 + leaf * 0.48
    const middle =
      sat((25 - abs(x - 28)) * 0.18) *
      sat((y - 2) * 0.22) *
      sat((86 - y) * 0.23)
    const light = sat(0.47 + mottled + height(x, y) * 0.21)
    const track =
      pathDist(x, y) + 0.44 * grain + 0.45 * leaf + 0.08 * fleck
    const trail = sat((2.22 - track) * 1.8)
    const path = mix(
      [113, 73, 59],
      [235, 188, 109],
      sat(0.71 + grain * 0.32 + patch * 0.61 + leaf * 0.27)
    )
    let col = mix([30, 75, 72], [153, 172, 78], light)
    col = mix(col, [199, 155, 64], sat((patch + 0.06) * 2.85) * light)
    const dark = sat(
      (0.32 - patch) * 0.19 +
        0.23 * (sin(x * 0.79 - y * 0.44) - 0.57) +
        0.29 * grain
    )
    col = mix(col, [30, 71, 69], dark)
    if (y > 61 && y < 80 && Math.hypot(x - 28, y - 71) < 9 + grain)
      col = mix(col, [128, 106, 87], 0.43)
    if (abs(track - 1.12) < 0.085) col = mix(col, [103, 62, 54], 0.28)
    else col = mix(col, path, trail)
    if (trail > 0.65 && (grain > 0.27 || fleck > 0.97))
      col = mix(col, [123, 84, 63], 0.24)
    if (trail < 0.45 && fleck > 0.967)
      col = mix(col, [241, 200, 95], 0.55)
    const bank = abs(y - 47.5) - 3.5
    const wave = bank + leaf * 0.34 + grain * 0.1
    if (wave < 1.24) col = mix(col, [117, 99, 84], sat(1.24 - wave))
    if (wave < 0.52) col = wave > 0.28 ? [176, 164, 103] : [55, 70, 68]
    if (bank < 0) {
      const ripple = value(x * 0.75, y * 5)
      col = mix(
        [18, 74, 100],
        [60, 202, 189],
        sat(0.75 + bank * 0.21 + leaf * 0.35 + ripple * 0.31)
      )
      if (ripple > 0.388 || wave > -0.18)
        col = mix(col, [183, 246, 218], 0.61)
    }
    const grade =
      height(x + 0.14, y - 0.15) - height(x - 0.14, y + 0.15)
    const edge =
      sat(0.96 + grade * 0.9 + 0.34 * patch + 0.13 * leaf) *
      (0.32 + 0.68 * middle)
    const warmth = sat(0.16 + patch + leaf * 0.6)
    col = mix([18, 43, 54], col, edge)
    const ix = j * stride + i * 3 + 1
    for (let k = 0; k < 3; k++)
      pixels[ix + k] = Math.round(
        Math.max(
          0,
          Math.min(
            255,
            col[k] + (fleck - 0.5) * 10 + warmth * (k === 0 ? 11 : 4)
          )
        )
      )
  }
}
function word(n) {
  const b = Buffer.alloc(4)
  b.writeUInt32BE(n >>> 0)
  return b
}
function chunk(tag, bytes) {
  const d = Buffer.concat([Buffer.from(tag), bytes])
  let c = -1
  for (const n of d) {
    c ^= n
    for (let j = 0; j < 8; j++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0)
  }
  return Buffer.concat([word(bytes.length), d, word(~c)])
}
const out = Buffer.concat([
  Buffer.from('89504e470d0a1a0a', 'hex'),
  chunk(
    'IHDR',
    Buffer.concat([word(w), word(h), Buffer.from([8, 2, 0, 0, 0])])
  ),
  chunk('IDAT', deflateSync(pixels, { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
])
fs.writeFileSync(
  new URL('../web/assets/road.png', import.meta.url),
  out
)
