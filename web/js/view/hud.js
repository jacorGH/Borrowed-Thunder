import { BANNERS, FIELD as F } from '../../data/field.js'
import { byId, clock } from '../home.js'
import { icon } from './icons.js'
import { drawMap } from './marks.js'
import { count, wet, inReach, time } from '../rules/battle.js'

function key(b, slot = false) {
  return `<button class="unit" data-id="${b.id}" style="--c:${b.color}"
  aria-label="${b.name}${slot ? ' on wheel' : ''}">
   ${icon(b.id === 'dara' ? 'crook' : b.id)}<span>${b.name}</span>${slot ? '' : '<i></i>'}
 </button>`
}
export function buildHud(mode, prefs) {
  const bar = byId('hud')
  bar.hidden = false
  bar.className = mode + (prefs.left ? ' left' : '')
  bar.style.setProperty('--size', prefs.size / 100)
  bar.style.setProperty('--alpha', prefs.opacity / 100)
  const command = mode === 'command',
    above = mode === 'above'
  bar.innerHTML = `
 <div id="bar">
   <div class="plate" id="totals">
    <div><small>Passed</small><b id="passed"></b></div>
    <div><small>Falls</small><b id="falls"></b></div>
   </div>
   <div class="plate" id="clock"><small>Last wagon</small><b></b><i></i></div>
   <button id="map" class="disc" data-do="map" aria-label="Field map"><canvas id="mini" width="136" height="136"></canvas></button>
   <button class="disc" data-do="pause" aria-label="Pause">${icon('pause')}</button>
 </div>
 <div class="plate" id="status" hidden></div>
 <div class="plate" id="tip" hidden></div>
 <div id="roster">${BANNERS.map((b) => key(b)).join('')}${above ? key({ name: 'Dara', id: 'dara', color: '#ff977a' }) : ''}</div>
 ${above ? '<button id="centerView" class="disc" data-do="center" aria-label="Center on ford">' + icon('aim') + '</button>' : '<div id="stick"></div>'}
 ${
   command
     ? `<div id="wheel">
   <button id="turn" class="disc" aria-label="Call all or rotate">${icon('turn')}</button>
   ${BANNERS.map((b) => key(b, true)).join('')}
 </div>`
     : ''
 }
 <button id="flood" aria-label="Flood">${icon('flood')}<span></span></button>
 <div id="hp" class="plate"><span>Dara</span><i></i><i></i><i></i><i></i></div>
 <button class="plate" id="frozen" data-do="resume" hidden>${icon('play')}Resume</button>`
}
function write(el, txt) {
  if (el.textContent !== txt) el.textContent = txt
}
export function updateHud(s, c, v) {
  write(byId('passed'), s.passed + ' / ' + F.limit)
  write(byId('falls'), s.falls + ' / ' + F.falls)
  write(byId('clock').querySelector('b'), clock(time(s)))
  byId('clock').querySelector('i').style.width =
    (100 * time(s)) / F.duration + '%'
  const keys = byId('hud').querySelectorAll('[data-id]')
  keys.forEach((el) => {
    const id = el.dataset.id
    const i = BANNERS.findIndex((a) => a.id === id)
    const b = i < 0 ? s.hero : s.banners[i]
    const wheel = el.parentNode.id === 'wheel'
    el.classList.toggle('out', !b.hp)
    el.classList.toggle('selected', c.selected === id)
    el.classList.toggle('follow', !!b.follow)
    if (!wheel) {
      el.style.setProperty(
        '--hp',
        (i < 0 ? b.hp / 4 : count(b) / 16) * 100 + '%'
      )
      if (s.mode === 'command') el.hidden = b.follow || !b.hp
    } else {
      const n = (BANNERS[i].slot + s.turn) % 4
      el.style.setProperty('--dx', [0, 1, 0, -1][n])
      el.style.setProperty('--dy', [-1, 0, 1, 0][n])
    }
  })
  const hot = s.enemies.some((e) => wet(e) && !e.washed)
  const ready = !s.cool && inReach(s)
  const f = byId('flood')
  f.className = ready ? (hot ? 'hot' : '') : 'dry'
  write(
    f.lastElementChild,
    s.water
      ? 'Flood ' + Math.ceil(s.water)
      : s.cool
        ? Math.ceil(s.cool) + 's'
        : 'Flood'
  )
  if (byId('stick')) byId('stick').hidden = !!c.joystick
  ;[...byId('hp').querySelectorAll('i')].forEach((el, i) =>
    el.classList.toggle('empty', i >= s.hero.hp)
  )
  const need = Math.max(0, Math.ceil(F.bank - F.distance - s.hero.y))
  const call = 'Tap Dara, then the gold ring'
  const msg = s.hero.down
    ? 'Dara returns in ' + Math.ceil(s.hero.down) + 's'
    : c.selected
      ? (c.aim ? 'Release to plant' : 'Tap a destination') +
        (c.frozen ? '' : ' · ⅕ speed')
      : c.slow
        ? 'Turning · ⅕ speed'
        : s.water
          ? 'Flood · ' +
            Math.ceil(s.water) +
            's  /  ' +
            (s.washed - s.lastSweep) +
            ' swept away'
          : need && !s.cool && (!c.tip || s.mode === 'above')
            ? s.mode === 'above'
              ? call
              : 'Move Dara ' + need + ' m toward the river'
            : hot && ready
              ? 'Walkers in the ford · Flood now'
              : hot && !s.cool
                ? 'Move Dara toward the river'
                : ''
  byId('status').hidden = !msg || c.frozen
  write(byId('status'), msg)
  byId('tip').hidden = !c.tip || c.frozen
  write(byId('tip'), c.tip || '')
  byId('frozen').hidden = !c.frozen
  drawMap(byId('mini'), s, v)
}
