import assert from 'node:assert/strict'
import {
  crossing,
  playCrossing,
  begin,
  sight,
  flank,
  flankOrder,
} from '../web/js/rules/crossing.js'
import { order, time, dist } from '../web/js/rules/battle.js'
import {
  call,
  bestLane,
  guide,
  equip,
} from '../web/js/rules/neighbors.js'
import { FORD, IDS, FRIENDS } from '../web/data/crossing.js'
import { defaults, checkCopy } from '../web/js/phone.js'

const profile = { met: IDS, slots: ['stone', 'river'] }
function run(s, n) {
  for (let j = 0; j < n; j++) playCrossing(s)
}
function travel(s, id) {
  const { x, y } = FRIENDS[id]
  s.hero.goal = { x, y }
  run(s, 100)
  assert(dist(s.hero, FRIENDS[id]) < 0.25)
}
function copy(s) {
  const raw = JSON.stringify({
    app: 'borrowed-thunder',
    games: { crossing: s },
    prefs: { ...defaults, book: s.book },
  })
  return checkCopy(JSON.parse(raw)).games.crossing
}
const scout = crossing()
assert(!call(scout, 'stone'))
run(scout, 3000)
assert.equal(scout.tick, 0)
assert.equal(scout.enemies.length, 0)
for (const id of IDS) travel(scout, id)
assert.deepEqual(scout.book.met, IDS)
assert.deepEqual(scout.book.slots, ['river', 'stone'])
equip(scout.book, 'wind')
assert.deepEqual(scout.book.slots, ['stone', 'wind'])
assert.deepEqual(
  guide({
    met: ['bogus', 'wind'],
    slots: ['bogus', 'stone', 'wind', 'wind'],
  }),
  { met: ['wind'], slots: ['wind'] }
)
assert.deepEqual(copy(scout), scout)
assert(!call(scout, 'stone'))
begin(scout)
assert(!call(scout, 'river'))
assert(call(scout, 'wind'))
run(scout, 282)
assert.equal(
  scout.loans.wind.n,
  2,
  'Standing still should not refill a power'
)
travel(scout, 'stone')
travel(scout, 'wind')
assert.equal(scout.loans.wind.n, 3)
const second = copy(scout)
run(scout, 80)
run(second, 80)
assert.deepEqual(scout, second)
const bad = copy(second)
bad.loans.stone.n = -2
assert.throws(() => copy(bad))
const plain = crossing(profile)
const b = plain.banners[2]
assert.equal(sight(b), 21)
assert(order(plain, 'slings', FORD.hill))
assert.equal(sight(b), 15)
run(plain, 45)
assert.equal(sight(b), 34)
assert(
  flank(
    { x: 40, y: 50, id: 'slings' },
    { x: 34, y: 50, target: 'pikes' }
  )
)
assert(
  !flank(
    { x: 40, y: 38, id: 'slings' },
    { x: 34, y: 50, target: 'pikes' }
  )
)
begin(plain)
assert(!call(plain, 'wind'))
assert(call(plain, 'stone', 0))
assert(!call(plain, 'stone', 1))
assert.equal(bestLane(plain, 'river'), 0)
assert.equal(call(plain, 'river').type, 'burst')
assert.equal(plain.combos, 1)
assert.equal(plain.walls[0], 0)
assert(!call(plain, 'river', 1))
run(plain, 102)
assert(call(plain, 'stone', 1))
run(plain, FORD.wall * 20)
assert.equal(plain.walls[1], 0)
const duel = crossing(profile)
begin(duel)
const foe = duel.enemies[0]
Object.assign(foe, { x: 33, y: 51, target: 'pikes', hp: 1200 })
duel.banners[1].x = 41
assert.equal(flankOrder(duel, 'slings', foe), null)
assert.equal(flankOrder(duel, 'pikes', foe), null)
const side = flankOrder(duel, 'shields', foe)
assert(side && flank({ ...side, id: 'shields' }, foe))
assert(order(duel, 'shields', side))
run(duel, 45)
assert(duel.flanks > 0)
const reset = crossing(profile)
begin(reset)
for (let n = 0; n < 3; n++) {
  assert(call(reset, 'river'))
  if (n < 2) run(reset, 300)
}
assert.equal(reset.loans.river.returnIn, 0)
travel(reset, 'river')
assert.equal(reset.loans.river.n, 3)
const wind = crossing({ met: IDS, slots: ['wind', 'stone'] })
begin(wind)
while (!wind.hazards.length && !wind.result) playCrossing(wind)
assert(wind.hazards.length)
const a = wind.hazards[0],
  source = a.source
run(wind, 17)
assert(call(wind, 'wind').turned > 0)
assert(
  a.reflected && a.x === wind.enemies.find((e) => e.id === source).x
)
run(wind, 23)
assert(!wind.enemies.some((e) => e.id === source))
console.log(
  'Discovery, loans, refills, saves, ridge, flank and reflections verified.'
)
function robot(kind) {
  const g = crossing(
    kind === 'wind' ? { met: IDS, slots: ['wind', 'stone'] } : profile
  )
  if (['pair', 'wind', 'moving'].includes(kind))
    order(g, 'slings', FORD.hill)
  if (kind === 'moving') {
    order(g, 'pikes', { x: 47, y: 47 })
    order(g, 'shields', { x: 33, y: 47 })
  }
  begin(g)
  let n = 0
  while (!g.result) {
    assert(++n <= 1800)
    const hit = g.enemies.some((e) => e.y < 64)
    if (kind === 'single' && hit) call(g, 'river')
    if (['pair', 'moving'].includes(kind) && hit) {
      if (g.tick > 100 && !g.loans.river.rest && !g.loans.stone.rest)
        call(g, 'stone', bestLane(g, 'river'))
      if (g.tick > 130) call(g, 'river')
    }
    if (kind === 'wind') {
      if (g.hazards.some((a) => !a.reflected)) call(g, 'wind')
      if (g.enemies.some((e) => e.y < 62)) call(g, 'stone')
    }
    const target =
      kind === 'moving'
        ? FRIENDS[g.tick % 500 < 250 ? 'river' : 'stone']
        : g.hero
    playCrossing(g, { x: target.x - g.hero.x, y: target.y - g.hero.y })
    if (g.tick === 600) assert.equal(g.wagons, 1)
    if (g.tick === 1200) assert.equal(g.wagons, 2)
    for (const id of IDS)
      assert(g.loans[id].n >= 0 && g.loans[id].n <= 3)
  }
  const end = JSON.stringify(g)
  run(g, 20)
  assert.equal(end, JSON.stringify(g))
  console.log(
    kind,
    g.result,
    time(g),
    'seconds',
    g.passed,
    'passed',
    g.casts,
    'casts',
    g.combos,
    'bursts',
    g.turned,
    'returns',
    g.braced,
    'braces'
  )
  return g
}
assert.equal(robot('idle').result, 'road')
assert.equal(robot('single').result, 'road')
assert.equal(robot('pair').wagons, 3)
const guard = robot('wind')
assert(guard.turned > 0 && guard.braced > 0 && guard.result === 'win')
const moving = robot('moving')
assert(moving.casts > 6 && moving.result === 'win')
