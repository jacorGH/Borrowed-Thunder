// Bake the height shading, sun patches and paths for the Split Ford.
// One pixel is an eighth of a metre. PNG output has no dependencies.
import { deflateSync } from 'node:zlib'
import fs from 'node:fs'
import { elevation } from '../web/data/crossing.js'

let seed = 81
function rand() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296
}
const w = 768,
  h = 1024,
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
  const y = 120 - j / 8
  for (let i = 0; i < w; i++) {
    const x = i / 8 - 8,
      dx = x - 40
    const a = value(x / 5, y / 6),
      d = value(x * 1.6, y * 1.9),
      sprig = rand()
    const canopy = value(x / 11, y / 8) + value(x / 3, y / 2) * 0.35
    const path =
      abs(abs(dx) - 7 - 0.55 * cos(y * 0.35)) + 0.52 * a + 0.52 * d
    const road = abs(y - 20) + d * 0.22
    const hill = Math.hypot(dx, y - 40)
    const rim = abs(y - 61) - 5
    let color = mix(
      [45, 84, 80],
      [127, 147, 82],
      sat(0.45 + a * 0.9 + d * 0.3)
    )
    const lane = sat((2.9 - path + sin(y * 2) * 0.1) * 1.5)
    const lawn = mix(
      [96, 106, 76],
      [193, 155, 96],
      0.58 + d * 0.47 + a * 0.42
    )
    color = mix(color, lawn, lane)
    if (lane > 0.5 && abs(path - 1.41) < 0.15)
      color = mix(color, [92, 70, 53], 0.22)
    if (road < 1.55)
      color =
        road > 1.33 && i % 13 < 10
          ? [246, 192, 83]
          : mix([134, 80, 50], [213, 148, 82], 0.55 + d)
    if (rim < 1.5) color = mix(color, [73, 129, 107], 0.3)
    if (hill < 6.2 + d * 0.5) {
      const rock = hill > 4.2 + d * 0.82 && y < 42 - dx * 0.25
      color = rock
        ? mix(
            [53, 62, 64],
            [148, 132, 92],
            sat(
              0.4 +
                value(Math.floor(x * 2), Math.floor(y * 3)) +
                ((0.18 * Math.floor(y * 4)) % 1)
            )
          )
        : mix([140, 130, 61], [234, 186, 80], sat(0.64 + a + d * 0.4))
      if (Math.abs(hill - 3.86) < 0.1 && (i + j) % 6 < 5)
        color = [255, 229, 122]
    }
    const grade =
      elevation(x + 0.12, y - 0.12) - elevation(x - 0.12, y + 0.12)
    const canopyShadow = sat(
      (abs(dx) - 10) / 8 + Math.max(0, (y - 72) / 15)
    )
    const beam = sat(
      (sin((x + y * 0.45) * 0.82) + sin(x * 0.42 + y * 0.25) + 0.1) *
        0.55
    )
    const shade = sat(
      0.16 - canopy * 0.46 + 0.46 * canopyShadow + 0.72 * grade
    )
    color = mix(color, [20, 40, 63], shade)
    color = mix(
      color,
      [248, 198, 111],
      beam * (1 - canopyShadow) * 0.11
    )
    const highlight = (sprig > 0.958 && lane < 0.2) || sprig > 0.98
    const grain = highlight ? rand() * 64 - 2 : d * 18 + sprig * 10 - 5
    if (lane < 0.2 && rand() > 0.996)
      color = rand() > 0.5 ? [241, 163, 58] : [228, 217, 155]
    const ix = j * stride + i * 3 + 1
    for (let k = 0; k < 3; k++)
      pixels[ix + k] = Math.max(0, Math.min(255, color[k] + grain))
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
  new URL('../web/assets/valley.png', import.meta.url),
  out
)
