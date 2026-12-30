import { point, sites, legal, distance as d } from './land.js'
import {
  actor,
  enemies,
  recruit,
  effect,
  closest,
  stepRoad,
  swing,
  dodge,
  magic,
  command,
} from './combat.js'

export const levels = ['gentle', 'normal', 'fierce']
export const heroAt = (x, y) => ({
  ...actor(x, y, 4, 'hero'),
  chain: 0,
  combo: 0,
  riposte: 0,
  tired: 0,
  roll: 0,
  dir: { x: 0, y: 1 },
  immune: 0,
  goal: null,
})
export function adventure(level = 'normal') {
  return {
    mode: 'road',
    tick: 0,
    level,
    hero: heroAt(26.6, 10.7),
    mule: actor(28, 13, 1, 'mule'),
    enemies: enemies(level),
    team: [],
    free: false,
    heard: false,
    bell: false,
    stone: false,
    river: false,
    plans: false,
    opened: false,
    plug: 0,
    bridge: '',
    pledge: '',
    flag: null,
    focus: null,
    lesson: '',
    echo: null,
    crag: 0,
    loans: { stone: 0, river: 0 },
    rest: { stone: 0, river: 0 },
    flanks: 0,
    dodges: 0,
    falls: 0,
    lost: false,
    events: [],
    result: '',
    tips: {},
    seen: [],
    seek: '',
    talk: '',
    goats: 0,
  }
}
export function validRoad(s) {
  const finite = (n) => Number.isFinite(n) && Math.abs(n) < 1e8
  const loc = (p) => p && finite(p.x) && finite(p.y)
  const unit = (a) =>
    loc(a) &&
    [a.hp, a.max, a.wind, a.rest, a.stun, a.flash].every(finite) &&
    a.hp >= 0 &&
    a.hp <= a.max &&
    (!a.wind || loc(a.aim))
  const base = enemies('normal')
  return (
    s?.mode === 'road' &&
    !s.result &&
    Number.isSafeInteger(s.tick) &&
    s.tick >= 0 &&
    levels.includes(s.level) &&
    unit(s.hero) &&
    Number.isInteger(s.hero.hp) &&
    s.hero.hp <= 4 &&
    unit(s.mule) &&
    loc(s.hero.dir) &&
    (!s.hero.goal || loc(s.hero.goal)) &&
    (!s.flag || loc(s.flag)) &&
    (!s.echo || loc(s.echo)) &&
    (!s.seek || Object.hasOwn(sites, s.seek)) &&
    ['', 'mill', 'river', 'both'].includes(s.pledge) &&
    ['', 'stone', 'river'].includes(s.bridge) &&
    [
      '',
      'bucket',
      'stone',
      'bell',
      'river',
      'plans',
      'camp',
      'ford',
      'gate',
      'heard',
      'hint',
    ].includes(s.talk) &&
    Array.isArray(s.team) &&
    s.team.length <= 4 &&
    s.team.every(
      (a) => unit(a) && ['archer', 'shield'].includes(a.kind)
    ) &&
    Array.isArray(s.enemies) &&
    s.enemies.length === 7 &&
    s.enemies.every(
      (e, i) =>
        unit(e) && e.i === i && e.kind === base[i].kind && loc(e.home)
    ) &&
    ['stone', 'river'].every(
      (k) => finite(s.loans?.[k]) && finite(s.rest?.[k])
    ) &&
    [s.flanks, s.dodges, s.falls, s.goats, s.plug].every(finite) &&
    Array.isArray(s.events) &&
    Array.isArray(s.seen) &&
    s.tips &&
    typeof s.tips === 'object'
  )
}
export function changeLevel(s, id) {
  if (s.level === id) return
  s.level = id
  const next = enemies(id)
  for (const e of s.enemies) {
    const max = next[e.i].max
    if (e.hp) e.hp = Math.max(1, e.hp + max - e.max)
    e.max = max
  }
}
export function retry(s) {
  const h = s.pledge
    ? point('camp')
    : s.bridge
      ? point('ford')
      : { x: 26.6, y: 10.7 }
  s.falls++
  s.lost = false
  s.hero = heroAt(h.x, h.y)
  if (s.free) Object.assign(s.mule, h)
  s.focus = null
  s.flag = null
  s.echo = null
  s.lesson = ''
  s.events = []
  s.plug = 0
  s.crag = 0
  s.seek = ''
  s.enemies = enemies(s.level).map((e, i) =>
    s.enemies[i].hp ? e : s.enemies[i]
  )
  if (s.pledge) recruit(s)
  refill(s)
}
export function goal(s) {
  if (!s.free) return ['Free Bucket', 'bucket']
  if (!s.plans && d(s.hero, point('plans')) < 4.3)
    return [
      s.opened ? 'Search the cellar' : 'The flooded cellar',
      'plans',
    ]
  if (s.pledge) {
    if (s.enemies[6].hp === 1) return ['Strike the Reader', 'gate']
    if (s.enemies.some((e) => e.camp && e.hp))
      return ['Clear the mill yard', 'gate']
    return ['Unbar the mill gate', 'gate']
  }
  if (s.bridge) return ['Meet the miller', 'camp']
  if (s.river || s.stone) return ['Cross the river', 'ford']
  if (s.heard && !s.bell) return ['Ring the pasture bell', 'bell']
  if (s.bell) return ['Return to Old Shoulder', 'stone']
  return ['Find a wild spirit', s.hero.x > 28 ? 'river' : 'stone']
}
export function points(s) {
  if (!s.free) return ['bucket']
  const pins = []
  if (!s.stone) pins.push('stone')
  if (!s.bell) pins.push('bell')
  if (!s.river) pins.push('river')
  if (
    !s.plans &&
    (s.seen.includes('plans') || d(s.hero, point('plans')) < 8)
  )
    pins.push('plans')
  if (s.river || s.stone) pins.push('ford')
  if (s.bridge) pins.push('camp')
  if (s.pledge) pins.push('gate')
  return pins
}
export function near(s) {
  return points(s)
    .filter((id) => d(s.hero, point(id)) < 3.35)
    .sort((a, b) => d(s.hero, point(a)) - d(s.hero, point(b)))[0]
}
export function task(s) {
  const id = near(s)
  const e = closest(s.enemies, s.hero, 3.8)
  if (s.hero.riposte && e) return ['Counter', 'crook']
  if (e && (!e.camp || s.pledge)) return ['Strike', 'crook']
  if (id === 'gate' && s.enemies.some((e) => e.camp && e.hp))
    return ['Strike', 'crook']
  const acts = {
    bucket: ['Unsnare', 'crook'],
    stone: ['Speak', 'neighbors'],
    river: ['Unchain', 'crook'],
    bell: ['Ring', 'aim'],
    gate: ['Unlock', 'pin'],
    plans: [s.opened ? 'Search' : 'Inspect', 'book'],
    ford: s.bridge ? ['Refill', 'neighbors'] : ['Cross', 'flood'],
    camp: s.pledge ? ['Rest', 'neighbors'] : ['Talk', 'book'],
  }
  return acts[id] || ['Strike', 'crook']
}
export function travel(s, to, id = '') {
  const h = s.hero
  if (!s.bridge && to.y > 44) to = point('ford')
  if (to.y > 44 && to.y < 51) to = { x: 28, y: to.y >= 47.5 ? 51 : 44 }
  if (id && id !== 'bucket' && id !== 'ford')
    to = { x: to.x + (h.x > to.x ? 1.16 : -1.16), y: to.y - 1.8 }
  if (id === 'bucket') to = { x: 26.6, y: 10.7 }
  h.goal = legal(s, to.x, to.y)
  s.seek = id
  effect(s, 'pick', h.goal)
}
function refill(s) {
  for (const k of ['stone', 'river']) {
    s.loans[k] = s[k] ? 3 : 0
    s.rest[k] = 0
  }
}
function openRoad(s, id) {
  s.hero.goal = null
  s.talk = id
  effect(s, 'pick', s.hero)
}
function use(s, id) {
  const h = s.hero
  if (id === 'bucket') {
    s.free = true
    effect(s, 'swing', h, { angle: Math.PI / 2 })
  } else if (id === 'stone' && !s.bell) {
    s.heard = true
    id = 'heard'
  } else if (id === 'stone' || id === 'river') {
    if (id === 'river' && s.enemies[1].hp) {
      effect(s, 'warning', h, {
        text: 'Beat the keeper guarding the chain',
      })
      return
    }
    s[id] = true
    s.loans[id] = 3
    effect(s, 'bond', point(id), { id })
  } else if (id === 'bell') {
    s.bell = true
    s.goats = 55
    effect(s, 'bell', h)
  } else if (id === 'plans') {
    if (!s.opened) {
      id = 'hint'
      refill(s)
    } else {
      s.plans = true
      effect(s, 'bond', h)
    }
  } else if (
    (id === 'ford' && s.bridge) ||
    (id === 'camp' && s.pledge)
  ) {
    refill(s)
    if (id === 'camp') {
      h.hp = 4
      for (const a of s.team) {
        a.hp = a.max
        a.x = h.x
        a.y = h.y
      }
      s.flag = null
      s.focus = null
    }
    effect(s, 'refill', h, {
      text:
        id === 'camp'
          ? 'Company rested · loans full'
          : 'All loans refilled',
    })
    return
  } else if (id === 'gate') {
    if (s.enemies.some((e) => e.camp && e.hp)) {
      effect(s, 'warning', h, { text: 'Defeat the remaining guards' })
      return
    }
  }
  openRoad(s, id)
}
export function act(s, key, stick = { x: 0, y: 0 }, where) {
  if (s.result || s.lost || s.talk) return
  s.seek = ''
  if (key === 'move') travel(s, where)
  if (key === 'order') command(s, where)
  if (key === 'roll') dodge(s, stick)
  if (key === 'stone' || key === 'river') magic(s, key)
  if (key === 'action') {
    const id = near(s)
    if (id && !['Strike', 'Counter'].includes(task(s)[0])) use(s, id)
    else swing(s)
  }
}
export function decide(s, choice) {
  if (!s.talk) return
  const id = s.talk
  s.talk = ''
  if (
    id === 'ford' &&
    s[choice] &&
    ['stone', 'river'].includes(choice)
  ) {
    s.bridge = choice
    effect(s, choice, point('ford'), {
      text:
        choice === 'stone'
          ? 'Stepping stones rose'
          : 'Linn parted the stream',
      reach: 6,
    })
    refill(s)
  } else if (
    id === 'camp' &&
    (['mill', 'river'].includes(choice) ||
      (choice === 'both' && s.plans))
  ) {
    s.pledge = choice
    recruit(s)
    refill(s)
    s.hero.hp = 4
    effect(s, 'order', s.hero, { text: 'Your company is ready' })
  } else if (id === 'gate' && choice === 'finish') {
    s.result = 'win'
  }
}
export function walk(s, stick) {
  if (s.lost || s.talk || s.result) return
  s.tick++
  if (s.goats) s.goats--
  if (stick.x || stick.y) s.seek = ''
  stepRoad(s, stick)
  if (!s.seen.includes('plans') && d(s.hero, point('plans')) < 7.6)
    s.seen.push('plans')
  if (!s.hero.goal) s.seek = ''
}
export const directions = {
  bucket:
    'The red cord has caught Bucket’s pack. Step close and tap Unsnare.',
  stone:
    'Old Shoulder lives on the western hill. Look for the two goats.',
  bell: 'Find the brass bell southwest of Old Shoulder.',
  river:
    'The mill chain pins Linn to the east bank. Defeat the keeper and pull the chain.',
  plans:
    'The flooded cellar holds a secret. Look for two marks on the beam.',
  ford: 'Use Cross at the broken bridge. Visit either trail before going north.',
  camp: 'Cross the river. Speak with Hesper at the fire to gather a company.',
  gate: 'Clear the four Rote in the yard. Open the timber gate to bring the mill hands home.',
}
export function story(s) {
  const info = (speaker, line, reply = 'Go on', portrait = 'hero') => ({
    speaker,
    line,
    portrait,
    answers: [[reply, 'ok']],
  })
  switch (s.talk) {
    case 'bucket':
      return info(
        'A bell upriver',
        'My mule spits the red cord at my feet. Across the river, the mill bell rings three times. The hands are trapped.\n\nI scratch his ears. “You pick. A rock with a headache out west, or the voice in the water to the east?”',
        'Take the trail',
        'mule'
      )
    case 'heard':
      return info(
        'Old Shoulder',
        '“I held this hill up for six hundred years. I can manage the hill. It’s the hooves.”\n\nA pair of goats stare down at me. “Ring the dinner bell down southwest and I’ll carry you over the river.”',
        'Find the bell',
        'stone'
      )
    case 'stone':
      return info(
        'Old Shoulder',
        '“Hear that? Nothing. Glorious.” A pebble climbs into my pocket.\n\n“Take a little of my weight. Raise steps at the broken bridge or pin your enemies to the dirt.”',
        'Borrow Stone',
        'stone'
      )
    case 'bell':
      return info(
        'The dinner bell',
        'At the very first note the goats come hurtling down the hillside. The hill itself lets out a long, satisfied sigh.',
        'Visit Old Shoulder',
        'goat'
      )
    case 'river':
      return info(
        'Linn',
        'I slip the crook under the chain. Something laughs beneath the water.\n\n“Every master I ever had wanted to keep me. You opened the lock. I’ll part the river for you. My current heals friends and sweeps enemies away.”',
        'Borrow River',
        'river'
      )
    case 'hint':
      return info(
        'A flooded cellar',
        'A beam bears two marks. A mountain, then a wave. A trickle of water bubbles up through the stones.\n\n“Bucket, we could dam the leak with Stone and sweep the water out with River.”' +
          (s.river && s.stone
            ? ' The spring has filled both loans.'
            : ' We need both spirits.'),
        'Back to the cellar',
        'mule'
      )
    case 'plans':
      return info(
        'The drowned cellar',
        'Bucket noses a tin tube out of the rubble. Inside is a sketch for a floating wheel. The current can grind the grain without a dam.\n\nI tuck it under my coat for the miller.',
        'Keep the drawing',
        'mule'
      )
    case 'ford':
      return {
        speaker: 'The missing span',
        portrait: s.stone ? 'stone' : 'river',
        line: 'The bridge is gone. Across the water a lantern waves. A familiar voice offers to get us across.\n\nChoose how to cross. You can refill both loans here.',
        answers: [
          ...(s.stone ? [['Raise stepping stones', 'stone']] : []),
          ...(s.river ? [['Part the river', 'river']] : []),
          ['Explore first', 'later'],
        ],
      }
    case 'camp':
      return {
        speaker: 'Hesper',
        portrait: 'miller',
        line:
          '“They barred the hands inside my mill. My archers will follow you if you keep our dam. Break it and the ferry guards will come instead, but how will I feed the valley?”' +
          (s.plans
            ? '\n\nI show her the floating wheel. “That might just work.”'
            : '\n\n“The lost millwright kept his drawings west of the river crossing.”'),
        answers: [
          ...(s.plans
            ? [['Build the wheel · both crews', 'both']]
            : []),
          ['Keep the dam · archers', 'mill'],
          ['Free the river · guards & healing', 'river'],
          ['Explore first', 'later'],
        ],
      }
    case 'gate':
      return info(
        'From inside the mill',
        '“Who sent you? The captain?”\n\nI lift the bar with my crook. Bucket sticks his long face through the gap.\n\n“No,” I say. “He did.”',
        'Bring them home',
        'mule'
      )
  }
}
