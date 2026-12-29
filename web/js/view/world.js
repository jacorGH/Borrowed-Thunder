import * as T from '../../vendor/three.module.min.js'
import { makeTerrain, makeRiver } from './terrain.js'
import { figures } from './figures.js'
import { clamp } from '../rules/battle.js'
import { paintField } from './marks.js'
export function makeWorld(canvas, overlay) {
  const gl = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
    powerPreference: 'low-power',
  })
  const scene = new T.Scene()
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 350)
  const cover = new T.PerspectiveCamera(47, 1, 0.1, 170)
  const fog = new T.Fog(0xd09c77, 20, 90)
  const terrain = makeTerrain(scene)
  const river = makeRiver(scene)
  const drawTroops = figures(scene, terrain.lamps)
  const ctx = overlay.getContext('2d')
  const v = {
    x: 40,
    y: 53,
    w: 0,
    h: 0,
    px: 1,
    py: 1,
    zoom: 1,
    focus: null,
    project(a) {
      return {
        x: this.w / 2 + (a.x - this.x) * this.px,
        y: this.h / 2 - (a.y - this.y) * this.py,
      }
    },
    ground(x, y) {
      return {
        x: this.x + (x - this.w / 2) / this.px,
        y: this.y - (y - this.h / 2) / this.py,
      }
    },
    pan(x, y) {
      this.x = clamp(this.x - x / this.px, 10, 70)
      this.y = clamp(this.y + y / this.py, 9, 103)
    },
    reset() {
      this.x = 40
      this.y = 53
      this.zoom = 1
      this.focus = null
    },
  }
  function size(quality) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    const ratio = Math.min(
      devicePixelRatio,
      quality === 'low' ? 1 : quality === 'high' ? 2 : 1.6
    )
    if (!w || !h) return
    v.w = w
    v.h = h
    gl.setPixelRatio(ratio)
    gl.setSize(w, h, false)
    const r = Math.min(devicePixelRatio, 2)
    overlay.width = w * r
    overlay.height = h * r
    ctx.setTransform(r, 0, 0, r, 0, 0)
    cover.aspect = w / h
    cover.fov = 47 + Math.max(0, 0.72 - w / h) * 36
    cover.updateProjectionMatrix()
  }
  function playCamera(s, controls, delta) {
    const { w, h } = v
    v.zoom +=
      ((controls.slow ? 1.33 : 1) - v.zoom) * Math.min(1, delta * 9)
    const wide = w > h
    const tactical = s.mode === 'above'
    const across = (wide ? 50 : 28) * (tactical ? 1.18 : 1) * v.zoom
    v.px = w / across
    const incline = clamp(
      h / v.px / (tactical ? 61 : 55),
      0.36,
      tactical ? 0.95 : 0.77
    )
    v.py = v.px * incline
    if (!tactical) {
      const a = v.focus || s.hero
      const k = Math.min(1, delta * 9)
      v.x += (a.x - v.x) * k
      const bias = wide ? 0.18 : 0.145
      v.y += (a.y + (h * bias) / v.py - v.y) * k
    }
    cam.userData.min = 26 / v.px / v.zoom
    cam.left = -across / 2
    cam.right = across / 2
    cam.top = h / v.px / 2
    cam.bottom = -cam.top
    cam.position.set(
      v.x,
      100 * incline,
      100 * Math.sqrt(1 - incline * incline) - v.y
    )
    cam.lookAt(v.x, 0, -v.y)
    cam.updateProjectionMatrix()
  }
  function draw(s, controls, seconds, delta = 1) {
    const title = !s
    const { w, h } = v
    if (!w || !h) return
    terrain.intro.visible = title
    scene.fog = title ? fog : null
    if (title) {
      cover.position.set(40 + Math.sin(seconds * 0.19) * 0.21, 6.4, -39)
      cover.lookAt(40, 2.75, -54)
    } else playCamera(s, controls, delta)
    const camera = title ? cover : cam
    river.clock.value = seconds
    river.surge.value = s ? Math.min(1, s.water * 3) : 0
    drawTroops(s, camera, seconds, title, Math.max(1, 13 / v.px))
    gl.render(scene, camera)
    ctx.clearRect(0, 0, w, h)
    if (title) {
      for (let i = 0; i < 39; i++) {
        const x = (i * 141 + Math.sin(i + seconds * 0.43) * 10 + w) % w
        const y = h * ((i * 0.618 - seconds * 0.023 + 1000) % 1)
        ctx.fillStyle =
          'rgba(255,205,127,' +
          (0.24 + 0.29 * Math.abs(Math.sin(seconds + i))) +
          ')'
        ctx.fillRect(x, y, (i % 3) + 1, (i % 3) + 1)
      }
    } else paintField(ctx, v, s, controls, seconds)
  }
  return { v, size, draw, stats: () => ({ ...gl.info.render }) }
}
