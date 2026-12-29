// A second encounter, using the original order and movement primitives.
// No browser state. A scout can take as much time as they like.
import { FIELD as F, STEP } from '../../data/field.js'
import {
  FORD as R,
  MARCH,
  TYPES,
  high,
  side,
} from '../../data/crossing.js'
import { visit, guide } from './neighbors.js'
import {
  createBattle,
  dist,
  stepAllies,
  hurt,
  time,
  drop,
  move,
  clamp,
  count,
  closest,
  wet,
} from './battle.js'
export function crossing(book) {
  const s = createBattle('crossing')
  Object.assign(s, {
    enemies: [],
    spawned: 0,
    scouting: true,
    scoutTick: 0,
    book: guide(book),
    walls: [0, 0],
    hazards: [],
    wagons: 0,
    combos: 0,
    turned: 0,
    braced: 0,
    flanks: 0,
    loans: Object.fromEntries(
      ['river', 'stone', 'wind'].map((id) => [
        id,
        { n: R.charges, rest: 0, returnIn: 0 },
      ])
    ),
  })
  Object.assign(s.hero, { x: 40, y: 33 })
  s.banners.forEach((b, i) =>
    Object.assign(b, {
      x: [34, 46, 34][i],
      y: [46, 46, 33][i],
      hp: 1200,
      attack: 0,
      boost: false,
    })
  )
  return s
}
export function begin(s) {
  if (!s.scouting) return
  s.scouting = false
  spawn(s)
}
function spawn(s) {
  while (s.spawned < MARCH.length && MARCH[s.spawned][0] <= time(s)) {
    const [, lane, kind, y] = MARCH[s.spawned++]
    s.enemies.push({
      id: s.spawned,
      kind,
      lane,
      x: R.lanes[lane],
      y,
      hp: TYPES[kind].n * 100,
      warning: 0,
      stun: 0,
      push: 0,
      cool: 0,
      target: '',
      braced: false,
      flash: 0,
      walk: true,
      throwIn: 0.55,
    })
  }
}
function ouch(s) {
  const h = s.hero
  if (h.down || h.immune) return
  h.hp--
  h.immune = 1.3
  s.events.push({ type: 'ouch', x: h.x, y: h.y })
  if (h.hp === 0) {
    h.down = F.respawn
    s.falls++
  }
}
function arc(s, e, b) {
  s.hazards.push({
    lane: e.lane,
    source: e.id,
    ox: e.x,
    oy: e.y,
    px: e.x,
    py: e.y,
    x: b.x,
    y: b.y,
    age: 0,
    reflected: false,
  })
  s.events.push({ type: 'warning', x: b.x, y: b.y })
  e.throwIn = 6.5
}
function impacts(s) {
  for (const a of s.hazards) {
    a.age += STEP
    const t = clamp(a.age / (a.reflected ? 1.05 : R.roll), 0, 1)
    a.progress = t
    a.px = a.ox + t * (a.x - a.ox)
    a.py = a.oy + t * (a.y - a.oy)
    if (t < 1) continue
    const targets = a.reflected
      ? s.enemies
      : [...s.banners, ...s.enemies]
    for (const b of targets) {
      if (!b.hp || dist(a, b) > R.blast) continue
      const block = b.id === 'shields' && b.planted
      hurt(b, a.reflected ? 850 : block ? 55 : 350, s)
    }
    if (!a.reflected && dist(a, s.hero) < R.blast) ouch(s)
    s.events.push({ type: 'crash', x: a.x, y: a.y })
  }
  s.hazards = s.hazards.filter((a) => a.progress < 1)
}
function foe(s, e, front) {
  e.walk = false
  e.flash = drop(e.flash)
  e.cool = drop(e.cool)
  if (e.stun) {
    e.stun = drop(e.stun)
    e.y = Math.min(76, e.y + e.push * STEP)
    e.x += (R.lanes[e.lane] - e.x) * 0.15
    return
  }
  const spec = TYPES[e.kind]
  const inLane = R.lanes[e.lane]
  const thrower = e.kind === 'thrower'
  const atWall = s.walls[e.lane] && e.y >= 55
  const b = closest(s.banners, e, thrower ? 28 : 9.7)
  // Planted shields draw fire. Otherwise the slow stone targets
  // the closest company and hits whatever is still there on landing.
  if (thrower && b && dist(b, e) > 5) {
    const shield = s.banners[1]
    const covered =
      shield.hp &&
      shield.planted &&
      dist(shield, e) <= 24 &&
      side(shield.x) === e.lane
    e.throwIn = drop(e.throwIn)
    if (!e.throwIn) arc(s, e, covered ? shield : b)
    return
  }
  const target = !atWall && e.y < 56 ? b : null
  e.target = target?.id || ''
  if (!target || dist(e, target) > 5.1) {
    const dest = target || { x: inLane, y: atWall ? 57.4 : 19 }
    if (!atWall || e.y > 57.4) {
      move(e, dest, spec.speed * (wet(e) ? 0.72 : 1))
      for (const last of front) {
        if (!last.hp || last.lane !== e.lane || last.stun) continue
        const d = dist(e, last)
        if (d < 3.85 && e.y >= last.y) {
          e.y += Math.min(0.45, 3.85 - d)
          if (e.y < 55)
            e.x += clamp(
              inLane + (e.id % 2 ? 2.5 : -2.5) - e.x,
              -0.11,
              0.11
            )
        }
      }
    }
  }
  if (e.y <= F.road) {
    s.passed += count(e)
    s.events.push({ type: 'road', x: e.x, y: e.y, n: count(e) })
    e.hp = 0
    return
  }
  if (target && dist(e, target) < 5.25) {
    const pike = target.id === 'pikes' && target.planted
    const shield = target.id === 'shields' && target.planted
    const flank = e.y < target.y - 1 || Math.abs(e.x - target.x) > 4.65
    if (e.kind === 'runner' && !e.braced) {
      e.braced = true
      if (pike && !flank) {
        hurt(e, 650, s)
        e.stun = 1
        e.push = 2
        s.braced++
        s.events.push({ type: 'brace', x: e.x, y: e.y })
        return
      }
      hurt(target, shield ? 155 : 430, s)
      s.events.push({ type: 'crash', x: target.x, y: target.y })
    }
    const armor = flank ? 1.38 : shield ? 0.31 : pike ? 0.56 : 1
    const force = Math.min(1, count(e) / 4)
    hurt(target, STEP * spec.dps * armor * force, s)
  }
  if (e.warning) {
    e.warning = drop(e.warning)
    if (!e.warning) {
      e.cool = 1.7
      if (dist(e, s.hero) <= 4.1) ouch(s)
    }
  } else if (!e.cool && !s.hero.down && dist(e, s.hero) < 4.1)
    e.warning = 0.65
}
export function sight(b) {
  return !b.planted ? 15 : high(b) ? 34 : 21
}
// An order on an engaged group should land beside it. Stay on
// the open side of the fight, leaving room for the front line.
export function flankOrder(s, id, point) {
  if (!point || id === 'slings') return null
  const target = closest(s.enemies, point, 2.8)
  if (
    !target ||
    !target.target ||
    target.target === id ||
    target.y > 54
  )
    return null
  const front = s.banners.find((b) => b.id === target.target)
  if (!front?.hp || dist(front, target) > 5.5) return null
  const sign = target.x < 40 ? 1 : -1
  return { x: target.x + 4.6 * sign, y: Math.min(53.5, target.y - 1) }
}
export function flank(b, e) {
  return (
    e.target &&
    b.id !== e.target &&
    Math.abs(e.x - b.x) > 3.4 &&
    Math.abs(e.x - b.x) > Math.abs(e.y - b.y)
  )
}
function allies(s) {
  const h = s.hero
  if (!h.down && !h.rest) {
    const e = closest(s.enemies, h, 4.3)
    if (e) {
      hurt(e, 130, s)
      h.rest = 0.8
      s.events.push({
        type: 'swing',
        x: h.x,
        y: h.y,
        toX: e.x,
        toY: e.y,
      })
    }
  }
  for (const b of s.banners) {
    if (!b.hp) continue
    const sling = b.id === 'slings',
      pike = b.id === 'pikes'
    b.attack = drop(b.attack)
    const range = sling ? sight(b) : pike ? 7.1 : 5.7
    const marked = s.enemies.find(
      (e) => e.id === s.mark && e.hp && dist(b, e) <= range
    )
    const e = (sling && marked) || closest(s.enemies, b, range)
    b.target = e?.id || 0
    if (!e || b.attack) continue
    const back = flank(b, e)
    const armor = e.kind === 'brute' && !back ? 0.48 : 1
    const bonus = back ? 1.8 : 1
    const highShot = sling && high(b) && b.planted
    const full = sling
      ? highShot
        ? 133
        : 72
      : pike
        ? b.planted
          ? 128
          : 69
        : 88
    const strength = Math.min(1, count(b) / 8)
    const total = full * strength * (b.boost ? 1.45 : 1) * bonus * armor
    b.attack = sling ? 1.08 : 0.83
    if (back && !e.flanked) {
      s.flanks++
      e.flanked = true
      s.events.push({ type: 'flank', x: e.x, y: e.y })
    }
    if (sling) {
      s.events.push({
        type: 'shoot',
        x: b.x,
        y: b.y,
        toX: e.x,
        toY: e.y,
      })
    }
    hurt(e, total, s)
  }
}
export function playCrossing(s, stick = { x: 0, y: 0 }) {
  if (s.result) return
  s.events = []
  const h = s.hero
  if (stick.x || stick.y || h.down) h.goal = null
  if (h.goal) {
    const d = dist(h.goal, h)
    if (d < 0.24) h.goal = null
    else stick = { x: (h.goal.x - h.x) / d, y: (h.goal.y - h.y) / d }
  }
  stepAllies(s, stick, R.march)
  visit(s)
  for (const b of s.banners)
    b.boost = !!b.hp && !h.down && dist(h, b) < 5.4
  if (s.scouting) {
    s.scoutTick++
    return
  }
  s.tick++
  spawn(s)
  s.walls = s.walls.map(drop)
  impacts(s)
  const front = []
  for (const e of s.enemies) {
    if (e.hp) foe(s, e, front)
    front.push(e)
  }
  allies(s)
  s.enemies = s.enemies.filter((e) => e.hp)
  if (s.mark && !s.enemies.some((e) => e.id === s.mark)) s.mark = 0
  if (s.passed >= R.limit) s.result = 'road'
  else if (s.falls >= F.falls) s.result = 'dara'
  else if (s.tick % 600 === 0) {
    s.wagons++
    s.events.push({ type: 'wagon', x: 40, y: 21 })
    if (s.wagons === 3) s.result = 'win'
  }
}
