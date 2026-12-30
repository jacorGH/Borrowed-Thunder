import { ink, random, sprite } from './pixels.js'
import { pathDist } from './land.js'
const palettes = [
  ['#213938', '#24514a', '#33705a', '#52945c', '#93b751', '#d9ce5b'],
  ['#492938', '#8a3b32', '#b9582a', '#d98229', '#fca936', '#ffda58'],
  ['#21323b', '#19454a', '#22605a', '#31806c', '#54a275', '#abc35e'],
  ['#4d2b37', '#772e36', '#af4132', '#db542e', '#f1843e', '#ffc261'],
]
function tree(seed, pine) {
  const r = random(seed * 91 + 3),
    p = palettes[seed % 4]
  return sprite(96, 120, (b, l, o) => {
    b(42, 52, 13, 64, '#322332')
    b(44, 53, 6, 62, '#613638')
    b(44, 61, 2, 50, '#a05b39')
    for (const t of [-1, 1]) {
      l(46, 105, 46 + 16 * t, 115, ink, 4)
      l(46, 103, 46 + 15 * t, 115, '#714033', 3)
      l(46, 80, 46 + 23 * t, 56, '#372439', 6)
      l(46, 80, 46 + 23 * t, 56, '#915339', 2)
    }
    if (pine) {
      for (let k = 0; k < 6; k++) {
        const width = 36 - 5 * k,
          base = 94 - 12 * k
        for (let i = 0; i < width; i++) {
          const span = Math.floor((i + 2) * 0.99),
            v = base - width + i
          b(48 - span, v, 2 * span, 6, p[0])
          b(48 - span + 1, v, 2 * span - 1, 2, p[2])
          for (let q = 0; q < 7; q++) {
            const x = r() * span * 2 - span
            b(
              48 + x,
              v,
              2 + r() * 3,
              1 + r() * 3,
              p[x > 0 ? 1 : 3 + Math.floor(r() * 2)]
            )
          }
        }
      }
    } else {
      // Layered, broken canopies with warm northwest light.
      for (let layer = 0; layer < 3; layer++)
        for (let k = 0; k < 10; k++) {
          const dx = ((k % 5) - 2) * (13 - 2 * layer) + r() * 7 - 4
          const x = 47 + dx,
            y =
              68 +
              Math.abs(dx) * 0.21 -
              23 * layer -
              11 * (k >= 5) +
              r() * 7
          const a = 11 + Math.floor(r() * 7)
          for (let q = 0; q < 4; q++) {
            o(
              x,
              y - q * 3,
              a - q,
              Math.max(2, a - q * 3),
              p[Math.min(4, Math.max(0, q - 1 + layer))]
            )
          }
          for (let q = 0; q < 57; q++) {
            const tx = r() * 2 - 1,
              ty = (r() * 2 - 1) * Math.sqrt(1 - tx * tx)
            const c = Math.max(
              0,
              Math.min(
                5,
                Math.floor(
                  1.25 + layer - ty * 1.7 - tx * 0.65 + r() * 0.9
                )
              )
            )
            b(x + tx * a, y + ty * a, 2 + r() * 3, 1 + r() * 3, p[c])
          }
        }
    }
  })
}
export function house() {
  return sprite(136, 126, (b, l, o) => {
    b(15, 49, 107, 73, ink)
    b(19, 58, 98, 61, '#6d3a34')
    for (let i = 0; i < 9; i++)
      b(20, 65 + i * 6, 97, 5, i % 3 ? '#955036' : '#aa5c38')
    for (let i = 0; i < 5; i++) b(16 + i * 25, 55, 6, 66, '#492f32')
    b(88, 5, 18, 35, ink)
    b(90, 7, 13, 30, '#955846')
    b(87, 5, 20, 4, '#dba46b')
    for (let i = 0; i < 9; i++) {
      const w = 37 + 3 * i
      b(68 - w, 17 + 6 * i, 2 * w, 12, ink)
      b(70 - w, 18 + 6 * i, 2 * w - 5, 7, '#803733')
      for (let k = 0; k < 2 * w - 10; k += 8) {
        b(
          71 - w + k,
          18 + 6 * i,
          7,
          6,
          (k / 8 + i) % 3 ? '#b9452e' : '#d25a31'
        )
        b(71 - w + k, 18 + 6 * i, 6, 1, '#f79546')
      }
    }
    b(6, 70, 124, 5, '#4d2933')
    b(5, 68, 126, 3, '#f29742')
    for (let i = 0; i < 27; i++) {
      b(65 - i, 32 + i, 2 * i + 5, 4, ink)
      if (i > 4) b(69 - i, 32 + i, 2 * i - 3, 4, '#e8b263')
    }
    o(67, 54, 10, 10, ink)
    o(67, 54, 7, 7, '#ffcd60')
    b(66, 46, 3, 16, ink)
    b(59, 53, 16, 2, ink)
    for (const x of [23, 93]) {
      b(x, 83, 19, 23, ink)
      b(x + 2, 85, 15, 17, '#ff9c37')
      b(x + 3, 89, 13, 11, '#ffdd73')
      b(x + 8, 83, 2, 22, '#7c3924')
      b(x, 92, 18, 2, '#7c3924')
      b(x - 1, 104, 21, 2, '#da8653')
    }
    b(49, 78, 37, 44, ink)
    for (let j = 0; j < 6; j++)
      b(52 + j * 5, 82, 4, 37, j % 2 ? '#83422e' : '#9c5431')
    for (const y of [87, 107]) b(51, y, 33, 4, '#382733')
    b(51, 97, 33, 5, '#d49854')
    b(62, 94, 10, 12, ink)
    b(64, 95, 6, 8, '#f1b949')
    b(65, 96, 3, 4, ink)
  })
}
export function scenery() {
  const kit = { house: house() }
  const props = []
  const add = (kind, x, y, size) => props.push({ kind, x, y, size })
  const r = random(373)
  for (let j = 0; j < 12; j++)
    kit['tree' + j] = tree(j, j === 4 || j === 6 || j === 10)
  kit.rock = sprite(37, 23, (b, l, o) => {
    o(16, 14, 16, 8, '#364047')
    o(16, 12, 15, 7, '#64605a')
    b(7, 6, 17, 9, '#938475')
    b(7, 6, 8, 7, '#b2ac88')
    b(10, 4, 13, 3, '#dec58a')
    b(27, 13, 7, 6, '#776e6a')
    b(12, 5, 5, 2, '#dcd799')
  })
  for (let j = 0; j < 7; j++)
    kit['grass' + j] = sprite(21, 15, (b, l) => {
      for (let i = 0; i < 13; i++) {
        const x = 2 + r() * 16,
          y = 3 + r() * 7
        l(
          x,
          12,
          x + r() * 4 - 2,
          y,
          ['#35513c', '#56742f', '#769331', '#96a840'][i % 4]
        )
        if (i > 9 && j < 4)
          b(x, y, 2, 2, ['#ffe8ac', '#fc9b2c', '#edd450', '#d48584'][j])
      }
    })
  kit.bell = sprite(42, 46, (b, l, o) => {
    for (const x of [6, 30]) {
      b(x, 6, 6, 40, ink)
      b(x + 1, 6, 3, 38, '#b16a3a')
      b(x, 12, 5, 3, '#63373a')
    }
    b(2, 4, 38, 9, ink)
    b(4, 4, 35, 5, '#b46d39')
    b(3, 4, 36, 2, '#efab55')
    b(19, 11, 4, 27, ink)
    o(20, 24, 9, 9, ink)
    o(20, 24, 7, 7, '#f4a527')
    b(13, 24, 15, 7, '#be632a')
    b(11, 29, 20, 5, ink)
    b(11, 30, 19, 2, '#ffce4d')
    b(16, 19, 3, 8, '#fff49a')
  })
  kit.lamp = sprite(20, 44, (b, l, o) => {
    b(8, 11, 5, 32, ink)
    b(9, 10, 2, 31, '#ae633b')
    b(3, 4, 15, 18, ink)
    b(5, 7, 11, 12, '#f08a24')
    b(7, 7, 7, 11, '#ffda56')
    b(9, 9, 3, 8, '#fffee8')
    b(6, 2, 9, 3, '#763839')
    b(2, 6, 17, 2, '#b1572c')
  })
  kit.fence = sprite(48, 24, (b, l) => {
    for (const y of [6, 14]) {
      b(0, y, 48, 6, '#522f31')
      b(0, y, 48, 3, '#bb7040')
      b(1, y, 45, 1, '#dc9655')
    }
    for (const x of [3, 40]) {
      b(x, 2, 5, 22, ink)
      b(x + 1, 2, 3, 19, '#a85a33')
      b(x, 2, 4, 2, '#fcba5a')
    }
  })
  kit.cart = sprite(66, 49, (b, l, o) => {
    b(6, 8, 55, 30, ink)
    for (let j = 0; j < 4; j++) {
      b(9, 11 + j * 6, 49, 5, '#a55432')
      b(9, 11 + j * 6, 49, 1, '#eca15a')
    }
    b(17, 3, 31, 16, ink)
    b(19, 4, 27, 13, '#4d8d85')
    b(23, 4, 16, 12, '#78bc93')
    b(14, 9, 3, 23, '#433039')
    b(49, 9, 3, 24, '#433039')
    for (const x of [14, 50]) {
      o(x, 36, 12, 12, ink)
      o(x, 36, 9, 9, '#ab5e33')
      o(x, 36, 7, 7, '#533136')
      l(x - 8, 35, x + 8, 35, '#f4b357', 2)
      l(x, 27, x, 43, '#c07b45', 2)
    }
  })
  kit.sign = sprite(38, 39, (b, l) => {
    b(16, 3, 6, 36, ink)
    b(18, 4, 3, 33, '#bb6e41')
    for (const y of [5, 16]) {
      b(4, y, 29, 10, ink)
      b(6, y + 1, 25, 7, y === 5 ? '#b16a38' : '#36828b')
      for (let j = -4; j <= 4; j++)
        b(
          y === 5 ? 3 + Math.abs(j) : 29 - Math.abs(j),
          y + 4 + j,
          5,
          1,
          y === 5 ? '#ffcf6a' : '#89ffef'
        )
    }
  })
  kit.chest = sprite(36, 27, (b, l, o) => {
    o(18, 10, 15, 9, ink)
    b(2, 9, 32, 17, ink)
    b(4, 7, 28, 15, '#9c4d32')
    b(4, 8, 28, 3, '#de9140')
    for (const x of [7, 26]) b(x, 5, 3, 18, '#ffc05c')
    b(3, 13, 29, 3, ink)
    b(16, 12, 5, 6, '#ffe087')
  })
  for (let i = 0; i < 4300; i++) {
    const x = r() * 65 - 4,
      y = r() * 98 - 4
    if ((y > 43.8 && y < 51.1) || pathDist(x, y) < 2) continue
    add('grass' + Math.floor(r() * 7), x, y, 0.55 + r() * 1.1)
  }
  for (let y = -11; y < 104; y += 2.2)
    for (let x = -14; x < 73; x += 2.5) {
      const u = x + r() * 2,
        v = y + r() * 2
      if (v > 43 && v < 52) continue
      const border = u < 3 || u > 53 || v < 1 || v > 85
      const path = pathDist(u, v)
      if (
        !border &&
        (path < 4.32 ||
          r() > 0.24 ||
          (v > 61 && Math.abs(u - 28) < 13) ||
          (v > 35 && v < 44 && u < 12))
      )
        continue
      if (!border && r() < 0.22) add('rock', u, v, 1.7 + r() * 1.3)
      else add('tree' + Math.floor(r() * 12), u, v, 4.1 + r() * 4.3)
    }
  for (const x of [23, 33]) {
    for (let j = 0; j < 3; j++)
      add('fence', x + (x < 28 ? -1 : 1) * 3 * j, 10, 3.2)
    add('lamp', x, 10, 1.55)
  }
  for (const y of [42.8, 52, 78]) {
    for (const x of [24.6, 31.4]) add('lamp', x, y, 1.75)
  }
  for (let j = 0; j < 6; j++) {
    add('fence', 9 + 3 * j, 78, 3.1)
    add('fence', 33 + 3 * j, 78, 3.1)
  }
  for (const x of [4, 7, 10]) add('fence', x, 20, 3.2)
  for (const x of [5, 9]) add('rock', x, 40, 3)
  for (const x of [18, 22]) add('rock', x, 63, 1.8)
  add('sign', 26, 18, 2.1)
  add('house', 28, 81, 12)
  add('cart', 34, 15, 4.3)
  add('cart', 34, 56, 4.3)
  add('lamp', 31, 56, 1.8)
  add('bell', 7, 22, 2.9)
  add('chest', 7, 39, 2.3)
  return { props: props.sort((a, b) => b.y - a.y), kit }
}
