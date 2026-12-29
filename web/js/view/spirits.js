// Tiny hand-laid silhouettes. The same colours mark each power and
// its place on the map. A dim circle is still replenishing.
import { FRIENDS, FORD, IDS } from '../../data/crossing.js'
import { dist } from '../rules/battle.js'

const masks = {
  river: [
    '.........c.....',
    '....cc..ch..c..',
    '..chhhc.ch.cc..',
    '..hhwhhhwwhc...',
    '.hcchhhwwwhc...',
    '..cbchhhkwhc...',
    '...bchhhhhhcc..',
    '....bcchcchc...',
    '....bbcccb.....',
    '..c..bcchb..cc.',
    '.chc.bcchbcchc.',
    '.chhchhcbbchc..',
    '..cchhcccchc...',
    '....ccchcc.....',
  ],
  stone: [
    '.....c..h......',
    '...bchchhc.c...',
    '..bchhhwwhhb...',
    '..bccccchhhbb..',
    '.bcchhccchcccb.',
    'bcchhccbcccchcb',
    'bchhcbbhbbchhcb',
    'bbccbkwwbkccbbb',
    '.bbcbchhhcbccb.',
    '..bbbcchcbbbb..',
    '.bcchbbbbbchhb.',
    '.bbbcb...bcbbb.',
    '...bb.....bb...',
  ],
  wind: [
    'c.............c',
    'chc.........chc',
    'chhc...c...chhc',
    '.chhc.hwh.chhc.',
    '..whchwwwhchw..',
    '..chwhkhkhwhc..',
    '...bchhwhhcb...',
    '.....chwhc.....',
    '....c.hhh.c....',
    '.....chhhc.....',
    '....chc.chc....',
    '...chc...chc...',
    '..cc.......cc..',
  ],
}
const creature = {}
function sprite(id) {
  if (creature[id]) return creature[id]
  const canvas = document.createElement('canvas')
  canvas.width = 17
  canvas.height = 16
  const g = canvas.getContext('2d')
  const colors = {
    b: '#214157',
    k: '#0b151f',
    c: { river: '#267fa1', stone: '#aa5c2c', wind: '#45975e' }[id],
    h: FRIENDS[id].color,
    w: '#ffffd5',
  }
  for (const pass of [0, 1]) {
    masks[id].forEach((row, y) =>
      [...row].forEach((k, x) => {
        if (k === '.') return
        g.fillStyle = pass ? colors[k] : '#182335'
        g.fillRect(x + pass, y + pass, 3 - 2 * pass, 3 - 2 * pass)
      })
    )
  }
  creature[id] = canvas
  return canvas
}
function halo(g, x, y, r, color) {
  const light = g.createRadialGradient(x, y, 0, x, y, r)
  light.addColorStop(0, color + 'bf')
  light.addColorStop(0.44, color + '55')
  light.addColorStop(1, color + '00')
  g.fillStyle = light
  g.fillRect(x - r, y - r, 2 * r, 2 * r)
}
export function magic(g, v, s, c, t, ring, label) {
  g.save()
  g.imageSmoothingEnabled = false
  const aspect = v.py / v.px
  for (const id of IDS) {
    const f = FRIENDS[id],
      p = v.project(f),
      l = s.loans[id]
    const met = s.book.met.includes(id),
      chosen = s.book.slots.includes(id)
    const ready = chosen && l.n < FORD.charges && !l.returnIn
    const here =
      dist(s.hero, f) < 2.7 ||
      s.banners.some((b) => b.hp && dist(b, f) < 3.7)
    const bright = !met || ready || s.scouting
    const color = f.color
    const radius = FORD.callRadius * v.px
    g.globalAlpha = bright ? 1 : 0.58
    const pulse = Math.sin(t * 3 + f.x)
    if (bright && !here) halo(g, p.x, p.y - 10, radius * 1.65, color)
    ring(g, p, radius, '#101f2eaa', 3, aspect)
    ring(g, p, radius, color, 1.5, aspect)
    for (let n = 0; n < 12; n++) {
      const a = (n * Math.PI) / 6 + t * 0.44
      const x = p.x + Math.cos(a) * radius,
        y = p.y + Math.sin(a) * radius * aspect
      g.fillStyle = n % 3 === 0 ? '#fffde8' : color
      g.fillRect(x - 1.5, y - 1.5, 3, 3)
      if (bright && n % 2 === 0)
        g.fillRect(x, y - ((t * 19 + n * 7) % 31), 2, 3)
    }
    const size = here ? 20 : bright ? 38 : 24
    const x = p.x + (here ? radius * 0.82 : 0)
    const y = p.y + (here ? radius * 0.63 : 0) - size * 0.71 + pulse * 3
    if (!here || s.scouting || ready) {
      g.drawImage(
        sprite(id),
        Math.round(x - size / 2),
        Math.round(y - size / 2),
        size,
        size
      )
    }
    if (!here && s.scouting && !c.selected) {
      const text = met ? f.name : f.element
      label(g, { x: p.x, y: p.y - 54 }, text, color, 14)
    } else if (!here && ready && !s.scouting) {
      label(
        g,
        { x: p.x, y: p.y + radius * aspect + 6 },
        'Refill',
        color,
        13
      )
    }
  }
  g.restore()
}
export function valleyLight(g, v, t) {
  g.save()
  // Dust catches low beams from the upper left.
  const h = v.h,
    w = v.w
  for (let i = 0; i < 3; i++) {
    const x = w * (0.02 + i * 0.36 + Math.sin(0.24 * t + i) * 0.013)
    const r = 90 + i * 40
    const beam = g.createLinearGradient(x, 0, x + r, -0.45 * r)
    beam.addColorStop(0, '#ffdd9500')
    beam.addColorStop(0.35, '#ffe5a01b')
    beam.addColorStop(0.6, '#ffd37e0b')
    beam.addColorStop(1, '#ffdd9500')
    g.fillStyle = beam
    g.fillRect(0, 0, w, h)
  }
  for (let i = 0; i < 61; i++) {
    const x = (i * 77.31 + t * 5 + 6 * Math.cos(t + i * 0.47)) % w
    const y = ((i * 0.617 + t * 0.012) % 1) * h
    g.globalAlpha = 0.24 + 0.57 * Math.abs(Math.sin(t * 1.6 + i))
    g.fillStyle = i % 5 === 2 ? '#ffb145' : '#fff7ad'
    g.fillRect(x, y, i % 5 === 2 ? 4 : 1.6, 2)
  }
  g.restore()
}
