import { valleyRoad } from '../road/terrain.js'
import { height as roadHeight } from '../road/land.js'
import { valley, loadGround } from './valley.js'
import { elevation } from '../../data/crossing.js'
import * as T from '../../vendor/three.module.min.js'
import { makeTerrain, makeRiver } from './terrain.js'
import { figures } from './figures.js'
import { clamp } from '../rules/battle.js'
import { paintField } from './marks.js'
export async function makeWorld(canvas, overlay) {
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
  const classic = new T.Group(),
    grove = new T.Group()
  scene.add(classic, grove)
  const terrain = makeTerrain(classic)
  const river = makeRiver(classic)
  const ford = valley(grove, terrain.intro, await loadGround())
  const drawTroops = figures(scene, {
    split: ford.lamps,
    classic: terrain.lamps,
  })
  const ctx = overlay.getContext('2d')
  const trail = await valleyRoad(gl, ctx)
  const v = {
    elevation,
    x: 40,
    y: 53,
    w: 0,
    h: 0,
    px: 1,
    py: 1,
    zoom: 1,
    focus: null,
    lift: 0,
    project(a) {
      return {
        x: this.w / 2 + (a.x - this.x) * this.px,
        y:
          this.h / 2 -
          (a.y - this.y) * this.py -
          (this.lift ? this.lift * this.elevation(a.x, a.y) : 0),
      }
    },
    ground(x, y) {
      const u = this.x + (x - this.w / 2) / this.px
      const flat = this.y - (y - this.h / 2) / this.py
      let north = flat
      if (this.lift)
        for (let i = 0; i < 5; i++)
          north =
            flat - (this.lift * this.elevation(u, north)) / this.py
      return { x: u, y: north }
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
    const split = s.mode === 'crossing'
    v.zoom +=
      ((controls.slow ? (split ? 1.11 : 1.33) : 1) - v.zoom) *
      Math.min(1, delta * 9)
    const wide = w > h
    const tactical = s.mode === 'above'
    const across =
      (wide ? (split ? 59 : 50) : split ? 34 : 28) *
      (tactical ? 1.18 : 1) *
      v.zoom
    v.px = w / across
    const incline = clamp(
      h / v.px / (split ? 65 : tactical ? 61 : 55),
      split ? 0.44 : 0.36,
      tactical ? 0.95 : 0.77
    )
    v.py = v.px * incline
    v.lift = split ? v.px * Math.sqrt(1 - incline * incline) : 0
    if (split) {
      const h = s.hero
      const k = Math.min(1, delta * 7)
      const shift = h.x - 40
      const tx =
        40 +
        shift * 0.11 +
        Math.sign(shift) * Math.max(0, Math.abs(shift) - 10) * 0.73
      const ty = 47 + (h.y - 40) * 0.29 + Math.min(0, h.y - 30) * 0.57
      v.x += (tx - v.x) * k
      v.y += (ty - v.y) * k
    } else if (!tactical) {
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
    v.elevation = s?.mode === 'road' ? roadHeight : elevation
    if (s?.mode === 'road') return trail(s, controls, v, seconds, delta)
    const title = !s
    const { w, h } = v
    if (!w || !h) return
    const split = s?.mode === 'crossing'
    grove.visible = split
    classic.visible = !split
    terrain.intro.visible = title
    scene.fog = title ? fog : null
    if (title) {
      cover.position.set(40 + Math.sin(seconds * 0.19) * 0.21, 6.4, -39)
      cover.lookAt(40, 2.75, -54)
    } else playCamera(s, controls, delta)
    const camera = title ? cover : cam
    ford.river.clock.value = river.clock.value = seconds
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
