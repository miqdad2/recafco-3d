import type { PlaceBox } from './factories'

// Pedestrian crossing at the end of the Operations service lane.
// Both aprons are at grade in the site model, with a shared raised threshold.
export const stepsX = 379,
  stepsZ = 192.1
const halfOpening = 1.13,
  landing = 0.96,
  tread = 0.34,
  rise = 0.165,
  top = 0.81
export function stepsLift(x: number, z: number) {
  if (Math.abs(z - stepsZ) > 1) return 0
  const run = Math.max(0, Math.abs(x - stepsX) - landing)
  return Math.max(0, 4 - run / tread) * rise
}

function laneDoor(box: PlaceBox, block: (x: number, z: number, w: number, d: number) => void) {
  const frame = 0x3c4547,
    yellow = 0xe5ab30,
    steel = 0x687676
  function piece(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    tilt = 0,
    mat = 'plain',
  ) {
    box(stepsX + x, y, stepsZ + z, w, h, d, color, mat, undefined, 0, 0, tilt)
  }
  // Clear passage between jambs. The leaf is fully folded back against the wall.
  piece(0, 3.115, 0, 0.45, 0.22, 2.55, 0xd4cdbd, 0, 'concrete')
  piece(0, 2.982, 0, 0.32, 0.085, 1.92, frame)
  for (const s of [-1, 1]) {
    piece(0, 1.87, s * 0.924, 0.33, 2.28, 0.105, frame)
    piece(0.18, 1.89, s * 0.932, 0.032, 2.23, 0.042, steel)
  }
  piece(0.316, 1.88, 1.83, 0.085, 2.1, 1.73, frame)
  piece(0.362, 1.88, 1.83, 0.027, 1.94, 1.56, steel)
  for (let i = 0; i < 14; i++) piece(0.38, 1.88, 1.125 + i * 0.108, 0.02, 1.92, 0.031, 0x536164)
  for (const h of [0.91, 1.83, 2.84]) {
    piece(0.391, h, 1.83, 0.034, 0.081, 1.71, frame)
    piece(0.25, h, 0.982, 0.139, 0.17, 0.076, 0x89918b)
  }
  piece(0.43, 1.83, 2.55, 0.09, 0.194, 0.088, 0xb5b5aa)
  piece(0.49, 1.83, 2.47, 0.05, 0.044, 0.204, 0xced0cd)
  block(379.36, stepsZ + 1.85, 0.22, 1.71)
  piece(0, top / 2, 0, 2 * landing, top, 1.94, 0xbfb6a6, 0, 'concrete')
  piece(0, top + 0.01, 0, 0.38, 0.021, 1.73, 0x898885)
  for (const end of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const h = top - rise * j,
        edge = end * (landing + j * tread)
      if (j) piece(edge - (end * tread) / 2, h / 2, 0, tread, h, 1.94, 0xc7bfb1, 0, 'concrete')
      piece(edge - end * 0.036, h + 0.007, 0, 0.077, 0.016, 1.936, yellow)
      piece(edge - end * 0.112, h + 0.006, 0, 0.067, 0.014, 1.872, 0x605e58)
      piece(edge + end * 0.005, h - 0.027, 0, 0.017, 0.046, 1.94, 0xa39b8b)
    }
    for (const side of [-1, 1]) {
      const z = side * 0.906
      block(stepsX + end * 1.13, stepsZ + z, 1.95, 0.07)
      for (const x of [0.32, 0.92, 1.94]) {
        const h = top - (Math.max(0, x - landing) * rise) / tread
        piece(x * end, h + 0.477, z, 0.052, 0.973, 0.052, yellow)
        piece(x * end, h + 0.042, z, 0.106, 0.099, 0.106, frame)
      }
      for (const y of [0.5, 0.96]) {
        piece(end * 0.625, top + y, z, 0.69, 0.057, 0.057, yellow)
        piece(
          end * (landing + 1.5 * tread),
          top + y - 1.5 * rise,
          z,
          3 * Math.hypot(tread, rise) + 0.045,
          0.058,
          0.058,
          yellow,
          -end * Math.atan2(rise, tread),
        )
      }
    }
  }
}

type Point = readonly [number, number]

// Open strokes from the marked site plan, registered to the modeled gate,
// workshop step, Precast setback and ends of the eastern apron. Never close them.
export const fenceRuns: readonly (readonly Point[])[] = [
  [
    [179, 508],
    [65, 508],
    [65, 117],
    [150, 117],
    [150, 45],
    [315, 45],
    [315, 126],
    [379, 126],
    [379, 190],
    [531, 190],
    [615, 150],
  ],
  [
    [210, 508],
    [379, 508],
    [379, 314],
    [634, 314],
  ],
  // The lane door splits the west fence. Preserve both vehicle entrances.
  [
    [379, 190],
    [stepsX, stepsZ - halfOpening],
  ],
  [
    [stepsX, stepsZ + halfOpening],
    [379, 314],
  ],
  [
    [538, 197.5],
    [595, 267],
  ],
]

export const fenceSpans = fenceRuns.flatMap((run) =>
  run.slice(1).map(([u, v], i) => {
    const [x, z] = run[i]
    const length = Math.hypot(u - x, v - z)
    return { x, z, u, v, length, angle: Math.atan2(z - v, u - x) }
  }),
)

// Concrete panels slot into grooved posts. Share posts at turns, with the
// terminal post centered on each open endpoint. Preserve the two traffic lanes.
export function buildFence(box: PlaceBox, block: (x: number, z: number, w: number, d: number) => void) {
  function post(x: number, z: number, angle: number) {
    box(x, 1.57, z, 0.38, 3.14, 0.44, 0xbbb7ac, 'concrete', undefined, 0, angle)
    box(x, 0.29, z, 0.57, 0.58, 0.6, 0x9f9787, 'concrete', undefined, 0, angle)
    box(x, 3.15, z, 0.46, 0.11, 0.51, 0xd9d6ca, 'concrete', undefined, 0, angle)
  }
  laneDoor(box, block)
  for (const run of fenceRuns) if (run[0][0] !== 379 || run[0][1] !== 190) post(...run[0], 0)
  for (const { x, z, u, v, length, angle } of fenceSpans) {
    const count = Math.ceil(length / 5.2),
      width = length / count
    const dx = (u - x) / count,
      dz = (v - z) / count
    for (let j = 0; j < count; j++) {
      const a = x + dx * (j + 0.5),
        b = z + dz * (j + 0.5)
      const panel = (y: number, h: number, d: number, tint: number) =>
        box(a, y, b, width - 0.27, h, d, tint, 'concrete', undefined, 0, angle)
      panel(0.26, 0.52, 0.31, 0xab9f8b)
      panel(1.7, 2.48, 0.17, 0x726d63)
      for (let k = 0; k < 4; k++) panel(0.79 + 0.615 * k, 0.592, 0.235, [0xc1baab, 0xd1cbbd, 0xd7d3c9, 0xdcd8cd][k])
      panel(2.978, 0.105, 0.31, 0xe0dcd1)
      if (u !== 379 || v !== 314 || j + 1 !== count) post(x + dx * (j + 1), z + dz * (j + 1), angle)
    }
    // One walk obstacle per straight run. Small sections follow the diagonal
    // without blocking the triangular apron between the road and the fence.
    const n = x === u || z === v ? 1 : Math.ceil(length / 0.7)
    for (let j = 0; j < n; j++)
      block(
        x + ((u - x) * (j + 0.5)) / n,
        z + ((v - z) * (j + 0.5)) / n,
        Math.abs(u - x) / n + 0.43,
        Math.abs(v - z) / n + 0.43,
      )
  }
}

export function drawFencePlan(g: CanvasRenderingContext2D) {
  g.save()
  g.strokeStyle = '#ce2829'
  g.lineWidth = 1.62
  g.lineJoin = 'round'
  g.lineCap = 'butt'
  g.beginPath()
  for (const line of fenceRuns) {
    g.moveTo(...line[0])
    for (const [x, z] of line.slice(1)) g.lineTo(x, z)
  }
  g.stroke()
  g.restore()
}
