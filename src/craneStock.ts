import * as T from 'three'
import type { PlaceBox } from './factories'

// Positions in the drone view measured relative to the flatbed and three shed roofs.
// Each entry marks the first column, the centre of the first row and its packing pattern.
const lots = [
  // x, z, columns, rows, courses, stone length, rotation
  [211.52, 178.03, 8, 4, 6, 1.42, -0.058],
  [216.96, 178.08, 7, 4, 5, 1.38, 0.064],
  [196.05, 178.1, 7, 3, 5, 1.51, -0.05],
  [194.71, 184.25, 8, 2, 4, 1.35, -0.13],
  [184.62, 178.27, 9, 3, 5, 1.34, -0.03],
  [205.12, 215.28, 12, 3, 6, 1.62, 0.012],
  [213.06, 215.09, 13, 3, 5, 1.72, -0.035],
  [206.5, 221.35, 10, 2, 4, 1.27, 0.04],
  [213.13, 221.64, 12, 2, 5, 1.19, 0.015],
  [216.27, 210.98, 8, 2, 4, 1.38, 0],
  [213.8, 194.43, 6, 2, 4, 1.4, 0.064],
  [221.63, 178.33, 3, 3, 3, 1.19, 0.05],
  [204.86, 177.88, 5, 1, 4, 1.1, -0.045],
  [208.19, 177.98, 4, 1, 5, 1.38, 0.105],
  [200.98, 177.93, 4, 2, 3, 1.25, 0.04],
]
const step = 0.649
const irons = [0x544d45, 0x6f5748, 0x6d6964, 0x78523d, 0x463f3b]
const grey = [0xacaeae, 0xa4a49e, 0xbfc0bd, 0x858788, 0x999c9d, 0xc5c3bb, 0xb2b2ac]
const base = 0.23
type Block = (x: number, z: number, w: number, d: number) => void

// Use the same footprint for contact shadows and map symbols.
export function craneStockPlan(g: CanvasRenderingContext2D, shadow = false) {
  function footprint(x: number, z: number, w: number, d: number, angle: number, color: string) {
    g.save()
    g.translate(x, z)
    g.rotate(-angle)
    g.fillStyle = shadow ? '#2726249f' : color
    if (shadow) {
      g.shadowColor = '#26231fee'
      g.shadowBlur = 13
      g.shadowOffsetX = -5
      g.shadowOffsetY = 7
    }
    g.fillRect(-w / 2, -d / 2, w, d)
    g.restore()
  }
  for (const [x, z, n, r, , len, a] of lots) {
    const u = ((n - 1) * step) / 2,
      v = ((r - 1) * (len + 0.15)) / 2
    footprint(
      x + u * Math.cos(a) + v * Math.sin(a),
      z + v * Math.cos(a) - u * Math.sin(a),
      n * step,
      r * (len + 0.15),
      a,
      '#969997',
    )
  }
  for (const [x, z, w, d] of [
    [186.7, 202, 7.55, 7.8],
    [186.8, 210, 7.55, 7],
    [193.4, 217, 19.5, 6.1],
    [183, 184, 1.85, 11.7],
    [190.8, 180, 1.36, 5.3],
    [192.6, 200.2, 5.2, 5.4],
    [199.65, 200.2, 8.8, 5.5],
    [205, 200.2, 5, 5.5],
    [211.52, 202.6, 5.8, 6.3],
    [196.7, 195, 5.4, 3.6],
    [210.2, 196, 5.3, 2.7],
    [187.5, 186, 5.9, 5.2],
    [193.5, 180, 2.1, 5.5],
    [221, 195.7, 4.5, 5.6],
    [205.6, 181, 2.3, 4.95],
    [181.06, 197, 2.12, 10.7],
    [181.04, 184, 1.56, 12.1],
    [192.23, 180.1, 1.16, 5.3],
    [209, 178, 3.5, 1.42],
    [203.5, 185, 2.2, 2.3],
  ]) {
    footprint(x, z, w, d, 0, z >= 200 && x < 190.7 ? '#e1e2de' : '#756c60')
  }
}

// Extruded short concrete kerb with a slanted nose, flat back and eased top edge.
function kerbGeometry() {
  const s = new T.Shape()
  s.moveTo(-0.5, 0)
  s.lineTo(0.5, 0)
  s.lineTo(0.5, 0.56)
  s.lineTo(0.31, 1)
  s.lineTo(-0.41, 1)
  s.lineTo(-0.5, 0.88)
  s.closePath()
  return new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).translate(0, -0.5, -0.5)
}
export function craneStock(box: PlaceBox, block: Block) {
  let seed = 431
  const rand = () => (seed = (seed * 48271) % 2147483647) / 2147483647
  const pick = (colors: number[]) => colors[Math.floor(rand() * colors.length)]
  const kerb = kerbGeometry()
  for (const [x, z, n, r, layers, len, a] of lots) {
    const c = Math.cos(a),
      s = Math.sin(a)
    for (let row = 0; row < r; row++) {
      const count = n - (row === 0 && n > 5 ? 1 : 0)
      const v = row * (len + 0.15),
        shift = (row % 2) * 0.112
      const height = layers - (row === 0 ? 1 : 0)
      for (let h = 0; h < height; h++) {
        const y = base + h * 0.397
        const qty = count - (h === height - 1 && row % 2 === 0 && count > 4 ? 2 : 0)
        for (const end of [-1, 1]) {
          const u = (qty - 1) * step * 0.5 + shift,
            t = v + end * len * 0.33
          box(
            x + u * c + t * s,
            y + 0.031,
            z - u * s + t * c,
            qty * step - 0.07,
            0.062,
            0.106,
            0x836d55,
            'plain',
            undefined,
            0,
            a,
          )
        }
        for (let i = 0; i < qty; i++) {
          const u = i * step + shift,
            t = v + (rand() - 0.5) * 0.103
          box(
            x + u * c + t * s,
            y + 0.227,
            z - u * s + t * c,
            0.603,
            0.33,
            len,
            pick(grey),
            'plain',
            kerb,
            0,
            a + (rand() - 0.5) * 0.031,
          )
        }
      }
    }
  }

  // Paired pressed steel moulds with transverse dividers, flange strips and end clamps.
  function forms(x: number, z: number, n: number, d: number, bays: number, h: number) {
    for (let i = 0; i < n; i++) {
      const u = x + i * 1.29
      const side = pick(irons)
      box(u, base + 0.074, z, 1.09, 0.147, d, 0x383536, 'metal')
      for (const k of [-1, 1]) {
        box(u + k * 0.507, base + h * 0.5, z, 0.086, h, d, side, 'metal')
        box(u + k * 0.515, base + h, z, 0.146, 0.053, d + 0.1, 0x99938b)
        for (let j = 0; j <= bays; j++) {
          const v = z + d * (j / bays - 0.5)
          box(u + k * 0.568, base + 0.5 * h, v, 0.092, h, 0.092, 0x8f7764)
          box(u + k * 0.549, base + h + 0.048, v, 0.127, 0.053, 0.126, 0x493932)
        }
      }
      for (let j = 0; j <= bays; j++) {
        const v = z + d * (j / bays - 0.5)
        box(u, base + h * 0.49, v, 1.05, h * 0.98, 0.076, pick(irons), 'metal')
        box(u, base + h, v, 1.07, 0.047, 0.089, 0x968576)
        if (j === 0 || j === bays)
          box(u, base + h * 0.64, v + (j === 0 ? -0.069 : 0.069), 0.29, 0.077, 0.126, 0xbda290)
      }
    }
  }
  forms(194.73, 194.99, 4, 3.43, 3, 0.87)
  forms(208.48, 196.49, 4, 2.92, 2, 1.04)
  forms(209.35, 209.75, 5, 6.24, 5, 1.07)
  forms(191.14, 179.64, 1, 4.58, 4, 0.73)
  forms(222.35, 195.13, 1, 5.81, 5, 0.84)
  forms(194.61, 221.99, 8, 2.52, 2, 0.93)

  // Shutter panels, in flat stacks or leaned against an A-frame rack.
  function shutters(x: number, z: number, n: number, d: number, lean = false) {
    for (const s of [-1, 1]) box(x + s * 0.65, base + 0.1, z, 0.18, 0.19, d + 0.08, 0x58483c)
    const a = lean ? 1.32 : 0
    const w = lean ? 2.32 : 1.51
    if (lean) {
      for (const s of [-1, 1]) {
        box(x + 0.66, base + 1.18, z + s * d * 0.37, 0.142, 2.36, 0.148, 0x416483)
        box(x, base + 0.12, z + s * d * 0.37, 1.58, 0.21, 0.14, 0x48667b)
      }
      box(x + 0.66, base + 2.27, z, 0.11, 0.16, d, 0x39566c)
    }
    for (let j = 0; j < n; j++) {
      const offset = lean ? 0.33 - j * 0.157 : 0
      const y = base + (lean ? 1.37 : 0.224 + j * 0.174)
      const angle = lean ? a : (rand() - 0.5) * 0.047
      const piece = (u: number, v: number, p: number, b: number, h: number, l: number, col: number) => {
        box(
          x + offset + u * Math.cos(angle) - v * Math.sin(angle),
          y + v * Math.cos(angle) + u * Math.sin(angle),
          z + p,
          b,
          h,
          l,
          col,
          'metal',
          undefined,
          0,
          0,
          angle,
        )
      }
      piece(0, 0, 0, w, 0.044, d, pick(irons))
      for (const sign of [-1, 1]) piece(sign * (w * 0.5 - 0.06), 0.077, 0, 0.078, 0.109, d, 0x895d40)
      for (let i = 0; i <= 6; i++)
        piece(0, 0.08, (i / 6 - 0.5) * (d - 0.074), w - 0.14, 0.11, 0.078, j === n - 1 ? 0x968471 : 0x584032)
    }
    block(x, z, 1.67, d)
  }
  shutters(182.8, 186.11, 6, 5.14, true)
  shutters(182.8, 180.22, 7, 4.97)
  shutters(193.56, 180.16, 5, 5.34, true)
  shutters(220.66, 195.07, 7, 4.46)
  shutters(190.99, 185.22, 4, 3.88)
  // Sleeper packs and tied bundles of reinforcing bars.
  function steel(x: number, z: number, d: number) {
    for (const k of [-1, 1]) {
      box(x, base + 0.094, z + k * d * 0.35, 1.37, 0.18, 0.17, 0x72543c)
      for (const j of [-1, 1]) box(x + j * 0.627, base + 0.43, z + k * d * 0.35, 0.108, 0.86, 0.136, 0x495764)
    }
    for (let i = 0; i < 7; i++)
      for (let j = 0; j < 13 - i; j++) {
        box(
          x + (j + i * 0.5 - 6) * 0.084,
          base + 0.22 + 0.078 * i,
          z + (rand() - 0.5) * 0.28,
          0.08,
          0.075,
          d + rand() * 0.22,
          pick(irons),
          'metal',
        )
      }
    for (const k of [-1, 1]) box(x, base + 0.744, z + k * d * 0.27, 0.624, 0.026, 0.061, 0x898c8c)
    block(x, z, 1.27, d + 0.31)
  }
  steel(187.63, 186.34, 5.37)
  steel(217.88, 194.86, 3.86)
  steel(191.38, 195.26, 2.51)
  // Rack of narrow struts against the taller shutters, with a cross brace on each end.
  const frameBlue = 0x426781
  for (const x of [192.02, 192.68]) {
    for (const y of [0.36, 1.58, 2.7]) box(x, y, 180.04, 0.086, 0.11, 5.36, frameBlue)
    for (let i = 0; i < 6; i++) box(x, 1.53, 177.43 + i * 1.047, 0.098, 2.61, 0.084, frameBlue)
  }
  for (const z of [177.43, 180.54, 182.65]) {
    for (const y of [0.38, 2.68]) box(192.35, y, z, 0.72, 0.11, 0.11, frameBlue)
    box(192.35, 1.53, z, 0.053, 2.35, 0.055, 0x84929a, 'plain', undefined, 0, 0, 0.284)
  }
  for (let i = 0; i < 7; i++)
    box(192.36, 0.53 + i * 0.134, 180.05, 0.48, 0.11, 4.5 + rand() * 0.8, pick(irons), 'metal', undefined, 0, 0.03)
  // Drain sections on their sides, stacked between the service room and the western aisle.
  const ring = new T.RingGeometry(0.477, 0.611, 24)
  const outer = new T.CylinderGeometry(0.61, 0.61, 1, 24, 1, true).rotateX(Math.PI / 2)
  const inner = new T.CylinderGeometry(0.478, 0.478, 1, 24, 1, true).rotateX(Math.PI / 2)
  const inward = inner.index!
  for (let j = 0; j < inward.count; j += 3) {
    const a = inward.getX(j)
    inward.setX(j, inward.getX(j + 1))
    inward.setX(j + 1, a)
  }
  inner.computeVertexNormals()
  for (let j = 0; j < 4; j++) {
    const z = 191.52 + j * 1.49
    for (let level = 0; level < (j === 0 ? 1 : 2); level++) {
      const y = 0.946 + level * 1.34
      box(181.2, y - 0.661, z, 1.58, 0.099, 1.23, 0x887158)
      box(181.2, y, z, 1, 1, 1.34, 0xbcbcb6, 'plain', outer)
      box(181.2, y, z, 1, 1, 1.34, 0x635f58, 'plain', inner)
      for (const d of [-1, 1])
        box(181.2, y, z + d * 0.67, 1, 1, 1, 0xd1d0c8, 'plain', ring, 0, d === 1 ? 0 : Math.PI)
    }
  }
  block(181.2, 193.75, 1.47, 5.97)
  for (const [x, z, n] of [
    [181.13, 199.05, 6],
    [181.19, 201.47, 7],
    [181.23, 204.12, 4],
    [181.06, 187.41, 5],
    [181.26, 184.85, 3],
  ]) {
    for (let i = 0; i < n; i++) {
      let y = base + 0.346 * i
      for (const side of [-1, 1]) {
        box(x, y + 0.048, z + side * 0.67, 1.59, 0.096, 0.129, 0x79634e)
        box(x + side * 0.72, y + 0.161, z, 0.183, 0.13, 2.07, 0xcacac8)
      }
      box(x, y + 0.278, z, 1.63, 0.136, 2.07, i % 2 ? 0xc6c7c5 : 0xe1e0dc, 'concrete')
    }
    block(x, z, 1.67, 2.09)
  }
  steel(181.07, 180.46, 5.54)
  // Thin shutter strips, cleats and battens on the outside of the shed.
  for (let k = 0; k < 3; k++) {
    const x = 183.65 + k * 1.14
    const z = 193.87 + k * 0.37
    for (let i = 0; i < 4 - k; i++) {
      box(
        x,
        4.48 + i * 0.158,
        z,
        0.97,
        0.15,
        1.6 + rand() * 0.78,
        pick(grey),
        'concrete',
        undefined,
        0,
        rand() * 0.25,
      )
    }
  }
  for (let i = 0; i < 12; i++)
    box(
      187 + (i % 4) * 0.14,
      4.48 + 0.101 * Math.floor(i / 4),
      192.82,
      0.125,
      0.106,
      2.24 + rand() * 0.63,
      pick(irons),
      'metal',
      undefined,
      0,
      0.14,
    )
  // Irregular low bundles of spare covers, end blocks, wedges and cleats.
  for (const [x, z, n] of [
    [185.42, 182.95, 4],
    [184.56, 188.94, 5],
    [188.34, 189.61, 4],
    [201.07, 183.33, 3],
    [203.48, 185.06, 4],
    [205.3, 185.61, 5],
    [207.42, 186.03, 3],
    [215.8, 197.47, 5],
    [183.76, 166.8, 4],
    [193.85, 167, 6],
    [191.58, 167.32, 4],
  ]) {
    const a = rand() * 0.6 - 0.3
    for (let j = 0; j < n; j++) {
      const q = base + j * 0.306
      box(x, q + 0.038, z, 1.25, 0.076, 0.74, 0x886b50, 'plain', undefined, 0, a)
      box(
        x + (rand() - 0.5) * 0.139,
        q + 0.191,
        z + (rand() - 0.5) * 0.085,
        1.53,
        0.23,
        1.09,
        pick(grey),
        'concrete',
        undefined,
        0,
        a + (rand() - 0.5) * 0.115,
      )
    }
    block(x, z, 1.54, 1.12)
  }
  for (const [x, z] of [
    [186.56, 189.33],
    [190.2, 182.72],
    [195.39, 187.16],
    [215.7, 198.45],
    [188.42, 163.99],
    [195.28, 167.42],
    [184.69, 167.54],
  ]) {
    for (let i = 0; i < 24; i++) {
      const metal = i % 4 === 1
      box(
        x + (rand() - 0.5) * 1.98,
        base + 0.085 + 0.04 * (i % 5),
        z + (rand() - 0.5) * 1.12,
        0.18 + 0.44 * rand(),
        0.118,
        0.44 + rand() * 0.8,
        metal ? pick(irons) : pick(grey),
        metal ? 'metal' : 'concrete',
        undefined,
        0.22 * rand(),
        rand() * 2.1,
        0.25 * rand(),
      )
    }
  }
}
