import * as T from 'three'
import type { PlaceBox } from './factories'

// In the video we are looking west, with Operations on the right. The
// photographed end is +X and the loading court is on the -Z side.
const concrete = 0xdcd7cd,
  trim = 0x777979,
  ivory = 0xf5f3ed,
  iron = 0x484442,
  rust = 0x846453
export const baysGRC = [415, 450]
const panels = [
  [511, 265, 25],
  [521, 267, 25],
]
const tanks = [265.7, 270.7, 275.7]
export function drawGRC(g: CanvasRenderingContext2D) {
  g.fillStyle = '#998e7a'
  for (const [x, z, d] of panels) g.fillRect(x - 1, z - d / 2, 2, d)
  for (const z of tanks) {
    g.beginPath()
    g.arc(493, z, 2.27, 0, Math.PI * 2)
    g.fill()
  }
  g.fillStyle = '#4a715f'
  g.fillRect(490.7, 240, 4.2, 18.7)
  g.fillStyle = '#f3ebd7'
  for (const x of baysGRC) g.fillRect(x - 6.9, 231.8, 13.8, 4)
}
export function grcEnvelope(box: PlaceBox) {
  // Real openings, including the two smaller doors on the end elevation.
  const wall = 0xe6e6e3,
    base = 0xc7bfb6
  function run(a: number, b: number, side: boolean, bottom = 0) {
    const x = side ? (a + b) / 2 : 489.5,
      z = side ? 233.5 : (a + b) / 2
    const span = (y: number, h: number, w: number, c: number, m: string) =>
      box(x, y, z, side ? b - a : w, h, side ? w : b - a, c, m)
    span((16 + bottom) / 2, 16 - bottom, 0.44, wall, 'metal')
    if (bottom < 5.2) span((5.2 + bottom) / 2, 5.2 - bottom, 0.54, base, 'concrete')
    if (bottom < 5.2) span(5.2, 0.13, 0.61, trim, 'plain')
  }
  let start = 384.5
  for (const x of baysGRC) {
    run(start, x - 7, true)
    run(x - 7, x + 7, true, 10.7)
    for (const s of [-1, 1]) {
      box(x + s * 6.94, 5.42, 233.55, 0.32, 10.8, 0.64, trim)
      box(x + s * 6.76, 5.36, 233.48, 0.08, 10.64, 0.32, iron)
    }
    box(x, 10.75, 233.43, 14.5, 0.45, 0.66, trim)
    box(x, 10.36, 233.7, 13.47, 0.59, 0.16, 0x9b9b96)
    for (let j = 0; j < 4; j++) box(x, 10.1 + 0.15 * j, 233.59, 13.5, 0.042, 0.082, trim)
    box(x, 0.106, 233.2, 13.5, 0.054, 1.3, 0xa29d94, 'concrete')
    start = x + 7
  }
  run(start, 489.5, true)
  start = 233.5
  for (const z of [235.9, 279.3]) {
    run(start, z - 1, false)
    run(z - 1, z + 1, false, 3.5)
    box(489.86, 1.8, z - 1.49, 0.11, 3.48, 1.12, 0x809099)
    box(489.94, 1.69, z - 1.1, 0.09, 0.12, 0.25, iron)
    start = z + 1
  }
  run(start, 306.5, false)
  // Six high vents across three low-pitched spans. The final panel in
  // each vent is a solid cover. Rainwater leaders follow the roof valleys.
  function vent(x: number, z: number, side: boolean, w: number) {
    function piece(u: number, y: number, depth: number, a: number, h: number, d: number, c: number) {
      box(x + (side ? u : depth), y, z + (side ? -depth : u), side ? a : d, h, side ? d : a, c)
    }
    piece(0, 12.65, 0.245, w, 2.21, 0.088, trim)
    piece(0, 12.65, 0.3, w - 0.15, 2.02, 0.05, 0x77736f)
    for (let k = 0; k < 10; k++) piece(0, 11.79 + k * 0.193, 0.36, w - 0.21, 0.073, 0.126, 0xaca8a2)
    piece(-w * 0.38, 12.65, 0.42, w * 0.213, 2.02, 0.066, 0xc1c1bd)
    piece(0, 11.55, 0.4, w + 0.17, 0.08, 0.41, 0xa5a5a2)
  }
  for (let k = 0; k < 6; k++) vent(489.5, 233.5 + ((k + 0.5) * 73) / 6, false, 5.95)
  for (const x of [399, 432.5, 469.3]) vent(x, 233.5, true, 9.34)
  for (const x of [384.5, 405.5, 426.5, 437, 459.5, 479.5, 489.5]) {
    box(x, 8.45, 233.11, 0.19, 16.86, 0.18, trim)
    for (const y of [1, 6, 11, 15]) box(x, y, 233.1, 0.27, 0.078, 0.26, iron)
  }
  for (const z of [253, 278, 290.8]) {
    box(489.87, 7.47, z, 0.4, 0.35, 0.66, iron)
    box(490.07, 7.44, z, 0.06, 0.24, 0.53, ivory)
  }
}
export function grcCourt(
  scene: T.Scene,
  box: PlaceBox,
  cyl: T.BufferGeometry,
  part: (key: string, parent: T.Object3D, x: number, y: number, z: number) => T.Mesh,
  block: (x: number, z: number, w: number, d: number) => void,
) {
  const pad = (x: number, z: number, w: number, d: number) => box(x, 0.092, z, w, 0.016, d, 0x918a80)
  for (const z of tanks) {
    part('GRCWaterTank', scene, 493, 0.11, z)
    pad(493, z, 4.76, 4.76)
    block(493, z, 4.38, 4.38)
  }
  box(495.55, 0.47, 270.7, 0.15, 0.15, 10.44, trim)
  part('GRCWheelLoader', scene, 495, 0.1, 233.66).rotation.y = -0.04
  block(495, 234.32, 3.98, 9.44)
  pad(495, 234.32, 3.54, 8.62)
  // Corrugated container with end locking rods and roof condensers.
  const green = 0x416953
  box(492.8, 2.15, 249.35, 4.2, 4.05, 18.7, green)
  pad(492.8, 249.35, 4.49, 19)
  for (let i = 0; i < 61; i++) box(494.94, 2.12, 240.3 + i * 0.301, 0.107, 3.85, 0.135, 0x547963)
  for (const y of [0.21, 4.12]) box(492.8, y, 249.35, 4.51, 0.22, 18.96, 0x355341)
  for (const x of [491.05, 492.3, 493.31, 494.52]) {
    box(x, 2.12, 239.92, 0.085, 3.82, 0.09, trim)
    box(x + 0.19, 1.35, 239.8, 0.46, 0.063, 0.077, 0xbcbdb5)
  }
  for (const z of [243, 247, 251, 255]) {
    box(492.83, 4.65, z, 1.08, 0.91, 0.58, 0xb7b5ab)
    box(492.83, 4.66, z - 0.318, 0.69, 0.069, 0.69, iron, 'plain', cyl, Math.PI / 2)
    box(492.83, 4.66, z - 0.36, 0.19, 0.03, 0.19, trim, 'plain', cyl, Math.PI / 2)
  }
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 160
  const g = canvas.getContext('2d')!
  g.fillStyle = '#e1dfcf'
  g.font = '900 144px Arial'
  g.textAlign = 'center'
  g.fillText('EVERGREEN', 512, 132, 1006)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  const sign = new T.Mesh(
    new T.PlaneGeometry(12.3, 2.04),
    new T.MeshStandardMaterial({ map, transparent: true, alphaTest: 0.25 }),
  )
  sign.position.set(495.015, 2.34, 249.85)
  sign.rotation.y = Math.PI / 2
  scene.add(sign)
  for (let i = 0; i < 4; i++) {
    box(495.91, 0.79, 241.2 + i * 1.77, 1.69, 1.41, 1.6, [rust, 0x807366, 0x714f3b, trim][i])
    for (const dz of [-0.6, 0.6]) box(496.76, 0.8, 241.2 + i * 1.77 + dz, 0.07, 1.36, 0.072, iron)
  }
  // Profiles project out from the long loading wall, toward Operations.
  pad(482.9, 221.5, 6.68, 20.56)
  for (const z of [213, 221.5, 230]) {
    box(482.9, 0.92, z, 6.67, 0.28, 0.31, iron)
    for (const x of [479.6, 486.2]) {
      box(x, 1.46, z, 0.16, 2.75, 0.17, rust)
      box(x, 0.22, z, 0.69, 0.21, 0.87, trim)
    }
  }
  for (let i = 0; i < 8; i++) {
    const x = 480.2 + i * 0.77
    for (const y of [1.42, 2.06]) {
      const off = (i % 2) * 0.26 + (y > 2 ? 0.34 : 0)
      box(x, y, 221.6 + off, 0.59, 20.1, 0.59, concrete, 'plain', cyl, Math.PI / 2)
      for (const z of [212.54, 217.65, 229.44]) {
        box(x, y, z + off, 0.78, 0.21, 0.78, ivory, 'plain', cyl, Math.PI / 2)
        box(x, y, z + 0.17 + off, 0.69, 0.091, 0.69, 0xbfb9b0, 'plain', cyl, Math.PI / 2)
      }
    }
  }
  block(482.9, 221.5, 6.82, 21)
  // Loose aggregate in the corner between the loader and the wall.
  const sand = new T.ConeGeometry(0.5, 1, 22, 6)
  const points = sand.attributes.position
  for (let j = 0; j < points.count; j++) {
    const x = points.getX(j),
      z = points.getZ(j),
      y = points.getY(j)
    points.setXYZ(j, x + 0.088 * y, y + 0.055 * Math.sin(31 * x + 19 * z), z + 0.05 * Math.cos(45 * x))
  }
  sand.computeVertexNormals()
  box(491.12, 1.26, 230.55, 5.5, 2.42, 5.32, 0xbda582, 'plain', sand)
  block(491.12, 230.55, 4.55, 4.62)
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 5; i++) {
      const z = 248 + j * 14 + 0.52 * Math.sin(i * 3)
      box(500.2 + i * 0.91, 0.27, z, 0.81, 0.31, 12.7, concrete, 'concrete', undefined, 0, 0.045 * Math.cos(j + i))
      if (i % 2 === 1) box(500.2 + i * 0.91, 0.59, z, 0.39, 0.38, 12.61, ivory)
    }
    for (const dx of [-1.48, 1.21]) box(502 + dx, 0.81, 248 + j * 14, 1.38, 0.088, 0.15, rust)
    pad(502, 248 + j * 14, 4.68, 12.72)
    block(502, 248 + j * 14, 4.66, 13)
  }
  // Physical scallop cut-outs and small lifting slots in two upright rows.
  const edge = new T.Shape()
  edge.moveTo(0, 0)
  edge.lineTo(25, 0)
  edge.lineTo(25, 5.8)
  for (let j = 0; j < 10; j++) {
    const c = 23.75 - j * 2.5
    edge.lineTo(c + 0.92, 5.8)
    edge.absarc(c, 5.8, 0.92, 0, -Math.PI, true)
  }
  edge.lineTo(0, 5.8)
  edge.closePath()
  for (let j = 0; j < 10; j++) {
    const slot = new T.Path(),
      x = j * 2.5 + 1.25
    slot.moveTo(x - 0.2, 3.59)
    slot.lineTo(x + 0.2, 3.59)
    slot.lineTo(x + 0.2, 3.78)
    slot.lineTo(x - 0.2, 3.78)
    slot.closePath()
    edge.holes.push(slot)
  }
  const shape = new T.ExtrudeGeometry(edge, { depth: 0.48, bevelEnabled: false, curveSegments: 8 })
  function screen(x: number, z: number, width: number, height: number, side = false) {
    function strip(u: number, y: number, w: number, h: number, c: number) {
      box(x + (side ? u : 0), y, z + (side ? 0 : u), side ? w : 0.134, h, side ? 0.134 : w, c)
    }
    for (const s of [-1, 1]) {
      strip((s * width) / 2, 0.17 + height / 2, 0.145, height, ivory)
      strip(0, 0.17 + height / 2 + (s * height) / 2, width, 0.14, ivory)
    }
    const n = Math.round(width / 0.34)
    for (let k = 1; k < n; k++) strip((k / n - 0.5) * width, 0.17 + height / 2, 0.075, height, concrete)
    for (let k = 0.49; k < height; k += 0.37) strip(0, k, width, 0.071, ivory)
  }
  for (const [x, z, len] of panels) {
    box(x, 0.14, z + len / 2, 1, 1, 1, 0xeae3d7, 'plain', shape, 0, Math.PI / 2)
    block(x, z, 0.51, len)
    pad(x, z, 1.98, len + 0.3)
    for (let j = -2; j <= 2; j++) {
      box(x, 0.29, z + j * 5, 1.96, 0.38, 0.49, iron)
      if (x === 511 || j !== 0) screen(x + 0.72, z + j * 5, 4.82, 2.77)
    }
  }
  for (const x of [426, 433, 463]) screen(x, 232.6, 4.62, 2.92, true)
  for (let i = 0; i < 4; i++) box(430, 0.29 + 0.34 * i, 228.7, 8.88, 0.29, 2.55, concrete, 'concrete')
  // Three unoccupied steel mould stands to the left of the tanks.
  for (let j = 0; j < 3; j++) {
    const x = 496 + 8.1 * j,
      z = 295.7 + 0.81 * j
    for (const s of [-1, 1]) {
      box(x, 3.81, z + s * 4.65, 4.7, 0.23, 0.29, iron)
      for (const a of [-1, 1]) {
        const X = x + a * 2.14,
          Z = z + s * 4.65
        box(X, 1.98, Z, 0.23, 3.84, 0.23, rust)
        box(X, 0.31, Z, 1.21, 0.44, 1.94, trim)
        box(X, 1.19, Z + s * 0.52, 0.15, 2.28, 0.12, iron, 'plain', undefined, -s * 0.5)
      }
      box(x + s * 2.14, 3.84, z, 0.22, 0.3, 9.63, iron)
    }
  }
  // Work shelters and mixed return stacks near the boundary.
  for (const [x, z] of [
    [520, 302],
    [531.35, 303],
    [542.7, 304],
  ]) {
    box(x, 4.1, z, 10.78, 0.18, 10.54, 0xb0aaa2, 'sheet', undefined, 0.08)
    for (const s of [-1, 1])
      for (const k of [-1, 1]) box(x + 4.85 * s, 2, z + k * 4.64, 0.18, 4 + k * -0.7, 0.19, iron)
    box(x, 1.8, z + 4.63, 9.87, 3.6, 0.19, trim, 'metal')
    box(x, 0.94, z, 6.1, 0.32, 1.85, rust)
  }
  for (let j = 0; j < 22; j++) {
    const a = j * 0.29 - 1.52,
      x = 535 + 3.08 * Math.sin(a),
      z = 252 + j * 1.97
    const rot = 0.34 * Math.sin(j * 1.4)
    const w = 6 + 4.1 * Math.cos(j * 2.37) ** 2
    for (let k = 0; k < 3 + (j % 4); k++) {
      box(
        x,
        0.35 + 0.32 * k,
        z,
        w,
        0.26,
        1.49,
        [0x928a80, rust, 0x635d56, trim, 0xb3ab9c][(j + k * 2) % 5],
        'plain',
        undefined,
        0,
        rot,
      )
      box(x, 0.49 + 0.32 * k, z, w, 0.08, 0.19, 0xb6ae9c, 'plain', undefined, 0, rot)
    }
    if (j % 4 === 0) for (let k = -2; k <= 2; k++) box(x + k * 1.37, 1.87, z, 0.105, 3.63, 0.095, iron)
  }
  // Inverted forms, tarpaulin and pallet racks at the right of the yard.
  for (const [x0, z0, n] of [
    [505, 204, 4],
    [521, 231, 5],
  ]) {
    for (let j = 0; j < n; j++) {
      const x = x0 + j * 5.15,
        z = z0 + j * 0.44
      box(x, 1.17, z, 4.91, 0.26, 7.6, concrete, 'concrete')
      for (const s of [-1, 1]) {
        box(x + 2.25 * s, 0.86, z, 0.18, 1.43, 7.58, ivory)
        box(x, 1.42, z + 3.67 * s, 4.79, 0.24, 0.14, ivory)
      }
      for (let k = -1; k <= 1; k++) box(x, 1.36, z + 1.68 * k, 4.57, 0.13, 0.16, ivory)
    }
  }
  const tarp = new T.BoxGeometry(16, 2.6, 13.7, 22, 5, 18)
  const v = tarp.attributes.position
  for (let i = 0; i < v.count; i++) {
    const x = v.getX(i),
      y = v.getY(i),
      z = v.getZ(i)
    const f = 0.14 * Math.sin(4.2 * x + 3.6 * z + 0.3 * y) + 0.11 * Math.cos(1.17 * z - 2.67 * x)
    v.setXYZ(i, x + f, y + f + 0.68 * (1 - (x / 8) ** 4) * (1 - (z / 6.85) ** 4), z + f)
  }
  tarp.computeVertexNormals()
  box(522, 1.63, 217, 1, 1, 1, 0x868995, 'plain', tarp)
  block(522, 217, 16, 13.7)
  pad(522, 217, 16.45, 14.3)
  for (const x of [515, 519, 523, 527]) {
    box(x, 0.91, 210.04, 0.09, 1.61, 0.103, 0x676768)
    box(x, 0.91, 223.97, 0.09, 1.61, 0.103, 0x676768)
  }
  for (let k = 0; k < 2; k++) {
    const x = 532.25 + k * 2.91
    for (let j = 0; j < 3; j++) box(x, 0.41 + 0.64 * j, 223, 2.59, 0.58, 8.3, concrete, 'concrete')
    for (const s of [-1, 1]) {
      for (const dz of [-4.5, 0, 4.5]) box(x + s * 1.34, 1.95, 223 + dz, 0.126, 3.71, 0.15, iron)
      for (const y of [0.28, 2.32, 3.78]) box(x + s * 1.34, y, 223, 0.135, 0.14, 9.1, trim)
      for (const dz of [-2.25, 2.25])
        box(x + s * 1.34, 1.96, 223 + dz, 0.126, 5.68, 0.09, iron, 'plain', undefined, s * 0.906)
    }
  }

  // Service-side objects visible all the way to the perimeter.
  for (let i = 0; i < 3; i++) {
    const x = 520 + 11.35 * i
    pad(x, 303, 9.72, 8.92)
    for (let j = -2; j <= 2; j++) {
      box(x + j * 1.55, 1.03, 305.9, 1.39, 1.83, 1.5, j % 2 ? 0x897667 : 0x99928a, 'metal')
      box(x + j * 1.55, 2.21, 305.9, 1.41, 0.41, 1.51, trim)
      box(x + j * 1.55, 0.45, 301, 1.41, 0.66, 1.95, 0xb5ac99)
    }
  }
  // Open skip and the stacked returns visible below the steel racks.
  box(557.8, 0.41, 260, 3.6, 0.56, 6.9, 0x594c42)
  for (const s of [-1, 1]) {
    box(557.8 + s * 1.78, 1.17, 260, 0.17, 1.84, 7, 0x9a5039, 'plain', undefined, 0, 0, -s * 0.14)
    box(557.8, 1.22, 260 + s * 3.43, 3.67, 1.88, 0.17, 0x894f3a)
    for (let i = -3; i <= 3; i++)
      box(557.8 + s * 1.87, 1.17, 260 + i, 0.11, 1.85, 0.15, 0x8b4a32, 'plain', undefined, 0, 0, -s * 0.14)
  }
  block(557.8, 260, 3.93, 7.07)
  for (let i = 0; i < 5; i++) {
    const z = 250 + i * 2.1
    for (let j = 0; j < 3; j++) box(562, 0.32 + 0.48 * j, z, 3.22, 0.43, 1.98, concrete, 'concrete')
  }
  block(562, 254, 3.3, 10.48)
  // Short rack returns and bundles of used beams along a low retaining wall.
  for (let k = 0; k < 8; k++) {
    const x = 543.5 + 0.83 * k,
      z = 288 - 4 * k
    box(x, 0.82, z, 0.36, 1.45, 4.18, 0xb7afa4, 'concrete', undefined, 0, -0.204)
    for (let i = 0; i < 4; i++) {
      const y = 0.32 + i * 0.4
      box(x - 1.8, y, z, 2.76, 0.37, 3.8, i % 2 === 0 ? 0x6b6152 : 0x85786b, 'plain', undefined, 0, -0.204)
      for (const dx of [-0.42, 0.53])
        box(x - 1.8 + dx, y + 0.21, z, 0.082, 0.085, 3.83, iron, 'plain', undefined, 0, -0.204)
    }
  }
  for (let i = 0; i < 4; i++) {
    const x = 549 + 2.44 * i,
      z = 235 + i * 2.85
    block(x, z, 3.64, 3.16)
    for (let j = 0; j < 4; j++) box(x, 0.29 + 0.42 * j, z, 3.05, 0.38, 2.31, 0xaaa296, 'metal', undefined, 0, 0.32)
    for (const a of [-1, 1]) box(x + a, 0.95, z, 0.14, 1.85, 2.76, rust)
  }
  block(545, 273, 7.2, 33)
  // Mixed plate steel, used moulds and pallets in the return bay.
  for (let k = 0; k < 8; k++) {
    const x = 527.2 + Math.sin(k * 1.57) * 1.65,
      z = 253.54 + k * 4.9
    for (let j = 0; j < 6; j++) {
      const a = 0.31 * Math.sin(k + j * 41.7)
      box(
        x,
        0.35 + j * 0.24,
        z,
        3.21 + a,
        0.19,
        3.2,
        [0x635953, 0xa19483, 0x918475, 0x847366][(k + j) % 4],
        'plain',
        undefined,
        0,
        a,
      )
      for (const d of [-1.08, 1.08])
        box(x + d, 0.46 + j * 0.24, z, 0.11, 0.06, 2.92, iron, 'plain', undefined, 0, a)
    }
  }
  block(527, 270.7, 6.31, 37.54)
  // Tool carts and architectural lattice samples along the loading wall.
  for (const x of [426, 431, 435, 463]) {
    box(x, 0.46, 231.4, 1.49, 0.65, 1.74, concrete, 'concrete')
    for (let k = -1; k <= 1; k++) box(x + k * 0.36, 1.18, 231.9, 0.16, 1.88, 0.47, ivory)
    block(x, 231.6, 1.52, 1.91)
  }
  for (const x of [414, 449]) {
    for (let k = 0; k < 5; k++) box(x + 3.5 + k * 0.54, 0.78, 237.4, 0.4, 1.29, 5.67, 0xd2cfc6, 'concrete')
    block(x + 4.6, 237.4, 2.67, 5.68)
  }
}
