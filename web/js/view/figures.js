import { portrait } from '../road/pixels.js'
import { house } from '../road/scenery.js'
import { elevation } from '../../data/crossing.js'
import * as T from '../../vendor/three.module.min.js'
import { BANNERS } from '../../data/field.js'
import { count } from '../rules/battle.js'

// Small, replaceable, block sprites. All of one kind share a draw.
export function paint(size, fn, soft = false) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  fn(g, (x, y, w, h, color) => {
    g.fillStyle = color
    g.fillRect(x, y, w, h)
  })
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  if (!soft) t.magFilter = T.NearestFilter
  return t
}
function soldier(id) {
  const white = ['walkers', 'runner', 'thrower', 'brute'].includes(id),
    pike = id === 'pikes',
    shield = id === 'shields'
  const ink = white ? '#454159' : '#1b202d'
  const cloth = white
    ? '#e4e2e1'
    : pike
      ? '#d88621'
      : shield
        ? '#187eba'
        : '#278265'
  return paint(24, (g, r) => {
    r(7, 18, 4, 6, ink)
    r(13, 18, 4, 6, ink)
    r(5, 10, 14, 11, ink)
    r(4, 11, 16, 7, ink)
    r(5, 12, 14, 5, white ? '#b7b9c5' : '#9ea6b4')
    r(7, 11, 10, 8, cloth)
    r(7, 11, 10, 2, white ? '#ffffff' : '#f6d093')
    r(6, 2, 12, 10, ink)
    r(8, 1, 8, 3, ink)
    r(7, 3, 10, 8, white ? '#fffef2' : '#555e77')
    r(8, 2, 8, 3, white ? '#ffffff' : '#b7c6d1')
    if (white) {
      r(7, 6, 2, 5, '#d0d4df')
      r(14, 3, 1, 5, ink)
      r(11, 13, 1, 5, ink)
      r(8, 18, 8, 2, '#bbbacc')
      r(5, 14, 2, 5, '#fff')
      r(17, 14, 2, 5, '#fff')
      if (id === 'runner') {
        r(2, 1, 5, 4, ink)
        r(3, 1, 3, 3, '#ffe698')
        r(5, 4, 15, 3, ink)
        r(6, 4, 12, 1, '#ffae64')
        r(18, 1, 3, 3, '#ffcf74')
      } else if (id === 'brute') {
        r(1, 10, 22, 9, ink)
        r(2, 9, 5, 8, '#b0b3c1')
        r(17, 9, 5, 8, '#b0b3c1')
        r(7, 9, 10, 11, '#62607b')
        r(8, 10, 8, 9, '#e2e1ee')
        r(9, 13, 6, 1, ink)
        r(11, 11, 2, 7, ink)
      } else if (id === 'thrower') {
        r(14, 0, 10, 10, ink)
        r(15, 1, 8, 8, '#bc4760')
        r(16, 1, 5, 4, '#ffb485')
        r(18, 9, 3, 8, ink)
      }
    } else {
      r(6, 7, 12, 2, ink)
      r(7, 6, 10, 1, '#dae3e7')
      r(8, 16, 8, 2, ink)
      r(10, 10, 4, 8, cloth)
      if (pike) {
        r(19, 3, 2, 20, ink)
        r(18, 1, 4, 5, '#505060')
        r(19, 0, 2, 5, '#fff4c8')
        r(19, 7, 2, 2, '#ffc361')
        r(11, 0, 3, 5, '#ffb640')
      } else if (shield) {
        r(1, 9, 9, 11, ink)
        r(2, 10, 7, 9, '#d8ebef')
        r(3, 11, 5, 7, cloth)
        r(5, 12, 1, 4, '#fff')
      } else {
        r(18, 7, 2, 9, ink)
        r(20, 6, 2, 5, ink)
        r(10, 3, 6, 3, '#62be98')
      }
    }
  })
}
function dara() {
  return paint(48, (g, r) => {
    const ink = '#191929',
      amber = '#f7ae45',
      red = '#af3824'
    // Boots, gloves, crook and a cloak seen from behind.
    r(15, 38, 7, 10, ink)
    r(26, 38, 7, 10, ink)
    r(14, 46, 8, 2, ink)
    r(26, 46, 10, 2, ink)
    r(16, 39, 5, 4, '#895536')
    r(27, 39, 5, 4, '#895536')
    r(13, 19, 22, 20, ink)
    r(10, 22, 28, 9, ink)
    r(11, 23, 5, 6, '#985437')
    r(32, 23, 6, 6, '#965131')
    r(36, 26, 6, 5, ink)
    r(36, 27, 5, 2, '#dfa55b')
    r(39, 5, 3, 41, ink)
    r(40, 5, 1, 40, '#d99c51')
    r(40, 2, 6, 5, ink)
    r(43, 4, 4, 7, ink)
    r(41, 3, 4, 2, '#ffdb74')
    r(44, 5, 2, 4, '#c48941')
    r(40, 11, 2, 5, '#f2cd71')
    r(39, 15, 4, 2, '#ae3a28')
    r(15, 5, 18, 15, ink)
    r(18, 3, 11, 4, ink)
    r(13, 9, 21, 7, ink)
    r(16, 6, 15, 7, '#513538')
    r(18, 5, 10, 4, '#98603c')
    r(15, 9, 3, 7, '#784435')
    r(29, 7, 3, 6, '#75453a')
    r(18, 11, 5, 5, '#36232a')
    r(25, 9, 3, 6, '#38232d')
    r(22, 1, 6, 5, '#442e32')
    r(23, 2, 4, 1, '#b3753e')
    r(16, 16, 15, 5, ink)
    r(17, 16, 3, 3, '#734432')
    for (let i = 0; i < 22; i++) {
      const x = 15 - Math.floor(i * 0.33),
        w = 16 + Math.floor(i * 0.45)
      r(x - 1, 20 + i, w + 2, 2, ink)
      r(x, 20 + i, w, 1, red)
      r(x, 20 + i, 3, 1, '#eb5c2f')
      r(x + w - 4, 20 + i, 4, 1, '#722336')
      if (i > 8) r(x + 6, 20 + i, 3, 1, '#852533')
      if (i === 20) r(x, 40, w, 1, amber)
    }
    r(14, 18, 18, 5, '#ea6029')
    r(15, 18, 16, 2, '#ffbd58')
    r(11, 19, 7, 4, '#fa8c31')
    r(4, 16, 10, 5, '#f5622d')
    r(1, 15, 7, 3, amber)
    r(3, 20, 5, 2, red)
    r(22, 25, 4, 3, amber)
    r(20, 28, 4, 2, amber)
    r(19, 30, 7, 2, amber)
    r(21, 32, 3, 2, amber)
    r(20, 34, 2, 2, amber)
    r(19, 36, 1, 1, amber)
  })
}
function flag() {
  return paint(96, (g, r) => {
    r(11, 6, 4, 90, '#322430')
    r(12, 7, 1, 88, '#d49143')
    r(11, 0, 4, 8, '#ffce68')
    r(9, 3, 8, 4, '#ffeeaf')
    for (let i = 0; i < 77; i++) {
      const y = 10 + Math.floor(Math.sin(i / 13) * 3 + i * 0.043)
      const h = 46 - (i > 59 ? (i - 59) * 1.8 : 0)
      r(14 + i, y, 1, h, '#6a2428')
      r(
        14 + i,
        y + 1,
        1,
        h - 3,
        i < 17 ? '#9c2f24' : i < 49 ? '#ba4028' : '#8b2a24'
      )
      r(14 + i, y + 2, 1, 1, '#f8bd69')
      r(14 + i, y + h - 4, 1, 1, '#ec9b4b')
    }
    g.beginPath()
    for (let p of [
      [48, 19],
      [34, 36],
      [42, 36],
      [35, 50],
      [53, 31],
      [45, 31],
      [51, 19],
    ])
      g.lineTo(...p)
    g.fillStyle = '#ffd884'
    g.fill()
    g.strokeStyle = '#e5a454'
    g.lineWidth = 1.3
    g.beginPath()
    g.moveTo(35, 26)
    g.lineTo(28, 34)
    g.lineTo(34, 43)
    g.moveTo(52, 24)
    g.lineTo(59, 33)
    g.lineTo(48, 44)
    g.stroke()
  })
}
function radial(shadow) {
  return paint(
    64,
    (g) => {
      const fill = g.createRadialGradient(32, 32, 0, 32, 32, 32)
      fill.addColorStop(0, shadow ? '#141322d9' : '#fff9c7ff')
      fill.addColorStop(0.4, shadow ? '#1d1a2c8a' : '#ff9d3357')
      fill.addColorStop(1, shadow ? '#10152b00' : '#fe681500')
      g.fillStyle = fill
      g.fillRect(0, 0, 64, 64)
    },
    true
  )
}
const dummy = new T.Object3D()
const geometry = new T.PlaneGeometry(1, 1)
export function batch(scene, map, max, alpha = false, light = false) {
  const material = new T.MeshBasicMaterial({
    map,
    alphaTest: alpha ? 0 : 0.4,
    transparent: alpha,
    depthWrite: !alpha,
    blending: light ? T.AdditiveBlending : T.NormalBlending,
  })
  const mesh = new T.InstancedMesh(geometry, material, max)
  mesh.frustumCulled = false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(mesh)
  return mesh
}
export function instance(mesh, x, y, z, w, h, camera) {
  dummy.position.set(x, z, -y)
  dummy.scale.set(w, h, 1)
  if (camera) dummy.quaternion.copy(camera.quaternion)
  else dummy.rotation.set(-Math.PI / 2, 0, 0)
  dummy.updateMatrix()
  mesh.setMatrixAt(mesh.count++, dummy.matrix)
}
export function figures(scene, lamps) {
  const types = BANNERS.map((b) => batch(scene, soldier(b.id), 16))
  const walkers = batch(scene, soldier('walkers'), 340)
  const special = Object.fromEntries(
    ['runner', 'thrower', 'brute'].map((k) => [
      k,
      batch(scene, soldier(k), 104),
    ])
  )
  let split = false
  const shade = batch(scene, radial(true), 410, true)
  const glow = batch(scene, radial(false), 40, true, true)
  const hero = batch(scene, dara(), 1)
  const banner = batch(scene, flag(), 4)
  const coverSprite = (image) => {
    const map = new T.CanvasTexture(image)
    map.colorSpace = T.SRGBColorSpace
    map.magFilter = T.NearestFilter
    return batch(scene, map, 1)
  }
  const pair = coverSprite(portrait('hero', 0, true))
  const bucket = coverSprite(portrait('mule', 0))
  const mill = coverSprite(house())
  const batches = [
    pair,
    bucket,
    mill,
    ...types,
    ...Object.values(special),
    walkers,
    shade,
    glow,
    hero,
    banner,
  ]
  function ranks(mesh, b, cam, t, scale = 1) {
    const n = count(b)
    for (let j = 0; j < n; j++) {
      const x = b.x + ((j % 4) - 1.5) * 1.18 * scale
      const y = b.y + (Math.floor(j / 4) - 1.5) * 1.12 * scale
      const bob = b.walk
        ? 0.13 * Math.abs(Math.sin(t * 9 + j))
        : b.target
          ? 0.065 * Math.sin(t * 9 + j)
          : 0
      const floor = split
        ? elevation(x, y) + 0.045
        : y > 56 && y < 66
          ? -0.22
          : 0.05
      const h = Math.max(
        scale * (mesh === walkers ? 1.89 : 2.03),
        cam.isOrthographicCamera ? cam.userData.min : 0
      )
      instance(
        shade,
        x + 0.09,
        y - 0.2,
        floor + 0.01,
        1.62 * scale,
        1.3 * scale
      )
      instance(mesh, x, y, floor + h * 0.49 + bob, h, h, cam)
    }
  }
  return (s, cam, t, title, scale) => {
    split = s?.mode === 'crossing'
    hero.material.depthTest = title
    hero.renderOrder = title ? 0 : 2
    for (const m of batches) m.count = 0
    for (const l of split ? lamps.split : lamps.classic)
      if (!l.intro || title) {
        const a = 2.6 + Math.sin(t * 7 + l.x) * 0.19
        instance(glow, l.x, l.y - 0.18, l.z, a, a, cam)
      }
    if (title) {
      instance(mill, 40.25, 72, 4.4, 9.75, 9.03, cam)
      instance(shade, 40.04, 48.86, 1, 5.4, 1.8)
      instance(
        bucket,
        38.55,
        49.46,
        2.07 + Math.sin(t * 2) * 0.022,
        3.05,
        2.44,
        cam
      )
      instance(
        pair,
        40.75,
        48.96,
        2.58 + Math.sin(t * 2.8) * 0.027,
        2.47,
        3.24,
        cam
      )
      instance(banner, 26.8, 73, 10.8, 5.6, 5.6, cam)
      instance(banner, 55, 73, 13.8, 5.6, 5.6, cam)
    } else {
      s.banners.forEach((b, i) => ranks(types[i], b, cam, t))
      for (const e of s.enemies)
        ranks(special[e.kind] || walkers, e, cam, t)
      const h = s.hero
      if (!h.down) {
        const height = 3.15 * scale
        const ground = split ? elevation(h.x, h.y) : 0
        instance(shade, h.x, h.y - 0.23, ground + 0.06, 2.35, 1.52)
        instance(
          hero,
          h.x,
          h.y,
          ground +
            height * 0.51 +
            (h.walk ? 0.14 * Math.abs(Math.sin(t * 12)) : 0),
          height,
          height,
          cam
        )
      }
    }
    for (const m of batches) m.instanceMatrix.needsUpdate = true
  }
}
