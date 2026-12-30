import { validRoad } from './road/story.js'
import { FORD, MARCH, IDS, TYPES } from '../data/crossing.js'
import { guide } from './rules/neighbors.js'
import { MODES, VERSION } from '../data/field.js'
import { unlock, quiet } from './audio.js'
const prefix = 'borrowed-thunder:'
export const defaults = {
  difficulty: 'normal',
  name: 'Dara',
  size: 100,
  opacity: 95,
  left: false,
  buzz: true,
  fx: 65,
  quality: 'auto',
  tips: {},
  format: 1,
}
function get(key, otherwise) {
  try {
    return JSON.parse(localStorage.getItem(prefix + key)) ?? otherwise
  } catch {
    return otherwise
  }
}
export function put(key, data) {
  try {
    if (data === null) localStorage.removeItem(prefix + key)
    else localStorage.setItem(prefix + key, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}
function valid(s, id) {
  if (id === 'road') return !!validRoad(s)
  const finite = (a) => Number.isFinite(a) && Math.abs(a) < 1e5
  const body = (a) =>
    a &&
    finite(a.x) &&
    finite(a.y) &&
    finite(a.hp) &&
    a.hp >= 0 &&
    a.hp <= 1600
  return (
    s &&
    s.mode === id &&
    !s.result &&
    Number.isInteger(s.tick) &&
    s.tick >= 0 &&
    s.tick < (id === 'crossing' ? FORD.duration * 20 : 3600) &&
    (id !== 'crossing' ||
      (typeof s.scouting === 'boolean' &&
        Number.isSafeInteger(s.scoutTick) &&
        s.scoutTick >= 0 &&
        Array.isArray(s.book?.met) &&
        Array.isArray(s.book.slots) &&
        Array.isArray(s.walls) &&
        s.walls.length === 2 &&
        s.walls.every(finite) &&
        Array.isArray(s.hazards) &&
        s.hazards.every((a) =>
          [a.x, a.y, a.px, a.py, a.ox, a.oy, a.age].every(finite)
        ) &&
        [s.wagons, s.turned, s.flanks, s.braced, s.combos].every(
          finite
        ) &&
        IDS.every((id) => {
          const l = s.loans?.[id]
          return (
            l &&
            [l.returnIn, l.rest, l.n].every(finite) &&
            Number.isInteger(l.n) &&
            l.n >= 0 &&
            l.n <= FORD.charges
          )
        }))) &&
    body(s.hero) &&
    s.hero.hp <= 4 &&
    Array.isArray(s.banners) &&
    s.banners.length === 3 &&
    s.banners.every(
      (a, i) =>
        body(a) &&
        a.id === ['pikes', 'shields', 'slings'][i] &&
        (a.follow || a.planted || body({ ...a.goal, hp: 0 }))
    ) &&
    Array.isArray(s.enemies) &&
    s.enemies.length <= (id === 'crossing' ? MARCH.length : 18) &&
    (id !== 'crossing' ||
      s.enemies.every(
        (e) =>
          e &&
          Object.hasOwn(TYPES, e.kind) &&
          (e.lane === 0 || e.lane === 1)
      )) &&
    s.enemies.every(body) &&
    Array.isArray(s.events) &&
    [s.passed, s.falls, s.cool, s.water, s.turn, s.spawned].every(
      finite
    )
  )
}
export function read() {
  const prefs = { ...defaults, ...get('settings', {}) }
  const games = {}
  for (const id of Object.keys(MODES)) {
    const s = get('game:' + id, null)
    if (valid(s, id)) games[id] = s
  }
  return normalize({ prefs, games })
}
function normalize(data) {
  if (!['gentle', 'normal', 'fierce'].includes(data.prefs.difficulty))
    data.prefs.difficulty = 'normal'
  const s = data.games.crossing
  data.prefs.book = guide(data.prefs.book || s?.book)
  if (s) s.book = guide(data.prefs.book)
  return data
}
export function checkCopy(data) {
  if (
    data.app !== 'borrowed-thunder' ||
    data.prefs?.format !== 1 ||
    !data.games
  )
    throw Error('Wrong format')
  for (const [id, s] of Object.entries(data.games)) {
    if (!Object.hasOwn(MODES, id) || !valid(s, id))
      throw Error('Bad game')
  }
  const p = data.prefs
  if (
    typeof p.name !== 'string' ||
    !['low', 'high', 'auto'].includes(p.quality) ||
    !p.tips ||
    typeof p.tips !== 'object' ||
    ![p.size, p.opacity, p.fx].every(Number.isFinite) ||
    p.size < 90 ||
    p.size > 120 ||
    p.opacity < 40 ||
    p.opacity > 100 ||
    p.fx < 0 ||
    p.fx > 100
  )
    throw Error('Bad preferences')
  return normalize(data)
}
export function exportCopy(state) {
  const url = URL.createObjectURL(
    new Blob(
      [
        JSON.stringify({
          app: 'borrowed-thunder',
          version: VERSION,
          ...state,
        }),
      ],
      { type: 'application/json' }
    )
  )
  const a = document.createElement('a')
  a.href = url
  a.download = 'borrowed-thunder-save.json'
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
export function onPhone({ resize, sleep, update }) {
  let lock,
    busy = false,
    reg
  async function wake() {
    try {
      if ((lock && !lock.released) || busy || document.hidden) return
      busy = true
      lock = await navigator.wakeLock?.request('screen')
    } catch {
    } finally {
      busy = false
    }
  }
  window.addEventListener(
    'pointerdown',
    () => {
      wake()
      unlock()
    },
    { capture: true }
  )
  window.addEventListener(
    'pointerdown',
    () => {
      try {
        navigator.storage?.persist?.().catch(() => {})
      } catch {}
    },
    { once: true }
  )
  for (const name of [
    'contextmenu',
    'dragstart',
    'gesturestart',
    'gesturechange',
    'gestureend',
  ]) {
    document.addEventListener(
      name,
      (e) => {
        if (!e.target.matches('input')) e.preventDefault()
      },
      { passive: false }
    )
  }
  let last = 0
  document.addEventListener(
    'touchend',
    (e) => {
      const n = performance.now()
      if (
        n - last < 290 &&
        !e.target.closest('input,button,select,.scroll,label')
      )
        e.preventDefault()
      last = n
    },
    { passive: false }
  )
  document.addEventListener(
    'touchstart',
    (e) => {
      const x = e.changedTouches[0].clientX
      if (
        (x <= 15 || x >= innerWidth - 15) &&
        !e.target.closest('input,select,button')
      )
        e.preventDefault()
    },
    { passive: false }
  )
  document.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches.length > 1) e.preventDefault()
    },
    { passive: false }
  )
  function measure() {
    document.documentElement.style.setProperty(
      '--h',
      innerHeight + 'px'
    )
    resize()
  }
  measure()
  window.addEventListener('resize', measure)
  window.visualViewport?.addEventListener('resize', () => {
    if (Math.abs(innerHeight - document.body.offsetHeight) > 1)
      measure()
  })
  window.addEventListener('pageshow', () => {
    measure()
    wake()
    quiet(false)
    reg?.update().catch(() => {})
  })
  function hide() {
    sleep()
    quiet(true)
  }
  window.addEventListener('pagehide', hide)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) hide()
    else {
      wake()
      quiet(false)
      reg?.update().catch(() => {})
    }
  })
  wake()
  if (
    'serviceWorker' in navigator &&
    /^https?:$/.test(location.protocol)
  ) {
    let switching = false
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (switching) location.reload()
    })
    const signal = () => {
      if (!reg?.waiting || !navigator.serviceWorker.controller) return
      update(() => {
        switching = true
        reg.waiting?.postMessage('ACTIVATE')
      })
    }
    const root = document.querySelector('base') ? './' : '../'
    navigator.serviceWorker
      .register(new URL(root + 'sw.js', location.href), {
        updateViaCache: 'none',
      })
      .then((r) => {
        reg = r
        signal()
        reg.addEventListener('updatefound', () => {
          const worker = reg.installing
          worker?.addEventListener('statechange', () => {
            if (worker.state === 'installed') setTimeout(signal, 100)
          })
        })
        reg.update().catch(() => {})
      })
      .catch(() => {})
  }
}
