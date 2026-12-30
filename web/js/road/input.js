import { points, act, travel } from './story.js'
import { point } from './land.js'
export function roadInput({
  game,
  blocked,
  c,
  v,
  prefs,
  redraw,
  pause,
  cue,
}) {
  const available = () =>
    game()?.mode === 'road' && !game().result && !blocked()
  let finger = null
  function reset() {
    finger = null
    c.stick = { x: 0, y: 0 }
    c.slow = false
  }
  function press(key) {
    if (key === 'order') {
      c.slow = !c.slow
      game().tips.command = true
      cue('pick')
    } else {
      c.slow = false
      act(game(), key, c.stick)
    }
    redraw()
  }
  function tap(p) {
    const s = game()
    const ground = v.ground(p.x, p.y)
    if (c.slow) {
      c.slow = false
      act(s, 'order', c.stick, ground)
    } else {
      const target = points(s).find((id) => {
        const a = v.project(point(id))
        return (
          Math.abs(a.x - p.x) < 27 &&
          p.y > a.y - v.px * 4.5 - 28 &&
          p.y < a.y + 18
        )
      })
      if (target) travel(s, point(target), target)
      else travel(s, ground)
    }
    redraw()
  }
  window.addEventListener('pointerdown', (e) => {
    if (
      !available() ||
      e.button > 0 ||
      e.target.closest('[data-do],#panel')
    )
      return
    const el = e.target.closest('[data-act]')
    if (el) {
      e.preventDefault()
      press(el.dataset.act)
      return
    }
    if (finger) return
    const x = e.clientX,
      y = e.clientY
    finger = {
      x,
      y,
      id: e.pointerId,
      stick:
        !c.slow && (prefs().left ? x > v.w * 0.52 : x < v.w * 0.48),
    }
  })
  window.addEventListener('pointermove', (e) => {
    if (!available() || !finger || e.pointerId !== finger.id) return
    const x = e.clientX - finger.x,
      y = finger.y - e.clientY
    const drag = Math.hypot(x, y)
    if (drag > 4) finger.drag = true
    if (finger.stick) {
      const len = Math.max((31 * prefs().size) / 100, drag)
      c.stick = drag < 4 ? { x: 0, y: 0 } : { x: x / len, y: y / len }
    }
  })
  window.addEventListener('pointerup', (e) => {
    if (!available() || !finger || e.pointerId !== finger.id) return
    const ended = finger
    finger = null
    c.stick = { x: 0, y: 0 }
    if (!ended.drag) tap(ended)
  })
  window.addEventListener('pointercancel', () => {
    if (available()) reset()
  })
  window.addEventListener('keydown', (e) => {
    if (!available() || e.repeat) return
    if (e.code === 'Escape') return pause()
    const key = {
      KeyE: 'action',
      Space: 'action',
      ShiftLeft: 'roll',
      KeyQ: 'stone',
      KeyR: 'river',
      KeyF: 'order',
    }[e.code]
    if (key) {
      e.preventDefault()
      press(key)
      return
    }
    const vec = {
      ArrowUp: [0, 1],
      ArrowRight: [1, 0],
      ArrowDown: [0, -1],
      ArrowLeft: [-1, 0],
    }[e.key]
    if (vec) c.stick = { x: vec[0], y: vec[1] }
  })
  return reset
}
