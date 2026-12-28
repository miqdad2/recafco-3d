import * as T from 'three'
import type { PlaceBox } from './factories'

// Survey frame along the marked fence. Distance l runs from the gate to the
// public road, n runs across the driveway towards the visitor parking row.
type Point = [number, number]
const a = Math.atan2(40, 84),
  c = Math.cos(a),
  s = Math.sin(a)
export function drivePoint(l: number, n: number): Point {
  return [531 + c * l + s * n, 190 - s * l + c * n]
}
const roadAngle = Math.atan2(303, 206),
  rx = Math.cos(roadAngle),
  rz = Math.sin(roadAngle)
function roadDistance(l: number, n: number) {
  const [x, z] = drivePoint(l, n)
  return (x - 529) * rz - z * rx
}
function edge(n: number) {
  return (-8 - roadDistance(0, n)) / (c * rz + s * rx)
}
const narrow = 0.7,
  wide = 11.1
// Two independent runs. The parking-side turn ends beside the first bay,
// leaving the apron and the pedestrian gate open.
const near: Point[] = [
  [5.65, narrow],
  [edge(narrow) - 5, narrow],
]
const far: Point[] = [
  [20.4, 21.5],
  [20.4, 16.7],
]
for (let j = 1; j <= 8; j++) {
  const t = (j * Math.PI) / 16
  far.push([26 - 5.6 * Math.cos(t), 16.7 - 5.6 * Math.sin(t)])
}
far.push([edge(wide) - 5, wide])
for (const side of [-1, 1]) {
  const points = side < 0 ? near : far
  const n = side < 0 ? narrow : wide
  for (let j = 1; j <= 5; j++) {
    const f = j / 5,
      h = n + side * 2.34 * f * f
    points.push([edge(h) - 5 * (1 - f) ** 1.48, h])
  }
}
export const curbs = [near, far].map((row) => row.map(([l, n]) => drivePoint(l, n)))
const pavement: Point[] = [[0, 0.64], ...near, ...[...far].reverse(), [18.8, 22.5], [13, 18.5], [3.13, 9.8]]
const cabin = { l: 3.35, n: 1.64, w: 4.3, d: 2.66 }
export function cabinBlocked(x: number, z: number) {
  const l = (x - 531) * c - (z - 190) * s,
    n = (x - 531) * s + (z - 190) * c
  return Math.abs(l - cabin.l) < cabin.w / 2 + 0.48 && Math.abs(n - cabin.n) < cabin.d / 2 + 0.48
}
// Enter from the near public lane, slow at the cabin, and continue inside.
// This curve is also the basis of the swept vehicle clearance test.
export const entryPath = new T.CatmullRomCurve3(
  [
    ...[
      [98.67, -24],
      [100.82, -10],
      [101.62, -4.6],
      [101.34, -1.5],
      [99.83, 1.08],
      [96.72, 2.91],
      [92, 3.4],
      [50, 3.4],
      [36, 3.43],
      [29, 4.24],
      [21, 6.32],
      [16, 6.52],
      [12, 6.52],
      [8, 6.48],
      [5.3, 6.58],
      [1.4, 6.34],
      [-1.7, 5.55],
      [-5, 4.32],
    ].map(([l, n]) => drivePoint(l, n)),
    [518, 194],
    [495, 194],
    [462, 194],
  ].map(([x, z]) => new T.Vector3(x, 0.148, z)),
)
entryPath.arcLengthDivisions = 900
export function buildDrive(
  scene: T.Scene,
  box: PlaceBox,
  material: T.MeshStandardMaterial | T.MeshBasicMaterial,
  sign: (x: number, y: number, z: number, text: string, w: number, h: number, angle: number) => void,
) {
  // Trim the white shoulder line precisely between the two open curb ends.
  const mouth = curbs.map((row) => {
    const [x, z] = row[row.length - 1]
    return (x - 529) * rx + z * rz
  })
  const len = Math.hypot(206, 303)
  for (const [from, to, offset] of [
    [0, len, 8],
    [0, mouth[0], -8],
    [mouth[1], len, -8],
  ]) {
    const mid = (from + to) / 2
    box(
      529 + rx * mid + rz * offset,
      0.157,
      rz * mid - rx * offset,
      to - from,
      0.021,
      0.26,
      0xeee6d3,
      'plain',
      undefined,
      0,
      -roadAngle,
    )
  }
  const shape = new T.Shape(pavement.map(([l, n]) => new T.Vector2(l, -n)))
  const geo = new T.ShapeGeometry(shape)
  const uv = geo.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 12, uv.getY(i) / 12)
  const surface = new T.Mesh(geo, material.clone())
  surface.material.color.setHex(0x777979)
  surface.rotation.order = 'YXZ'
  surface.rotation.set(-Math.PI / 2, a, 0)
  surface.position.set(531, 0.148, 190)
  surface.receiveShadow = true
  scene.add(surface)
  const black = 0x22252a,
    yellow = 0xffbd10,
    cream = 0xf4f2e9
  // Place the blocks end to end, one course high. No transverse end caps.
  for (const row of curbs) {
    let k = 0
    for (let i = 1; i < row.length; i++) {
      const [x, z] = row[i - 1],
        [u, v] = row[i]
      const length = Math.hypot(u - x, v - z),
        count = Math.max(1, Math.round(length / 1.16))
      const angle = Math.atan2(z - v, u - x)
      for (let j = 0; j < count; j++) {
        const f = (j + 0.5) / count,
          px = x + (u - x) * f,
          pz = z + (v - z) * f
        box(
          px,
          0.226,
          pz,
          length / count - 0.008,
          0.34,
          0.39,
          k++ % 2 ? black : yellow,
          'plain',
          undefined,
          0,
          angle,
        )
      }
    }
  }
  const b = (l: number, y: number, n: number, w: number, h: number, d: number, color: number, m = 'plain') => {
    const [x, z] = drivePoint(l, n)
    box(x, y, z, w, h, d, color, m, undefined, 0, a)
  }
  // Road markings stop before the public lane and the open parking junction.
  for (let l = 29; l < 95; l += 6) b(l, 0.16, 5.9, 2.72, 0.014, 0.126, 0xece7d6)
  b(96.3, 0.16, 8.46, 0.29, 0.014, 4.7, cream)
  for (const [l, n, dir] of [
    [36, 8.48, 1],
    [85, 3.32, -1],
  ]) {
    b(l, 0.162, n, 3.45, 0.015, 0.225, cream)
    for (const side of [-1, 1]) {
      const [x, z] = drivePoint(l + dir * 1.13, n + 0.39 * side)
      box(x, 0.162, z, 1.54, 0.015, 0.21, cream, 'plain', undefined, 0, a + dir * side * 0.59)
    }
  }
  // The rear corner of the cabin sits immediately beside the receiving pillar.
  const { l, n, w, d } = cabin
  const metal = 0x343e46,
    glass = 0x34576a
  b(l, 0.21, n, w + 0.3, 0.22, d + 0.25, 0xbab6aa, 'concrete')
  b(l, 0.93, n, w, 1.24, d, 0xe7e2d5, 'metal')
  b(l, 2.32, n, w - 0.08, 1.66, d - 0.08, glass)
  b(l, 1.55, n, w + 0.12, 0.12, d + 0.14, metal)
  b(l, 3.23, n, w, 0.29, d, cream)
  b(l, 3.55, n, w + 0.82, 0.25, d + 0.88, metal)
  b(l, 3.67, n, w + 0.84, 0.105, d + 0.9, 0xd02521)
  b(l, 3.77, n, w + 0.87, 0.11, d + 0.93, cream)
  for (let i = -5; i <= 5; i++) b(l + i * 0.46, 3.842, n, 0.055, 0.05, d + 0.85, 0xc7c9c7)
  b(l + 0.9, 3.35, n + d / 2 + 0.28, 1.82, 0.073, 0.1, 0xffeac5, 'lamp')
  for (const side of [-1, 1]) {
    for (const q of [-1, 0, 1]) b(l + (side * w) / 2, 2.34, n + (q * d) / 2, 0.088, 1.71, 0.097, metal)
    for (let k = -2; k <= 2; k++) b(l + (k * w) / 4, 2.34, n + (side * d) / 2, 0.094, 1.7, 0.089, metal)
    b(l, 2.84, n + (side * d) / 2, w, 0.065, 0.09, metal)
    b(l + (side * w) / 2, 2.84, n, 0.095, 0.065, d, metal)
    for (const q of [-1, 1]) b(l + (side * w) / 2, 1.9, n + (q * d) / 2, 0.16, 3.23, 0.16, cream)
  }
  b(l - 1.49, 1.7, n + d / 2 + 0.03, 1.12, 2.74, 0.076, metal)
  b(l - 1.49, 2.26, n + d / 2 + 0.08, 0.91, 1.35, 0.046, glass)
  b(l - 1.08, 1.59, n + d / 2 + 0.15, 0.05, 0.33, 0.09, cream)
  b(l + 0.52, 1.53, n + d / 2 + 0.19, 2.74, 0.093, 0.55, 0xbcc1bc)
  const [x, z] = drivePoint(l + w / 2 + 0.184, n)
  sign(x, 0.98, z, 'Security', 2.53, 0.69, a + Math.PI / 2)
}
export function drawDrive(g: CanvasRenderingContext2D) {
  g.save()
  g.beginPath()
  g.moveTo(529, 0)
  g.lineTo(735, 303)
  g.lineWidth = 16.4
  g.strokeStyle = '#aaa9a6'
  g.stroke()
  g.beginPath()
  for (const [l, n] of pavement) g.lineTo(...drivePoint(l, n))
  g.closePath()
  g.fillStyle = '#fff'
  g.fill()
  g.lineWidth = 0.84
  g.strokeStyle = '#54534f'
  for (const row of curbs) {
    g.beginPath()
    for (const p of row) g.lineTo(...p)
    g.stroke()
  }
  g.translate(531, 190)
  g.rotate(-a)
  g.fillStyle = '#515559'
  g.fillRect(cabin.l - cabin.w / 2, cabin.n - cabin.d / 2, cabin.w, cabin.d)
  g.restore()
}
