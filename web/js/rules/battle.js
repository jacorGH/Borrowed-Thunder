// No timers, browser objects or rendering. One step is exactly 50 ms.
import { FIELD as F, STEP as dt, BANNERS } from '../../data/field.js'
export const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
export const count = (b) => Math.max(0, Math.ceil(b.hp / F.hp))
export const wet = (b) => b.y >= F.bank && b.y <= F.far
export const inReach = (s) =>
  !s.hero.down && s.hero.y >= F.bank - F.distance
export const time = (s) => s.tick * dt
const health = F.bodies * F.hp
export function createBattle(mode) {
  const s = {
    mode,
    tick: 0,
    result: '',
    passed: 0,
    falls: 0,
    spawned: 0,
    turn: 0,
    hero: {
      id: 'dara',
      x: F.heroX,
      y: F.heroY,
      hp: F.heroHits,
      goal: null,
      down: 0,
      rest: 0,
      immune: 0,
    },
    banners: BANNERS.map((b) => ({
      id: b.id,
      x: b.x,
      y: b.y,
      hp: health,
      planted: true,
      goal: null,
      follow: false,
      face: 0,
      dip: 0,
    })),
    enemies: [],
    events: [],
    cool: 0,
    water: 0,
    casts: 0,
    washed: 0,
    mark: 0,
  }
  for (let i = 0; i < 2; i++) spawn(s, F.first + i * F.gap * F.march)
  return s
}
function spawn(s, y) {
  const n = s.spawned++,
    lane = F.lanes[n % F.lanes.length]
  s.enemies.push({
    id: n + 1,
    x: F.middle + lane * 1.25,
    y,
    lane,
    hp: health,
    warning: 0,
    cool: 0,
    washed: 0,
    target: '',
    flash: 0,
  })
}
export function spot(p, hero = false) {
  return {
    x: clamp(p.x, 21, 59),
    y: clamp(p.y, 14, F.bank - (hero ? 0.3 : F.radius)),
  }
}
export function move(b, goal, speed) {
  const d = dist(b, goal)
  b.walk = false
  if (d < 0.035) return true
  const k = Math.min(1, (dt * speed) / d)
  b.x += k * (goal.x - b.x)
  b.y += k * (goal.y - b.y)
  b.walk = true
  return k === 1
}
export function orbit(s, i) {
  const angle = ((BANNERS[i].slot + s.turn) * Math.PI) / 2
  return spot({
    x: s.hero.x + F.wheel * Math.sin(angle),
    y: s.hero.y + F.wheel * Math.cos(angle),
  })
}
export function order(s, id, p = null) {
  if (s.result || s.mode === 'alone') return false
  if (id === 'dara' && s.mode === 'above' && !s.hero.down && p) {
    s.hero.goal = spot(p, true)
    return true
  }
  const b = s.banners.find((b) => b.id === id && b.hp > 0)
  if (!b || (!p && s.mode !== 'command' && s.mode !== 'crossing'))
    return false
  b.dip = 0.4
  b.planted = false
  b.follow = !p
  b.goal = p ? spot(p) : null
  if (p) b.face = Math.atan2(b.goal.x - b.x, b.goal.y - b.y)
  return true
}
export function rotate(s, step) {
  if ((s.mode !== 'command' && s.mode !== 'crossing') || s.result)
    return
  s.turn = (s.turn + step + 4) % 4
}
export function flood(s) {
  if (s.result || s.cool > 0 || !inReach(s)) return false
  s.water = F.flood
  s.cool = F.cooldown
  s.casts++
  s.lastSweep = s.washed
  return true
}
export const drop = (t) => (t > dt + 1e-6 ? t - dt : 0)
export function stepAllies(s, stick, march = 1) {
  const h = s.hero
  h.walk = false
  h.rest = drop(h.rest)
  h.immune = drop(h.immune)
  if (h.down) {
    h.down = drop(h.down)
    if (!h.down)
      Object.assign(h, { hp: F.heroHits, x: 40, y: 31, immune: 2 })
  } else if (s.mode === 'above') {
    if (h.goal && move(h, h.goal, F.heroSpeed)) h.goal = null
  } else if (stick.x || stick.y) {
    const k =
      (dt * F.heroSpeed) / Math.max(1, Math.hypot(stick.x, stick.y))
    const point = spot(
      { x: h.x + stick.x * k, y: h.y + stick.y * k },
      true
    )
    h.walk = dist(h, point) > 0.001
    Object.assign(h, point)
  }
  s.banners.forEach((b, i) => {
    b.flash = drop(b.flash)
    b.dip = drop(b.dip)
    b.walk = false
    if (!b.hp || b.planted) return
    if (
      move(
        b,
        b.follow ? orbit(s, i) : b.goal,
        BANNERS[i].speed * march
      ) &&
      !b.follow
    ) {
      b.goal = null
      b.planted = true
      b.dip = 0.4
      s.events.push({ type: 'plant', x: b.x, y: b.y })
    }
  })
}
export function closest(list, b, limit) {
  let chosen = null
  for (const e of list) {
    if (!e.hp || e.washed) continue
    const d = dist(e, b)
    if (d <= limit) {
      chosen = e
      limit = d
    }
  }
  return chosen
}
export function hurt(b, damage, s) {
  const before = count(b)
  b.hp = Math.max(0, b.hp - damage)
  if (before !== count(b)) {
    b.flash = 0.19
    s.events.push({
      type: 'hit',
      x: b.x,
      y: b.y,
      friendly: typeof b.id === 'string',
    })
  }
}
function sweep(s, e) {
  // Deflect once, then wade back in from downstream.
  const n = Math.min(count(e), F.swept)
  s.washed += n
  e.hp = Math.max(0, e.hp - F.swept * F.hp)
  e.washed = 1.25
  e.fromX = e.x
  e.fromY = e.y
  e.warning = 0
  s.events.push({ type: 'sweep', x: e.x, y: e.y, n })
}
function melee(s, e, b) {
  const h = s.hero
  const threat = !h.down && dist(e, h) <= F.radius + 1.65
  if (e.warning) {
    e.warning = drop(e.warning)
    if (!e.warning) {
      e.cool = 1.4
      if (threat && !h.immune) {
        h.hp--
        h.immune = 1.25
        s.events.push({ type: 'ouch', x: h.x, y: h.y })
        if (h.hp <= 0) {
          h.down = F.respawn
          h.goal = null
          s.falls++
        }
      }
    }
  } else if (threat && !h.immune && !e.cool) {
    e.warning = F.warning
  } else if (b && dist(b, e) <= F.radius * 2 + F.walkerReach + 0.05) {
    const def = BANNERS[s.banners.indexOf(b)]
    const armor = (b.planted && def.planted.armor) || def.armor
    hurt(b, Math.min(F.strikes, count(e)) * F.walkerHit * armor * dt, s)
  }
}
function advance(s, e, prior) {
  e.walk = false
  e.flash = drop(e.flash)
  e.cool = drop(e.cool)
  if (e.washed) {
    e.washed = drop(e.washed)
    const f = 1 - e.washed / 1.25
    e.x = e.fromX + F.drift * f
    e.y = e.fromY + (F.far + 1 - e.fromY) * f
    return
  }
  let b = null
  let aim = { x: F.middle + e.lane, y: F.road - 1 }
  if (e.y >= F.far) aim.y = F.far - 1
  else if (e.y >= F.bank) aim.y = F.bank - 1
  else {
    b = closest(s.banners, e, F.range)
    if (b) aim = b
  }
  e.target = b ? b.id : ''
  if (!b || dist(e, b) > F.radius * 2 + F.walkerReach) {
    move(e, aim, F.march * (wet(e) ? F.wade : 1))
    // Keep the ranks readable. The front group gets right of way.
    for (const a of prior) {
      if (a.washed || !a.hp) continue
      const d = dist(e, a)
      if (d >= F.spacing || !d) continue
      const k = (F.spacing - d) / d
      e.x += (e.x - a.x) * k
      e.y += Math.max(0, e.y - a.y) * k
    }
  }
  if (wet(e)) {
    e.x = clamp(e.x, F.middle - F.halfGap + 1, F.middle + F.halfGap - 1)
    if (s.water > 0 && e.lastCast !== s.casts) {
      e.lastCast = s.casts
      sweep(s, e)
      return
    }
  }
  if (e.y <= F.road) {
    s.passed += count(e)
    s.events.push({ type: 'road', n: count(e), x: e.x, y: e.y })
    e.hp = 0
    return
  }
  melee(s, e, b)
}
function defend(s) {
  const h = s.hero
  if (!h.down && !h.rest) {
    const e = closest(s.enemies, h, F.radius + F.crook)
    if (e) {
      hurt(e, F.hp, s)
      h.rest = F.swing
      s.events.push({
        type: 'swing',
        x: h.x,
        y: h.y,
        toX: e.x,
        toY: e.y,
      })
    }
  }
  s.banners.forEach((b, i) => {
    b.target = 0
    if (!b.hp) return
    const d = BANNERS[i]
    const p = b.planted ? d.planted : {}
    const reach = F.radius * 2 + d.reach + 0.1
    let e = closest(s.enemies, b, reach)
    if (d.shot && !e) {
      const range = p.range || d.range
      e =
        s.enemies.find(
          (a) =>
            a.id === s.mark && a.hp && !a.washed && dist(a, b) <= range
        ) || closest(s.enemies, b, range)
      if (!e) return
      if (s.tick % 12 === 0)
        s.events.push({
          type: 'shoot',
          x: b.x,
          y: b.y,
          toX: e.x,
          toY: e.y,
        })
      hurt(e, (p.shot || d.shot) * count(b) * dt, s)
    } else if (e) {
      hurt(
        e,
        Math.min(p.strikes || F.strikes, count(b)) *
          (p.hit || d.hit) *
          dt,
        s
      )
    }
    if (e) b.target = e.id
  })
}
export function step(s, stick = { x: 0, y: 0 }) {
  if (s.result) return
  s.events.length = 0
  s.tick++
  if (
    s.spawned < F.groups &&
    s.tick >= Math.round(((s.spawned - 2) * F.gap) / dt) + 1
  )
    spawn(s, F.start)
  stepAllies(s, stick)
  const prior = []
  for (const e of s.enemies) {
    advance(s, e, prior)
    prior.push(e)
  }
  defend(s)
  s.enemies = s.enemies.filter((e) => e.hp > 0)
  if (s.mark && !s.enemies.some((e) => e.id === s.mark)) s.mark = 0
  s.water = drop(s.water)
  s.cool = drop(s.cool)
  if (s.passed >= F.limit) s.result = 'road'
  else if (s.falls >= F.falls) s.result = 'dara'
  else if (time(s) >= F.duration) s.result = 'win'
}
