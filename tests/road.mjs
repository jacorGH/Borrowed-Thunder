import assert from 'node:assert/strict'
import {
  adventure,
  walk,
  act,
  task,
  decide,
  travel,
  retry,
  changeLevel,
  validRoad,
} from '../web/js/road/story.js'
import { point, distance as dist } from '../web/js/road/land.js'
import { defaults, checkCopy } from '../web/js/phone.js'
function steps(s, n) {
  for (let k = 0; k < n; k++) {
    walk(s, { x: 0, y: 0 })
    s.events = []
  }
}
function use(s, expect, response = 'ok') {
  act(s, 'action')
  assert.equal(s.talk, expect, 'Action in ' + task(s)[0])
  decide(s, response)
}
function go(s, id) {
  travel(s, point(id), id)
  for (let i = 0; i < 340 && s.hero.goal && !s.lost; i++) steps(s, 1)
}
const copy = (s) =>
  checkCopy(
    JSON.parse(
      JSON.stringify({
        app: 'borrowed-thunder',
        games: { road: s },
        prefs: defaults,
      })
    )
  ).games.road
function fight(s, foes) {
  for (let i = 0; i < 60 && !s.lost; i++) {
    const a = foes
      .filter((e) => e.hp)
      .sort((a, b) => dist(a, s.hero) - dist(b, s.hero))[0]
    if (!a) return
    if (s.pledge) {
      // Rotate loans, save the second heal until someone is hurt.
      if (
        s.stone &&
        s.loans.stone &&
        !s.rest.stone &&
        dist(a, s.hero) < 5.7
      )
        act(s, 'stone')
      if (s.river && s.loans.river && !s.rest.river && s.hero.hp <= 3)
        act(s, 'river')
      if (!a.hp) continue
    }
    if (dist(a, s.hero) < 3.72) act(s, 'action')
    else travel(s, a)
    steps(s, 8)
  }
}
const trial = adventure()
steps(trial, 2700)
assert(!trial.free && !trial.result)
use(trial, 'bucket')
travel(trial, { x: 28, y: 21 })
for (let i = 0; i < 100 && trial.enemies[0].wind !== 7; i++)
  steps(trial, 1)
act(trial, 'roll', { x: 1, y: 0 })
steps(trial, 7)
assert.equal(trial.dodges, 1)
assert.equal(trial.hero.hp, 4)
act(trial, 'action')
assert.equal(trial.hero.rest, 7)
assert.equal(
  trial.enemies[0].hp,
  0,
  'a dodge counter should reach the scout'
)
assert(validRoad(trial))
assert.throws(() => copy({ ...trial, team: [{}] }))
changeLevel(trial, 'fierce')
assert.equal(trial.enemies[6].max, 17)
changeLevel(trial, 'gentle')
assert.equal(trial.enemies[6].max, 14)
console.log(
  'Idle opening, dodge, counter, difficulty and bad copy verified.'
)
function scout(mode) {
  const s = adventure()
  use(s, 'bucket')
  travel(s, point('camp'))
  steps(s, 180)
  assert(s.hero.y <= 44 && !s.bridge)
  if (s.lost) retry(s)
  if (mode !== 'river') {
    go(s, 'stone')
    use(s, 'heard')
    go(s, 'bell')
    use(s, 'bell')
    go(s, 'stone')
    use(s, 'stone')
  }
  if (mode !== 'mill') {
    go(s, 'river')
    fight(s, [s.enemies[1]])
    go(s, 'river')
    use(s, 'river')
  }
  if (mode === 'both') {
    go(s, 'plans')
    fight(s, [s.enemies[2]])
    go(s, 'plans')
    use(s, 'hint')
    act(s, 'river')
    assert(!s.opened)
    steps(s, 46)
    act(s, 'stone')
    steps(s, 10)
    act(s, 'river')
    assert(s.opened)
    use(s, 'plans')
  }
  go(s, 'ford')
  use(s, 'ford', mode === 'mill' ? 'stone' : 'river')
  assert(s.bridge)
  go(s, 'camp')
  use(s, 'camp', mode)
  assert.equal(s.team.length, mode === 'both' ? 4 : 2)
  return copy(s)
}
for (const mode of ['mill', 'river', 'both']) {
  const s = scout(mode)
  const idle = copy(s)
  go(idle, 'gate')
  steps(idle, 1300)
  assert(idle.lost && !idle.result)
  assert(idle.enemies[6].hp >= 1)
  retry(idle)
  assert.equal(idle.pledge, mode)
  assert.equal(idle.plans, s.plans)
  assert.equal(idle.hero.hp, 4)
  assert.equal(idle.stone, s.stone)
  assert.equal(idle.river, s.river)
  act(s, 'order', {}, { x: 28, y: 71 })
  travel(s, { x: 28, y: 66 })
  steps(s, 44)
  const first = s.river && !s.stone ? 'river' : 'stone'
  act(s, first)
  assert.equal(s.loans[first], 2)
  assert.equal(s.echo.id, first)
  steps(s, 5)
  if (mode === 'both') {
    act(s, 'river')
    assert(s.events.some((e) => e.type === 'burst' && e.reach === 8))
  }
  steps(s, 10)
  fight(s, s.enemies.slice(3))
  assert(!s.lost, 'lost ' + mode)
  assert(s.enemies.slice(3).every((e) => !e.hp))
  go(s, 'gate')
  use(s, 'gate', 'finish')
  assert.equal(s.result, 'win')
  console.log(
    mode,
    'rescued',
    s.tick / 20,
    'seconds of simulation,',
    s.hero.hp,
    'hp,',
    s.flanks,
    'flanks'
  )
}
