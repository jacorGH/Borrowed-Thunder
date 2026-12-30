// North is +y. Rendering, walking and navigation share these locations.
export const sites = {
  bucket: [28, 13, 'Bucket'],
  stone: [12, 30, 'Old Shoulder'],
  bell: [7, 22, 'Goat bell'],
  river: [44, 30, 'Linn'],
  plans: [7, 39, 'Old cellar'],
  ford: [28, 42, 'Broken bridge'],
  camp: [28, 56, 'Hesper'],
  gate: [28, 79, 'Mill gate'],
}
export const point = (id) => ({ x: sites[id][0], y: sites[id][1] })
export const label = (id) => sites[id][2]
export const distance = (a, b) => Math.hypot(b.x - a.x, b.y - a.y)
export const limit = (a, l, h) => Math.min(h, Math.max(a, l))
export const trails = [
  [
    [28, -10],
    [28, 13],
    [28, 19],
    [18, 23],
    [12, 30],
    [19, 36],
    [28, 42],
    [28, 56],
    [27, 66],
    [28, 79],
    [28, 100],
  ],
  [
    [28, 19],
    [38, 23],
    [44, 30],
    [38, 36],
    [28, 42],
  ],
  [
    [12, 30],
    [7, 22],
  ],
  [
    [12, 30],
    [7, 39],
  ],
  [
    [28, 56],
    [20, 67],
    [28, 75],
  ],
  [
    [28, 56],
    [38, 65],
    [28, 75],
  ],
]
export function pathDist(x, y) {
  let near = 1e3
  for (const line of trails)
    for (let i = 1; i < line.length; i++) {
      const [a, b] = line[i - 1],
        dx = line[i][0] - a,
        dy = line[i][1] - b
      const f = limit(
        ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy),
        0,
        1
      )
      near = Math.min(
        near,
        (x - a - dx * f) ** 2 + (y - b - dy * f) ** 2
      )
    }
  return Math.sqrt(near)
}
export const high = (a) => Math.hypot(a.x - 20, a.y - 67) <= 4.3
export function height(x, y) {
  const slope = (u, v, w) =>
    Math.exp(-(((x - u) ** 2 + (y - v) ** 2) / w))
  const bank = limit((Math.abs(y - 47.5) - 3.5) * 0.32, 0, 1)
  return (
    bank *
    (0.18 * Math.cos(x * 0.24 + y * 0.13) +
      0.13 * Math.sin(y * 0.45) +
      2.5 * slope(12, 30, 76) +
      2.2 * slope(20, 67, 33) +
      1.25 * slope(40, 12, 60) +
      0.85 * slope(22, 80, 85))
  )
}
export function legal(s, x, y) {
  return { x: limit(x, 4, 52), y: limit(y, 5, s.pledge ? 81 : 60) }
}
export function move(s, a, to, speed) {
  const d = distance(a, to),
    k = Math.min(d, speed / 20) / (d || 1)
  let { x, y } = legal(
    s,
    a.x + (to.x - a.x) * k,
    a.y + (to.y - a.y) * k
  )
  if (y > 44 && y < 51) {
    if (s.bridge && Math.abs(x - 28) < 2.75) x = limit(x, 25.65, 30.35)
    else if (a.y <= 44 || a.y >= 51) y = a.y <= 44 ? 44 : 51
    else x = limit(x, 25.65, 30.35)
  }
  a.walk = Math.hypot(x - a.x, y - a.y) > 0.002
  if (Math.abs(x - a.x) > 0.005) a.face = x > a.x ? 1 : -1
  if (a.walk) a.north = y > a.y + 0.02
  a.x = x
  a.y = y
  return d
}
export function waypoint(s, a, to) {
  if (a.y <= 44 && to.y > 44 && Math.abs(a.x - 28) > 2.15)
    return { x: 28, y: 44 }
  if (a.y >= 51 && to.y < 51 && Math.abs(a.x - 28) > 2.15)
    return { x: 28, y: 51 }
  if (a.y > 44 && a.y < 51) return { x: 28, y: to.y >= 47.5 ? 51 : 44 }
  if (a.y <= 44 && to.y > 44) return { x: 28, y: 51 }
  if (a.y >= 51 && to.y < 51) return { x: 28, y: 44 }
  return to
}
