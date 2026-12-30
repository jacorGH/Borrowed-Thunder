import { point, sites, high, distance as d } from './land.js'
import { goal, points } from './story.js'
import { portrait } from './pixels.js'

function glow(g, p, r, color) {
  const k = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, r)
  k.addColorStop(0, color)
  k.addColorStop(1, 'transparent')
  g.save()
  g.globalCompositeOperation = 'lighter'
  g.fillStyle = k
  g.fillRect(p.x - r, p.y - r, r * 2, r * 2)
  g.restore()
}
function oval(g, p, r, hue, thick = 0) {
  g.beginPath()
  g.ellipse(p.x, p.y, r, r * 0.68, 0, 0, Math.PI * 2)
  if (thick) {
    g.lineWidth = thick
    g.strokeStyle = hue
    g.stroke()
  } else {
    g.fillStyle = hue
    g.fill()
  }
}
function caption(g, p, text, color = '#ffe49e') {
  g.font = '600 15px Barlow, sans-serif'
  const w = g.measureText(text).width + 17
  g.fillStyle = '#101829ef'
  g.fillRect(p.x - w / 2, p.y - 13, w, 23)
  g.fillStyle = color
  g.textAlign = 'center'
  g.fillText(text, p.x, p.y + 3.5)
}
function river(g, v, s, t) {
  const scale = v.px
  if (v.y + v.h / v.py / 2 < 43 || v.y - v.h / v.py / 2 > 53) return
  for (let i = 0; i < 360; i++) {
    const x = ((i * 7.351 + t * 1.7) % 75) - 10,
      y = 44 + ((i * 2.561) % 6.95)
    const p = v.project({ x, y })
    if (p.x < 0 || p.x > v.w) continue
    g.fillStyle = i % 7 ? '#9dfff342' : '#fbfff699'
    g.fillRect(
      p.x,
      p.y,
      scale * (0.1 + (i % 12) * 0.055),
      1 + Math.sin(i + t * 3)
    )
  }
  for (let i = 0; i < 11; i++) {
    const p = v.project({ x: 28, y: 44 + i * 0.7 })
    if (i === 0 || i === 10) {
      g.fillStyle = '#673e31'
      g.fillRect(
        p.x - scale * 2.6,
        p.y - scale * 0.32,
        5.2 * scale,
        0.74 * scale
      )
      g.fillStyle = '#c48c50'
      g.fillRect(
        p.x - scale * 2.6,
        p.y - scale * 0.32,
        5.2 * scale,
        0.48 * scale
      )
    } else if (s.bridge) {
      const stone = s.bridge === 'stone'
      g.fillStyle = stone ? '#393f46' : '#c3fcef'
      g.fillRect(
        p.x - 2.52 * scale,
        p.y - 0.43 * scale,
        scale * 5,
        0.72 * scale
      )
      g.fillStyle = stone ? (i % 2 ? '#cea163' : '#d2b77c') : '#4f9c93'
      g.fillRect(
        p.x - 2.3 * scale,
        p.y - 0.37 * scale,
        scale * 4.6,
        0.55 * scale
      )
      g.fillStyle = stone ? '#7e6954' : '#90ded5'
      g.fillRect(
        p.x + ((i % 3) - 1.5) * scale,
        p.y - 0.4 * scale,
        2,
        0.54 * scale
      )
    }
  }
}
function paintAura(g, v, s, t) {
  const h = s.hero,
    p = v.project(h)
  if (s.flag) {
    const a = v.project(s.enemies[s.focus] || s.flag)
    oval(g, a, v.px * 1.6, '#6dfff3', 2)
    g.fillStyle = '#113942'
    g.fillRect(a.x - 2, a.y - 36, 4, 36)
    g.fillStyle = '#72efe5'
    g.fillRect(a.x, a.y - 36, 21, 12)
  }
  if (h.goal) {
    const q = v.project(h.goal)
    oval(g, q, 11 + 2 * Math.cos(t * 6), '#ffeca8', 2)
    for (let f = 0.06; f < 1; f += 0.1) {
      g.fillStyle = '#ffe685a8'
      g.fillRect(q.x * f + p.x * (1 - f), q.y * f + p.y * (1 - f), 3, 3)
    }
  }
  for (const a of [...s.enemies, s.echo]) {
    if (!a?.wind || a.hp === 0) continue
    const q = a.aim || a,
      r = q.radius || 3.6,
      u = v.project(q)
    oval(g, u, v.px * r, '#f8274166')
    oval(g, u, v.px * r, '#ffb3a2', 2.6)
    oval(g, u, v.px * r * (1 - a.wind / (q.span || 42)), '#ff513c', 3)
  }
  if (s.pledge && s.enemies.some((e) => e.camp && e.hp)) {
    const q = v.project({ x: 20, y: 67 })
    oval(g, q, v.px * 3.7, '#ffdf8244')
    if (d(h, { x: 20, y: 67 }) > 3 && s.pledge !== 'river')
      caption(g, q, 'High ground')
  }
  oval(g, p, v.px * 0.98, h.immune ? '#fbffff' : '#ffdc7b', 1.65)
  if (s.crag) oval(g, p, v.px * 1.28, '#ffb13c', 2)
}
function fx(g, v, c) {
  for (const f of c.fx) {
    const p = v.project(f),
      u = Math.min(1, f.age / f.life),
      a = v.px
    g.save()
    g.globalAlpha = Math.min(1, (1 - u) * 1.6)
    if (f.type === 'swing') {
      const z = -f.angle + (u - 0.5) * 2.6
      g.beginPath()
      g.ellipse(
        p.x,
        p.y - a,
        a * (f.strong ? 3 : 2.12),
        1.56 * a,
        0,
        z - 1,
        z + 0.9
      )
      g.lineWidth = f.strong ? 8 : 4
      g.strokeStyle = f.strong ? '#ffe070' : '#fff7d9'
      g.stroke()
    } else if (f.type === 'shoot') {
      const to = v.project({ x: f.toX, y: f.toY })
      g.fillStyle = '#fffac9'
      g.fillRect(
        p.x + (to.x - p.x) * u,
        p.y + (to.y - p.y) * u - 20 - Math.sin(Math.PI * u) * 25,
        6,
        4
      )
    } else if (f.reach) {
      const tone = f.hostile
        ? '#ff7e60'
        : f.type === 'stone'
          ? '#ffcf6f'
          : '#a0fffb'
      const size = a * f.reach * (0.18 + 0.82 * Math.sqrt(u))
      oval(g, p, size, tone + '44')
      oval(g, p, size, tone, 3)
      for (let i = 0; i < 29; i++) {
        const x = p.x + Math.cos(i * 9) * size,
          y = p.y + Math.sin(i * 9) * size * 0.7
        g.fillStyle = tone
        g.globalAlpha = 0.6 * (1 - u)
        g.fillRect(x, y, 4 + a * 0.26, -(1 - u) * (5 + (i % 5) * 6))
      }
    } else if (
      [
        'hit',
        'crash',
        'ouch',
        'bond',
        'sweep',
        'flank',
        'bell',
      ].includes(f.type)
    ) {
      for (let j = 0; j < 13; j++) {
        const x = p.x + Math.sin(4 * j) * a * u * 2,
          y = p.y - a * (1 + u * (1.25 + Math.cos(4 * j)))
        g.fillStyle =
          f.type === 'ouch' ? '#f65a56' : j % 2 ? '#fff8d3' : '#ffc04d'
        g.fillRect(x, y, (j % 3) + 2, 4)
      }
    }
    g.restore()
  }
}
export function drawRoad(g, v, art, s, c, t) {
  const a = v.px,
    h = s.hero,
    feet = v.project(h)
  g.save()
  g.imageSmoothingEnabled = false
  river(g, v, s, t)
  const layers = []
  const prop = (kind, x, y, size, unit = null) =>
    layers.push({ kind, x, y, size, unit })
  for (const obj of art.props) {
    if (
      Math.abs(obj.y - v.y) > (v.h / v.py) * 0.5 + 13 ||
      Math.abs(obj.x - v.x) > (v.w / v.px) * 0.5 + obj.size * 0.57
    )
      continue
    const p = v.project(obj)
    if (obj.kind === 'chest' && !s.opened) {
      oval(g, p, 3.4 * a, '#1c3841')
      oval(g, p, 3.18 * a, s.plug ? '#228a99' : '#246f7c')
      for (let i = 0; i < 8; i++) {
        g.fillStyle = '#88f5e8a9'
        g.fillRect(
          p.x + Math.cos(i * 9 + t) * a * 1.75,
          p.y + Math.sin(i * 8 + t * 0.25) * a * 1.3,
          8 + i,
          2
        )
      }
      if (s.plug) prop('rock', 7, 39, 3)
      continue
    }
    if (obj.kind.startsWith('grass')) {
      g.drawImage(
        art.kit[obj.kind],
        p.x - a * obj.size * 0.5,
        p.y - a * obj.size * 0.67,
        a * obj.size,
        a * obj.size * 0.72
      )
      continue
    }
    if (obj.kind === 'lamp')
      glow(g, { x: p.x, y: p.y - a * 2 }, a * 3, '#f78f3344')
    if (obj.kind.startsWith('tree')) {
      const q = obj.size * a
      oval(
        g,
        { x: p.x + q * 0.19, y: p.y + q * 0.03 },
        q * 0.55,
        '#071b313d'
      )
    }
    layers.push(obj)
  }
  // Light shafts near the woodland verge.
  g.save()
  g.globalCompositeOperation = 'lighter'
  for (let j = 0; j < 6; j++) {
    const x =
      ((j * 117 +
        v.y * 3 -
        v.x * 6 +
        7 * Math.sin(j + t * 0.3) +
        1200) %
        1100) -
      300
    const q = g.createLinearGradient(x, 0, x + 74, 31)
    q.addColorStop(0, '#fff09800')
    q.addColorStop(0.53, '#f2b54d0b')
    q.addColorStop(1, '#fff09800')
    g.fillStyle = q
    g.fillRect(0, 0, v.w, v.h)
  }
  g.restore()
  paintAura(g, v, s, t)
  for (const [kind, x, y] of [
    ['stone', 12, 30],
    ['river', 44, 30],
  ]) {
    const p = v.project({ x, y })
    const k = kind === 'stone' ? '#ffc453' : '#74fff5'
    glow(g, p, 3.8 * a, k + '86')
    oval(g, p, a * 2.25, k, 1.7)
    prop(kind, x, y, 3.95)
  }
  prop('miller', 28, 56, 2.2)
  const fire = v.project({ x: 24, y: 56 })
  glow(g, fire, 2.7 * a, '#ff853463')
  oval(g, fire, a * 0.86, '#422f29')
  for (let i = 0; i < 7; i++) {
    const high = a * (0.3 + 0.8 * Math.abs(Math.sin(t * 6 + i * 9)))
    g.fillStyle = i > 3 ? '#ffdf64' : '#ed6722'
    g.fillRect(
      fire.x + a * Math.cos(i * 13.4) * 0.53,
      fire.y - high,
      a * 0.36,
      high
    )
  }
  for (let i = 0; i < 2; i++) {
    const f = s.bell ? 1 - s.goats / 55 : 0
    prop(
      'goat',
      12 + 3 * (i ? 1 : -1) - f * (i ? 6 : 4),
      30.7 - f * 8.4,
      1.96
    )
  }
  for (const u of [s.mule, ...s.team, ...s.enemies, h]) {
    if (!u.hp) continue
    const size =
      u === h
        ? 2.72
        : u.kind === 'mule'
          ? 2.9
          : u.kind === 'reader'
            ? 3.3
            : 2.08
    prop(u.kind, u.x, u.y, size, u)
  }
  for (const obj of layers.sort((a, b) => b.y - a.y)) {
    const { kind, size, unit: u } = obj
    const p = v.project(obj),
      flip = u?.face === -1
    const walk = u?.walk || (kind === 'goat' && s.goats)
    const img =
      art.kit[kind] ||
      portrait(kind, walk ? Math.floor(t * 9) % 4 : 0, u?.north)
    const w = Math.round(size * a),
      hh = Math.round((w * img.height) / img.width)
    if (p.y - hh > v.h || p.y < 0 || p.x + w < 0 || p.x - w > v.w)
      continue
    const dy =
      (walk
        ? Math.sin(t * 28) * 1.65
        : Math.sin(t * 4 + obj.x) * 0.68) +
      (kind === 'river' ? 4 + Math.sin(t * 4) * 4 : 0)
    const fade =
      !u &&
      obj.y < h.y &&
      Math.abs(p.x - feet.x) < w * 0.52 + 16 &&
      p.y - hh < feet.y + 5
    g.save()
    if (fade) g.globalAlpha = 0.11
    oval(g, p, w * 0.42, '#11162d6e')
    if (u === h) glow(g, { x: p.x, y: p.y - 16 }, a * 2.1, '#ffd16b99')
    g.translate(Math.round(p.x), Math.round(p.y - hh / 2 + dy))
    if (flip) g.scale(-1, 1)
    if (u?.roll) g.rotate(((6 - u.roll) * Math.PI) / 3)
    else if (u?.wind) g.rotate(-0.2)
    if (u?.flash) g.globalAlpha = 0.52
    if (
      u &&
      u !== h &&
      u !== s.mule &&
      u.hp &&
      u.y < h.y &&
      Math.abs(u.x - h.x) < 1.6 &&
      h.y - u.y < 2.75
    )
      g.globalAlpha = 0.45
    g.drawImage(img, -Math.round(w / 2), -Math.round(hh / 2), w, hh)
    g.restore()
    if (kind === 'lamp')
      glow(g, { x: p.x, y: p.y - hh * 0.7 }, a * 1.74, '#ffb83ea6')
    if (kind === 'mule' && !s.free) {
      g.strokeStyle = '#762437'
      g.lineWidth = 4
      for (const j of [-1, 1]) {
        g.beginPath()
        g.moveTo(p.x - 18, p.y - 21 + 7 * j)
        g.lineTo(p.x + 3, p.y - 21 - 7 * j)
        g.stroke()
      }
    }
    if (u && u !== h && u !== s.mule) {
      g.fillStyle = '#182337'
      g.fillRect(p.x - 16, p.y - hh - 6, 32, 5)
      g.fillStyle =
        u.i == null ? '#9dfdec' : u.stun ? '#ffca42' : '#ff614a'
      g.fillRect(p.x - 15, p.y - hh - 5, (30 * u.hp) / u.max, 3)
      if (u.i == null && high(u))
        caption(g, { x: p.x, y: p.y - hh - 21 }, '↑')
      if (u.kind === 'reader' && u.hp === 1)
        caption(g, { x: p.x, y: p.y - hh - 21 }, 'Strike')
      if (u.stun) oval(g, p, w * 0.58, '#ffe695', 3)
    }
  }
  fx(g, v, c)
  if (!s.bell && !s.stone && !s.river && !s.bridge) {
    const sign = v.project({ x: 26, y: 18 })
    if (s.free && d(h, { x: 26, y: 18 }) < 6 && !s.enemies[0].hp)
      caption(
        g,
        { x: sign.x, y: sign.y - 54 },
        '‹  Hill      Spring  ›'
      )
  }
  const [_, target] = goal(s)
  for (const id of points(s)) {
    const o = point(id),
      p = v.project(o)
    const close = d(o, h) < 6.25
    if (id === 'gate' && s.enemies.some((e) => e.camp && e.hp)) continue
    if (id === 'ford' && s.bridge && d(h, o) > 3.4) continue
    if (id === 'camp' && s.pledge && d(h, o) > 3.8) continue
    const cyan = id === 'river' || id === 'camp'
    const mark = cyan ? '#7effeb' : '#ffdb77'
    const off = ['bucket', 'bell', 'stone', 'river', 'camp'].includes(
      id
    )
      ? 3.9
      : 2.5
    p.y -= a * off + Math.sin(t * 3) * 2
    if (id === 'ford' && d(h, o) < 2.4) p.x += a * 2.8
    if ((close || id === target) && p.x > 32 && p.x < v.w - 32)
      caption(
        g,
        { x: p.x, y: p.y - 20 },
        id === 'ford' && s.bridge ? 'Refill' : sites[id][2],
        mark
      )
    g.save()
    g.translate(p.x, p.y)
    g.rotate(Math.PI / 4)
    g.fillStyle = '#111a28'
    g.fillRect(-7, -7, 14, 14)
    g.strokeStyle = mark
    g.lineWidth = 1.4
    g.strokeRect(-7, -7, 14, 14)
    g.fillStyle = mark
    g.fillRect(-3, -3, 6, 6)
    g.restore()
  }
  if (s.echo) {
    const u = v.project(s.echo)
    oval(g, u, 3.6 * a, '#fff5bd', 2)
    oval(g, u, 3.6 * a * (1 - s.echo.wind / 42), '#ff4a31', 3)
  }
  if (c.slow) {
    const ridge = v.project({ x: 20, y: 67 })
    oval(g, ridge, 4 * a, '#fff1af', 2)
  }
  const shade = g.createRadialGradient(
    v.w / 2,
    v.h * 0.48,
    Math.min(v.w, v.h) * 0.35,
    v.w / 2,
    v.h * 0.5,
    Math.hypot(v.w, v.h) * 0.54
  )
  shade.addColorStop(0, '#081c3000')
  shade.addColorStop(1, '#041527bf')
  g.fillStyle = shade
  g.fillRect(0, 0, v.w, v.h)
  for (let i = 0; i < 42; i++) {
    const x = (i * 117 + t * 8 + 15 * Math.sin(i + t) + v.w) % v.w,
      y = (i * 198 + t * 17) % v.h
    g.fillStyle = i % 3 ? '#efe19c99' : '#ffab42bf'
    g.fillRect(x, y, 2 + (i % 4), 2)
  }
  g.restore()
}
