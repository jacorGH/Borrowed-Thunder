// All pixel inks are authored here. Sprites stay sharp at phone scale.
export const ink = '#211d33'
export function random(seed) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
export function sprite(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')
  const r = Math.round
  function box(x, y, a, b, k) {
    g.fillStyle = k
    g.fillRect(r(x), r(y), r(a), r(b))
  }
  function line(x, y, u, v, k, t = 1) {
    const n = Math.max(
      1,
      Math.ceil(Math.max(Math.abs(u - x), Math.abs(v - y)))
    )
    for (let i = 0; i <= n; i++)
      box(x + ((u - x) * i) / n, y + ((v - y) * i) / n, t, t, k)
  }
  function oval(x, y, a, b, k) {
    for (let i = -b; i <= b; i++) {
      const z = r(a * Math.sqrt(Math.max(0, 1 - (i * i) / (b * b))))
      box(x - z, y + i, 2 * z + 1, 1, k)
    }
  }
  draw(box, line, oval, g)
  return c
}
const coats = {
  hero: ['#77273a', '#bc3834', '#f96135', '#ffbb54'],
  archer: ['#134651', '#1e7272', '#3ec699', '#c8ec8e'],
  shield: ['#323164', '#3856a1', '#769bdd', '#c7eaff'],
  miller: ['#593435', '#a46032', '#e9a55d', '#fff2bf'],
}
export function person(role, frame = 0, back = false) {
  return sprite(32, 42, (b, l, o) => {
    const [shadow, mid, lit, hi] = coats[role]
    const leg = [0, 2, 0, -2][frame],
      y = leg ? 0 : 1
    for (const sign of [-1, 1]) {
      const x = sign < 0 ? 10 : 17,
        foot = x + sign * leg
      l(x, 30, foot, 36, ink, 5)
      b(foot, 38, 6, 3, ink)
      l(x + 1, 30, foot + 1, 36, '#6d5351', 2)
      b(foot + 1, 36, 3, 2, '#ab6b42')
    }
    // Boots, coat, satchel, scarf and sunlit seams
    o(15, 26 + y, 9, 8, ink)
    b(8, 22 + y, 16, 10, ink)
    b(9, 22 + y, 14, 10, shadow)
    b(10, 23 + y, 10, 8, mid)
    b(10, 28 + y, 11, 2, '#4c2c2d')
    b(14, 28 + y, 3, 2, '#ffcf67')
    if (back) {
      b(10, 23 + y, 11, 8, ink)
      b(11, 24 + y, 9, 6, '#975430')
      b(12, 24 + y, 7, 3, '#d99845')
      b(15, 25 + y, 2, 3, '#ffe59b')
    }
    l(9, 23 + y, 6, 27 + y, ink, 4)
    l(22, 22 + y, 24, 26 + y, ink, 4)
    b(7, 27 + y, 3, 3, '#edb476')
    b(24, 27 + y, 3, 2, '#f2bb78')
    l(7, 23 + y, 2, 26 + y + leg, shadow, 3)
    l(7, 23 + y, 2, 26 + y + leg, lit)
    // Hood silhouette
    o(15, 14 + y, 10, 10, ink)
    b(8, 7 + y, 15, 14, ink)
    b(11, 3 + y, 9, 4, ink)
    b(9, 5 + y, 13, 3, ink)
    o(15, 14 + y, 9, 9, shadow)
    o(14, 12 + y, 8, 7, mid)
    b(10, 6 + y, 11, 5, mid)
    b(12, 4 + y, 7, 4, mid)
    b(12, 4 + y, 6, 1, hi)
    b(10, 6 + y, 4, 2, lit)
    b(8, 8 + y, 3, 3, lit)
    b(7, 11 + y, 2, 5, lit)
    b(10, 21 + y, 12, 2, lit)
    b(11, 22 + y, 7, 1, hi)
    if (!back) {
      b(10, 12 + y, 14, 8, ink)
      b(13, 10 + y, 8, 3, ink)
      b(12, 14 + y, 11, 5, '#ad5d3b')
      b(13, 15 + y, 10, 4, '#f7bd79')
      b(15, 19 + y, 6, 1, '#fedb96')
      b(12, 13 + y, 4, 3, '#66332e')
      b(16, 12 + y, 2, 2, '#8b4c32')
      for (const x of [16, 21]) {
        b(x, 15 + y, 2, 3, ink)
        b(x, 15 + y, 1, 1, '#fff8cc')
      }
      b(11, 16 + y, 2, 5, '#753831')
    } else {
      l(13, 9 + y, 9, 17 + y, shadow, 2)
      l(15, 10 + y, 18, 19 + y, shadow)
    }
    if (role === 'hero') {
      l(22, 36, 29, 10, ink, 3)
      l(23, 36, 30, 10, '#f0be62')
      l(25, 9, 29, 10, ink, 3)
      l(24, 10, 23, 14, ink, 3)
      l(25, 10, 29, 10, '#ffe895')
      l(25, 11, 24, 14, '#ffd67b')
      b(26, 18, 4, 3, '#27576b')
      b(27, 18, 2, 2, '#abfff9')
      b(24, 26 + y, 3, 3, '#f6c17d')
    } else if (role === 'archer') {
      l(26, 13, 30, 23, ink, 2)
      l(30, 23, 25, 36, ink, 2)
      l(26, 13, 25, 36, '#f1cd94')
    } else if (role === 'shield') {
      b(18, 22, 13, 11, ink)
      o(24, 31, 6, 5, ink)
      o(24, 29, 5, 6, '#b89663')
      b(19, 23, 11, 7, '#f7d194')
      o(24, 29, 4, 5, mid)
      b(23, 26, 3, 7, hi)
    } else {
      b(9, 26, 13, 6, '#ffedb5')
      b(11, 21, 9, 4, '#e8c787')
    }
  })
}
export function animal(goat, frame) {
  return sprite(45, 36, (b, l, o) => {
    const coat = goat ? '#e6d1af' : '#97624b',
      light = goat ? '#fff6c8' : '#d6995c'
    for (const x of [10, 16, 24, 29]) {
      const off = [0, 2, 0, -2][frame] * (x === 10 || x === 29 ? 1 : -1)
      l(x, 24, x + off, 32, ink, 3)
      l(x + 1, 25, x + off + 1, 30, coat)
    }
    l(9, 18, 3, 26, ink, 3)
    o(19, 22, 14, 8, ink)
    o(19, 21, 13, 7, coat)
    b(11, 16, 16, 4, light)
    if (!goat) {
      b(10, 11, 18, 13, ink)
      b(11, 11, 15, 11, '#b24433')
      b(12, 13, 13, 7, '#e68745')
      b(17, 11, 3, 12, '#793735')
      b(18, 15, 2, 3, '#ffdd76')
      b(11, 9, 16, 4, ink)
      b(12, 10, 14, 2, '#8ac3b3')
    }
    l(29, 20, 32, 11, ink, 7)
    for (const [x, u] of [
      [29, 26],
      [35, 36],
    ]) {
      l(x, 11, u, 2, ink, 4)
      l(x + 1, 10, u + 1, 3, goat ? '#ffdb8d' : '#a46244', 2)
    }
    o(34, 14, 7, 7, ink)
    o(34, 14, 6, 6, light)
    o(38, 19, 6, 5, ink)
    o(38, 19, 5, 4, goat ? coat : '#f4d398')
    b(34, 12, 3, 4, ink)
    b(34, 12, 1, 1, '#fff')
    b(40, 18, 2, 2, ink)
    b(28, 8, 5, 5, ink)
    b(31, 8, 7, 2, ink)
    if (!goat) {
      l(37, 11, 33, 21, '#b13532', 2)
      b(34, 16, 2, 2, '#ffe097')
    }
  })
}
export function enemy(kind, f) {
  return sprite(38, 44, (b, l, o) => {
    const boss = kind === 'reader',
      dy = f % 2
    for (const x of [11, 21]) {
      const leg = [0, 2, 0, -2][f] * (x === 11 ? 1 : -1)
      l(x, 29, x + leg, 38, ink, 5)
      l(x + 1, 29, x + leg + 1, 37, '#71869b', 2)
    }
    if (boss) {
      for (let i = 0; i < 15; i++)
        b(12 - i * 0.56, 22 + i, 14 + i, 2, ink)
      for (let i = 0; i < 3; i++) {
        l(9, 13, 3 + i * 2, 3, ink, 2)
        l(28, 13, 33 - i * 2, 3, ink, 2)
      }
    }
    o(18, 25 + dy, 11, 10, ink)
    b(13, 20 + dy, 12, 12, '#8194a6')
    for (let k = 0; k < 3; k++)
      l(13, 22 + dy + k * 3, 20, 25 + dy + k * 3, '#edecd3', 2)
    b(18, 22 + dy, 2, 10, ink)
    o(18, 14 + dy, 10, 10, ink)
    b(9, 8 + dy, 19, 13, ink)
    o(18, 13 + dy, 9, 9, '#d6e0d9')
    o(16, 12 + dy, 7, 7, '#ffffe0')
    b(13, 15 + dy, 13, 6, ink)
    b(17, 11 + dy, 6, 9, ink)
    b(19, 13 + dy, 2, 5, '#f65553')
    b(18, 15 + dy, 4, 1, '#fff3d2')
    if (kind === 'slinger') {
      o(30, 22, 6, 6, ink)
      o(30, 21, 5, 4, '#968388')
    } else if (boss) {
      b(12, 24, 22, 11, ink)
      b(13, 25, 20, 8, '#bf3046')
      b(22, 24, 2, 10, '#ffdd89')
      b(13, 25, 8, 2, '#f6cd9b')
    } else {
      l(31, 9, 26, 35, ink, 3)
      l(32, 10, 27, 34, '#e6ddd0')
      b(28, 10, 8, 8, ink)
      b(29, 11, 6, 5, '#d1e7e3')
    }
  })
}
export function spirit(id) {
  return sprite(45, 40, (b, l, o) => {
    const water = id === 'river'
    const [dark, base, mid, lit, glow] = water
      ? ['#10324e', '#136589', '#18bcc1', '#7dfff1', '#edffea']
      : ['#392d36', '#755343', '#c08046', '#ffcc62', '#fff0aa']
    for (let j = 0; j < 4; j++) {
      const x = [13, 31, 21, 22][j],
        y = [27, 26, 15, 25][j]
      o(x, y, 11, 10, dark)
      o(x, y - 1, 10, 8, base)
      o(x - 1, y - 3, 9, 5, mid)
      b(x - 6, y - 8, 9, 2, lit)
    }
    for (const s of [-1, 1]) {
      l(19 + s * 8, 13, 19 + s * 14, 6, dark, 5)
      l(20 + s * 8, 13, 20 + s * 14, 6, lit, 3)
    }
    b(12, 16, 21, 12, dark)
    b(16, 13, 13, 17, dark)
    for (const x of [16, 26]) {
      b(x, 19, 4, 6, base)
      b(x, 20, 4, 3, lit)
      b(x + 1, 20, 2, 2, glow)
    }
    b(21, 9, 3, 6, glow)
    b(19, 11, 7, 2, glow)
    b(20, 27, 5, 1, mid)
  })
}
const library = new Map()
export function portrait(role, f = 0, back = false) {
  const key = role + f + back
  if (!library.has(key))
    library.set(
      key,
      coats[role]
        ? person(role, f, back)
        : role === 'river' || role === 'stone'
          ? spirit(role)
          : role === 'mule' || role === 'goat'
            ? animal(role === 'goat', f)
            : enemy(role, f)
    )
  return library.get(key)
}
