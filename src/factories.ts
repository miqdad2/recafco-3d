import { plantRoutes } from './plant'
import { frontRoutes } from './front'
import { eastRoutes } from './east'
import * as T from 'three'

// Plan coordinates use the labeled map. The drone looks in the opposite direction.
type Point = [number, number]
export type Route = [number, Point[]]
export type PlaceBox = (
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color?: number,
  m?: string,
  geo?: T.BufferGeometry,
  rx?: number,
  ry?: number,
  rz?: number,
) => void
export const factoryRoutes: Route[] = [
  [
    8.3,
    [
      [68, 134],
      [111, 134],
      [140, 131],
      [164, 132],
      [182, 135],
      [228, 135],
      [276, 133],
      [337, 134],
      [368, 135],
    ],
  ],
  [
    7.4,
    [
      [98, 134],
      [97, 165],
      [95, 193],
      [94, 231],
      [96, 255],
      [100, 280],
      [105, 302],
      [105, 310],
    ],
  ],
  [
    7,
    [
      [110, 134],
      [110, 166],
      [110, 247],
      [108, 255],
      [103.2, 266],
      [101, 278],
      [105, 302],
    ],
  ],
  [
    8.2,
    [
      [174, 173.5],
      [174.8, 191],
      [177, 209],
      [179, 229],
      [177, 248],
      [176, 273],
      [180, 303],
      [180, 310],
    ],
  ],
  [
    9.5,
    [
      [229, 173.5],
      [228, 204],
      [228, 221],
      [223, 233],
      [214, 241],
      [210, 251],
      [210, 272],
      [214, 284],
      [221, 302],
      [221, 310],
    ],
  ],
  [
    6.3,
    [
      [177, 254],
      [192, 254],
      [209, 256],
    ],
  ],
  [
    6.6,
    [
      [217, 237],
      [195, 237],
      [182, 233],
    ],
  ],
  [
    7,
    [
      [224, 272],
      [226, 294],
      [232, 302],
    ],
  ],
  [
    7.6,
    [
      [69, 303],
      [102, 302],
      [146, 300],
      [184, 302],
      [220, 302],
      [264, 301],
      [307, 302],
      [345, 302],
      [368, 303],
    ],
  ],
  [
    9.2,
    [
      [290, 235],
      [290, 277],
      [293, 290],
      [302, 302],
    ],
  ],
  [
    6.6,
    [
      [349, 134],
      [352, 157],
      [354, 184],
      [355, 203],
      [368, 212],
    ],
  ],
]
// The projection gives approximate roof outlines, not measured dimensions.
export const factories: Point[] = [
  [235, 261],
  [261, 284],
  [284, 313],
  [313, 345],
]
export const annexes = [
  [345, 215, 16, 20],
  [69, 151, 8, 81],
  [72, 249, 9, 28],
  [243, 124, 26, 6],
]
export const serviceTrees: Point[] = [
  [170.5, 186],
  [170.5, 197],
  [170.7, 206],
  [171, 217],
  [175, 225],
  [175, 234],
  [188, 267],
  [188, 274],
  [232.3, 246],
  [228, 258],
  [170.6, 162],
  [114, 149],
  [114, 158],
]
export function buildFactories(
  scene: T.Scene,
  box: PlaceBox,
  mats: Record<string, T.Material>,
  block: (x: number, z: number, w: number, d: number) => void,
) {
  let seed = 9026
  function random() {
    return (seed = (seed * 16807) % 2147483647) / 2147483647
  }
  const zinc = 0xc6c2b8,
    grey = 0x716e67,
    light = 0xefece4,
    coal = 0x414345,
    oxide = 0x975237
  // Long ribs run down each roof slope. A repeating sheet texture keeps even
  // the furthest elevations detailed without adding a mesh for each rib.
  function sheetMap() {
    const sheet = document.createElement('canvas')
    sheet.width = 512
    sheet.height = 512
    const g = sheet.getContext('2d')!
    g.fillStyle = '#f8f8f8'
    g.fillRect(0, 0, 512, 512)
    for (let y = 0; y < 512; y += 16) {
      g.fillStyle = 'rgba(58,50,45,' + random() * 0.042 + ')'
      g.fillRect(0, y, 512, 16)
      g.fillStyle = '#8e888060'
      g.fillRect(0, y, 512, 2)
      g.fillStyle = '#fff'
      g.fillRect(0, y + 2, 512, 2)
      if (y % 64 === 0) {
        g.fillStyle = '#72685c48'
        g.fillRect(0, y, 512, 1.5)
      }
      for (let x = 12; x < 512; x += 88) {
        g.fillStyle = '#776f614d'
        g.fillRect(x, y, 2, 2)
        g.fillStyle = '#7c614a14'
        g.fillRect(x, y, random() * 21, 2)
      }
    }
    for (let i = 0; i < 800; i++) {
      g.fillStyle = 'rgba(83,71,61,' + random() * 0.063 + ')'
      g.fillRect(random() * 512, random() * 512, random() * 40, random() * 5)
    }
    const texture = new T.CanvasTexture(sheet)
    texture.anisotropy = 4
    texture.colorSpace = T.SRGBColorSpace
    return texture
  }
  mats.sheet = new T.MeshStandardMaterial({ map: sheetMap(), roughness: 0.72, metalness: 0.045 })
  const endGeo = new T.BufferGeometry()
  endGeo.setAttribute(
    'position',
    new T.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0, 1, 0, 0, 1, 0, 0.5, 0, 0, -0.5, 0, 0], 3),
  )
  endGeo.computeVertexNormals()
  function pitchRoof(
    left: number,
    right: number,
    back: number,
    front: number,
    eave: number,
    rise: number,
    tint: number,
    style: 'hc' | 'pc' | 'shed',
  ) {
    const x = (left + right) / 2,
      z = (back + front) / 2,
      len = front - back,
      half = (right - left) / 2
    const a = Math.atan2(rise, half),
      slope = Math.hypot(rise, half),
      peak = eave + rise
    const hc = style === 'hc',
      pc = style === 'pc'
    const rows = Math.ceil(len / 8),
      step = len / rows
    for (const s of [-1, 1]) {
      const u = x + (s * half) / 2
      for (let i = 0; i < rows; i++) {
        const t = back + (i + 0.5) * step
        const v = random()
        const color = new T.Color(tint).multiplyScalar(0.961 + 0.059 * v).getHex()
        box(u, eave + rise / 2, t, slope + 0.06, 0.24, step + 0.008, color, 'sheet', undefined, 0, 0, -s * a)
        if (i > 0)
          box(
            u,
            eave + rise / 2 + 0.123,
            t - step / 2,
            slope,
            0.035,
            0.048,
            0xbab6ae,
            'plain',
            undefined,
            0,
            0,
            -s * a,
          )
      }
      if (hc) {
        for (let q = 0; q < 14; q++)
          for (const f of [0.33, 0.77]) {
            const t = back + 5.55 + q * 9.64
            const shade = q % 4 === 0 ? 0xb9bec0 : q % 3 === 1 ? 0xd3d4cf : 0xc8cccb
            box(
              x + s * half * f,
              peak - rise * f + 0.141,
              t,
              4.3,
              0.038,
              1.12,
              shade,
              'sheet',
              undefined,
              0,
              0,
              -s * a,
            )
          }
      }
      if (pc && x > 309) {
        for (let i = 0; i < 3; i++) {
          const f = 0.23 + i * 0.23
          for (const t of [149, 163.8])
            box(
              x + s * half * f,
              peak - rise * f + 0.164,
              t,
              2.05,
              0.065,
              1.38,
              i === 2 ? 0x7a7977 : 0x4f5758,
              'plain',
              undefined,
              0,
              0,
              -s * a,
            )
        }
      }
      for (const t of [back - 0.1, front + 0.1])
        box(u, eave + rise * 0.5, t, slope + 0.26, 0.38, 0.22, light, 'plain', undefined, 0, 0, -s * a)
    }
    for (const t of pc ? [back] : [back, front])
      box(x, eave - 0.12, t, half * 2, rise + 0.01, 0.1, zinc, 'plain', endGeo)
    box(x, peak + 0.158, z, 0.64, 0.19, len + 0.46, hc ? 0xb5b5b1 : 0xd9d4ca)
    for (let t = back + 6; t < front - 2; t += hc ? 15 : 19) {
      const l = hc ? 6.75 : 3.35,
        w = hc ? 1.56 : 0.94
      box(x, peak + 0.45, t, w, 0.64, l, hc ? 0x575753 : 0xa39e93)
      box(x, peak + 0.835, t, w + 0.16, 0.14, l + 0.19, hc ? 0x898885 : 0xd4cfc3)
      for (const s of [-1, 1]) box(x + s * w * 0.5, peak + 0.519, t, 0.04, 0.27, l - 0.16, 0x4d4e4c)
    }
  }
  // Hollowcore is one continuous roof over both casting lines and the open apron.
  pitchRoof(115.55, 168.45, 153.8, 290.65, 19.9, 2.18, 0xe9e9e6, 'hc')
  for (const side of [-1, 1]) {
    const x = 142 + side * 25.94
    box(x, 18.39, 242, 0.28, 2.93, 96, 0xd3d1cb, 'metal')
    box(x, 19.69, 222, 0.67, 0.47, 136.8, grey)
    box(x + side * 0.32, 19.75, 222, 0.18, 0.51, 136.8, zinc)
    for (let t = 194; t < 290; t += 16) box(x + side * 0.39, 9.87, t, 0.28, 19.46, 0.33, 0x938f84)
  }
  for (let t = 194; t <= 290; t += 96) box(142, 18.4, t, 52, 2.9, 0.35, 0xdeddd5, 'metal')
  for (const x of [116, 142, 168]) for (let t = 154; t < 194; t += 8) box(x, 17.78, t, 0.6, 4, 0.68, oxide)
  for (let t = 154; t < 194; t += 8) box(142, 19.57, t, 52, 0.4, 0.46, grey)
  // The four gables are open on the yard side. The first extends to crane 03.
  for (const [l, r] of factories) {
    const end = l === 235 ? 274.5 : 235.4
    pitchRoof(l, r, 142.7, end, 14.4, 2.28, 0xebe0c9, 'pc')
    box(l, 14.33, (142.7 + end) * 0.5, 0.41, 0.4, end - 142.7, 0x928b7f)
    box((l + r) * 0.5, 13.84, 143, r - l, 1.09, 0.26, zinc, 'metal')
  }
  for (const x of [235, 345]) box(x, 13.98, 189, 0.33, 0.79, 92, zinc, 'metal')
  for (const [l, b, w, d] of annexes) {
    const h = l === 345 ? 12 : l === 261 ? 9 : 5.8
    pitchRoof(l, l + w, b, b + d, h, 0.63, 0xd8d4cb, 'shed')
    box(l + 0.14, h / 2, b + d / 2, 0.27, h, d, zinc, 'metal')
    box(l + w / 2, h / 2, b + 0.14, w, h, 0.28, 0xbeb9ac, 'metal')
    for (const t of [b + 0.3, b + d / 2, b + d - 0.3]) box(l + w - 0.24, h * 0.5, t, 0.32, h, 0.32, grey)
    box(l + w / 2, 0.17, b + d / 2, w, 0.16, d, 0xaaa597, 'concrete')
    for (let j = 1; j < w; j += 2.55) box(l + j, h / 2, b + d - 0.4, 1.9, h * 0.92, 0.1, 0x64696a, 'metal')
  }
  // Dust-softened shoulders and two worn tracks follow the same center lines
  // used on the site plan. Blend the strip into the surrounding concrete.
  const dust = document.createElement('canvas')
  dust.width = 256
  dust.height = 512
  const ctx = dust.getContext('2d')!
  const grad = ctx.createLinearGradient(0, 0, 256, 0)
  for (const [at, color] of [
    [0, '#c5b8a5'],
    [0.08, '#b6aea3'],
    [0.27, '#a19c96'],
    [0.35, '#968f88'],
    [0.5, '#a39f97'],
    [0.65, '#96918a'],
    [0.78, '#a6a19a'],
    [0.94, '#b7b0a4'],
    [1, '#c7baa7'],
  ] as const)
    grad.addColorStop(at, color)
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 256, 512)
  for (let j = 0; j < 25000; j++) {
    ctx.fillStyle = random() > 0.55 ? '#ffefe422' : '#5e564f1a'
    ctx.fillRect(random() * 256, random() * 512, random() * 2, random() * 4)
  }
  const tireMap = new T.CanvasTexture(dust)
  tireMap.wrapT = T.RepeatWrapping
  tireMap.colorSpace = T.SRGBColorSpace
  tireMap.anisotropy = 4
  const lanes = new T.MeshStandardMaterial({ map: tireMap, side: T.DoubleSide, roughness: 0.93 })
  // Feather pavement shoulders and approaches into the dusty apron. Main
  // roads cover the ends of service lanes where their centerlines meet.
  const eastPaving = new T.MeshStandardMaterial({
    map: tireMap,
    side: T.DoubleSide,
    roughness: 0.96,
    transparent: true,
    depthWrite: false,
    vertexColors: true,
  })
  ;[...factoryRoutes, ...eastRoutes, ...frontRoutes, ...plantRoutes].forEach(([width, route], index) => {
    const j = index - factoryRoutes.length
    const east = j >= 0
    const front = j >= eastRoutes.length
    const plant = j >= eastRoutes.length + frontRoutes.length
    const main = [0, 1, 6].includes(j) || (front && !plant && j - eastRoutes.length !== 2)
    const controls = route.map(([x, z]) => new T.Vector3(x, front ? 0.208 : east ? 0.143 : 0.12 + 0.002 * index, z))
    const curve = new T.CatmullRomCurve3(controls)
    const steps = Math.ceil(curve.getLength() / 1.8)
    const vertices: number[] = [],
      uv: number[] = [],
      faces: number[] = [],
      colors: number[] = []
    const across = east ? [-1.13, -0.82, -0.65, 0.65, 0.82, 1.13] : [-1, 1]
    for (let i = 0; i <= steps; i++) {
      const p = curve.getPointAt(i / steps),
        d = curve.getTangentAt(i / steps)
      const left = width / 2 + random() * 0.2,
        right = width / 2 + random() * 0.2
      const fade = Math.min(1, i / 2.6, (steps - i) / 2.6)
      const tint = plant ? 1.18 : east && !front ? (j === 6 ? 0.68 : j === 7 ? 1.18 : 0.96) : main ? 0.56 : 0.97
      for (const [k, s] of across.entries()) {
        const radius = s * (s < 0 ? left : right)
        vertices.push(p.x - d.z * radius, p.y, p.z + d.x * radius)
        uv.push((s + 1) * 0.5, i / 10)
        if (east)
          colors.push(
            tint,
            tint * (plant ? 0.952 : 1.01),
            tint * (plant ? 0.855 : 1.03),
            (j === 1 ? 0.24 : j === 0 && p.x < 455 ? 0.41 : j >= 2 && j <= 5 ? 0.22 : 1) *
              fade *
              (Math.abs(s) > 1 ? 0 : Math.abs(s) > 0.7 ? 0.85 : 1),
          )
        if (i && k) {
          const v = i * across.length + k,
            last = v - across.length
          faces.push(last - 1, last, v - 1, last, v, v - 1)
        }
      }
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    if (east) geo.setAttribute('color', new T.Float32BufferAttribute(colors, 4))
    geo.setIndex(faces)
    geo.computeVertexNormals()
    const road = new T.Mesh(geo, east ? eastPaving : lanes)
    if (east) road.renderOrder = j === 0 ? -5 : main ? -6 : -7
    road.receiveShadow = true
    scene.add(road)
  })
  // The former radial storage bins have been cleared for through traffic.
  // Skids, dunnage and tied steel bar bundles around the work sheds.
  for (const [x, z, length, qty] of [
    [184, 278, 11, 3],
    [111, 286, 7, 2],
  ]) {
    for (let i = 0; i < qty; i++) {
      const u = x + (i - (qty - 1) / 2) * 1.44
      for (const sign of [-1, 1]) box(u, 0.27, z + sign * length * 0.36, 1.36, 0.35, 0.38, 0x705441)
      for (let k = 0; k < 5; k++)
        box(
          u + (k - 2) * 0.245,
          0.65,
          z + (random() - 0.5) * 0.27,
          0.207,
          0.41,
          length,
          k % 2 ? 0x754430 : 0x876452,
        )
      for (const t of [-0.36, 0, 0.36]) box(u, 0.88, z + t * length, 1.21, 0.082, 0.17, 0xb8b2aa)
    }
  }
  for (const [x, z, w, d, c] of [[198, 266, 8, 6, 0x726558]]) {
    box(x, 2.09, z, w, 0.35, d, c, 'metal')
    for (const dz of [-0.36, 0.36]) box(x, 2.3, z + d * dz, w, 0.08, 0.13, zinc)
  }
  // Long steel cages and bed rails frame the clear access into Precast.
  function cageRack(x: number, z: number, w: number, d: number, n: number) {
    const start = z - d / 2
    for (let t = start + 1; t < z + d / 2; t += 5.4) box(x, 0.34, t, w, 0.45, 0.56, 0x706257)
    for (let col = 0; col < n; col++) {
      const span = w / n,
        u = x - w * 0.5 + span * (col + 0.5)
      const c = [0x7e5240, 0x67574e, 0x7e7c73, 0x8c6049][col % 4]
      const top = 1.45 + random() * 0.54
      for (const side of [-1, 1]) {
        for (const y of [0.59, top]) box(u + side * span * 0.36, y, z, 0.12, 0.12, d, c)
        for (let t = start + 0.1; t < z + d / 2; t += 1.35)
          box(u + side * span * 0.36, (top + 0.59) * 0.5, t, 0.066, top - 0.59, 0.066, c)
      }
      for (let t = start + 0.1; t < z + d / 2; t += 1.35) box(u, top, t, span * 0.77, 0.079, 0.079, c)
    }
    block(x, z, w, d)
  }
  // Weathered steel shutters in parallel casting lanes.
  for (const [x, z, w, d, color] of [[197.8, 272, 8.9, 24, 0x68574e]]) {
    box(x, 0.2, z, w, 0.24, d, 0x756d60, 'concrete')
    for (let i = -3; i <= 3; i++)
      box(x + i * w * 0.131, 0.4, z, w * 0.119, 0.23, d - 0.2, i % 3 === 0 ? color : 0x77726a, 'metal')
    for (const side of [-1, 1]) {
      box(x + side * (w / 2 - 0.1), 0.85, z, 0.24, 1.19, d, color)
      box(x + side * (w / 2 - 0.1), 1.48, z, 0.32, 0.11, d, 0x989088)
      for (let t = z - d / 2 + 1; t < z + d / 2; t += 2.5)
        box(x + side * w * 0.5, 0.81, t, 0.33, 1.05, 0.13, 0x56493e)
    }
  }
  cageRack(87.9, 242, 3.85, 38, 2)
  cageRack(198, 272, 9.8, 24, 3)
  for (const [x, z, w, d] of [
    [199.5, 228, 12, 5],
    [84.8, 185, 7, 21],
    [358, 191, 3.5, 12],
  ]) {
    box(x, 0.38, z, w, 0.53, d, 0x736d61, 'concrete')
    for (const s of [-1, 1]) {
      box(x + s * w * 0.47, 1.2, z, 0.23, 1.5, d, oxide)
      box(x + s * w * 0.43, 2, z, 0.46, 0.21, d, grey)
    }
    for (let t = z - d / 2 + 0.4; t < z + d / 2; t += 2.17) box(x, 1.33, t, w, 0.21, 0.19, 0xb88758)
    for (let i = -2; i <= 2; i++) box(x + w * i * 0.15, 1.5, z, 0.15, 0.15, d, 0x545757)
  }
  for (const [x, z, color] of [
    [188.8, 225, 0xcba479],
    [188.8, 230, 0x8c949a],
    [198, 286.9, 0x995a3e],
    [195, 119, 0x416272],
    [322, 119, 0x446581],
    [322, 123, 0x975338],
    [84, 269, 0xa47542],
  ]) {
    box(x, 1.53, z, 9.12, 2.94, 3.36, color, 'metal')
    box(x, 3.05, z, 9.2, 0.15, 3.49, color, 'sheet')
    for (const s of [-1, 1])
      for (let j = -7; j <= 7; j++) box(x + j * 0.58, 1.54, z + s * 1.69, 0.09, 2.91, 0.1, color)
  }
}
