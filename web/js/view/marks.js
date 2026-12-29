import { FORD, FRIENDS, TYPES, high } from '../../data/crossing.js'
import { flankOrder } from '../rules/crossing.js'
import { magic, valleyLight } from './spirits.js'
import { cart, effects } from './volleys.js'
import { BANNERS, FIELD as F } from '../../data/field.js'
import { clamp, count, spot, wet } from '../rules/battle.js'

const dark = '#0f1928'
const gold = '#ffce76'
function line(g, a, b, color, w = 2) {
  g.strokeStyle = color
  g.lineWidth = w
  g.beginPath()
  g.moveTo(a.x, a.y)
  g.lineTo(b.x, b.y)
  g.stroke()
}
function ring(g, p, r, color, w = 2, factor = 1) {
  g.strokeStyle = color
  g.lineWidth = w
  g.beginPath()
  g.ellipse(p.x, p.y, r, r * factor, 0, 0, Math.PI * 2)
  g.stroke()
}
function label(g, p, t, color, size = 15) {
  g.font = '600 ' + size + 'px Barlow, sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  const w = g.measureText(t).width + 14
  g.fillStyle = dark
  g.fillRect(p.x - w / 2, p.y - 11, w, 22)
  g.fillStyle = color
  g.fillText(t, p.x, p.y)
}
export function flagPos(v, b) {
  const p = v.project(b)
  let y = p.y - 1.68 * v.py - 1.75 * v.px - 10 + Math.sin(b.dip * 8) * 7
  if (v.lift && b.id === 'slings' && high(b) && b.planted)
    y = p.y + v.py + 13
  if (
    v.hero &&
    Math.abs(p.x - v.hero.x) < 32 &&
    y > v.hero.y - 52 &&
    y < v.hero.y + 21
  ) {
    return {
      x:
        p.x +
        (p.x > v.w / 2 ? 1 : -1) *
          (v.lift ? 2.3 * v.px + 10 : -2 * v.px - 14),
      y: p.y - 1.2 * v.py,
    }
  }
  return { x: p.x, y }
}
function markFlag(g, v, b, i, selected) {
  const p = flagPos(v, b)
  const c = BANNERS[i].color
  if (p.y < 4 || p.y > v.h + 40) return
  const x = p.x,
    y = p.y
  g.save()
  g.translate(x, y)
  g.strokeStyle = selected ? '#fff' : dark
  g.lineWidth = selected ? 3 : 1.7
  g.fillStyle = c
  g.beginPath()
  g.moveTo(-17, -9)
  g.lineTo(17, -9)
  g.lineTo(17, 8)
  g.lineTo(5, 8)
  g.lineTo(0, 13)
  g.lineTo(-5, 8)
  g.lineTo(-17, 8)
  g.closePath()
  g.fill()
  g.stroke()
  g.fillStyle = dark
  g.font = '700 14px Barlow,sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(count(b), 5, 0)
  if (b.planted) {
    g.fillRect(-11, -5, 1.8, 10)
    g.fillRect(-10, -5, 6, 5)
  } else {
    g.beginPath()
    g.moveTo(-11, -5)
    g.lineTo(-5, 0)
    g.lineTo(-11, 5)
    g.closePath()
    g.fill()
  }
  g.restore()
}
function destination(g, v, b, p, color) {
  const a = v.project(b),
    z = v.project(p)
  g.setLineDash([5, 6])
  line(g, a, z, dark, 3)
  line(g, a, z, color, 1.6)
  g.setLineDash([])
  ring(g, z, 18, dark, 4, 0.64)
  ring(g, z, 18, color, 2, 0.64)
  line(g, z, { x: z.x, y: z.y - 19 }, dark, 3)
  g.fillStyle = color
  g.fillRect(z.x + 1, z.y - 19, 13, 8)
}
function event(g, v, f) {
  const a = v.project(f)
  const t = f.age / f.life
  g.globalAlpha = 1 - t
  if (f.type === 'shoot' || f.type === 'swing') {
    const end = v.project({ x: f.toX, y: f.toY })
    const point = (q) => ({
      x: a.x + q * (end.x - a.x),
      y: a.y + q * (end.y - a.y) - Math.sin(q * Math.PI) * 34 - 9,
    })
    g.globalAlpha = 1
    if (f.type === 'swing') {
      g.strokeStyle = gold
      g.lineWidth = 4
      g.beginPath()
      const angle = Math.atan2(end.y - a.y, end.x - a.x)
      g.arc(a.x, a.y - 10, 24, angle - 1.1 + t, angle + 0.3 + t)
      g.stroke()
    } else {
      for (let n = -1; n < 2; n++) {
        const b = point(t),
          c = point(Math.max(0, t - 0.1))
        b.x += n * 11
        c.x += n * 11
        line(g, c, b, '#1b2a2b', 3)
        line(g, c, b, '#c1ffa9', 1.5)
      }
    }
  } else if (f.type === 'sweep') {
    label(
      g,
      { x: a.x + 22 * t, y: a.y - 20 * t },
      '−' + f.n,
      '#92fcff',
      18
    )
  } else if (f.type === 'plant') {
    ring(g, a, 20 + t * 38, gold, 3, 0.63)
  } else {
    for (let i = 0; i < 6; i++) {
      const x = Math.sin(i * 2.4) * t * 25 + a.x,
        y = Math.cos(i * 2.4) * t * 19 + a.y - 12
      g.fillStyle =
        f.friendly || f.type === 'ouch' ? '#ff6847' : '#fffcd1'
      g.fillRect(x, y, 5 - 3 * t, 5 - 3 * t)
    }
  }
  g.globalAlpha = 1
}
export function paintField(g, v, s, c, t) {
  const { w, h } = v
  const shade = g.createLinearGradient(0, 0, 0, h)
  shade.addColorStop(0, '#0612208f')
  shade.addColorStop(0.24, '#06122000')
  shade.addColorStop(0.72, '#06122000')
  shade.addColorStop(1, '#0612206b')
  g.fillStyle = shade
  g.fillRect(0, 0, w, h)
  const mid = v.project({ x: F.middle, y: 61 })
  const split = s.mode === 'crossing'
  if (split) {
    valleyLight(g, v, t)
    magic(g, v, s, c, t, ring, label)
    cart(g, v, s)
  } else if (s.water > 0) {
    const left = mid.x - F.halfGap * v.px
    g.fillStyle = '#76fbff48'
    g.fillRect(left, mid.y - v.py * 5, v.px * 12, v.py * 10)
    for (let j = 0; j < 18; j++) {
      const x = left + ((t * 2 + j * 0.171) % 1) * v.px * 12
      const y = mid.y + Math.sin(j * 3.4) * v.py * 4
      line(g, { x: x - 12, y }, { x, y }, '#deffff', 3)
    }
  } else if (!s.cool && s.enemies.some((e) => wet(e) && !e.washed)) {
    g.strokeStyle = '#dbffff'
    g.lineWidth = 2
    g.setLineDash([7, 4])
    g.strokeRect(
      mid.x - 6 * v.px,
      mid.y - 5 * v.py,
      12 * v.px,
      10 * v.py
    )
    g.setLineDash([])
  }
  const road = v.project({ x: 40, y: F.road })
  if (
    !split &&
    road.y < h - (s.mode === 'above' ? 138 : 58) &&
    road.y > 74
  )
    label(g, { x: w / 2, y: road.y + 6 }, 'ROAD', gold, 13)
  for (const e of s.enemies) {
    const a = v.project(e)
    if (a.x < 0 || a.x > w || a.y > h + 44 || a.y < 0) continue
    if (e.warning)
      ring(g, a, 4 * v.px, '#fc5c40', 2 + 4 * e.warning, 0.65)
    if (e.id === s.mark) ring(g, a, v.px * 3, '#ffab55', 2, 0.68)
    const size = split ? TYPES[e.kind].n : F.bodies
    if (e.hp < F.hp * size || s.mark === e.id) {
      const y = a.y - v.py * 1.8 - v.px * 1.8 - 7
      g.fillStyle = dark
      g.fillRect(a.x - 17, y, 34, 5)
      g.fillStyle = '#fff3e0'
      g.fillRect(a.x - 16, y + 1, (32 * e.hp) / (F.hp * size), 3)
    }
  }
  const hPos = v.project(s.hero)
  v.hero = s.hero.down ? null : hPos
  if (!s.hero.down) {
    const warn = s.enemies.some((e) => e.warning)
    if (
      !split &&
      !s.cool &&
      s.hero.y < F.bank - F.distance &&
      (!c.selected || c.selected === 'dara') &&
      !s.hero.goal
    ) {
      const dest = {
        x: clamp(s.hero.x, 35, 45),
        y: F.bank - F.distance + 2,
      }
      const q = v.project(dest)
      g.setLineDash([3, 5])
      line(g, hPos, q, dark, 3)
      line(g, hPos, q, gold, 2)
      g.setLineDash([])
      ring(g, q, 16 + Math.sin(t * 5) * 2, dark, 5, 0.65)
      ring(g, q, 16 + Math.sin(t * 5) * 2, gold, 3, 0.65)
    }
    ring(g, hPos, 18, dark, 4, 0.52)
    ring(g, hPos, 18, warn ? '#ff6546' : gold, 2, 0.52)
    if (warn) {
      ring(g, hPos, 27 + Math.sin(t * 20) * 5, '#ffe29f', 2, 0.62)
      label(g, { x: hPos.x, y: hPos.y + 25 }, 'Dodge!', '#ff9878')
    }
    if (s.hero.goal) destination(g, v, s.hero, s.hero.goal, gold)
    if (c.selected === 'dara') ring(g, hPos, 24, '#fff', 2, 0.6)
  }
  for (let i = 0; i < s.banners.length; i++) {
    const b = s.banners[i]
    if (!b.hp) continue
    const sel = c.selected === b.id
    if (b.goal) destination(g, v, b, b.goal, BANNERS[i].color)
    if (sel)
      ring(g, v.project(b), v.px * 3.2, BANNERS[i].color, 3, 0.65)
    if (
      split &&
      (b.boost || (b.id === 'slings' && high(b) && b.planted))
    ) {
      const a = flagPos(v, b)
      g.fillStyle = '#101b27'
      g.fillRect(a.x - 30, a.y - 9, 14, 18)
      g.fillStyle = b.boost ? '#ffca5c' : '#fff6a9'
      g.font = 'bold 15px sans-serif'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText(b.boost ? '+' : '↑', a.x - 23, a.y)
    }
    markFlag(g, v, b, i, sel)
  }
  if (c.aim && c.selected) {
    const i = BANNERS.findIndex((b) => b.id === c.selected)
    const a = i < 0 ? s.hero : s.banners[i]
    const target = v.ground(c.aim.x, c.aim.y)
    const flank = split && flankOrder(s, c.selected, target)
    destination(
      g,
      v,
      a,
      spot(flank || target, i < 0),
      i < 0 ? gold : BANNERS[i].color
    )
  }
  for (const f of c.fx || []) event(g, v, f)
  if (split) effects(g, v, s, c, ring, label)
  if (c.joystick) {
    const a = c.joystick
    g.fillStyle = '#0b152468'
    g.beginPath()
    g.arc(a.x, a.y, a.r, 0, Math.PI * 2)
    g.fill()
    ring(g, a, a.r, '#fff3d5a8', 1.6)
    const b = { x: a.x + c.stick.x * a.r, y: a.y - c.stick.y * a.r }
    g.fillStyle = '#e7bc72c9'
    g.beginPath()
    g.arc(b.x, b.y, 19, 0, Math.PI * 2)
    g.fill()
    ring(g, b, 19, '#fff2cc')
  }
}
export function drawMap(canvas, s, view, large = false) {
  const g = canvas.getContext('2d')
  const w = canvas.width,
    h = canvas.height
  g.save()
  g.scale(w / F.width, h / F.height)
  g.translate(0, F.height)
  g.scale(1, -1)
  g.fillStyle = '#223241'
  g.fillRect(0, 0, 80, 112)
  g.fillStyle = '#425464'
  g.fillRect(18, 0, 44, 112)
  g.fillStyle = '#5d6469'
  const split = s.mode === 'crossing'
  if (split) for (const x of FORD.lanes) g.fillRect(x - 3.5, 0, 7, 112)
  else g.fillRect(34, 0, 12, 112)
  g.fillStyle = '#197896'
  g.fillRect(0, 56, 80, 10)
  g.fillStyle = '#83dedc'
  if (split) for (const x of FORD.lanes) g.fillRect(x - 3.5, 56, 7, 10)
  else g.fillRect(34, 56, 12, 10)
  g.fillStyle = gold
  g.fillRect(9, 19.4, 62, 1.2)
  const dot = (b, r, color) => {
    g.beginPath()
    g.arc(b.x, b.y, r, 0, Math.PI * 2)
    g.fillStyle = color
    g.fill()
    g.strokeStyle = '#0d1722'
    g.lineWidth = 0.64
    g.stroke()
  }
  if (split)
    for (const f of Object.values(FRIENDS))
      dot(f, large ? 2 : 2.9, f.color)
  for (const e of s.enemies) dot(e, large ? 1.8 : 2.8, '#fff')
  s.banners.forEach((b, i) => {
    if (b.hp) dot(b, large ? 2.3 : 3.7, BANNERS[i].color)
  })
  if (!s.hero.down) dot(s.hero, large ? 2.2 : 3.35, '#ff7148')
  g.strokeStyle = '#ffefbd8c'
  g.lineWidth = 1.2
  const a = view.ground(0, 0)
  g.strokeRect(a.x, a.y, view.w / view.px, -view.h / view.py)
  if (large) {
    g.translate(0, 112)
    g.scale(1, -1)
    for (const [txt, y] of [
      ['Rote', 9],
      ['Ford', 51],
      ['Road', 90],
      ['Camp', 102],
    ]) {
      g.font = '600 5px Barlow'
      g.fillStyle = '#fff0c6'
      g.fillText(txt, 3, y)
    }
  }
  g.restore()
}
