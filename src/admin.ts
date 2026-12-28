import type { BufferGeometry } from 'three'
import type { PlaceBox } from './factories'

// Local x runs along the parking frontage. t increases from the door into reception.
// The two coordinates at the end of the diagonal boundary anchor the north jamb.
export const R = Math.atan2(8, -7),
  S = 0.77
const C = Math.cos(R),
  D = Math.sin(R)
export const AX = 595 - 22.4 * C * S,
  AZ = 267 + 22.4 * D * S
export function toSite(x: number, t: number) {
  return { x: AX + S * (C * x - D * t), z: AZ + S * (-D * x - C * t) }
}
export function toRoom(x: number, z: number) {
  return { x: (C * (x - AX) - D * (z - AZ)) / S, t: (-D * (x - AX) - C * (z - AZ)) / S }
}
// Side offices and utility roofs terminate at the narrow strip inside the closed wall.
// [x0, t0, x1, t1, height] in office coordinates.
const wings = [
  [11.5, 0, 22.4, 18, 7.53],
  [11.5, 18, 17.7, 28.4, 5.28],
  [-24.8, 0, -11.5, 12.6, 7.7],
  [-33.5, 1.4, -24.8, 12.6, 5.94],
  // The last corner meets the inner face of the south wall, closing the lot.
  [-45, 0.7, -33.5, 15.45, 5.26],
  [-33.5, 12.6, -16.4, 23.4, 6.38],
  [-18.6, 23.4, -11.5, 40.3, 6.92],
  [-16.4, 12.6, -11.5, 23.4, 5.52],
  [-8.3, 43.1, 10.4, 51.5, 4.72],
]
const service = [
  // x, z, width, depth, angle, height
  [573.9, 276.6, 11.8, 31.4, -0.215, 8.21],
  [569.9, 299, 7.6, 14.2, -0.215, 5.62],
]
export function inService(x: number, z: number) {
  return service.some(([a, b, w, d, r]) => {
    const u = x - a,
      v = z - b,
      c = Math.cos(r),
      s = Math.sin(r)
    return Math.abs(c * u - s * v) < w / 2 + 0.42 && Math.abs(s * u + c * v) < d / 2 + 0.42
  })
}
export function drawAdminPlan(g: CanvasRenderingContext2D) {
  g.save()
  g.fillStyle = '#555a5b'
  for (const [x, z, w, d, r] of service) {
    g.save()
    g.translate(x, z)
    g.rotate(-r)
    g.fillRect(-w / 2, -d / 2, w, d)
    g.restore()
  }
  g.translate(AX, AZ)
  g.rotate(-R)
  g.scale(S, S)
  g.fillRect(-11.5, -43, 23, 43)
  for (const [a, b, u, v] of wings) g.fillRect(a, -v, u - a, v - b)
  g.fillStyle = '#f5f0df'
  g.fillRect(-2.9, 0, 5.8, 7)
  g.restore()
}
const ivory = 0xf5f3ea,
  limestone = 0xe7dfd0,
  basalt = 0x343a40,
  metal = 0x969d9c,
  glass = 0x354f5d
export function addAdminDetails(box: PlaceBox, cyl: BufferGeometry, cx: number, f: number) {
  function b(
    x: number,
    y: number,
    t: number,
    w: number,
    h: number,
    d: number,
    color: number,
    m = 'plain',
    geo?: BufferGeometry,
  ) {
    box(cx + x, y, f - t, w, h, d, color, m, geo)
  }
  function roof(x: number, t: number, w: number, d: number, y: number, tone: number) {
    b(x, y, t, w, 0.21, d, tone, 'concrete')
    for (const side of [-1, 1]) {
      for (const [h, offset, lip] of [
        [0.59, 0.31, 0.21],
        [0.08, 0.63, 0.33],
      ]) {
        b(x + (side * w) / 2, y + offset, t, lip, h, d + lip, ivory)
        b(x, y + offset, t + (side * d) / 2, w, h, lip, ivory)
      }
    }
    for (let j = 2.4; j < w - 0.4; j += 2.4) b(x - w / 2 + j, y + 0.107, t, 0.044, 0.01, d - 0.22, 0x938f87)
  }
  function fan(x: number, t: number, y: number) {
    b(x, y + 0.16, t, 2.98, 0.32, 3, metal)
    b(x, y + 0.85, t, 2.64, 1.2, 2.55, 0xdad9ce, 'metal')
    b(x, y + 1.46, t, 1.97, 0.085, 1.97, basalt, 'plain', cyl)
    b(x, y + 1.53, t, 0.41, 0.07, 0.41, metal, 'plain', cyl)
    for (let k = -4; k <= 4; k++)
      b(x + 0.204 * k, y + 1.516, t, 0.052, 0.028, Math.sqrt(3.71 - 0.166 * k * k), metal)
    for (const side of [-1, 1])
      for (let j = 0; j < 5; j++) b(x + side * 1.32, y + 0.49 + j * 0.177, t, 0.058, 0.091, 2.17, basalt)
  }
  // A series of shorter wings leaves roof setbacks on both sides of the lobby.
  for (const [a, p, u, q, h] of wings) {
    const x = (a + u) / 2,
      t = (p + q) / 2,
      w = u - a,
      d = q - p
    b(x, h / 2, t, w, h, d, limestone, 'stone')
    roof(x, t, w, d, h, 0xb9b7ae)
    if (p < 2) {
      const n = Math.round(w / 3.45)
      b(x, 0.53, p - 0.07, w, 0.79, 0.14, 0xaba093, 'stone')
      for (let j = 0; j < n; j++) {
        const m = a + ((j + 0.5) * w) / n
        for (const y of h > 7 ? [2.56, 5.9] : [2.78]) {
          b(m, y, p - 0.055, w / n - 0.52, 2.23, 0.14, basalt)
          b(m, y, p - 0.145, w / n - 0.72, 2.04, 0.066, glass)
          b(m, y, p - 0.2, 0.075, 2.05, 0.064, metal)
          b(m, y + 0.52, p - 0.2, w / n - 0.57, 0.067, 0.064, metal)
          b(m, y + 1.2, p - 0.31, w / n - 0.22, 0.14, 0.76, ivory)
        }
        b(a + (j * w) / n, h / 2, p - 0.24, 0.3, h, 0.47, ivory)
      }
    }
  }
  // Glazed upper floor with inset sign panel and an aluminum eyebrow above the door.
  b(0, 8.41, 7.18, 23, 4.65, 14.36, limestone, 'stone')
  b(0, 8.43, 7.18, 23.14, 2.93, 14.49, glass)
  b(0, 8.46, -0.15, 15.64, 3.68, 0.34, ivory)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 6; j++) b(11.58 * s, 8.32, 1.35 + j * 2.31, 0.38, 4.37, 0.17, ivory)
    for (let j = 0; j < 4; j++) b(s * (7.86 + j * 1.2), 8.39, -0.36, 0.17, 4.53, 0.88, ivory)
    b(10.87 * s, 2.92, -0.36, 0.84, 5.76, 0.73, ivory, 'stone')
    for (let j = 0; j < 4; j++) b(s * (8.7 + 0.41 * j), 2.99, -0.21, 0.112, 5.31, 0.42, 0x976c48, 'oak')
  }
  b(0, 10.45, 7, 24.51, 0.34, 16.15, ivory)
  b(0, 6.29, -0.24, 23.75, 0.33, 1.1, ivory)
  roof(0, 7.15, 23.38, 14.98, 10.76, 0xc3c2b8)
  roof(0, 28.94, 23.36, 28.35, 6.16, 0xb7b4aa)
  b(1, 7.63, 23, 16, 2.87, 12.5, 0xd6d1c7, 'metal')
  b(1, 9.1, 23, 16.9, 0.25, 13.4, 0xb3bcc1, 'sheet')
  for (let j = -7; j <= 7; j++) b(1 + 1.13 * j, 9.27, 23, 0.091, 0.115, 13.42, 0xd2d5d2)
  // Low screened unit on the short return beside the southern wall.
  fan(-38, 7.7, 5.35)
  for (let j = 0; j < 5; j++) b(-40.1, 5.66 + j * 0.28, 7.7, 0.11, 0.19, 4.38, metal)
  for (const x of [-7, -3, 1]) fan(x, 37, 6.24)
  for (const x of [14.2, 17.8]) fan(x, 12.2, 7.6)
  for (const t of [16, 19.5]) fan(-26, t, 6.46)
  for (const x of [-18, -19.25]) b(x, 7.91, 6.2, 0.31, 0.34, 10.16, metal)
  b(-3, 6.65, 32.34, 13, 0.55, 1.33, metal, 'metal')
  for (const x of [-7, -3, 1]) b(x, 6.64, 33.75, 1.35, 0.51, 3.01, metal, 'metal')
  for (const x of [-5, 5]) b(x, 11, 6.4, 3.3, 0.35, 4.32, 0x848b8c)
  for (const x of [-5, 5]) for (let j = -1; j <= 1; j++) b(x + j, 11.21, 6.4, 0.91, 0.11, 4, 0xadc3cb)
  b(0, 5.48, -3.43, 11.05, 0.115, 0.12, 0xd02a23)
  for (let j = -3; j <= 3; j++) b(j * 1.44, 5.31, -1.84, 0.26, 0.044, 0.26, 0xfff4d6, 'lamp', cyl)
  // Level landing and a striped path between the front doors and the outside parking.
  b(0, 0.11, -3.2, 22.9, 0.095, 6.4, 0xd8d2c5, 'concrete')
  for (const s of [-1, 1]) {
    b(s * 3.53, 0.164, -5.84, 0.22, 0.031, 3.19, ivory)
    for (const j of [3.8, 8.3]) {
      b(s * j, 0.72, -5.83, 0.22, 1.17, 0.22, basalt, 'metal', cyl)
      b(s * j, 1.16, -5.83, 0.224, 0.12, 0.224, ivory, 'plain', cyl)
    }
  }
  for (let i = 0; i < 12; i++) b(0, 0.161, -7.4 - i * 1.21, 4.5, 0.021, 0.53, 0xe9e3ce)
}
export function addService(box: PlaceBox) {
  for (const [x, z, w, d, r, h] of service) {
    const c = Math.cos(r),
      s = Math.sin(r)
    function b(u: number, y: number, v: number, a: number, k: number, l: number, tint: number, m = 'plain') {
      box(x + c * u + s * v, y, z - s * u + c * v, a, k, l, tint, m, undefined, 0, r)
    }
    b(0, h / 2, 0, w, h, d, 0xc3bbae, 'concrete')
    b(0, h, 0, w + 0.55, 0.28, d + 0.62, h > 8 ? 0xb6bcc1 : 0xd1d0c6, 'sheet')
    for (let j = 0.28; j < w + 0.22; j += 0.69) b(j - w / 2, h + 0.17, 0, 0.071, 0.12, d + 0.59, 0xe0dfd7)
    for (const side of [-1, 1]) {
      b((side * w) / 2, h - 0.12, 0, 0.25, 0.46, d + 0.67, ivory)
      for (let i = 1.2; i < d; i += 3.4) b((side * w) / 2, h * 0.47, i - d / 2, 0.16, h * 0.94, 0.18, metal)
      for (let k = 0; k < 3; k++) b(side * (w * 0.5 + 0.02), h - 1.61 + k * 0.23, 0, 0.07, 0.15, d - 1.1, basalt)
    }
  }
}

// Fixed piers, sign and inset track for the sliding gate.
export function addOperationsGate(
  box: PlaceBox,
  cyl: BufferGeometry,
  sign: (x: number, y: number, z: number, text: string, w: number, h: number, angle: number) => void,
) {
  const posts: number[][] = []
  const a = Math.atan2(7.5, -7),
    c = Math.cos(a),
    s = Math.sin(a)
  function b(
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    d: number,
    tint: number,
    m = 'plain',
    geo?: BufferGeometry,
  ) {
    if (h > 0.3 && y - h * 0.5 < 2.4 && y + h * 0.5 > 0.42) posts.push([u, v, w * 0.5 + 0.42, d * 0.5 + 0.42])
    box(534.5 + c * u + s * v, y, 193.75 - s * u + c * v, w, h, d, tint, m, geo, 0, a)
  }
  const amber = 0xe8ad37
  for (const u of [-5.09, 5.09]) {
    b(u, 2.03, 0, 0.82, 4.06, 0.91, limestone, 'stone')
    b(u, 4.03, 0, 0.99, 0.2, 1.07, basalt)
    b(u, 4.29, 0, 0.44, 0.33, 0.48, 0xfff1ca, 'lamp')
    b(u, 4.48, 0, 0.56, 0.09, 0.58, basalt)
    for (let i = 0; i < 6; i++) b(u, 0.23 + 0.237 * i, 0.47, 0.84, 0.236, 0.06, i % 2 ? basalt : amber)
  }
  // A flush track inside the posts leaves the entire opening at road level.
  b(-5.3, 0.155, -0.95, 21.1, 0.05, 0.23, 0x555b5d, 'metal')
  b(-5.3, 0.184, -0.95, 21.1, 0.018, 0.075, 0xc0c5c2, 'metal')
  // Stop lines either side of the vehicle opening.
  b(-2.71, 0.162, 4.15, 4.99, 0.016, 0.19, ivory)
  b(0, 0.162, -4.4, 7.22, 0.016, 0.19, ivory)
  // The original sign stays fixed to the outside of the left wall.
  const angle = Math.atan2(69.5, -57),
    co = Math.cos(angle),
    si = Math.sin(angle)
  sign(538 - co * 4.31 + si * 0.34, 2.34, 197.5 + si * 4.31 + co * 0.34, 'RECAFCO', 7.9, 1.52, angle)
  // Pedestrian route follows the perimeter and bends around the east end of Operations.
  const path = [
    [534, 199.4],
    [529, 197.4],
    [522, 191.5],
    [447.2, 191.5],
    [447.2, 214.1],
    [418, 214.1],
    [418, 209.5],
  ]
  for (let i = 1; i < path.length; i++) {
    const [x, z] = path[i - 1],
      [u, v] = path[i]
    const r = Math.atan2(z - v, u - x),
      len = Math.hypot(u - x, v - z)
    box((x + u) / 2, 0.127, (z + v) / 2, len + 1.55, 0.096, 1.65, 0xc6beae, 'concrete', undefined, 0, r)
    for (let j = 1; j < len; j += 1.78)
      box(
        x + ((u - x) * j) / len,
        0.176,
        z + ((v - z) * j) / len,
        0.031,
        0.012,
        1.62,
        metal,
        'plain',
        undefined,
        0,
        r,
      )
  }
  return (x: number, z: number) => {
    const dx = x - 534.5,
      dz = z - 193.75
    const u = c * dx - s * dz,
      v = s * dx + c * dz
    return posts.some(([a, b, w, d]) => Math.abs(u - a) < w && Math.abs(v - b) < d)
  }
}
