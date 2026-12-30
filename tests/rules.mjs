import assert from 'node:assert/strict'
import { FIELD as F, STEP, MODES } from '../web/data/field.js'
import {
  createBattle,
  step,
  time,
  wet,
  order,
  rotate,
  flood,
  dist,
  count,
} from '../web/js/rules/battle.js'
import { checkCopy, defaults } from '../web/js/phone.js'

const advance = (s, steps) => {
  for (let n = 0; n < steps; n++) step(s)
}
assert.equal(STEP, 0.05)
assert.equal(F.duration, 180)
assert.equal(F.limit, 20)
assert.equal(F.falls, 3)
assert.equal(F.groups, 18)
assert.equal(F.cooldown, 23)
function robot(mode, defend = true, delay = 0) {
  const s = createBattle(mode)
  let wait = 0
  while (!s.result) {
    if (defend && s.tick < 34) {
      const k = (40 - s.hero.x) / (F.heroSpeed * STEP)
      if (mode === 'above' && s.tick === 0)
        order(s, 'dara', { x: 40, y: 42 })
      step(s, { x: k, y: k })
      continue
    }
    if (
      defend &&
      s.cool === 0 &&
      s.enemies.some((e) => !e.washed && wet(e)) &&
      wait++ >= delay
    ) {
      assert(flood(s))
      wait = 0
    }
    step(s)
    assert(s.tick <= 3600)
    assert(
      s.enemies.every(
        (e) => Number.isFinite(e.x + e.y + e.hp) && e.hp > 0
      )
    )
    assert(s.banners.every((b) => count(b) <= 16 && count(b) >= 0))
  }
  return s
}
const expected = robot('above')
for (const id of Object.keys(MODES).filter(
  (id) => id !== 'crossing' && id !== 'road'
)) {
  const idle = robot(id, false)
  assert.equal(idle.result, 'road')
  assert(idle.passed >= 20)
  const s = robot(id)
  assert.equal(s.result, 'win')
  assert.equal(s.tick, 3600)
  assert(s.casts >= 6)
  assert(s.washed > 0)
  const common = { ...s, mode: 'above' }
  assert.deepEqual(common, expected)
  console.log(
    id,
    'idle lost at',
    time(idle).toFixed(2),
    'river won at',
    time(s),
    'with',
    s.casts,
    'floods'
  )
}
const s = createBattle('command')
const p = s.banners[0]
const start = { ...s.hero }
for (let i = 0; i < 20; i++) step(s, { x: 1, y: 1 })
assert(Math.abs(dist(start, s.hero) - 4.2) < 0.00001)
assert(order(s, p.id))
assert(p.follow)
rotate(s, 1)
assert.equal(s.turn, 1)
assert(order(s, p.id, { x: 34, y: 50 }))
advance(s, 100)
assert(p.planted && dist(p, { x: 34, y: 50 }) < 0.05)
assert(!order(createBattle('alone'), 'pikes', p))
assert(!order(createBattle('above'), 'shields'))
const a = createBattle('above')
assert(order(a, 'dara', { x: 41, y: 24 }))
advance(a, 90)
assert(!flood(a))
const river = createBattle('alone')
river.hero.y = 42
river.enemies.forEach((e, i) => {
  e.y = 61
  e.x = 37 + 6 * i
})
assert(flood(river) && !flood(river))

step(river)
assert.equal(river.washed, 10)
advance(river, 25)
for (let i = 0; i < 2; i++) {
  const e = river.enemies[i]
  assert.equal(e.x, e.fromX + 15)
  assert(e.y >= F.far)
}
advance(river, 134)
assert.equal(river.water, 0)
assert(!flood(river))
advance(river, 300)
assert.equal(river.cool, 0)
assert(flood(river))
const copy = JSON.parse(
  JSON.stringify({
    app: 'borrowed-thunder',
    games: { alone: river },
    prefs: defaults,
  })
)
checkCopy(copy)
advance(river, 210)
advance(copy.games.alone, 210)
assert.deepEqual(river, copy.games.alone)
assert.throws(() => checkCopy({ app: 'wrong' }))
const fallen = createBattle('alone')
fallen.falls = 2
fallen.hero.hp = 1
Object.assign(fallen.enemies[0], {
  x: F.heroX,
  y: F.heroY,
  warning: 0.05,
})
step(fallen)
assert.equal(fallen.result, 'dara')
const end = fallen.tick
advance(fallen, 10)
assert.equal(end, fallen.tick)
console.log(
  'Orders, movement, sweeping, saves and fall limit verified.'
)
