import { officeCars } from './operations'
import * as T from 'three'
import type { PlaceBox, Route } from './factories'

// These two photos show the same east yard. The Operations and GRC faces
// fix the registration. The separation by the car park is an open entrance.
export const eastRoutes: Route[] = [
  [
    6.2,
    [
      [383, 194],
      [395, 193.48],
      [417, 193.04],
      [438, 193.04],
      [453, 193.85],
      [491, 194],
      [515, 194],
      [526, 196],
      [534.5, 193.75],
      [545, 191],
    ],
  ],
  [
    8,
    [
      [468, 194],
      [462.55, 195.45],
      [458.1, 201.46],
      [457.31, 209.94],
      [453.85, 215.8],
      [445, 218.7],
      [418, 218.8],
      [406.5, 218.8],
    ],
  ],
  [
    8,
    [
      [444, 218.7],
      [467, 216],
      [476, 207],
      [487, 205],
      [496, 210],
      [504, 214],
      [510, 212],
    ],
  ],
  [
    6.6,
    [
      [504, 214],
      [506, 229],
      [508, 237],
      [508, 263],
      [506, 285],
    ],
  ],
  [
    7.4,
    [
      [508, 237],
      [516, 242],
      [534, 243],
      [549, 248],
      [553.6, 266],
      [552, 301],
    ],
  ],
  [
    6,
    [
      [508, 286],
      [518, 290],
      [526, 292],
      [525, 294],
    ],
  ],
  // The paved road is on the parking side of the diagonal fence.
  [
    11.6,
    [
      [540, 193],
      [546, 193],
      [563, 209],
      [585, 237],
      [609, 265],
      [627, 288],
      [649, 314],
      [663, 330],
    ],
  ],
  [
    8.6,
    [
      [574.8, 189.3],
      [580, 196],
      [596, 217],
      [611, 237],
      [629, 261],
      [635, 278],
      [627, 288],
    ],
  ],
  [
    6.2,
    [
      [526, 196],
      [530, 204],
      [542, 219],
      [556, 236],
      [570, 252],
      [574, 255],
    ],
  ],
]
export const eastBays: { x: number; z: number; angle: number; filled: boolean; kind?: number; col?: number }[] = []
const bearing = Math.atan2(0.8, 0.6)
export function diagonal(t: number, offset: number) {
  return [526 + 0.6 * t + 0.8 * offset, 196 + 0.8 * t - 0.6 * offset] as const
}
// Park the first two cars in the vacant bays, leaving the driveway clear.
for (let i = 2; i < 15; i++) {
  const [x, z] = diagonal(9.2 + i * 4.42, 32.8 + 0.55 * Math.cos(i * 1.4))
  eastBays.push({ x, z, angle: -bearing + 0.045 * Math.sin(i * 3.7), filled: true })
}
// Short row along the exterior approach, above the fence in the drone view.
for (let i = 0; i < 5; i++) {
  eastBays.push({ x: 509 + i * 2.69, z: 168 + i * 3.52, angle: -bearing, filled: i !== 1 })
}
for (const car of officeCars) eastBays.push({ ...car, filled: true })
export const eastTrailers = [26, 32, 48, 65, 79, 85, 101].map((t, i) => {
  const [x, z] = diagonal(t, 60 + (i === 6 ? 4 : 0))
  return { x, z, angle: Math.PI / 2 - bearing + 0.045 * Math.cos(i), loaded: i < 2 }
})
export const adminX = 576.5
// Parapet outlines shared with the site plan.
export const eastWings = [[556.4, 286.5, 6.3, 15.3, 7.25]]
export function buildEast(
  box: PlaceBox,
  cyl: T.BufferGeometry,
  block: (x: number, z: number, w: number, d: number) => void,
) {
  const offWhite = 0xf3efe4,
    zinc = 0xaca99e,
    steel = 0x525863,
    dark = 0x30363e
  // GRC has three shallow transverse roof bays. Rotate the sheet so that
  // standing seams drain to the valleys on the long sides of the hall.
  const eave = 16.94,
    rise = 0.62,
    pitch = 73 / 3,
    half = pitch / 2
  const slope = Math.hypot(half, rise),
    angle = Math.atan2(rise, half)
  const triangle = new T.BufferGeometry()
  triangle.setAttribute(
    'position',
    new T.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0, 1, 0, 0, 1, 0, 0.5, 0, 0, -0.5, 0, 0], 3),
  )
  triangle.computeVertexNormals()
  for (let n = 0; n < 3; n++) {
    const center = 233.5 + pitch * (n + 0.5)
    for (let sign of [-1, 1]) {
      for (let k = 0; k < 16; k++) {
        const x = 384 + (k + 0.5) * 6.625
        const shade = [0xeeeef0, 0xecedef, 0xf0f0ef, 0xedeef0, 0xeff0ef][(k * 3 + n + sign + 1) % 5]
        box(
          x,
          eave + rise / 2,
          center + (sign * half) / 2,
          slope + 0.05,
          0.24,
          6.64,
          shade,
          'sheet',
          undefined,
          sign * angle,
          Math.PI / 2,
        )
        if (k % 8 === 0)
          box(
            x - 3.22,
            eave + rise / 2 + 0.125,
            center + (sign * half) / 2,
            0.13,
            0.08,
            slope,
            zinc,
            'plain',
            undefined,
            sign * angle,
          )
      }
      box(
        437,
        eave + 0.43,
        center + sign * half * 0.81,
        106,
        0.044,
        0.17,
        0xd6d2cc,
        'plain',
        undefined,
        sign * angle,
      )
      box(437, 16.44, center + sign * half, 105.2, 1, 0.32, 0xd4cfc2, 'metal')
      box(437, 16.96, center + sign * half, 106.4, 0.17, 0.43, 0x989993)
      const side = 437 + 52.64 * sign
      box(side, eave, center, pitch, rise, 1, 0xd6d2c5, 'plain', triangle, 0, Math.PI / 2)
      box(side, 16.4, center, 0.36, 1.05, pitch, 0xede7d9, 'metal')
      for (const j of [-1, 1])
        box(
          side,
          eave + rise / 2,
          center + (j * half) / 2,
          0.74,
          0.32,
          slope,
          offWhite,
          'plain',
          undefined,
          j * angle,
        )
    }
    box(437, eave + rise + 0.14, center, 106.5, 0.19, 0.58, 0xd4d5d5)
  }
  for (const x of [383.97, 490.03])
    for (let n = 0; n <= 3; n++) {
      const z = 233.5 + n * pitch
      box(x, 8.4, z, 0.31, 16.65, 0.31, zinc, 'plain', cyl)
      box(x, 16.43, z, 0.57, 0.62, 0.56, steel)
      for (let k = 0; k < 4; k++) box(x, 1.3 + 4 * k, z, 0.39, 0.08, 0.39, steel, 'plain', cyl)
    }
  // Roof curbs, storm drains, condenser housings, fan grilles and cable runs.
  function deck(x: number, z: number, w: number, d: number, h: number, tone: number) {
    box(x, h, z, w, 0.19, d, tone, 'concrete')
    for (const s of [-1, 1]) {
      box(x + s * w * 0.5, h + 0.38, z, 0.22, 0.79, d + 0.2, offWhite)
      box(x, h + 0.38, z + s * d * 0.5, w, 0.79, 0.22, offWhite)
      for (let i = -1; i <= 1; i += 2)
        box(x + s * (w * 0.5 - 0.55), h + 0.11, z + i * (d * 0.5 - 0.55), 0.41, 0.03, 0.48, steel)
    }
    for (let k = 3.5; k < w - 0.5; k += 3.5) box(x - w * 0.5 + k, h + 0.1, z, 0.045, 0.015, d - 0.35, 0x908a7e)
  }
  function plant(x: number, z: number, h: number, count: number) {
    box(x, h + 0.25, z, 3.35, 0.39, count * 2.85 + 0.36, zinc, 'concrete')
    for (let i = 0; i < count; i++) {
      const p = z + 2.85 * (i - (count - 1) * 0.5)
      box(x, h + 0.98, p, 2.9, 1.24, 2.58, 0xddd9cb, 'metal')
      box(x, h + 1.64, p, 1.78, 0.075, 1.78, dark, 'plain', cyl)
      box(x, h + 1.7, p, 0.43, 0.085, 0.43, zinc, 'plain', cyl)
      for (let j = -3; j <= 3; j++) box(x + j * 0.22, h + 1.702, p, 0.045, 0.05, 1.68 - Math.abs(j) * 0.18, zinc)
      for (const s of [-1, 1])
        for (let k = 0; k < 5; k++) box(x + s * 1.46, h + 0.64 + 0.16 * k, p, 0.052, 0.08, 2.18, steel)
    }
  }

  for (const [l, b, w, d, h] of eastWings) deck(l + w / 2, b + d / 2, w, d, h + 0.42, 0xb3b0a8)
  plant(559.5, 296, 7.77, 2)
  // Staged hollow moulds and steel in the work bay between the buildings.
  for (let i = 0; i < 5; i++) {
    const x = 558.8 + 1.19 * i
    box(x, 0.74, 277.6, 1.1, 1.18, 16.25, i % 2 ? 0x865a43 : 0x64656a)
    for (let j = 0; j < 6; j++) box(x, 1.4, 270 + j * 3.05, 1.12, 0.15, 0.18, zinc)
  }
  // Service canopy and work space alongside the administration wing.
  for (let j = 0; j < 4; j++) {
    box(561.5, 4.25, 272 + j * 4, 7.2, 0.19, 4.02, 0x999b96, 'sheet', undefined, 0, 0, -0.1)
    for (const side of [-1, 1]) box(561.5 + side * 3.2, 1.95, 270 + j * 4, 0.13, 3.9, 0.13, steel)
  }
  // Low kerbs and tyre stops are aligned with each car, including empty bays.
  for (const { x, z, angle: a, filled, kind } of eastBays) {
    const c = Math.cos(a),
      s = Math.sin(a)
    if (kind !== undefined) {
      const d = z < 198 ? 3.34 : 3.69
      box(x, 0.197, z, 7.44, 0.144, d, z < 198 ? 0x918e88 : 0xb4afa5, 'concrete')
      for (const j of [-1.84, 0, 1.84]) block(x + j * s, z + j * c, 2.62, 2.67)
      continue
    }
    box(x, 0.178, z, 4.25, 0.182, 8.02, 0xa5a19a, 'concrete', undefined, 0, a)
    for (const j of [-2.03, 2.03])
      box(x + j * c, 0.277, z - j * s, 0.088, 0.015, 7.88, 0xe9dfc3, 'plain', undefined, 0, a)
    box(x + 3.4 * s, 0.35, z + 3.4 * c, 2.37, 0.16, 0.22, 0xe5d8bf, 'plain', undefined, 0, a)
    if (filled) for (const j of [-1.62, 0, 1.62]) block(x + j * s, z + j * c, 2.63, 2.68)
  }
}
