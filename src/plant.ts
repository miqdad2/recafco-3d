import * as T from 'three'
import type { PlaceBox, Route } from './factories'

// The photo faces the opposite way to the labeled plan. The clipped return
// and back store are estimated from that plan. All lengths use scene metres.
export const plantRoutes: Route[] = [
  [
    8.35,
    [
      [169, 132],
      [180, 135],
      [181.8, 144],
      [181.2, 158],
      [178.6, 167],
      [175, 174],
    ],
  ],
  [
    7.25,
    [
      [192, 135],
      [200, 136],
      [204, 142],
      [204.6, 151],
      [204, 160],
      [201.5, 169],
      [195, 173.5],
    ],
  ],
  [
    6.6,
    [
      [169, 173.5],
      [179, 173],
      [201, 173.5],
      [222, 173],
      [234, 173.5],
    ],
  ],
  [
    8.6,
    [
      [158, 50],
      [159, 67],
      [158, 93],
      [158, 108],
      [160, 122],
      [170, 133],
    ],
  ],
  [
    9.4,
    [
      [158, 105],
      [174, 107],
      [199, 108],
      [231, 109],
      [261, 108],
      [288, 107],
      [307, 110],
    ],
  ],
  [
    7.1,
    [
      [158, 88],
      [166, 84],
      [178, 84],
    ],
  ],
  [
    7,
    [
      [185.65, 93.5],
      [185.65, 103],
      [184, 120],
      [179, 134],
    ],
  ],
  [
    7.5,
    [
      [235, 95],
      [236, 106],
      [237, 123],
      [232, 135],
    ],
  ],
  [
    7,
    [
      [306, 54],
      [305, 81],
      [306, 110],
      [304, 123],
      [295, 134],
    ],
  ],
  [
    5.8,
    [
      [285, 62],
      [298, 61],
      [305, 68],
    ],
  ],
]
export const chambers = [
  [198, 98, 8, 7],
  [210, 98, 8, 7],
  [222, 98, 9, 7],
  [208, 119, 8, 8],
  [220, 120, 9, 9],
  [229, 121, 6, 8],
  [201, 126, 6, 5],
  [293, 86, 8, 8],
  [293, 74, 9, 8],
  [296, 98, 8, 7],
  [171, 99, 7, 7],
  [170, 72, 6, 6],
]
export function buildPlant(scene: T.Scene, box: PlaceBox, cyl: T.BufferGeometry) {
  wear(scene)
  const zinc = 0xb5b6b1,
    steel = 0x646669,
    pale = 0xe1e0d8,
    oxide = 0x855041,
    dark = 0x414345
  const roof = (l: number, r: number, z: number, half: number, y: number, rise: number, count: number) => {
    const pitch = Math.atan2(rise, half),
      step = (r - l) / count,
      len = Math.hypot(half, rise)
    for (const side of [-1, 1]) {
      for (let i = 0; i < count; i++) {
        const tone = [0xdbd9d4, 0xd6d4d0, 0xcccac6, 0xd4d2cc, 0xdedbd3][(i * 3 + count) % 5]
        const x = l + step * (i + 0.5)
        box(
          x,
          y + rise / 2,
          z + (side * half) / 2,
          len + 0.04,
          0.27,
          step + 0.008,
          tone,
          'sheet',
          undefined,
          side * pitch,
          Math.PI / 2,
        )
        box(
          x - step / 2,
          y + rise / 2 + 0.15,
          z + (side * half) / 2,
          0.125,
          0.126,
          len,
          zinc,
          'metal',
          undefined,
          side * pitch,
        )
      }
      box((l + r) / 2, y - 0.02, z + side * half, r - l + 0.12, 0.42, 0.3, 0x99978e, 'metal')
      for (const x of [l, r])
        box(x, y + rise / 2 - 0.08, z + (side * half) / 2, 0.16, 0.47, len, pale, 'metal', undefined, side * pitch)
    }
    box((l + r) / 2, y + rise + 0.15, z, r - l + 0.14, 0.18, 0.58, pale, 'metal')
  }
  // Existing trusses, lights and both workshop entries stay in place.
  roof(178.46, 257.25, 80, 13.47, 10.06, 1.35, 10)
  for (const x of [179, 257])
    for (let j = 0; j < 16; j++) {
      const h = 1.12 * (1 - Math.abs(j - 7.5) / 8)
      box(x, 10.13 + h / 2, 67.81 + 1.625 * j, 0.26, h + 0.09, 1.64, 0xc6c3b9, 'metal')
    }
  for (const x of [180, 195, 211, 227, 243, 256]) {
    for (const z of [66.5, 93.51]) box(x, 5.03, z, 0.235, 9.85, 0.235, zinc, 'metal', cyl)
  }
  for (const x of [194, 218, 242]) {
    box(x, 11.68, 80, 2.56, 0.63, 1.64, steel, 'metal')
    for (let k = 0; k < 3; k++) box(x, 11.55 + 0.17 * k, 80, 2.68, 0.07, 1.77, zinc)
    box(x, 12.07, 80, 2.96, 0.14, 1.95, pale, 'metal')
  }
  for (const [l, r, z, d, h, n] of [
    [257, 284, 80, 26, 9.35, 4],
    [179, 197, 62, 10, 8.6, 3],
    [188, 284, 54.6, 5.2, 5.6, 12],
    [265, 284, 62, 10, 7.4, 3],
  ]) {
    box((l + r) / 2, h / 2, z, r - l, h, d, 0xbdbab1, 'metal')
    box((l + r) / 2, 1, z, r - l + 0.09, 1.97, d + 0.12, 0x9b9589, 'concrete')
    roof(l - 0.12, r + 0.27, z, d / 2 + 0.34, h, 0.05 * d, n)
    for (const x of [l + 0.1, r - 0.1]) box(x, h + 0.013 * d, z, 0.15, 0.048 * d, d * 0.69, 0xbebcb3, 'metal')
    for (let j = 0; j < n; j++) {
      const x = l + ((j + 0.5) * (r - l)) / n
      const front = z + d / 2 + 0.11
      box(x, h * 0.39, front, ((r - l) / n) * 0.84, h * 0.78, 0.14, 0x706f6b, 'metal')
      for (let k = 1; k < 9; k++) box(x, k * h * 0.082, front + 0.1, ((r - l) / n) * 0.83, 0.065, 0.09, 0x999892)
      box(x, h * 0.86, front, ((r - l) / n) * 0.81, 0.5, 0.17, 0x45606a)
    }
  }
  // Rounded sheet-metal return seen at the cropped edge of the aerial.
  for (let i = 0; i < 9; i++) {
    const angle = ((i + 0.5) * Math.PI) / 18
    const x = 182 - 6.1 * Math.cos(angle),
      z = 62 - 6.1 * Math.sin(angle)
    box((182 + x) / 2, 4.22, z, 182 - x, 8.33, 1.07 * Math.cos(angle) + 0.035, 0xbab7ad, 'metal')
    box((182 + x) / 2, 8.48, z, 182.4 - x, 0.25, 1.07 * Math.cos(angle) + 0.05, 0xd5d2ca, 'sheet')
  }
  // Floor casts and reinforcing cages are staggered around two clear truck aisles.
  for (const [i, [x, z, w, d]] of chambers.entries()) {
    const h = 1.8 + 0.47 * (i % 4)
    const wall = i % 3 === 1 ? 0.38 : 0.56
    for (const s of [-1, 1]) {
      box(x + (s * (w - wall)) / 2, h / 2 + 0.11, z, wall, h, d, 0xb4afa4, 'concrete')
      box(x, h / 2 + 0.11, z + (s * (d - wall)) / 2, w - wall * 2, h, d === 5 ? 0.34 : wall, 0xc2beb5, 'concrete')
      for (let k = -1; k <= 1; k++)
        box(x + k * w * 0.29, h * 0.63, z + s * (d / 2 + 0.015), 0.128, 0.125, 0.04, steel)
    }
    box(x, 0.17, z, w - 0.2, 0.14, d - 0.2, i % 2 ? 0x756b60 : 0x585349, 'concrete')
  }
  for (const [x, z, w, n] of [
    [249, 98, 13, 2],
    [273, 98, 15, 3],
    [292, 120, 12, 3],
    [213, 62, 14, 2],
    [286, 51, 14, 2],
    [173, 116, 9, 2],
    [255, 61, 11, 2],
  ]) {
    for (const s of [-1, 1]) box(x + s * w * 0.34, 0.24, z, 0.4, 0.27, n * 1.5, 0x826143)
    for (let j = 0; j < n; j++) {
      const v = z + 1.48 * (j - (n - 1) / 2)
      for (const side of [-1, 1]) {
        for (const y of [0.53, 1.54]) box(x, y, v + 0.57 * side, w, 0.11, 0.13, j % 2 ? steel : oxide)
        for (let k = -4; k <= 4; k++) {
          const u = x + w * k * 0.12
          box(u, 1.03, v + 0.57 * side, 0.083, 1.11, 0.08, 0x756457)
          box(u, 1.035 + 0.49 * side, v, 0.088, 0.083, 1.17, 0x7f6b5d)
        }
      }
    }
  }
  // Pipe skids, strapped sections, pallets and ribbed drums in the short gaps.
  for (const [i, [x, z, length]] of [
    [259.9, 98, 5.5],
    [285, 98, 6.6],
    [173, 123.6, 9.5],
    [230.4, 98, 4.4],
    [236, 61, 12],
    [295, 56, 9],
    [199, 62, 6.5],
    [191.4, 126, 8.7],
    [295, 114.5, 9.6],
  ].entries()) {
    for (const side of [-1, 1]) box(x + side * length * 0.32, 0.28, z, 0.29, 0.35, 3.5, 0x89643d)
    for (let k = 0; k < 3; k++)
      for (let j = 0; j < 6 - k; j++) {
        const z1 = z + (j - (5 - k) / 2) * 0.51
        const shade = [0x8c5843, 0xb7b8b5, 0x555f68, 0x9b8772][i % 4]
        box(x, 0.72 + k * 0.46, z1, 0.5, length, 0.5, shade, 'metal', cyl, 0, 0, Math.PI / 2)
        for (const s of [-1, 1])
          box(
            x + s * (length / 2 + 0.012),
            0.72 + k * 0.46,
            z1,
            0.399,
            0.035,
            0.399,
            dark,
            'plain',
            cyl,
            0,
            0,
            Math.PI / 2,
          )
      }
    for (const s of [-1, 1]) box(x + s * length * 0.33, 1.93, z, 0.1, 0.07, 2.17, 0x363636)
  }
  for (const [x, z] of [
    [194, 103],
    [249, 102],
    [301, 78],
    [286, 87],
    [228, 116],
    [167, 92],
    [175, 69],
    [243, 61],
    [175, 129],
  ]) {
    box(x, 0.22, z, 3.32, 0.26, 2.16, 0x977c60)
    for (let j = 0; j < 6; j++) {
      const u = x + (j % 3) - 1,
        v = z + (j < 3 ? -0.5 : 0.5)
      box(u, 1.03, v, 0.88, 1.38, 0.88, j % 3 === 1 ? oxide : 0x3a657e, 'metal', cyl)
      for (const h of [0.54, 1.45, 1.7]) box(u, h, v, 0.92, 0.07, 0.92, zinc, 'plain', cyl)
    }
  }
  // Paired pale tanks beside the low service shed at the back of Precast.
  for (const x of [246.2, 256, 265.8]) {
    for (const s of [-1, 1]) {
      const a = x + s * 1.96
      box(a, 2.2, 119, 3.62, 7.8, 3.62, 0xe4e2dc, 'metal', cyl, Math.PI / 2)
      for (const z of [116.5, 121.5]) {
        box(a, 2.2, z, 3.7, 0.22, 3.7, 0x9c9d97, 'metal', cyl, Math.PI / 2)
        box(a, 0.56, z, 3.88, 1.04, 0.5, steel)
      }
      box(a, 4.07, 119, 1.16, 0.22, 1.16, pale, 'metal', cyl)
      box(a, 2.21, 123.13, 0.67, 0.5, 0.67, oxide, 'metal', cyl, Math.PI / 2)
    }
    box(x, 4.79, 123.73, 8.43, 0.37, 1.14, 0xb54430, 'metal')
    for (const s of [-1, 1]) box(x + s * 4, 2.39, 123.73, 0.19, 4.79, 0.2, 0xa9432a)
  }
  // The low service strip sits between the hall wall and the east truck lane.
  for (let k = 0; k < 5; k++) {
    const z = 182 + 7.16 * k
    box(233.92, 1.7, z, 2.07, 3.4, 7.14, 0xa6a195, 'concrete')
    box(233.88, 3.48, z, 2.23, 0.21, 7.16, 0xbcb9b4, 'concrete')
    box(232.85, 1.39, z - 0.85, 0.09, 2.58, 1.34, k % 2 ? 0x697574 : 0x68625e)
    box(232.78, 1.54, z + 1.84, 0.12, 0.92, 1.6, 0x484949)
    for (let j = 0; j < 6; j++) box(232.7, 1.12 + j * 0.16, z + 1.84, 0.13, 0.046, 1.63, 0x949492)
    box(234, 3.89, z + 0.47, 1.21, 0.66, 1.62, zinc)
    for (const s of [-1, 1]) box(234.54, 4.29 + s * 0.22, z, 0.156, 0.16, 7.16, steel, 'metal', cyl, Math.PI / 2)
  }
  for (const z of [184, 185.3]) {
    box(233.46, 7.64, z, 0.48, 8.29, 0.48, 0x5c5853, 'metal', cyl)
    for (const y of [4.6, 7.44, 10.29, 11.84]) box(233.46, y, z, 0.57, 0.14, 0.57, steel, 'metal', cyl)
    box(233.93, 4.93, z, 0.43, 1.52, 0.43, steel, 'metal', cyl, 0, 0, Math.PI / 2)
  }
}
// Blend localized sand, swept concrete and darker scuffs into the existing yard.
// One transparent ground layer with fixed noise, independent of scene random state.
function wear(scene: T.Scene) {
  let seed = 704
  const sample = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 1024
  const g = canvas.getContext('2d')!
  g.scale(6, 6)
  g.translate(-148, -41)
  const patch = (x: number, z: number, w: number, d: number, tone: string, opacity: number, angle = 0) => {
    g.save()
    g.translate(x, z)
    g.rotate(angle)
    g.scale(w, d)
    const grad = g.createRadialGradient(0, 0, 0, 0, 0, 1)
    grad.addColorStop(0, tone)
    grad.addColorStop(1, tone + '00')
    g.globalAlpha = opacity
    g.fillStyle = grad
    g.fillRect(-1, -1, 2, 2)
    g.restore()
  }
  for (const [x, z, w, d] of [
    [211, 107, 47, 22],
    [292, 94, 21, 43],
    [251, 112, 29, 17],
    [170, 92, 13, 40],
    [200, 155, 23, 19],
    [258, 61, 48, 14],
    [207, 139, 40, 9],
    [159, 146, 18, 15],
  ]) {
    patch(x, z, w, d, '#efc88f', 0.3)
    for (let n = 0; n < 65; n++) {
      const a = sample() * 6.283,
        r = Math.sqrt(sample())
      patch(
        x + w * r * Math.cos(a),
        z + d * r * Math.sin(a),
        1 + sample() * 9,
        1 + sample() * 4,
        ['#ecb565', '#aa7442', '#fff2cf', '#65594d'][n % 4],
        sample() * 0.43,
        sample() * 2,
      )
    }
  }
  // Pale cement dust, tyre tracks and stains across the loading apron.
  patch(203, 153, 38, 28, '#d2cfc9', 0.84)
  for (const x of [191, 200.2, 211.7, 217, 223, 229]) patch(x, 147, 6, 7, '#504944', 0.8)
  for (const side of [-1, 1]) {
    patch(203 + side * 1.28, 157, 1.02, 24, '#6e6965', 0.32, 0.07)
    patch(186, 135 + side * 1.22, 31, 0.73, '#67625b', 0.37)
  }
  for (const [x, z, w, d] of chambers) patch(x, z, w * 1.16, d * 1.2, '#4b4034', 0.83)
  for (const x of [212, 218, 226, 232]) patch(x, 166, 9, 6, '#5a5248', 0.74)
  for (const x of [159, 185, 236, 305])
    for (const side of [-1, 1]) patch(x + side * 1.2, 109, 0.77, 14, '#4d453b', 0.27)
  const p = g.getImageData(0, 0, 1024, 1024)
  for (let i = 3; i < p.data.length; i += 4) if (p.data[i]) p.data[i] *= 0.57 + sample() * 0.91
  g.putImageData(p, 0, 0)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  const m = new T.Mesh(
    new T.PlaneGeometry(1024 / 6, 1024 / 6),
    new T.MeshStandardMaterial({ map, roughness: 1, depthWrite: false, transparent: true }),
  )
  m.rotation.x = -Math.PI / 2
  m.position.set(148 + 512 / 6, 0.218, 41 + 512 / 6)
  m.renderOrder = -3
  m.receiveShadow = true
  scene.add(m)
}
