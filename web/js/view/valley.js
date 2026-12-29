import * as T from '../../vendor/three.module.min.js'
import { elevation, FORD } from '../../data/crossing.js'
import { blocks, random, turret, makeRiver } from './terrain.js'
import { paint, batch, instance } from './figures.js'

// A stepped, raised play surface. The colour map is baked offline.
function ground(map) {
  const shape = new T.PlaneGeometry(96, 128, 96, 128)
  const p = shape.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + 40,
      y = p.getY(i) + 56
    p.setZ(i, y >= 56 && y <= 66 ? -0.46 : elevation(x, y))
  }
  const land = new T.Mesh(shape, new T.MeshBasicMaterial({ map }))
  land.rotation.x = -Math.PI / 2
  land.position.set(40, 0, -56)
  return land
}
function foliage(palette, seed) {
  const r = random(seed)
  return paint(64, (g, box) => {
    box(28, 39, 7, 25, '#242131')
    box(29, 46, 2, 17, '#905241')
    box(25, 61, 4, 3, '#342331')
    box(35, 62, 4, 2, '#342331')
    for (let i = 0; i < 7; i++) {
      box(28 - i * 2, 50 - i * 2, 3, 5, '#3d2a33')
      box(34 + i, 50 - i * 2, 3, 4, '#432936')
    }
    for (let layer = 0; layer < 4; layer++) {
      for (let k = 0; k < 10; k++) {
        const x = Math.round(30 + (r() - 0.5) * (43 - layer * 9))
        const y = Math.round(39 - layer * 9 + r() * 5)
        const size = 5 + Math.floor(r() * 5)
        for (let j = -size; j <= size; j++) {
          const w = Math.round(
            Math.sqrt(size * size - j * j) * 1.2 + r() * 0.9
          )
          const i = j > 2 ? 0 : j < -4 ? 2 : 1
          box(x - w, y + j, w * 2 + 1, 1, palette[i])
          for (let n = 0; n < w * 0.27; n++) {
            const light = Math.round(r() + r() - 0.4)
            box(
              x - w + Math.floor(r() * 2 * w),
              y + j,
              2,
              1,
              palette[Math.min(i + light, 3)]
            )
          }
        }
      }
    }
  })
}
export function valley(scene, cover, map) {
  const upright = new T.Object3D()
  const r = random(308)
  const box = blocks(scene)
  const trees = [
    ['#512e36', '#a84228', '#ed752e', '#ffba44'],
    ['#55362f', '#aa5a1b', '#eb9f26', '#ffe17b'],
    ['#192e41', '#2b514b', '#44725a', '#a5a75e'],
    ['#172536', '#273f47', '#35595a', '#6f9462'],
  ].map((p, i) => foliage(p, 180 + i))
  const forest = trees.map((t) => batch(scene, t, 150))
  const framing = trees.map((t) => batch(cover, t, 20))
  for (const b of [...forest, ...framing]) b.count = 0
  for (const side of [-1, 1]) {
    for (let k = 0; k < 124; k++) {
      const y = r() * 111
      if (y > 54 && y < 68) continue
      const x = 40 + side * (14 + r() * 17)
      const size = 3 + r() * 6
      const tree = forest[k % 4]
      instance(tree, x, y, size * 0.48, size * 0.98, size, upright)
    }
    for (let j = 0; j < 20; j++) {
      const x = 40 + side * (1 + r() * 14),
        y = 78 + r() * 12
      instance(forest[j % 4], x, y, 4, 8, 8, upright)
    }
    for (const [x, y, h, k] of [
      [5.6, 54, 6, 0],
      [5, 53, 3, 1],
      [9, 69, 11, 1],
      [11, 71, 9, 2],
      [5, 78, 7, 0],
    ]) {
      instance(framing[k], 40 + side * x, y, h * 0.49, h, h, upright)
    }
    turret(box, 40 + side * 14, 73, side < 0 ? 6 : 8, 3.5)
    for (let j = 0; j < 115; j++) {
      const x = 40 + side * (1 + r() * 18),
        y = r() > 0.5 ? 56 : 66
      if (Math.abs(Math.abs(x - 40) - 7) < 3.4) continue
      const w = 0.42 + r()
      box(
        x,
        y + (r() - 0.5) * 2,
        -0.62,
        w,
        w * 0.66,
        0.68 + r() * 0.68,
        0x607078
      )
      if (j % 3 === 0)
        box(x, y, -0.41, w * 0.94, w * 0.7, 0.98, 0x93a66a)
    }
    for (let j = 0; j < 36; j++) {
      const x = 40 + side * (11.8 + r() * 4),
        y = 17 + r() * 37
      const size = 0.3 + r() * 0.95
      box(x, y, 0, size, size * 0.85, size * 0.67, 0x656266)
      box(x, y, size * 0.66, size * 0.9, size * 0.82, 0.11, 0x85965f)
    }
    for (let i = 0; i < 13; i++) {
      const x = 40 + side * 12.4,
        y = 25 + i * 2
      box(x, y, 0, 0.22, 0.24, 1.15, 0x80513b)
      if (i !== 6 && i !== 7)
        box(x, y + 1, 0.66, 0.15, 2.2, 0.19, 0xae7141)
    }
  }
  const lamps = []
  for (const lane of FORD.lanes) {
    for (const side of [-1, 1]) {
      for (let j = 0; j < 10; j++)
        box(
          lane + side * 3.34,
          56.5 + j,
          -0.4,
          0.39,
          0.78,
          0.31,
          0xa3cdc2
        )
      for (const y of [55.8, 66.2]) {
        const x = lane + side * 3.34
        box(x, y, -0.35, 0.48, 0.51, 1.88, 0x583643)
        box(x, y, 1.15, 0.68, 0.67, 0.24, 0xd19039)
        box(x, y, 1.44, 0.43, 0.44, 0.68, 0xffde6f)
        box(x, y, 2, 0.68, 0.7, 0.16, 0x523c45)
        lamps.push({ x, y, z: 1.68 })
      }
    }
  }
  box.finish()
  scene.add(ground(map))
  const river = makeRiver(scene, true)
  return { river, lamps }
}
export async function loadGround() {
  const texture = await new T.TextureLoader().loadAsync(
    new URL('../../assets/valley.png', import.meta.url).href
  )
  texture.colorSpace = T.SRGBColorSpace
  texture.magFilter = T.NearestFilter
  return texture
}
