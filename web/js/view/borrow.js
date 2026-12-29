import { FRIENDS, IDS, high, direction } from '../../data/crossing.js'
import { byId } from '../home.js'
import { icon } from './icons.js'
import { bestLane } from '../rules/neighbors.js'

export const scoutBar = `
<button class="plate" id="journal" data-do="guide">${icon('neighbors')}<span></span></button>
<button class="plate" id="begin" data-do="begin">Start</button>`
export const powers =
  '<div id="powers">' +
  IDS.map((id) => {
    const f = FRIENDS[id]
    return `<button hidden data-power="${id}" style="--c:${f.color}" aria-label="${f.power}">
 ${icon(f.icon)}<span></span><i></i></button>`
  }).join('') +
  '</div>'

export function borrowHud(s, c, write) {
  const scout = s.scouting
  byId('journal').hidden = byId('begin').hidden = !scout
  byId('totals').hidden = byId('clock').hidden = scout
  write(
    byId('journal').querySelector('span'),
    'Spirits ' + s.book.met.length + '/3'
  )
  write(byId('clock').querySelector('small'), s.wagons + '/3 safe')
  for (const el of byId('powers').children) {
    const id = el.dataset.power
    const i = s.book.slots.indexOf(id)
    el.hidden = i < 0
    if (i < 0) continue
    el.style.order = i
    const f = FRIENDS[id],
      l = s.loans[id]
    el.className =
      c.spell === id ? 'aiming' : l.rest || !l.n ? 'spent' : ''
    write(
      el.querySelector('span'),
      !l.n ? 'Refill' : l.rest ? Math.ceil(l.rest) + 's' : f.power
    )
    write(el.querySelector('i'), '●'.repeat(l.n) + '○'.repeat(3 - l.n))
  }
}
export function situation(s, c) {
  const b = s.banners[2],
    crest = high(b) && b.planted
  if (c.spell)
    return (
      FRIENDS[c.spell].power + ' · ' + direction(c.bank) + ' · ⅕ speed'
    )
  if (s.scouting) {
    if (s.hero.goal) return 'Walking to the circle'
    if (!s.book.met.length) return 'Tap a glowing spirit to meet it'
    if (s.book.met.length < 2)
      return 'Find a second spirit before you start'
    if (s.book.slots.length < 2)
      return 'Tap Spirits and choose two powers'
    if (!crest && !b.goal) return 'Drag Slings to the gold ridge'
    return 'Tap Start to guard the wagons'
  }
  const has = (id) =>
    s.book.slots.includes(id) && s.loans[id].n && !s.loans[id].rest
  const falling = s.hazards.find((a) => !a.reflected)
  if (falling) {
    if (has('wind')) return 'Gust now · Return the stone'
    const shield = s.banners[1]
    const blocked =
      shield.hp &&
      shield.planted &&
      Math.hypot(shield.x - falling.x, shield.y - falling.y) < 1.5
    if (
      blocked &&
      !s.hero.down &&
      Math.hypot(s.hero.x - falling.x, s.hero.y - falling.y) > 4
    )
      return 'Shields braced · Keep clear'
    return 'Dodge the red circle'
  }
  if (s.hero.goal) return 'Moving · Drag the stick to take over'
  const wall = s.walls.findIndex((n) => n > 0)
  if (
    wall >= 0 &&
    has('river') &&
    s.enemies.some((e) => e.lane === wall && e.y < 69)
  )
    return 'Flood breaks the ' + direction(wall).toLowerCase() + ' wall'
  if (s.tick > 220 && s.tick < 309 && s.banners.some((b) => b.boost))
    return '+ · Dara strengthens nearby troops'
  if (s.tick < 120 && !s.casts && s.book.slots.length)
    return 'Tap a power or drag it to a ford'
  if (!s.book.met.length && s.tick < 150)
    return 'Walk into the lights for powers'
  if (s.tick < 240 && b.hp && !crest && !b.goal)
    return 'Plant Slings on the gold ridge'
  const idle = s.book.slots.find(
    (id) => !s.loans[id].n && !s.loans[id].returnIn
  )
  if (idle && s.tick % 220 < 90)
    return 'Tap Refill to return to the circle'
  if (has('river') && s.tick % 140 < 50) {
    const bank = bestLane(s, 'river')
    if (s.enemies.some((e) => e.lane === bank && e.y > 49 && e.y < 66))
      return 'Flood ready · ' + direction(bank)
  }
  return ''
}
