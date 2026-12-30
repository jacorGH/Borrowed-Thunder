import * as T from '../../vendor/three.module.min.js'
import { height, limit } from './land.js'
import { drawRoad } from './paint.js'
import { scenery } from './scenery.js'
export async function valleyRoad(gl, ctx) {
  const scene = new T.Scene()
  const map = await new T.TextureLoader().loadAsync(
    new URL('../../assets/road.png', import.meta.url).href
  )
  map.colorSpace = T.SRGBColorSpace
  map.magFilter = T.NearestFilter
  const geo = new T.PlaneGeometry(96, 120, 192, 240)
  const p = geo.attributes.position
  for (let i = 0; i < p.count; i++)
    p.setZ(i, height(28 + p.getX(i), 45 + p.getY(i)))
  const ground = new T.Mesh(geo, new T.MeshBasicMaterial({ map }))
  ground.rotation.x = -Math.PI / 2
  ground.position.set(28, 0, -45)
  scene.add(ground)
  scene.background = new T.Color(0x112935)
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 300)
  const art = scenery()
  return (s, c, v, t, dt) => {
    const { w, h } = v,
      wide = w > h
    const f = Math.min(1, dt * 10)
    const px = Math.min(
      w / (wide ? 33 : 21.5),
      h / (wide ? 20 : 29),
      36
    )
    v.zoom += ((c.slow ? 1.18 : 1) - v.zoom) * f
    v.px = px / v.zoom
    const a = wide ? 0.68 : 0.76
    v.py = v.px * a
    v.lift = v.px * Math.sqrt(1 - a * a)
    const tx = limit(s.hero.x, 5, 51)
    const ty =
      s.hero.y +
      (wide ? 0.2 : 1.85) +
      (height(s.hero.x, s.hero.y) * v.lift) / v.py
    v.x += (tx - v.x) * f
    v.y += (ty - v.y) * f
    cam.left = -w / v.px / 2
    cam.right = -cam.left
    cam.top = h / v.px / 2
    cam.bottom = -cam.top
    cam.position.set(v.x, 100 * a, 100 * Math.sqrt(1 - a * a) - v.y)
    cam.lookAt(v.x, 0, -v.y)
    cam.updateProjectionMatrix()
    gl.render(scene, cam)
    ctx.clearRect(0, 0, w, h)
    drawRoad(ctx, v, art, s, c, t)
  }
}
