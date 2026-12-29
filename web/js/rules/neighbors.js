import { FRIENDS, IDS, FORD as R, side } from '../../data/crossing.js'
import { dist, hurt, count, drop } from './battle.js'

export function guide(raw = {}) {
  const only = (list) =>
    Array.isArray(list) ? IDS.filter((id) => list.includes(id)) : []
  const met = only(raw?.met)
  const slots = []
  for (const id of Array.isArray(raw?.slots) ? raw.slots : []) {
    if (
      met.includes(id) &&
      !slots.includes(id) &&
      slots.length < R.loanSlots
    )
      slots.push(id)
  }
  return { met, slots }
}
export function equip(book, id) {
  if (!book.met.includes(id)) return
  const i = book.slots.indexOf(id)
  if (i !== -1) book.slots.splice(i, 1)
  else {
    if (book.slots.length === R.loanSlots) book.slots.shift()
    book.slots.push(id)
  }
}
export function visit(s) {
  const h = s.hero
  for (const id of IDS) {
    const spirit = FRIENDS[id],
      loan = s.loans[id]
    loan.rest = drop(loan.rest)
    loan.returnIn = drop(loan.returnIn)
    if (h.down || dist(h, spirit) > R.callRadius) {
      loan.away = true
      continue
    }
    if (!s.book.met.includes(id)) {
      s.book.met.push(id)
      if (s.book.slots.length < R.loanSlots) equip(s.book, id)
      s.events.push({ type: 'bond', id, x: spirit.x, y: spirit.y })
    } else if (
      !s.scouting &&
      loan.away &&
      !loan.returnIn &&
      loan.n < R.charges
    ) {
      loan.away = false
      loan.n = R.charges
      loan.returnIn = 0
      s.events.push({ type: 'refill', id, x: spirit.x, y: spirit.y })
    }
  }
}
export function bestLane(s, id) {
  if (id === 'river' && s.walls.some((w) => w > 0))
    return s.walls[0] > 0 ? 0 : 1
  const falling = s.hazards.find((a) => !a.reflected)
  if (id === 'wind' && falling) return falling.lane
  if (id === 'stone' && s.walls.some((w) => w > 0))
    return s.walls[0] > 0 ? 1 : 0
  const scores = [0, 0]
  for (const a of s.enemies) {
    if (id === 'river' && (a.y < 45 || a.y > 68)) continue
    scores[a.lane] += count(a) * (a.y > 68 ? 0.2 : a.y < 54 ? 1.4 : 1)
  }
  return scores[0] === scores[1]
    ? side(s.hero.x)
    : Number(scores[1] > scores[0])
}
export function call(s, id, lane = bestLane(s, id)) {
  if (
    s.result ||
    s.scouting ||
    s.hero.down ||
    !s.book.slots.includes(id)
  )
    return false
  const loan = s.loans[id]
  if (!loan.n || loan.rest || !R.lanes[lane]) return false
  if (id === 'stone' && s.walls[lane]) return false
  loan.away = dist(s.hero, FRIENDS[id]) > R.callRadius
  loan.n--
  loan.rest = R.wait
  // Only spending the first charge starts the return clock.
  // A second or third cast cannot put a ready spring back on cooldown.
  if (loan.n === R.charges - 1) loan.returnIn = R.returnTime
  s.casts++
  const combo = id === 'river' && s.walls[lane] > 0
  const f = {
    type: combo ? 'burst' : id,
    lane,
    x: R.lanes[lane],
    y: 56,
    n: 0,
    turned: 0,
  }
  if (id === 'stone') s.walls[lane] = R.wall
  else {
    if (combo) {
      s.walls[lane] = 0
      s.combos++
    }
    const throwers = []
    if (id === 'wind') {
      for (const a of s.hazards) {
        if (a.lane !== lane || a.reflected) continue
        a.reflected = true
        a.age = 0
        a.progress = 0
        const e = s.enemies.find((e) => e.id === a.source)
        a.x = e?.x ?? a.ox
        a.y = e?.y ?? a.oy
        throwers.push(a.source)
        a.ox = a.px
        a.oy = a.py
        f.turned++
      }
      s.turned += f.turned
    }
    for (const e of s.enemies) {
      if (e.lane !== lane || e.hp <= 0) continue
      if (
        id === 'river' &&
        (e.y < (combo ? 34 : 45) || e.y > (combo ? 78 : 68))
      )
        continue
      // Hold the thrower at its release point during the return arc.
      if (throwers.includes(e.id)) {
        e.stun = 1.1
        e.push = 0
        continue
      }
      const before = count(e)
      hurt(e, id === 'wind' ? 175 : combo ? 1000 : 500, s)
      f.n += before - count(e)
      e.stun = 0.75
      e.push = id === 'wind' ? 17 : 10
      e.warning = 0
    }
    s.washed += f.n
  }
  s.events.push(f)
  return f
}
