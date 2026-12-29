// The two approaches are a short run apart. All time uses game seconds.
export const FORD = {
  lanes: [33, 47],
  duration: 90,
  limit: 12,
  hill: { x: 40, y: 40 },
  charges: 3,
  loanSlots: 2,
  callRadius: 2.7,
  returnTime: 14,
  wait: 5,
  wall: 8,
  march: 1.55,
  roll: 2.6,
  blast: 3.9,
  rest: 1.4,
}
export const FRIENDS = {
  river: {
    name: 'Linn',
    element: 'River',
    power: 'Flood',
    icon: 'flood',
    x: 31,
    y: 51,
    color: '#6aeaff',
    home: 'West spring',
    hint: 'Follow the ripples to the west spring.',
    voice: 'I remember every stone that held me.',
    rule: 'Sweep a crossing. Break a raised wall with Flood to strike a wider area for double damage.',
  },
  stone: {
    name: 'Old Shoulder',
    element: 'Stone',
    power: 'Wall',
    icon: 'wall',
    x: 40,
    y: 40,
    color: '#ffc16a',
    home: 'Middle ridge',
    hint: 'Climb the grassy ridge between the paths.',
    voice: 'I’ll hold the bank. You hold your nerve.',
    rule: 'Stop the crossing for 8 seconds. Let the white ranks bunch up, then hit the wall with Flood.',
  },
  wind: {
    name: 'Kite',
    element: 'Wind',
    power: 'Gust',
    icon: 'gust',
    x: 49,
    y: 51,
    color: '#c9ffa5',
    home: 'East reeds',
    hint: 'Follow the leaves to the eastern bank.',
    voice: 'If they throw the sky at us, I’ll throw it back.',
    rule: 'Push an entire column back. Cast while a red circle is open to turn the stone against its thrower.',
  },
}
export const IDS = Object.keys(FRIENDS)
export const TYPES = {
  walker: { name: 'Walkers', n: 9, speed: 2.6, dps: 58 },
  runner: { name: 'Runners', n: 8, speed: 4.6, dps: 48 },
  brute: { name: 'Plates', n: 12, speed: 2.2, dps: 84 },
  thrower: { name: 'Throwers', n: 6, speed: 2.9, dps: 30 },
}
// Start, bank, unit and starting distance. No spawning behind the player.
export const MARCH = [
  [0, 0, 'walker', 68],
  [1, 1, 'runner', 77],
  [6, 1, 'walker', 73],
  [9, 0, 'thrower', 72],
  [12, 0, 'walker', 74],
  [16, 1, 'brute', 71],
  [21, 0, 'runner', 76],
  [24, 0, 'walker', 72],
  [28, 1, 'thrower', 72],
  [30, 1, 'runner', 74],
  [32, 0, 'brute', 72],
  [37, 1, 'walker', 72],
  [41, 1, 'runner', 75],
  [43, 0, 'thrower', 73],
  [47, 0, 'runner', 72],
  [49, 1, 'brute', 70],
  [52, 0, 'walker', 74],
  [56, 0, 'brute', 73],
  [59, 1, 'thrower', 70],
  [61, 1, 'runner', 76],
  [63, 0, 'runner', 76],
  [66, 1, 'walker', 72],
  [68, 0, 'walker', 72],
  [70, 1, 'runner', 74],
  [71, 0, 'runner', 76],
]
export const high = (p) =>
  Math.hypot(p.x - FORD.hill.x, p.y - FORD.hill.y) < 4.35
export function elevation(x, y) {
  if (y > 55.9 && y < 66.1) return -0.23
  const d = Math.hypot(x - 40, y - 40)
  const ramp = Math.max(0, Math.min(1, (6.4 - d) / 3.7))
  return 1.55 * ramp * ramp * (3 - 2 * ramp)
}
export const side = (x) => (x < 40 ? 0 : 1)
export const direction = (n) => (n ? 'East' : 'West')
