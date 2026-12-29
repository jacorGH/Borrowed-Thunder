import { FORD as R, FRIENDS } from '../../data/crossing.js'

function wall(g, v, p, t) {
  const dx = v.px
  for (let j = -4; j <= 4; j++) {
    const x = Math.round(p.x + j * 0.79 * dx),
      y = Math.round(p.y + Math.cos(j * 7) * 2)
    const height = Math.round(
      (1.2 + Math.abs(Math.sin(j * 3.72)) * 0.9) *
        dx *
        Math.min(1, t * 2)
    )
    g.fillStyle = '#302734'
    g.fillRect(x - dx * 0.44, y - height, dx * 0.93, height + 4)
    g.fillStyle = j % 2 ? '#925737' : '#79503d'
    g.fillRect(x - dx * 0.35, y - height + 3, dx * 0.7, height - 1)
    g.fillStyle = '#f9af4a'
    g.fillRect(x - dx * 0.36, y - height + 1, dx * 0.7, 4)
    g.fillStyle = '#ffdf86'
    g.fillRect(x - dx * 0.22, y - height + 2, dx * 0.59, 1.7)
  }
  g.fillStyle = '#231b26'
  g.fillRect(p.x - 3.5 * dx, p.y + 4, 7 * dx, 5)
  g.fillStyle = '#ffce6c'
  g.fillRect(p.x - 3.5 * dx, p.y + 5, (7 * dx * t) / R.wall, 3)
}
function volley(g, v, a, ring) {
  const p = v.project(a),
    r = R.blast * v.px
  const color = a.reflected ? '#b6ff8d' : '#ff6443'
  const t = a.progress || 0
  g.save()
  ring(g, p, r, '#211e30', 6, v.py / v.px)
  ring(g, p, r, color, 3, v.py / v.px)
  g.fillStyle = color + '38'
  g.fill()
  g.setLineDash([4, 5])
  ring(g, p, r * (1 - t), '#fff9cb', 2, v.py / v.px)
  g.setLineDash([])
  for (let j = 6; j >= 0; j--) {
    const f = Math.max(0, t - j * 0.018)
    const pos = v.project({
      x: a.ox * (1 - f) + a.x * f,
      y: a.oy * (1 - f) + a.y * f,
    })
    const size = 8 - j
    const x = pos.x - size,
      y = pos.y - 2 * size - Math.sin(f * Math.PI) * v.px * 6
    g.fillStyle = j ? color + '8c' : '#2b1a2d'
    g.fillRect(x, y, size * 2, size * 2)
    if (j === 0) {
      g.fillStyle = color
      g.fillRect(x + 2, y + 2, 12, 11)
      g.fillStyle = '#fff9bb'
      g.fillRect(x + 3, y + 3, 6, 5)
    }
  }
  g.restore()
}
function surge(g, v, f) {
  const burst = f.type === 'burst',
    wind = f.type === 'wind'
  const t = f.age / f.life,
    dx = v.px
  const y = wind ? 26 : burst ? 34 : 45
  const length = wind ? 52 : burst ? 44 : 23
  const pos = v.project({
    x: f.x,
    y: y + length * Math.min(1, t * 1.23),
  })
  const half = dx * (burst ? 5 : 3.75)
  const color = wind ? '#bfff91' : '#adfffe'
  g.save()
  g.globalAlpha = 0.77 * Math.min(1, 2 - 2 * t)
  const wash = g.createLinearGradient(0, pos.y, 0, pos.y + dx * 10)
  wash.addColorStop(0, wind ? '#e9ffbeae' : '#b9ffffef')
  wash.addColorStop(0.24, wind ? '#88dc974f' : '#42dafab0')
  wash.addColorStop(1, '#0d85d800')
  g.fillStyle = wash
  g.fillRect(pos.x - half, pos.y, 2 * half, dx * 10)
  for (let i = 0; i < 73; i++) {
    const u = ((i * 7.43) % 1) * 2 - 1
    const x = pos.x + u * half
    const dy = Math.sin(t * 10 + i) * 9 + Math.cos(u * 6) * 4
    g.fillStyle = i % 3 ? color : '#ffffff'
    g.fillRect(
      x,
      pos.y + dy + (i % 4 ? 0 : i * 1.35),
      4,
      i % 4 ? 4 : 12
    )
  }
  g.restore()
}
export function effects(g, v, s, c, ring, label) {
  for (const [i, x] of R.lanes.entries()) {
    const p = v.project({ x, y: 55.9 })
    if (c.spell && c.bank === i) {
      const color = FRIENDS[c.spell].color
      const width = v.px * 8
      g.fillStyle = color + '52'
      g.fillRect(p.x - width / 2, 0, width, v.h)
      g.strokeStyle = color
      g.lineWidth = 2
      g.strokeRect(p.x - width / 2, 0, width, v.h)
    }
    if (s.walls[i]) wall(g, v, p, s.walls[i])
  }
  for (const a of s.hazards) volley(g, v, a, ring)
  for (const f of c.fx) {
    if (['river', 'burst', 'wind'].includes(f.type)) surge(g, v, f)
    if (f.type === 'crash' || f.type === 'bond') {
      const p = v.project(f)
      ring(
        g,
        p,
        6 + v.px * f.age * 5,
        '#fff4b7',
        4 - 3 * f.age,
        v.py / v.px
      )
    }
    if (f.type === 'flank' || f.type === 'brace') {
      const p = v.project(f)
      p.y -= 32 + f.age * 24
      label(
        g,
        p,
        f.type === 'flank' ? 'Flank!' : 'Braced!',
        '#ffdf8d',
        15
      )
    }
  }
}
// The wagon travels east on the escape road during each third.
export function cart(g, v, s) {
  const p = v.project({ x: 25 + 30 * ((s.tick % 600) / 600), y: 20 })
  const u = Math.max(1.5, v.px / 5.7)
  const rect = (x, y, w, h, color) => {
    g.fillStyle = color
    g.fillRect(p.x + (x - 10) * u, p.y + (y - 6) * u, w * u, h * u)
  }
  rect(0, 4, 16, 7, '#291f28')
  rect(2, 0, 12, 9, '#312032')
  rect(1, 2, 14, 7, '#372331')
  rect(3, 1, 10, 6, '#ffe6b1')
  rect(2, 3, 12, 4, '#e3bb83')
  rect(4, 1, 3, 6, '#fff7d7')
  rect(1, 8, 14, 2, '#b66b2c')
  rect(15, 8, 5, 1, '#563742')
  for (const x of [2, 10]) {
    rect(x, 9, 4, 4, '#221e2e')
    rect(x + 1, 10, 2, 2, '#eb962d')
  }
  rect(17, 5, 6, 4, '#43202b')
  rect(21, 3, 3, 4, '#43202b')
  rect(17, 5, 5, 2, '#c78146')
  rect(18, 9, 1, 3, '#271e2a')
  rect(21, 9, 1, 3, '#271e2a')
}
