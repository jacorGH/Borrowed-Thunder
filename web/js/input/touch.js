import { FORD, high, side, FRIENDS, IDS } from '../../data/crossing.js'
import { flankOrder } from '../rules/crossing.js'
import { bestLane } from '../rules/neighbors.js'
import { BANNERS } from '../../data/field.js'
import { dist, flood, order, rotate, inReach } from '../rules/battle.js'
import { flagPos } from '../view/marks.js'
import { byId } from '../home.js'

export function blank() {
  return {
    spell: '',
    bank: null,
    stick: { x: 0, y: 0 },
    joystick: null,
    slow: false,
    selected: '',
    aim: null,
    fx: [],
    tip: '',
    frozen: false,
  }
}
export function bindInput(api) {
  const { v, c } = api
  let drag = null,
    hold = 0
  const point = (e) => ({ x: e.clientX, y: e.clientY })
  function clear() {
    clearTimeout(hold)
    drag = null
    c.spell = ''
    c.bank = null
    c.selected = ''
    c.slow = false
    c.aim = null
  }
  function cancel() {
    clear()
    c.joystick = null
    c.stick = { x: 0, y: 0 }
  }
  function sound(msg) {
    api.cue('order')
    if (msg) api.note(msg)
  }
  function issue(id, p) {
    if (
      api.game().mode === 'crossing' &&
      p &&
      id === 'slings' &&
      high(p)
    )
      p = FORD.hill
    const flank =
      api.game().mode === 'crossing' && flankOrder(api.game(), id, p)
    if (order(api.game(), id, flank || p)) {
      const name =
        id === 'dara' ? 'Dara' : BANNERS.find((b) => b.id === id).name
      sound(name + (flank ? ' flanking' : p ? ' moving' : ' following'))
    }
    clear()
  }
  function turn(sign) {
    const s = api.game()
    if (!s.banners.some((b) => b.follow && b.hp)) {
      for (const b of s.banners) order(s, b.id)
      sound('Banners called to Dara')
    } else {
      rotate(s, sign)
      sound('Formation turned')
    }
    clear()
  }
  function cast() {
    const s = api.game()
    if (s.mode === 'crossing') {
      const id = s.book.slots[0]
      if (id) api.invoke(id)
      return
    }
    if (c.frozen) {
      api.note('Resume to call the river')
      return
    }
    if (flood(s)) {
      c.tip = ''
      api.cue('flood')
      api.cast()
    } else {
      api.note(
        s.hero.down
          ? 'Dara is down'
          : !inReach(s)
            ? 'Bring Dara within 15 m of the river'
            : 'River ready in ' + Math.ceil(s.cool) + 's'
      )
    }
  }
  function unitAt(s, p) {
    const all = s.banners.filter((b) => b.hp)
    for (const b of all) if (dist(flagPos(v, b), p) < 23) return b.id
    if (s.mode === 'above' && dist(v.project(s.hero), p) < 22)
      return 'dara'
    for (const b of all)
      if (dist(v.project(b), p) < Math.max(23, v.px * 1.7)) return b.id
    return ''
  }
  function start(e) {
    const s = api.game()
    if (
      !s ||
      s.mode === 'road' ||
      s.result ||
      api.blocked() ||
      e.button > 0
    )
      return
    if (e.target.closest('[data-do],#panel')) return
    const p = point(e),
      above = s.mode === 'above',
      solo = s.mode === 'alone'
    const data = e.target.closest('[data-id]')
    const wheel = e.target.closest('#wheel')
    const chip = e.target.closest('#roster')
    const el = e.target.closest('button') || e.target
    if (el.setPointerCapture) el.setPointerCapture(e.pointerId)
    const power = e.target.closest('[data-power]')
    if (power && !drag) {
      clear()
      const id = power.dataset.power
      if (s.scouting || c.frozen || !s.loans[id].n) {
        api.invoke(id)
        return
      }
      c.spell = id
      c.bank = bestLane(s, id)
      c.slow = true
      drag = { ...p, pid: e.pointerId, power: id }
      return
    }
    if (
      s.mode === 'crossing' &&
      !drag &&
      !data &&
      !wheel &&
      !c.selected
    ) {
      const site = IDS.map((id) => FRIENDS[id]).find((f) => {
        const a = v.project(f)
        return (
          Math.abs(a.x - p.x) <= Math.max(23, 2 * v.px) &&
          p.y >= a.y - (s.scouting ? 63 : 34) &&
          p.y <= a.y + 18
        )
      })
      if (
        site &&
        !s.hero.down &&
        !c.frozen &&
        (s.scouting || !unitAt(s, p))
      ) {
        s.hero.goal = { x: site.x, y: site.y }
        api.cue('pick')
        return
      }
    }
    if (e.target.closest('#flood')) {
      cast()
      return
    }
    const id = data
      ? data.dataset.id
      : !solo && !wheel && !c.selected
        ? unitAt(s, p)
        : ''
    const foe =
      s.mode === 'crossing' &&
      s.enemies.some(
        (a) => dist(v.project(a), p) < Math.max(26, 2.3 * v.px)
      )
    const hand = api.prefs().left ? p.x > v.w * 0.53 : p.x < v.w * 0.47
    if (
      !above &&
      !foe &&
      !id &&
      !wheel &&
      hand &&
      !c.frozen &&
      (!c.selected || drag) &&
      !c.joystick
    ) {
      c.joystick = {
        ...p,
        pid: e.pointerId,
        r: (39 * api.prefs().size) / 100,
      }
      c.tip = ''
      return
    }
    if (drag) return
    drag = {
      ...p,
      id,
      pid: e.pointerId,
      last: p,
      wheel,
      chip,
      was: c.selected,
      moved: false,
    }
    if (wheel) {
      const r = wheel.getBoundingClientRect()
      drag.center = { x: r.x + r.width / 2, y: r.y + r.height / 2 }
      drag.radius = r.width / 2
    }
    if (id) {
      const b =
        id === 'dara' ? s.hero : s.banners.find((a) => a.id === id)
      if (!b.hp) {
        api.note(id === 'dara' ? 'Dara is down' : 'Banner lost')
        clear()
        return
      }
      if (!solo) {
        c.selected = id
        c.slow = true
        c.aim = wheel || chip ? null : p
      }
      api.cue('pick')
      if (id !== 'dara' && !wheel)
        hold = setTimeout(() => {
          if (drag && !drag.moved) {
            cancel()
            api.inspect(id)
          }
        }, 540)
    } else if (wheel) c.slow = true
    else if (c.selected) c.aim = p
  }
  function move(e) {
    const s = api.game()
    if (!s || s.mode === 'road' || s.result || api.blocked()) return
    const p = point(e),
      a = c.joystick
    if (a && a.pid === e.pointerId) {
      const r = Math.max(a.r, dist(p, a))
      c.stick = { x: (p.x - a.x) / r, y: (a.y - p.y) / r }
      if (dist(p, a) < 3) c.stick = { x: 0, y: 0 }
      return
    }
    if (!drag || drag.pid !== e.pointerId) return
    if (dist(p, drag) > 6) {
      drag.moved = true
      clearTimeout(hold)
    }
    if (drag.moved) {
      if (drag.power) c.bank = side(v.ground(p.x, p.y).x)
      else if (c.selected) c.aim = p
      else if (s.mode === 'above')
        v.pan(p.x - drag.last.x, p.y - drag.last.y)
    }
    drag.last = p
  }
  function end(e) {
    const s = api.game()
    if (c.joystick && c.joystick.pid === e.pointerId) {
      c.joystick = null
      c.stick = { x: 0, y: 0 }
      return
    }
    if (!s || !drag || drag.pid !== e.pointerId) return
    const d = drag,
      p = point(e)
    clearTimeout(hold)
    drag = null
    c.aim = null
    if (api.blocked() || s.result) {
      clear()
      return
    }
    if (d.power) {
      const lane = d.moved ? side(v.ground(p.x, p.y).x) : c.bank
      clear()
      api.invoke(d.power, lane)
      return
    }
    const solo = s.mode === 'alone'
    if (solo) {
      if (d.id) api.inspect(d.id)
      clear()
      return
    }
    if (d.wheel) {
      if (!d.id || (d.moved && dist(p, d.center) <= d.radius + 5)) {
        const a = d.center
        const cross =
          (d.x - a.x) * (p.y - a.y) - (d.y - a.y) * (p.x - a.x)
        turn(cross < 0 ? -1 : 1)
        return
      }
    }
    if (d.id && !d.moved) {
      if (d.chip && (s.mode === 'command' || s.mode === 'crossing')) {
        issue(d.id, null)
        return
      }
      if (d.was === d.id) {
        clear()
        return
      }
      c.selected = d.id
      c.slow = true
      c.tip = ''
      return
    }
    if (c.selected) {
      if (d.chip && dist(p, d) < 26) {
        clear()
        return
      }
      issue(c.selected, v.ground(p.x, p.y))
      return
    }
    if (!d.moved) {
      const e = s.enemies.find(
        (e) => dist(v.project(e), p) < Math.max(26, 2.3 * v.px)
      )
      if (e) {
        s.mark = s.mark === e.id ? 0 : e.id
        sound(
          s.mark ? 'Slings targeting marked group' : 'Target cleared'
        )
      }
    }
    clear()
  }
  window.addEventListener('pointerdown', start)
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', end)
  window.addEventListener('pointercancel', cancel)
  window.addEventListener('keydown', (e) => {
    if (
      !api.game() ||
      api.game().mode === 'road' ||
      api.blocked() ||
      e.repeat
    )
      return
    if (e.key === 'Escape') {
      if (c.selected) clear()
      else api.pause()
      return
    }
    if (e.code === 'Space') {
      e.preventDefault()
      cast()
      return
    }
    const k = {
      ArrowUp: [0, 1],
      ArrowDown: [0, -1],
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
    }[e.key]
    if (k) c.stick = { x: k[0], y: k[1] }
  })
  window.addEventListener('keyup', (e) => {
    if (e.key.startsWith('Arrow')) c.stick = { x: 0, y: 0 }
  })
  return cancel
}
