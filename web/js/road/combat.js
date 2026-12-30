import {
  distance as d,
  high,
  move,
  limit,
  point,
  waypoint,
} from './land.js'

export function actor(x, y, hp, kind) {
  return {
    x,
    y,
    hp,
    max: hp,
    kind,
    face: 1,
    north: false,
    walk: false,
    rest: 0,
    flash: 0,
    stun: 0,
    wind: 0,
    aim: null,
  }
}
export function enemies(level) {
  const count = level === 'fierce' ? 2 : level === 'gentle' ? -1 : 0
  return [
    ['scout', 28, 21, 3],
    ['keeper', 42, 29, 5],
    ['shade', 10, 38, 4],
    ['guard', 26, 67, 6],
    ['slinger', 34, 69, 4],
    ['guard', 30, 73, 6],
    ['reader', 28, 76, 15],
  ].map(([kind, x, y, hp], i) => ({
    ...actor(x, y, hp + count, kind),
    i,
    home: { x, y },
    camp: i >= 3,
    rest: 6,
  }))
}
export function recruit(s) {
  s.team = []
  const roles =
    s.pledge === 'both'
      ? ['shield', 'shield', 'archer', 'archer']
      : Array(2).fill(s.pledge === 'mill' ? 'archer' : 'shield')
  for (const [i, role] of roles.entries()) {
    s.team.push(
      actor(
        28 + (i % 2 ? 1 : -1) * (2 + Math.floor(i / 2) * 2),
        role === 'archer' ? 54 : 57,
        role === 'archer' ? 5 : 9,
        role
      )
    )
  }
}
export function effect(s, type, a, extra = {}) {
  s.events.push({ type, x: a.x, y: a.y, ...extra })
}
function dec(a) {
  a.walk = false
  for (const k of ['rest', 'flash', 'stun'])
    a[k] = Math.max(0, a[k] - 1)
}
export function closest(list, a, r) {
  let best = null
  for (const b of list)
    if (b.hp > 0 && d(b, a) < r) {
      r = d(b, a)
      best = b
    }
  return best
}
function hit(s, e, n, who, push = 0, hook = false) {
  if (!e.hp) return
  // A living book always keeps one page until the crook pulls it loose.
  const bound = e.kind === 'reader' && !hook
  if (bound && e.hp === 1) return
  e.hp = Math.max(bound ? 1 : 0, e.hp - n)
  if (bound && e.hp === 1)
    effect(s, 'warning', e, {
      text: 'One page left · strike the Reader',
    })
  e.flash = 4
  if (push && e.kind !== 'reader') {
    const k = push / (d(e, who) || 1)
    move(
      s,
      e,
      { x: e.x + (e.x - who.x) * k, y: e.y + (e.y - who.y) * k },
      push * 20
    )
  }
  effect(s, e.hp ? 'hit' : 'crash', e, { n })
  if (!e.hp) {
    e.wind = 0
    if (e.camp && s.team.length && s.focus === e.i) s.focus = null
    if (e.kind === 'reader') {
      s.echo = null
      effect(s, 'burst', e, { text: 'The book fell silent' })
    }
    if (!e.camp) {
      s.hero.hp = Math.min(4, s.hero.hp + 1)
      if (e.i === 0)
        effect(s, 'refill', s.hero, {
          text: 'Bucket found a healing pear',
        })
    }
  }
}
function wound(s, a) {
  if (!a.hp || (a === s.hero ? a.immune : a.flash)) return
  a.hp--
  a.flash = 6
  if (a === s.hero) {
    a.immune = 19
    a.goal = null
  }
  effect(s, 'ouch', a)
}
export function swing(s) {
  const h = s.hero
  if (h.rest || h.roll) return
  const candidates = s.enemies.filter(
    (e) => e.camp === h.y > 51 && (!e.camp || s.pledge)
  )
  const target = closest(candidates, h, h.riposte ? 7.5 : 3.85)
  if (target) {
    h.face = target.x >= h.x ? 1 : -1
    h.north = target.y > h.y
    if (d(target, h) > 2.3)
      move(
        s,
        h,
        target,
        h.riposte ? Math.min(97, (d(target, h) - 1.8) * 20) : 15
      )
  }
  h.goal = null
  h.combo = h.chain ? (h.combo % 3) + 1 : 1
  h.chain = 23
  h.rest = h.combo === 3 ? 11 : 7
  const strong = h.combo === 3 || h.riposte
  const angle = target
    ? Math.atan2(target.y - h.y, target.x - h.x)
    : h.north
      ? Math.PI / 2
      : h.face > 0
        ? 0
        : Math.PI
  effect(s, 'swing', h, { angle, strong: !!strong })
  for (const e of candidates) {
    if (!e.hp || d(e, h) > (strong ? 4 : 3.4)) continue
    if (
      !strong &&
      Math.cos(Math.atan2(e.y - h.y, e.x - h.x) - angle) < -0.24
    )
      continue
    const bonus =
      e.aim &&
      e.wind &&
      Math.cos(
        Math.atan2(h.y - e.y, h.x - e.x) -
          Math.atan2(e.aim.y - e.y, e.aim.x - e.x)
      ) < -0.18
    if (bonus) {
      s.flanks++
      effect(s, 'flank', e, { text: 'Flank · double hit' })
    }
    hit(
      s,
      e,
      (strong ? 3 : 1) * (bonus ? 2 : 1),
      h,
      strong ? 2 : 0.23,
      true
    )
    if (strong && e.kind === 'reader' && s.echo) {
      s.echo = null
      effect(s, 'flank', e, { text: 'Stolen spell interrupted' })
    }
    if (strong && e.kind !== 'reader') {
      e.stun = 14
      e.wind = 0
    }
  }
  h.riposte = 0
}
export function dodge(s, stick) {
  const h = s.hero
  if (h.tired) return
  let x = stick.x,
    y = stick.y
  const foe = closest(s.enemies, h, 5)
  if (Math.hypot(x, y) < 0.08) {
    if (foe) {
      x = h.x - foe.x
      y = h.y - foe.y
    } else {
      x = h.north ? 0 : h.face
      y = h.north ? 1 : 0
    }
  }
  const r = Math.hypot(x, y)
  h.dir = r ? { x: x / r, y: y / r } : { x: 0, y: -1 }
  h.roll = 6
  h.immune = 9
  h.tired = 18
  h.rest = 0
  h.goal = null
  const perfect = s.enemies.some(
    (e) => e.hp && e.wind && e.wind <= 9 && d(e.aim, h) < 3
  )
  if (perfect) {
    h.riposte = 27
    s.dodges++
  }
  effect(
    s,
    'sweep',
    h,
    perfect ? { text: 'Perfect dodge · strike now' } : {}
  )
}
export function magic(s, id) {
  const h = s.hero
  if (!s[id] || h.roll || s.rest[id]) return
  if (!s.loans[id]) {
    effect(s, 'pick', h, {
      text: 'Refill at the bridge or Hesper’s fire',
    })
    return
  }
  s.loans[id]--
  s.rest[id] = 42
  const stone = id === 'stone'
  // The west sluice is a small version of the dam break in the yard.
  if (!s.opened && d(h, point('plans')) < 4.3) {
    if (stone) s.plug = 95
    else if (s.plug) {
      s.opened = true
      s.plug = 0
    }
  }
  const combo = !stone && s.crag > 0
  if (stone) s.crag = 75
  else {
    s.crag = 0
    for (const a of [h, ...s.team])
      if (a.hp)
        a.hp = Math.min(
          a.max,
          a.hp + (s.pledge && s.pledge !== 'mill' ? 3 : 1)
        )
  }
  const reach = combo ? 8 : stone ? 5.7 : 6.4
  effect(s, combo ? 'burst' : id, h, {
    reach,
    text: combo
      ? 'Dam burst'
      : stone
        ? 'Stone · rooted'
        : 'River · restored',
  })
  const boss = s.enemies[6]
  if (s.pledge && boss.hp && d(h, boss) < 13 && !s.echo && !s.lesson) {
    s.lesson = id
    s.echo = { id, x: h.x, y: h.y, wind: 42 }
    effect(s, 'warning', boss, {
      text: 'Reader copied ' + (stone ? 'Stone' : 'River') + ' · move!',
    })
  }
  for (const e of s.enemies) {
    if (!e.hp || d(h, e) > reach || (e.camp && !s.pledge)) continue
    hit(s, e, combo ? 7 : stone ? 2 : 3, h, stone ? 0 : 2)
    if (e.kind !== 'reader') {
      e.stun = stone ? 46 : 17
      e.wind = 0
    }
  }
}
export function command(s, p) {
  if (!s.pledge) return
  const h = s.hero
  if (!p || d(p, h) < 1.3) {
    s.flag = null
    s.focus = null
  } else {
    const e = closest(s.enemies.slice(3), p, 2.4)
    s.focus = e?.i ?? null
    s.flag = { x: limit(p.x, 5, 51), y: limit(p.y, 53, 82) }
  }
  effect(s, 'order', s.flag || h, {
    text:
      s.focus !== null
        ? 'Focus fire'
        : !s.flag
          ? 'Follow Dara'
          : high(s.flag)
            ? 'Hold the ridge'
            : 'Hold here',
  })
}
function squad(s) {
  for (const [i, a] of s.team.entries()) {
    if (!a.hp) continue
    dec(a)
    const arch = a.kind === 'archer',
      ridge = high(a)
    const range = arch ? (ridge ? 14 : 8) : 2.85
    const focus = s.enemies[s.focus]
    const e = focus?.hp
      ? focus
      : closest(s.enemies.slice(3), a, range + (arch ? 0 : 3))
    const origin = focus?.hp ? focus : s.flag || s.hero
    const offset = arch && s.team.length > 2 ? 3.4 : 1.95
    const post = {
      x: origin.x + (i % 2 ? 1 : -1) * offset,
      y: Math.max(53, origin.y + (arch ? -2.45 : 1.1)),
    }
    if (
      e &&
      d(e, a) < range &&
      (!s.flag || d(a, post) < 1.3 || focus || !arch)
    ) {
      if (!a.rest) {
        a.rest = arch ? 30 : 24
        const flank =
          d(e, s.hero) < 4.2 &&
          (s.hero.x - e.x) * (a.x - e.x) +
            (s.hero.y - e.y) * (a.y - e.y) <
            -1
        if (flank) s.flanks++
        a.face = e.x > a.x ? 1 : -1
        effect(s, arch ? 'shoot' : 'swing', a, {
          toX: e.x,
          toY: e.y,
          angle: Math.atan2(e.y - a.y, e.x - a.x),
        })
        hit(s, e, 1 + (ridge && arch ? 1 : 0) + (flank ? 1 : 0), a)
      }
    } else {
      const to = e && !arch && !s.flag ? e : post
      if (d(a, to) > 0.55) move(s, a, to, 5.6)
    }
  }
}
function enemyTurn(s, e) {
  if (!e.hp) return
  if (e.camp && (!s.pledge || s.hero.y < 58)) {
    e.wind = 0
    e.walk = false
    if (s.pledge && d(e, e.home) > 0.2) move(s, e, e.home, 3.5)
    return
  }
  dec(e)
  const boss = e.kind === 'reader',
    shot = e.kind === 'slinger'
  if (e.stun) return
  const targets = e.camp ? [s.hero, ...s.team] : [s.hero]
  if (e.wind) {
    if (!--e.wind) {
      for (const a of targets)
        if (d(a, e.aim) < e.aim.radius) wound(s, a)
      effect(s, 'crash', e.aim, { reach: e.aim.radius, hostile: true })
      if (boss && d(e, e.aim) > 3) move(s, e, e.aim, 60)
      e.rest =
        s.level === 'gentle' ? 32 : s.level === 'fierce' ? 12 : 22
    }
    return
  }
  const a = closest(targets, e, shot || boss ? 10 : 7)
  if (!a || d(e, e.home) > 11) {
    if (d(e, e.home) > 0.3) move(s, e, e.home, 2.5)
    return
  }
  if (e.rest > 8) return
  if (d(e, a) > (shot ? 9 : boss ? 5 : 2.35)) {
    move(s, e, a, boss ? 2.3 : 3.05)
  } else if (!e.rest) {
    e.face = a.x > e.x ? 1 : -1
    e.wind =
      (boss ? 20 : shot ? 21 : 15) +
      (s.level === 'gentle' ? 6 : s.level === 'fierce' ? -3 : 0)
    e.aim = {
      x: a.x,
      y: a.y,
      radius: boss ? 3.1 : shot ? 2.35 : 2.05,
      span: e.wind,
    }
    effect(s, 'warning', e)
  }
}
export function stepRoad(s, stick) {
  const h = s.hero
  dec(h)
  for (const k of ['chain', 'tired', 'immune', 'riposte'])
    h[k] = Math.max(0, h[k] - 1)
  for (const k of ['river', 'stone'])
    s.rest[k] = Math.max(0, s.rest[k] - 1)
  s.crag = Math.max(0, s.crag - 1)
  s.plug = Math.max(0, s.plug - 1)
  if (h.roll) {
    h.roll--
    move(s, h, { x: h.x + h.dir.x, y: h.y + h.dir.y }, 12.2)
  } else if (stick.x || stick.y) {
    h.goal = null
    move(
      s,
      h,
      { x: h.x + stick.x, y: h.y + stick.y },
      5.3 * Math.min(1, Math.hypot(stick.x, stick.y))
    )
  } else if (h.goal) {
    const prev = { x: h.x, y: h.y }
    move(s, h, waypoint(s, h, h.goal), 5.3)
    if (d(h, h.goal) < 0.22 || d(h, prev) < 0.002) h.goal = null
  }
  if (s.free) {
    const dest = { x: h.x - 1.32, y: h.y - 1.55 }
    const b = s.mule
    b.walk = false
    if (d(b, dest) > 0.48)
      move(s, b, waypoint(s, b, dest), Math.min(7, d(b, dest) * 2.2))
    if (d(b, h) > 10) {
      b.x = h.x
      b.y = h.y
    }
  }
  if (s.pledge && !s.lost && s.hero.y >= 58) squad(s)
  for (const e of s.enemies) enemyTurn(s, e)
  // Small separation impulses keep the hand-to-hand scrum legible.
  if (s.pledge && h.y >= 58) {
    const bodies = [h, ...s.enemies.slice(3), ...s.team].filter(
      (a) => a.hp
    )
    for (let i = 1; i < bodies.length; i++) {
      const a = bodies[i]
      for (const b of bodies.slice(0, i)) {
        const dist = d(a, b)
        if (dist > 2.14) continue
        const m = Math.min(0.23, (2.14 - dist) * 0.32)
        const k = m / (dist || 1)
        const prev = a.walk,
          dir = a.face,
          north = a.north
        move(
          s,
          a,
          {
            x: a.x + (dist ? (a.x - b.x) * k : m),
            y: a.y + (a.y - b.y) * k,
          },
          m * 20
        )
        a.walk = prev
        a.face = dir
        a.north = north
      }
    }
  }
  if (s.echo && !--s.echo.wind) {
    for (const a of [h, ...s.team]) if (d(a, s.echo) < 3.6) wound(s, a)
    effect(s, s.echo.id, s.echo, { reach: 3.6, hostile: true })
    s.echo = null
  }
  if (!h.hp) s.lost = true
}
