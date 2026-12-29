import * as T from '../../vendor/three.module.min.js'

// Baked daylight. A whole structure, including lit and dark faces,
// becomes one vertex-coloured mesh. Positive y on the map is north.
const faceData = new T.BoxGeometry(1, 1, 1).toNonIndexed()
const tint = new T.Color()
export function blocks(parent) {
  const pos = [],
    rgb = []
  function box(x, y, z, w, d, h, hex) {
    tint.set(hex)
    const v = faceData.attributes.position
    for (let i = 0; i < 36; i++) {
      pos.push(
        x + w * v.getX(i),
        z + h * (0.5 + v.getY(i)),
        -y + d * v.getZ(i)
      )
      const face = Math.floor(i / 6)
      const light =
        [0.47, 0.69, 1, 0.4, 0.57, 0.53][face] *
        (0.84 + 0.16 * (0.5 + v.getY(i)))
      rgb.push(
        tint.r * light,
        tint.g * light,
        tint.b * (0.09 + 0.91 * light)
      )
    }
  }
  box.finish = () => {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
    parent.add(
      new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true }))
    )
  }
  return box
}
export function random(seed) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
export function turret(box, x, y, h, w) {
  box(x, y, 0, w, w, h, 0x666a78)
  box(x, y, h - 0.9, w + 0.6, w + 0.6, 0.65, 0x8a8d91)
  box(x, y, h - 0.25, w + 0.3, w + 0.4, 0.35, 0xaeb1b1)
  box(x, y, 0.1, w + 1, w + 1, 0.6, 0x797e89)
  for (const side of [-1, 1]) {
    for (let i = -2; i <= 2; i++) {
      box(
        x + i * w * 0.2,
        y + side * w * 0.44,
        h,
        w * 0.12,
        0.6,
        0.87,
        0x91929a
      )
      box(
        x + side * w * 0.44,
        y + i * w * 0.2,
        h,
        0.6,
        w * 0.12,
        0.84,
        0x969ca3
      )
    }
    for (let k = 0; k < 2; k++) {
      const a = x + side * w * 0.21,
        b = h - 2.4 - k * 3
      box(a, y - w * 0.5, b, 0.53, 0.03, 1.34, 0x262532)
      box(a, y - w * 0.5 - 0.025, b + 0.15, 0.29, 0.04, 1, 0xffb454)
    }
  }
}
function tree(box, x, y, s) {
  box(x, y, 0, 0.27 * s, 0.27 * s, 0.82 * s, 0x443e48)
  for (let i = 0; i < 4; i++) {
    const d = s * (1.75 - i * 0.39)
    box(
      x,
      y,
      s * (0.55 + i * 0.74),
      d,
      d,
      s * 0.9,
      [0x364251, 0x485766, 0x596977, 0x73848a][i]
    )
  }
}
export function makeTerrain(scene) {
  const rand = random(342)
  const box = blocks(scene)
  const intro = new T.Group()
  scene.add(intro)
  const cover = blocks(intro)
  const lamps = []
  const pick = (a) => a[Math.floor(rand() * a.length)]
  function lamp(b, x, y, h = 1.5) {
    b(x, y, 0, 0.45, 0.45, h, 0x514246)
    b(x, y, h - 0.22, 0.68, 0.68, 0.23, 0xd99c57)
    b(x, y, h, 0.45, 0.45, 0.59, 0xffa22e)
    b(x, y, h + 0.28, 0.25, 0.25, 0.56, 0xffdf7c)
    lamps.push({ x, y, z: h + 0.35, intro: b === cover })
  }
  const rock = [0x727782, 0x898d95, 0x626a7b, 0x838994, 0x95959a]
  box(40, 17, -2, 144, 78, 1.92, 0x777883)
  box(40, 114, -2, 144, 96, 1.93, 0x858991)
  // The ford and the road stay flat and unobstructed.
  for (let i = 0; i < 26; i++) {
    for (let j = 0; j < 38; j++) {
      const x = 2 + i * 3
      const y = j < 18 ? 3.5 + 3 * j : 67.5 + (j - 18) * 3
      const lane = Math.abs(x - 40) < 6 + (y < 56 ? (56 - y) * 0.13 : 0)
      const color = lane
        ? pick([0xaaa8a6, 0xb5b0a8, 0xb4afaa, 0xafaaa5])
        : pick([0x91949c, 0x97999e, 0x9e9fa2, 0x969aa0, 0x92959c])
      box(x, y, -0.17, 2.989, 2.99, 0.16 + rand() * 0.024, color)
    }
  }
  for (let i = 0; i < 950; i++) {
    let x = rand() * 62 + 9,
      y = 12 + rand() * 100
    if (y > 55.8 && y < 66.2) continue
    const lane = Math.abs(x - 40) < 7
    const v = 0.12 + rand() * 0.74
    box(
      x,
      y,
      0.013,
      v,
      0.55 * v,
      lane ? 0.013 : rand() * 0.09,
      lane
        ? pick([0x989396, 0xcac4b8])
        : pick([0x747b88, 0x838997, 0xb3b4b8])
    )
  }
  for (let i = 0; i < 46; i++) {
    box(
      2 + i * 1.7,
      20,
      0.04,
      1.68,
      2.6,
      0.01,
      pick([0xafa49a, 0xb8aaa0])
    )
    box(2 + i * 1.7, 21.4, 0.04, 1.28, 0.19, 0.01, 0xe9b95e)
  }
  for (let side of [-1, 1]) {
    for (let i = 0; i < 105; i++) {
      const x = 40 + side * (20 + rand() * 26)
      const y = rand() * 121
      if (y > 53 && y < 70) continue
      const d = rand() * 5 + 1
      const z = rand() * 2 + (Math.abs(x - 40) - 20) * 0.34
      box(x, y, 0, d, d, z, pick(rock))
      if (i % 2 === 0) box(x, y, z, d - 0.25, d - 0.24, 0.28, 0xb5b6b5)
    }
    for (let i = 0; i < 44; i++) {
      const y = rand() * 112
      const x = 40 + side * (11 + rand() * 10)
      if (y > 54 && y < 68) continue
      const d = rand() * 1.6 + 0.3
      box(x, y, 0, d, d * 0.72, rand() * 0.8 + 0.15, pick(rock))
      if (Math.abs(x - 40) > 17 && i % 2 === 0)
        tree(box, x, y, rand() + 0.5)
    }
    // Broken ledges on the two deep banks.
    for (let i = 0; i < 37; i++) {
      const x = 40 + side * (7.4 + i * 0.98)
      for (let y of [56, 66]) {
        const h = rand() * 0.48
        box(x, y, -0.9, 1.29, rand() * 2.2 + 1, h + 0.94, pick(rock))
        if (i % 3 === 0)
          box(
            x,
            y === 56 ? 57.7 : 64.3,
            -0.82,
            0.76,
            0.82,
            0.4 + rand() * 0.56,
            0x677483
          )
      }
    }
    for (let i = 0; i < 10; i++) {
      const y = 56.5 + i
      const x = 40 + side * 6
      box(x, y, -0.6, 0.3, 0.6, 0.48, 0xddd0b2)
      if (i === 1 || i === 8) lamp(box, x, y, 1.12)
    }
    turret(box, 40 + side * 14, 73, side === 1 ? 11 : 8, 5)
    for (let i = 0; i < 14; i++) {
      const x = 40 + side * (9 + rand() * 20)
      const y = 78 + rand() * 29
      tree(box, x, y, rand() * 1.7 + 0.9)
    }
    for (let i = 0; i < 4; i++)
      tree(
        box,
        40 + side * (10 + i * 1.4),
        67 + rand() * 4,
        0.8 + rand() * 0.8
      )
    for (let y of [18, 31, 54])
      lamp(box, 40 + side * (y === 18 ? 6 : 9), y)
    turret(box, 40 + side * 11, 12, 6, 3.4)
    for (let i = 0; i < 12; i++) {
      const h = rand() * 14 + 7
      const x = 40 + side * i * 3
      box(x, 121, 0, 6, 7, h, 0x697587)
      box(x, 121, h, 5, 6, rand() * 6, 0x919dab)
    }
    // Scenic framing only for the cover, out of the play camera.
    tree(cover, 40 + side * 7.4, 55, side === 1 ? 2.1 : 1.8)
    lamp(cover, 40 + side * 3.6, 51.5, 1.1)
    for (let i = 0; i < 28; i++) {
      const d = rand() * 1.4 + 0.38
      cover(
        40 + side * (3 + rand() * 3),
        48.5 + rand() * 5,
        0,
        d,
        d,
        rand() * 0.67,
        pick(rock)
      )
    }
  }
  for (let i = 0; i < 70; i++) {
    const d = rand() * 1 + 0.22
    box(
      34.5 + rand() * 11,
      56.4 + rand() * 9,
      -0.5,
      d,
      d * 0.57,
      0.18 + rand() * 0.19,
      0x8eabb1
    )
  }
  for (let i = 0; i < 3; i++)
    cover(
      40,
      49,
      0,
      6.9 - i * 1.1,
      4.2 - i * 0.5,
      0.35 + i * 0.28,
      [0x494958, 0x6e7381, 0x9298a3][i]
    )
  cover(40, 49, 0.91, 4.65, 3.3, 0.08, 0xb4b3b1)
  box.finish()
  cover.finish()
  return { intro, lamps }
}

export function makeRiver(scene, twin = false) {
  const material = new T.ShaderMaterial({
    uniforms: { clock: { value: 0 }, surge: { value: 0 } },
    vertexShader: `
     varying vec2 p;
     void main(){
       p=position.xy;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
    fragmentShader: `
     varying vec2 p;
     uniform float clock;
     uniform float surge;
     float hash(vec2 q){
       return fract(sin(dot(q,vec2(13.41,51.71)))*3967.1);
     }
     void main(){
       vec2 r=floor(p*9.)/9.;
       float flow=clock*(1.8+surge*8.);
       float x=r.x-flow;
       float edge=abs(r.y);
       float v=sin(x*1.3+r.y*4.)*0.07+sin(x*.8-r.y*6.)*.1;
       float f=${twin ? 'smoothstep(3.0,3.55,abs(abs(p.x)-7.))' : 'smoothstep(5.8,6.3,abs(p.x))'};
       vec3 c=mix(vec3(.035,.34,.46),vec3(.12,.67,.71),.2+edge*.15+v);
       c=mix(vec3(.25,.69,.73)+v*.45,c,f);
       float n=hash(floor(vec2(x*.59+5.*sin(r.y*5.),r.y*6.)));
       float n2=hash(floor(vec2((x+clock*.3)*1.2,r.y*7.)));
       c+=vec3(.04,.13,.12)*step(.72,n2);
       c=mix(c,vec3(.07,.55,.85),surge*.55);
       float crest=sin(x*1.1+r.y*.67+.24*sin(r.y*3.));
       float wave=step(.996-surge*.076,crest);
       float foam=max(step(.93-surge*.12,n),max(wave*step(.29,n2),step(4.52+n*.58,edge)));
       c=mix(c,vec3(.8,.98,1.),foam*(.44+surge*.53));
       gl_FragColor=vec4(c,1.);
     }`,
  })
  const mesh = new T.Mesh(new T.PlaneGeometry(148, 10.14), material)
  mesh.rotation.x = -Math.PI / 2
  mesh.position.set(40, -0.26, -61)
  scene.add(mesh)
  return material.uniforms
}
