import {
  adventure,
  walk,
  decide,
  retry,
  changeLevel,
  travel,
} from './road/story.js'
import { point } from './road/land.js'
import { buildRoad, updateRoad, roadPanel } from './road/interface.js'
import { roadInput } from './road/input.js'
import { crossing, playCrossing, begin } from './rules/crossing.js'
import { call, equip, guide } from './rules/neighbors.js'
import { FRIENDS, direction, FORD } from '../data/crossing.js'
import { journal, trials } from './guide.js'
import { STEP, FIELD as F, MODES } from '../data/field.js'
import { createBattle, step, time, dist } from './rules/battle.js'
import { makeWorld } from './view/world.js'
import { home, byId } from './home.js'
import { buildHud, updateHud } from './view/hud.js'
import { bindInput, blank } from './input/touch.js'
import { read, put, checkCopy, exportCopy, onPhone } from './phone.js'
import { cue, configureSound } from './audio.js'
import * as panels from './panels.js'

const boot = byId('boot')
const scene = byId('scene')
const panel = byId('panel')
const progress = boot.querySelector('progress')
const manual = new URLSearchParams(location.search).has('test')
let world
progress.value = 0.24
try {
  world = await makeWorld(scene, byId('marks'))
} catch (error) {
  boot.innerHTML =
    '<p>3D graphics unavailable</p><button class="btn" style="max-width:230px">Try again</button>'
  boot.querySelector('button').onclick = () => location.reload()
  throw error
}
const { v } = world
const c = blank()
let { prefs, games } = read()
let s = null,
  dialog = '',
  pending = null,
  ready = null
let previous = 0,
  debt = 0,
  seconds = 0,
  noteTimer = 0,
  tipUntil = 0
let reduced = false,
  frames = 0,
  slowFrames = 0
const blocked = () => !!dialog
const cancelBattle = bindInput({
  v,
  c,
  cue,
  game: () => s,
  prefs: () => prefs,
  blocked,
  note,
  pause: () => open('pause'),
  invoke(id, lane) {
    if (c.frozen) {
      note('Resume to use a power')
      return
    }
    if (s.scouting) {
      returnPause = false
      open('guide')
      return
    }
    const loan = s.loans[id]
    if (!loan.n && !s.hero.down) {
      const f = FRIENDS[id]
      if (!loan.away && dist(s.hero, f) <= FORD.callRadius) {
        note('Step out of the circle, then return')
        return
      }
      s.hero.goal = { x: f.x, y: f.y }
      note('Returning to ' + f.home.toLowerCase())
      cue('pick')
      save()
      return
    }
    const ev = call(s, id, lane)
    if (!ev) {
      note(
        s.hero.down
          ? 'Dara is down'
          : !loan.n
            ? 'Return to ' + FRIENDS[id].home
            : loan.rest
              ? 'Ready in ' + Math.ceil(loan.rest) + 's'
              : 'Wall already raised'
      )
      return
    }
    feedback(ev)
    save()
    draw(0)
  },
  inspect: (id) => open('banner', id),
  cast: () => {
    save()
    prefs.tips.flood = true
    put('settings', prefs)
  },
})
const cancelRoad = roadInput({
  game: () => s,
  c,
  v,
  prefs: () => prefs,
  blocked,
  cue,
  redraw() {
    roadFeedback()
    draw(0)
    save()
  },
  pause: () => open('pause'),
})
function cancel() {
  cancelRoad()
  cancelBattle()
}
function build(mode) {
  if (mode === 'road') buildRoad(prefs)
  else buildHud(mode, prefs)
}
function note(text) {
  if (dialog) return
  const el = byId('notice')
  el.textContent = text
  el.hidden = false
  clearTimeout(noteTimer)
  noteTimer = setTimeout(() => (el.hidden = true), 1550)
}
function save() {
  if (!s || s.result) return
  games[s.mode] = s
  if (!put('game:' + s.mode, s))
    note('Storage full · Save a copy in Settings')
}
function draw(dt = 1) {
  world.draw(s, c, seconds, dt)
  if (s?.mode === 'road') updateRoad(s, c)
  else if (s) updateHud(s, c, v)
}
function resize() {
  cancel()
  world.size(reduced ? 'low' : prefs.quality)
  draw()
}
function close() {
  dialog = ''
  panel.hidden = true
  panel.innerHTML = ''
  previous = 0
}
function open(name, id) {
  cancel()
  byId('notice').hidden = true
  if (s) save()
  dialog = name
  if (
    s?.mode === 'road' &&
    [
      'pause',
      'down',
      'talk',
      'leave',
      'restart',
      'finish',
      'help',
      'map',
    ].includes(name)
  ) {
    roadPanel(name, s, prefs, ready)
    return
  }
  switch (name) {
    case 'guide':
      journal(
        s?.book ?? prefs.book,
        !!(games.crossing && !games.crossing.scouting)
      )
      break
    case 'trials':
      trials(games)
      break
    case 'pause':
      panels.pausePanel(s, ready)
      if (prefs.name && prefs.name !== 'Dara')
        panel.querySelector('p').prepend(prefs.name + ' · ')
      break
    case 'settings':
      panels.settingsPanel(prefs)
      break
    case 'help':
      panels.helpPanel(s?.mode, prefs.left)
      break
    case 'banner':
      panels.bannerPanel(
        s.banners.find((b) => b.id === id),
        s.mode === 'crossing'
      )
      break
    case 'map':
      panels.mapPanel(s, v)
      break
    case 'finish':
      panels.resultPanel(s)
      break
    case 'install':
      panels.introPanel()
      break
    default:
      panels.confirmPanel(name)
  }
}
function showHome() {
  const returning = !!s
  save()
  cancel()
  close()
  s = null
  Object.assign(c, blank())
  byId('notice').hidden = true
  document.body.className = 'title'
  byId('hud').className = ''
  byId('hud').hidden = true
  byId('hud').innerHTML = ''
  byId('home').hidden = false
  home(games, ready, prefs.book, prefs.endings)
  v.reset()
  resize()
  if (
    !returning &&
    !manual &&
    !prefs.tips.roadNews &&
    Object.keys(games).some((k) => k !== 'road')
  ) {
    prefs.tips.roadNews = true
    put('settings', prefs)
    note('New · The Mill Road. All ford saves kept.')
  }
  if (
    !manual &&
    returning &&
    /iPhone|iPad/.test(navigator.userAgent) &&
    /Safari/.test(navigator.userAgent) &&
    !navigator.standalone &&
    !prefs.tips.install
  ) {
    prefs.tips.install = true
    put('settings', prefs)
    open('install')
  }
}
function start(mode, fresh = false) {
  cancel()
  close()
  document.body.className = 'play'
  byId('home').hidden = true
  byId('notice').hidden = true
  s =
    !fresh && games[mode]
      ? games[mode]
      : mode === 'road'
        ? adventure(prefs.difficulty)
        : mode === 'crossing'
          ? crossing(prefs.book)
          : createBattle(mode)
  seconds = time(s) + (s.scoutTick || 0) * STEP
  debt = 0
  Object.assign(c, blank())
  if (mode === 'road') changeLevel(s, prefs.difficulty)
  if (mode !== 'road' && mode !== 'crossing' && !prefs.tips[mode]) {
    c.tip =
      mode === 'alone'
        ? 'Drag on the ' +
          (prefs.left ? 'right' : 'left') +
          ' to move Dara.'
        : MODES[mode].tip
    tipUntil = time(s) + 4.5
    prefs.tips[mode] = true
    put('settings', prefs)
  }
  build(mode)
  v.reset()
  resize()
  save()
  if (s.mode === 'road') {
    if (s.lost) open('down')
    else if (s.talk) open('talk')
  }
}
let returnPause = false
function back() {
  if (s?.lost && dialog === 'settings') {
    open('down')
    return
  }
  if (dialog === 'guide' && s && !returnPause) {
    close()
    draw()
    return
  }
  if (dialog === 'restore') {
    pending = null
    open('settings')
    return
  }
  if (['map', 'banner'].includes(dialog)) {
    close()
    return
  }
  if (s && dialog !== 'pause') open('pause')
  else close()
}
function loadCopy() {
  const data = pending
  if (!data) return
  pending = null
  s = null
  prefs = data.prefs
  games = data.games
  for (const id of Object.keys(MODES))
    put('game:' + id, games[id] || null)
  put('settings', prefs)
  configureSound(prefs)
  reduced = false
  showHome()
  note('Save copy loaded')
}
function keepBook(book) {
  prefs.book = guide(book)
  if (!put('settings', prefs))
    note('Storage full · Save a copy in Settings')
  if (games.crossing) {
    games.crossing.book = guide(book)
    put('game:crossing', games.crossing)
  }
}
const actions = {
  toRoad: () => {
    close()
    draw()
  },
  seek: (el) => {
    close()
    const id = el.dataset.place
    travel(s, point(id), id)
    roadFeedback()
    save()
    draw(0)
  },
  answer: (el) => {
    close()
    decide(s, el.dataset.answer)
    roadFeedback()
    save()
    draw(0)
  },
  retry: () => {
    retry(s)
    close()
    save()
    draw()
  },

  guide: () => {
    returnPause = dialog === 'pause'
    open('guide')
  },
  equip: (el) => {
    const saved = games.crossing
    if (saved && !saved.scouting) return
    const top = panel.querySelector('.scroll').scrollTop
    equip(prefs.book, el.dataset.spirit)
    keepBook(prefs.book)
    if (!s) home(games, ready, prefs.book, prefs.endings)
    open('guide')
    panel.querySelector('.scroll').scrollTop = top
  },
  begin: () => {
    if (!s?.scouting) return
    cancel()
    begin(s)
    cue('order')
    save()
    draw()
  },
  back,
  home: showHome,
  again: () => start(s.mode, true),
  freeze: () => {
    close()
    c.frozen = true
    draw()
  },
  resume: () => {
    close()
    cancel()
    c.frozen = false
    draw()
  },
  center: () => {
    v.reset()
    draw()
  },
  export: () => {
    save()
    exportCopy({ prefs, games })
  },
  choose: () => byId('file').click(),
  import: loadCopy,
  activate: () => {
    save()
    ready?.()
  },
}
document.addEventListener('click', (e) => {
  const el = e.target.closest('button')
  if (!el || !el.isConnected || (dialog && !panel.contains(el))) return
  const { mode, do: key } = el.dataset
  if (!mode && !key) return
  cue('pick')
  if (mode) start(mode)
  else if (actions[key]) actions[key](el)
  else open(key)
})
panel.addEventListener('input', (e) => {
  const el = e.target
  if (!el.name) return
  prefs[el.name] =
    el.type === 'checkbox'
      ? el.checked
      : el.type === 'range'
        ? Number(el.value)
        : el.value
  if (el.type === 'range')
    el.closest('label').querySelector('output').textContent =
      el.value + '%'
  configureSound(prefs)
  put('settings', prefs)
  if (s) {
    if (s.mode === 'road' && el.name === 'difficulty') {
      changeLevel(s, prefs.difficulty)
      save()
    }
    build(s.mode)
    draw()
  }
  if (el.name === 'quality') {
    reduced = false
    resize()
  }
})
panel.addEventListener('change', async (e) => {
  const el = e.target
  if (el.name === 'fx') cue('order')
  if (el.id !== 'file' || !el.files[0]) return
  try {
    if (el.files[0].size > 1000000) throw Error()
    pending = checkCopy(JSON.parse(await el.files[0].text()))
    open('restore')
  } catch {
    el.value = ''
    const footer = panel.querySelector('footer')
    if (footer)
      footer.textContent = 'This is not a Borrowed Thunder save.'
  }
})
byId('panel').addEventListener('click', (e) => {
  if (e.target.id === 'fullMap' && s.mode === 'above') {
    const r = e.target.getBoundingClientRect()
    v.x = (80 * (e.clientX - r.left)) / r.width
    v.y = 112 * (1 - (e.clientY - r.top) / r.height)
    close()
    draw(0)
  }
})
function feedback(ev) {
  const f = FRIENDS[ev.id]
  const labels = {
    bond: () =>
      f.name +
      ' · ' +
      (s.book.slots.includes(ev.id)
        ? f.power + ' learned'
        : 'Added to Elementals'),
    refill: () => f.power + ' · Three uses restored',
    burst: () => 'Dam burst · ' + ev.n + ' swept away',
    river: () =>
      ev.n ? 'Flood · ' + ev.n + ' swept away' : 'Flood missed',
    wind: () =>
      ev.turned ? 'Stone turned back' : 'Gust · ' + direction(ev.lane),
    stone: () => 'Wall raised · ' + direction(ev.lane),
    wagon: () => s.wagons + ' of 3 wagons safe',
    road: () => ev.n + ' reached the road',
  }
  if (ev.type === 'bond') keepBook(s.book)
  if (labels[ev.type]) note(labels[ev.type]())
  if (
    ev.type !== 'shoot' ||
    (s.mode === 'crossing' ? s.tick % 44 < 22 : s.tick % 24 === 0)
  )
    cue(ev.type)
  c.fx.push({
    ...ev,
    age: 0,
    life:
      ev.type === 'shoot'
        ? 0.5
        : ev.type === 'sweep'
          ? 0.78
          : labels[ev.type] ||
              ['flank', 'brace', 'crash'].includes(ev.type)
            ? 1
            : 0.31,
  })
}
function roadFeedback() {
  for (const e of s.events) {
    if (e.type === 'bond' && e.id && !prefs.book.met.includes(e.id)) {
      prefs.book.met.push(e.id)
      if (!games.crossing && prefs.book.slots.length < 2)
        prefs.book.slots.push(e.id)
      keepBook(prefs.book)
    }
    if (e.text) note(e.text)
    cue(e.type)
    c.fx.push({
      ...e,
      age: 0,
      life: e.reach ? 0.55 : e.type === 'swing' ? 0.23 : 0.35,
    })
  }
  s.events = []
  if (s.result) {
    delete games.road
    put('game:road', null)
    const endings =
      (typeof prefs.endings === 'object' && prefs.endings) || {}
    endings[s.pledge] = true
    prefs.endings = endings
    put('settings', prefs)
    cue('win')
    open('finish')
  } else if (s.talk) open('talk')
  else if (s.lost) open('down')
}
function tick() {
  if (s.mode === 'road') {
    walk(s, c.stick)
    seconds = time(s)
    if (s.hero.walk && s.tick % 7 === 0) cue('step')
    for (const f of c.fx) f.age += STEP
    c.fx = c.fx.filter((f) => f.age < f.life)
    roadFeedback()
    if (s.tick % 30 === 0) save()
    return
  }
  const split = s.mode === 'crossing'
  if (split) playCrossing(s, c.stick)
  else step(s, c.stick)
  const frame = s.tick + (s.scoutTick || 0)
  seconds = frame * STEP
  if (time(s) >= tipUntil) c.tip = ''
  if (
    !split &&
    !c.tip &&
    !prefs.tips.hold &&
    time(s) > 15 &&
    time(s) < 17
  ) {
    c.tip = 'Keep 20 Walkers from reaching the road.'
    tipUntil = time(s) + 4
    prefs.tips.hold = true
    put('settings', prefs)
  }
  if (s.hero.walk && frame % 7 === 0) cue('step')
  for (const ev of s.events) feedback(ev)
  for (const f of c.fx) f.age += STEP
  c.fx = c.fx.filter((f) => f.age < f.life)
  if (s.result) {
    delete games[s.mode]
    put('game:' + s.mode, null)
    cue(s.result === 'win' ? 'win' : 'road')
    open('finish')
  } else if (frame % 40 === 0) save()
}
function loop(now) {
  requestAnimationFrame(loop)
  if (document.hidden || dialog) {
    previous = 0
    return
  }
  const elapsed = previous ? (now - previous) / 1000 : 1 / 60
  if (!s && elapsed < 1 / 27) return
  previous = now
  const dt = Math.min(0.25, elapsed)
  if (!s) seconds += dt
  else if (!c.frozen) {
    debt +=
      dt *
      (c.slow
        ? F.slow
        : s.mode === 'road' &&
            c.fx.some(
              (e) =>
                e.age < 0.05 &&
                (e.strong ||
                  e.type === 'burst' ||
                  (e.type === 'crash' && !e.hostile))
            )
          ? 0.42
          : 1)
    while (debt >= STEP && !s.result && !dialog) {
      tick()
      debt -= STEP
    }
    if (prefs.quality === 'auto' && !reduced) {
      if (elapsed > 0.042) slowFrames++
      if (++frames >= 85) {
        if (slowFrames > 40) {
          reduced = true
          world.size('low')
        }
        frames = slowFrames = 0
      }
    }
  }
  draw(dt)
}
scene.addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  save()
  location.reload()
})
function sleep() {
  cancel()
  save()
  if (s && !s.result && !dialog) open('pause')
}
function update(fn) {
  ready = fn
  if (!s) home(games, true, prefs.book, prefs.endings)
  else if (dialog === 'pause') open('pause')
}
configureSound(prefs)
onPhone({ resize, sleep, update })
progress.value = 0.64
world.draw(createBattle('command'), c, 0)
world.draw(crossing(), c, 0)
world.draw(adventure(), c, 0)
v.reset()
world.draw(null, c, 0)
progress.value = 1
showHome()
boot.hidden = true
if (!manual) {
  requestAnimationFrame(loop)
} else {
  // Browser tests can drive the real rules and draw only chosen frames.
  window.trial = {
    state: () => s,
    controls: c,
    view: v,
    stats: world.stats,
    draw,
    step(n, paint = true) {
      for (
        let i = 0;
        i < n && s && !s.result && !c.frozen && !dialog;
        i++
      )
        tick()
      if (paint) draw()
    },
    sleep,
  }
}
