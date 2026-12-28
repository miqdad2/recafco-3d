import type * as T from 'three'
import type { PlaceBox, Route } from './factories'

// Offset read from the marked aerial relative to the security island.
// All positions are in model units. The opposite drone view clips the gate.
export const frontRoutes: Route[] = [
  [
    9.8,
    [
      [180, 302],
      [180, 341],
      [181, 350],
      [188, 357],
      [204, 359],
      [219, 360],
    ],
  ],
  [
    10.1,
    [
      [221, 302],
      [221, 343],
      [219, 360],
      [212.5, 374],
      [210, 398],
      [210, 434],
      [209.5, 448],
      [203.5, 469],
      [203.5, 478],
    ],
  ],
  [
    8,
    [
      [158, 450],
      [156.1, 456],
      [153, 463],
      [146, 468],
      [109, 468],
      [86, 469],
      [73, 469],
    ],
  ],
  [
    7.2,
    [
      [125, 488],
      [113, 488],
      [99, 488.6],
      [81, 488.7],
      [73, 484],
      [73, 469],
    ],
  ],
  [
    7.3,
    [
      [263, 488.4],
      [282, 488.3],
      [308, 488.3],
      [334, 488.3],
      [359, 488.5],
      [368.2, 486.7],
      [368, 471],
    ],
  ],
  [
    7.8,
    [
      [335, 465],
      [350, 468],
      [362, 468],
      [368, 462],
      [368, 449],
    ],
  ],
  [
    8.2,
    [
      [171, 452],
      [174, 460],
      [181, 467],
      [185.5, 479],
    ],
  ],
  [
    8.2,
    [
      [203.5, 479],
      [205, 469],
      [211, 463],
      [221, 461.5],
      [244, 461.5],
    ],
  ],
  [
    7.8,
    [
      [182, 468],
      [164, 468],
      [130, 468],
    ],
  ],
]
export const belts: [number, number, number][] = []
function planting(x: number, z: number, dx: number, dz: number, n: number, scale: number) {
  for (let j = 0; j < n; j++) {
    const t = j / (n - 1),
      a = belts.length
    belts.push([
      x + dx * t + 0.47 * Math.sin(3.77 * a),
      z + dz * t + 0.46 * Math.cos(4.1 * a),
      scale * (0.95 + 0.125 * Math.sin(a * 13.23)),
    ])
  }
}
planting(69, 505, 104, 0, 22, 1.24)
planting(216, 505, 159, 0, 32, 1.28)
planting(151.5, 474.9, 21, 0, 5, 1.08)
planting(270, 474.7, 92, 0, 19, 1.24)
planting(224, 474.45, 7, 0, 3, 1.01)
planting(240, 474.46, 5, 0, 2, 1.12)
planting(217.6, 384, 0, 49, 11, 1.06)
planting(161.7, 370, 0, 59.8, 13, 1.25)
planting(201, 369, 0, 60.8, 13, 1.05)
planting(164, 366.5, 31, 0, 7, 1.13)
planting(70, 491, 0, 10, 3, 1.16)
planting(375, 473.8, 0, 26, 6, 1.06)
export function buildFront(box: PlaceBox, cyl: T.BufferGeometry) {
  const limestone = 0xe3ded1,
    stone = 0xc4bcad,
    steel = 0x555856,
    sand = 0xc7bca4,
    enamel = 0xf4eee1,
    rubber = 0x303537,
    ochre = 0xe3ad38
  // Flat membrane roofs with concrete perimeter walls and drainage channels.
  function flat(x: number, z: number, w: number, d: number, y: number) {
    box(x, y, z, w, 0.27, d, 0xb5ada2, 'concrete')
    for (const side of [-1, 1]) {
      box(x + side * w * 0.5, y + 0.45, z, 0.32, 0.87, d + 0.2, limestone)
      box(x, y + 0.45, z + side * d * 0.5, w, 0.87, 0.32, limestone)
      box(x + side * (w * 0.5 - 0.51), y + 0.136, z, 0.38, 0.024, d - 0.36, 0x8f897e)
      for (const l of [-1, 1])
        box(x + side * (w * 0.5 - 0.5), y + 0.186, z + l * (d * 0.5 - 0.79), 0.44, 0.09, 0.72, steel)
    }
    for (let k = 3.32; k < w - 0.1; k += 3.32) box(x - w / 2 + k, y + 0.149, z, 0.04, 0.025, d - 0.5, 0x9e9789)
  }
  flat(182, 417, 30.4, 21.6, 15.48)
  flat(182, 390.25, 22.45, 32.58, 8.17)
  function ac(x: number, z: number, y: number, n: number) {
    box(x, y + 0.31, z, 3.3, 0.32, 3.1 * n + 0.44, stone, 'concrete')
    for (let j = 0; j < n; j++) {
      const p = z + (j - (n - 1) / 2) * 3.1
      box(x, y + 1.19, p, 3, 1.65, 2.88, 0xe2dfd1, 'metal')
      for (const k of [-1, 1])
        for (let i = 0; i < 6; i++) box(x + 1.51 * k, y + 0.65 + i * 0.205, p, 0.09, 0.11, 2.29, steel)
      box(x, y + 2.058, p, 2.13, 0.13, 2.13, rubber, 'plain', cyl)
      box(x, y + 2.177, p, 0.45, 0.13, 0.45, stone, 'plain', cyl)
      for (let k = -4; k < 5; k++) box(x + 0.226 * k, y + 2.161, p, 0.047, 0.054, 2.01 - 0.047 * k * k, stone)
    }
  }
  ac(170.6, 412.2, 15.48, 2)
  ac(175, 412.2, 15.48, 2)
  ac(189.7, 397.5, 8.17, 3)
  ac(175, 381, 8.17, 1)
  for (let i = 0; i < 3; i++) {
    box(179 + i * 0.4, 15.82, 415, 0.18, 0.21, 11.1, 0x9b9587)
    box(184.5 + i * 0.4, 8.59, 390, 0.22, 0.24, 29, 0x928c80)
  }
  box(190, 17.18, 413, 9, 3.32, 8.31, 0xd6d0c5, 'concrete')
  box(190, 18.92, 413, 9.57, 0.25, 8.81, 0xdfded7, 'sheet')
  for (let i = 0; i < 7; i++) box(190, 16.8 + i * 0.2, 417.22, 5.55, 0.08, 0.092, steel)
  box(182, 9.23, 390, 6.21, 1.7, 10.56, 0xc7c3bc, 'sheet')
  for (let i = 0; i < 6; i++) box(182, 10.14, 385.7 + i * 1.77, 6.41, 0.18, 0.17, 0xded9cc)
  // Paved HQ forecourt, planter strips and a central walk to reception.
  box(182, 0.111, 432.7, 45.5, 0.072, 11.6, 0xbab4a6, 'concrete')
  for (const s of [-1, 1]) {
    const x = 182 + s * 13
    box(x, 0.218, 436, 18.95, 0.167, 2.68, 0x91846a, 'ground')
    for (let k of [-1, 1]) box(x, 0.245, 436 + 1.36 * k, 19.2, 0.186, 0.21, stone)
    for (let i = 0; i < 6; i++) box(x - 8 + i * 3.2, 0.164, 431.23, 0.041, 0.021, 6.74, 0x928e84)
    box(182 + s * 2.39, 0.206, 432.9, 0.145, 0.092, 10.21, limestone)
    for (let j = 0; j < 2; j++) {
      const x = 182 + s * 19.5,
        z = 433 - j * 5
      box(x, 2.95, z, 0.14, 5.76, 0.14, steel, 'plain', cyl)
      box(x, 5.85, z, 0.27, 0.24, 1.11, steel)
      box(x, 5.72, z, 0.24, 0.047, 0.94, enamel, 'lamp')
    }
  }
  for (const [x, z, w, d] of [
    [121, 505, 108, 4.21],
    [294, 505, 164, 4.21],
    [161.7, 398.5, 3.7, 67],
    [201, 398.5, 3.6, 67],
    [181.3, 366, 39, 3.64],
    [318, 474.6, 109, 2.35],
  ]) {
    box(x, 0.092, z, w, 0.038, d, 0x827760, 'ground')
  }
  // Security canopy. Folded zinc sheets span the two working barrier lanes.
  for (let k = 0; k < 12; k++) {
    const x = 178.55 + k * 2.9
    for (const s of [-1, 1]) {
      box(
        x,
        9.949,
        507 + s * 3.145,
        6.38,
        0.14,
        2.906,
        k % 3 === 1 ? 0xe4e3dd : 0xf1eee7,
        'sheet',
        undefined,
        0.044 * s,
        Math.PI / 2,
      )
      box(x - 1.43, 10.04, 507 + s * 3.145, 0.066, 0.082, 6.38, 0xc7c6bc, 'plain', undefined, 0.044 * s)
    }
  }
  box(194.5, 10.157, 507, 35, 0.16, 0.41, 0xdddcd4)
  for (const s of [-1, 1]) {
    box(194.5, 9.775, 507 + s * 6.322, 35, 0.21, 0.21, stone)
    box(194.5 + s * 17.41, 9.854, 507, 0.22, 0.4, 12.86, 0xc82827)
    box(194.5 + s * 15.99, 4.11, 501.03, 0.22, 7.92, 0.22, steel, 'plain', cyl)
    // Pedestrian edges and traffic islands beside the control room.
    for (let j = 0; j < 13; j++) {
      box(194.5 + s * 4.46, 0.284, 500 + j, 0.47, 0.185, 0.994, j % 2 ? ochre : rubber)
      box(194.5 + s * 14.87, 0.267, 514 + j * 0.6, 0.68, 0.142, 0.591, j % 2 ? rubber : ochre)
    }
    for (const z of [500.7, 511.27]) {
      const x = 194.5 + s * 4.55
      box(x, 0.52, z, 0.54, 0.72, 0.54, steel, 'plain', cyl)
      for (let k = 0; k < 4; k++) box(x, 0.96 + k * 0.21, z, 0.36, 0.22, 0.36, k % 2 ? rubber : ochre, 'plain', cyl)
    }
    box(194.5 + s * 3.21, 5.77, 499.8, 1.36, 0.23, 1.98, stone)
    for (let j = 0; j < 4; j++) box(194.5 + s * 3.21, 5.924, 499.1 + j * 0.46, 1.23, 0.083, 0.25, steel)
  }
  // Apron fillets, edge markings and skid wear curving into the gate.
  // Concave kerb returns connect the entrance to the public carriageway.
  for (const side of [-1, 1]) {
    const laneEdge = 194.5 + side * 15
    for (let i = 0; i < 26; i++) {
      const t = (i + 0.5) / 26
      const extra = 8 * (1 - Math.sqrt(1 - t * t))
      const z = 513.6 + t * 8.5
      box(laneEdge + side * (extra / 2 - 0.15), 0.128, z, extra + 0.4, 0.119, 0.346, 0x696968, 'concrete')
      const a = (t * Math.PI) / 2
      box(
        laneEdge + side * (8.23 - 8.12 * Math.cos(a)),
        0.22,
        513.6 + 8.12 * Math.sin(a),
        0.31,
        0.28,
        0.516,
        i % 6 < 3 ? limestone : steel,
        'plain',
        undefined,
        0,
        side * a,
      )
    }
    for (let j = 0; j < 5; j++) {
      const span = side === 1 ? 16 : 14
      box(194.5 + side * span, 0.229, 482 + j * 1.1, 2.8, 0.018, 0.5, 0xe1d7bd)
    }
  }
  // A paved connection through the two compact staff parking banks.
  box(194.5, 0.152, 488.35, 37, 0.117, 7.45, 0x696868, 'concrete')
  for (const x of [177.6, 211.4]) for (let j = 0; j < 7; j++) box(x, 0.28, 485.3 + j, 2.3, 0.019, 0.4, limestone)
  box(185.1, 0.139, 459.7, 44.4, 0.106, 10.19, 0x898581, 'concrete')
  box(202.6, 0.151, 466.7, 14, 0.089, 10.4, 0x767571, 'concrete')
  for (let k = 0; k < 6; k++) {
    const x = 170 + k * 4.2
    box(x, 0.237, 456.4, 2.8, 0.1, 1.67, 0xa79d89, 'concrete')
    for (let j = 0; j < 4; j++) box(x - 1 + j * 0.65, 0.305, 456.4, 0.24, 0.05, 1.16, steel)
  }
  for (const [x, z, r] of [
    [216.5, 474.5, 13],
    [198.5, 481, 13],
  ]) {
    for (let j = 0; j < 28; j++) {
      const a = (((j + 0.5) / 28) * Math.PI) / 2
      for (const off of [-1.58, 1.58]) {
        const rad = r + off
        box(
          x - rad * Math.cos(a),
          0.201,
          z - rad * Math.sin(a),
          0.58,
          0.01,
          rad * 0.057,
          0x706e68,
          'concrete',
          undefined,
          0,
          -a,
        )
      }
    }
  }
  for (const x of [185.5, 203.5])
    for (const off of [-1.54, 1.54]) {
      for (let j = 0; j < 4; j++) box(x + off, 0.199, 481.2 + j * 12.05, 0.62, 0.008, 11.98, 0x696761, 'concrete')
    }
  for (const x of [70, 123.3, 263.8, 317.4, 367.4]) {
    box(x, 0.194, 474, 2.41, 0.144, 1.06, 0x77736e)
    for (let j = 0; j < 9; j++) box(x - 1.06 + j * 0.266, 0.284, 474, 0.113, 0.051, 1.02, rubber)
  }
  // Roadside edges and the low median beyond the entrance.
  for (const z of [522.6, 537.3, 543.6, 558.6]) {
    for (const [x, w] of [
      [40, 256],
      [362, 296],
    ])
      box(x, 0.181, z, w, 0.019, 0.225, limestone)
  }
  for (const [x, w] of [
    [67, 207],
    [362, 293],
  ]) {
    box(x, 0.08, 540.5, w, 0.2, 3.6, sand, 'ground')
    for (const z of [538.7, 542.3]) box(x, 0.178, z, w, 0.226, 0.32, limestone)
  }
  for (let i = 0; i < 14; i++) {
    const x = 36 + i * 27
    if (x > 167 && x < 219) continue
    box(x, 6.6, 540.5, 0.216, 13, 0.216, steel, 'plain', cyl)
    box(x, 13.04, 540.5, 0.16, 0.18, 6.5, steel)
    for (const s of [-1, 1]) box(x, 13.02, 540.5 + s * 3.21, 0.7, 0.26, 1.62, enamel)
  }
}
