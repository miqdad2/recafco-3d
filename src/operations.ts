import * as T from 'three'
import type { PlaceBox } from './factories'

// Coordinates share the site plan with the GRC hall. The drone sees the
// short elevation face-on. The visitor aisle runs along the longer wing.
export const returnWing = [386.1, 209.5, 16, 23.42] as const
export const serviceWing = [445.5, 198.5, 6.35, 11] as const
export const roofUnits = [211.95, 217.8, 223.25, 228.38]
export const officeCars = [
  { x: 407.6, z: 228.42, angle: Math.PI / 2, kind: 0, col: 4 },
  { x: 406.85, z: 212.03, angle: Math.PI / 2 - 0.045, kind: 2, col: 0 },
  { x: 441.72, z: 211.92, angle: -Math.PI / 2 + 0.06, kind: 3, col: 8 },
  { x: 429, z: 196.33, angle: Math.PI / 2, kind: 1, col: 5 },
]
const stucco = 0xe2ddd3,
  sand = 0xcec5b7,
  sill = 0xf1eee4,
  stone = 0xa49c91,
  silver = 0xc4c5c2,
  aluminum = 0xb2aca2,
  dark = 0x494e51,
  inside = 0x343838,
  pale = 0xf1f0e9,
  iron = 0x727578

export function buildOperations(
  box: PlaceBox,
  cyl: T.BufferGeometry,
  block: (x: number, z: number, w: number, d: number) => void,
) {
  // A reveal frame drawn in the coordinates of the wall. A positive depth
  // projects into the court. The lower aisle windows have clear glass.
  function windowPair(
    x: number,
    z: number,
    y: number,
    w: number,
    face: 'court' | 'end' | 'lane',
    clear = false,
    blind = 0,
  ) {
    const side = face === 'end',
      dir = face === 'lane' ? -1 : 1
    const h = y < 5 ? 1.96 : 2.13
    function strip(u: number, v: number, p: number, a: number, b: number, d: number, col: number, mat = 'plain') {
      box(x + (side ? p : u), y + v, z + (side ? u : p * dir), side ? d : a, b, side ? a : d, col, mat)
    }
    if (!clear) strip(0, 0, 0.024, w, h, 0.062, inside)
    for (const s of [-1, 1]) {
      strip(
        w * s * 0.25,
        0,
        0.085,
        w * 0.5 - 0.108,
        h - 0.14,
        0.035,
        clear ? 0xafc2ca : 0x485866,
        clear ? 'glazing' : 'plain',
      )
      if (!clear) {
        strip(w * s * 0.25, -h * 0.15, 0.115, w * 0.5 - 0.12, 0.33, 0.03, 0x53616a)
        strip(w * s * 0.25, -h * 0.322, 0.115, w * 0.5 - 0.12, 0.37, 0.03, 0x414c55)
      }
      strip(w * 0.5 * s, 0, 0.114, 0.115, h + 0.16, 0.224, sill)
      strip(0, h * 0.5 * s, 0.114, w + 0.2, 0.099, 0.221, aluminum)
      strip(w * 0.25 * s, h * 0.335, 0.146, w * 0.5 - 0.105, 0.062, 0.114, silver)
      strip(w * 0.5 * s - s * 0.09, 0, 0.15, 0.06, h, 0.082, iron)
      if (blind === s) {
        for (let k = 0; k < 12; k++)
          strip(w * 0.25 * s, 0.948 - 0.122 * k, 0.135, w * 0.5 - 0.182, 0.114, 0.043, 0xa9aaa4)
      }
    }
    strip(0, 0, 0.155, 0.118, h, 0.168, silver)
    strip(0, -h * 0.5 - 0.094, 0.201, w + 0.41, 0.118, 0.477, sill)
    strip(0, h * 0.5 + 0.124, 0.169, w + 0.48, 0.14, 0.368, stucco)
  }
  function segment(start: number, end: number, bottom: number, top: number) {
    if (end <= start) return
    box((start + end) / 2, (bottom + top) / 2, 209.49, end - start, top - bottom, 0.36, stucco)
  }
  // The interior and automatic doors are still part of the interactive office.
  // Split the ground wall around each opening instead of covering the aisle.
  for (const [start, end, windows] of [
    [390.5, 415.82, [405.7, 411.49]],
    [420.18, 445.5, [424.2, 430.27, 436.05, 442.14]],
  ] as const) {
    let a: number = start
    for (const x of windows) {
      segment(a, x - 1.69, 0.15, 5.99)
      segment(x - 1.69, x + 1.69, 0.15, 1.74)
      segment(x - 1.69, x + 1.69, 3.7, 5.99)
      windowPair(x, 209.67, 2.72, 3.38, 'court', true)
      a = x + 1.69
    }
    segment(a, end, 0.15, 5.99)
    box((start + end) / 2, 0.54, 209.69, end - start, 0.73, 0.137, sand)
  }
  segment(415.82, 420.18, 4.41, 5.99)
  box(418, 8.31, 204, 55, 4.86, 11.02, stucco)
  for (const x of [405.7, 411.49, 424.2, 430.27, 436.05, 442.14])
    windowPair(x, 209.52, 8, 3.38, 'court', false, x === 430.27 ? 1 : 0)
  for (const x of [394, 401, 407, 413, 419, 425, 431, 437, 442]) {
    windowPair(x, 198.478, 8, 3.1, 'lane', false, x === 413 ? -1 : 0)
    windowPair(x, 198.37, 2.74, 3.1, 'lane')
  }
  for (const x of [390.5, 445.5]) box(x, 2.94, 204, 0.34, 5.83, 11.07, stucco)
  box(388.3, 5.39, 204, 4.42, 10.74, 11.04, stucco)
  box(394.1, 5.39, 221.21, 16, 10.74, 23.42, stucco)
  box(402.13, 0.58, 221.21, 0.16, 0.87, 23.43, sand)
  for (const [i, z] of [212.49, 222.15, 228.78].entries()) {
    windowPair(402.1, z, 7.48, 3.79, 'end', false, [1, -1, 0][i])
    windowPair(402.1, z, 2.55, 3.4, 'end', false, i === 0 ? -1 : 0)
  }
  // Ventilated panels and a red service door between the lower windows.
  box(402.19, 1.97, 215.93, 0.2, 3.62, 1.46, iron)
  box(402.3, 1.92, 215.93, 0.052, 3.5, 1.3, 0x865045)
  box(402.375, 1.68, 216.37, 0.064, 0.18, 0.24, silver)
  for (const z of [218.43, 231.72]) {
    box(402.26, 1.67, z, 0.22, 2.41, 1.87, sill)
    for (const k of [-1, 1])
      for (let j = 0; j < 8; j++) box(402.38, 0.71 + 0.27 * j, z + k * 0.421, 0.07, 0.19, 0.681, 0x686563)
  }
  // Narrow perimeter caps follow one continuous L, without a party wall
  // running across the roof where the wings meet.
  box(415.8, 10.79, 204, 59.41, 0.21, 11.02, 0xbfb8ae, 'concrete')
  box(394.1, 10.79, 221.21, 16, 0.21, 23.42, 0xbfb8ae, 'concrete')
  function parapet(x: number, z: number, w: number, d: number, y = 10.89, h = 0.68) {
    box(x, y + h / 2, z, w, h, d, stucco)
    box(x, y + h + 0.008, z, w + 0.106, 0.085, d + 0.106, sill)
  }
  parapet(415.8, 198.53, 59.56, 0.233)
  parapet(423.8, 209.55, 43.54, 0.23)
  parapet(445.5, 204, 0.223, 11.1)
  parapet(386.1, 215.71, 0.23, 34.53)
  parapet(402.11, 221.21, 0.23, 23.35)
  parapet(394.1, 232.86, 16.27, 0.23)
  for (let x = 389; x < 445; x += 3.51) box(x, 10.901, 204, 0.035, 0.012, 10.6, stone)
  for (let z = 211; z < 232; z += 3.5) box(394.1, 10.902, z, 15.65, 0.01, 0.049, stone)
  // Four package units, connected by the sheet-metal air trunk seen from above.
  const seam = 0x919393
  function duct(x: number, z: number, w: number, d: number, h: number) {
    box(x, h, z, w, 1.17, d, 0xc4c2bb)
    const n = Math.max(w, d)
    for (let u = -n / 2 + 0.26; u < n / 2; u += 1.67) {
      const along = w > d
      box(
        x + (along ? u : 0),
        h,
        z + (along ? 0 : u),
        along ? 0.055 : w + 0.068,
        1.228,
        along ? d + 0.068 : 0.055,
        seam,
      )
    }
  }
  function fan(x: number, y: number, z: number, r: number) {
    box(x, y, z, r * 2, 0.054, r * 2, dark, 'plain', cyl)
    box(x, y + 0.03, z, r * 1.85, 0.032, r * 1.85, 0x2b3438, 'plain', cyl)
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 0.4
      box(
        x + 0.49 * r * Math.sin(a),
        y + 0.064,
        z + 0.49 * r * Math.cos(a),
        r * 0.39,
        0.034,
        0.8 * r,
        iron,
        'plain',
        undefined,
        0,
        a + 0.43,
      )
    }
    box(x, y + 0.08, z, 0.42 * r, 0.085, 0.42 * r, silver, 'plain', cyl)
    for (let i = -4; i <= 4; i++)
      box(x + r * 0.201 * i, y + 0.107, z, 0.028, 0.027, 1.9 * r * Math.sqrt(1 - (i * 0.201) ** 2), aluminum)
    box(x, y + 0.112, z, 1.94 * r, 0.022, 0.034, silver)
  }
  duct(393.43, 220.76, 2, 19.25, 11.98)
  duct(393.43, 208.13, 2, 6.16, 11.98)
  duct(397.89, 205.8, 7.24, 2, 11.98)
  for (const [i, z] of roofUnits.entries()) {
    const x = 399.63
    duct(395.91, z, 3.13, 1.92, 11.98)
    for (const s of [-1, 1]) box(x, 11.08, z + 1.16 * s, 4.62, 0.36, 0.27, iron)
    box(x, 12.17, z, 4.23, 1.89, 3.03, 0xe9e7e1)
    box(x, 13.14, z, 4.37, 0.114, 3.13, pale)
    for (const s of [-1, 1]) {
      fan(x + s * 0.974, 13.215, z, 0.806)
      box(x, 12.04, z + s * 1.52, 3.64, 1.26, 0.064, iron)
      for (let j = 0; j < 8; j++) box(x, 11.5 + j * 0.155, z + s * 1.565, 3.69, 0.077, 0.047, silver)
    }
    box(x + 2.135, 12.22, z, 0.045, 1.34, 2.25, 0xd7d5cf)
    box(x + 2.16, 12.62, z - 0.73, 0.035, 0.182, 0.49, 0x647883)
    box(x + 2.16, 11.62, z + 0.61, 0.035, 0.18, 0.29, 0xd4ad5e)
    box(398, 11.163, z - 1.55, 0.131, 0.134, 1.78, iron)
    box(396.6, 11.11, z, 1.57, 0.39, 1.53, stone)
    if (i === 0) box(395.1, 11.93, z - 4.3, 0.11, 1.97, 0.11, iron)
  }
  // Mounts and isolators below the return duct.
  for (const z of [207.5, 213, 219, 224.8, 229.45]) {
    box(393.43, 11.21, z, 2.33, 0.57, 0.21, aluminum)
    box(393.43, 10.95, z, 2.49, 0.11, 0.43, stone)
  }
  // Low cable trays and return ducts run down the narrow side.
  duct(412.55, 201.27, 21, 1.56, 11.62)
  duct(401.95, 203.7, 1.58, 6.39, 11.62)
  for (let j = 0; j < 3; j++) box(420.21, 11.078, 207.97 - j * 0.25, 45.75, 0.135, 0.156, iron)
  for (let j = 0; j < 12; j++) box(400.5 + j * 3.74, 11.024, 207.74, 0.21, 0.24, 1.22, stone)
  for (const x of [412.54, 421.15, 432.56]) {
    box(x, 11.29, 204.1, 3.47, 0.78, 2.54, sill)
    box(x, 11.71, 204.1, 3.1, 0.098, 2.23, seam)
    for (let i = 0; i < 7; i++) box(x - 1.31 + i * 0.43, 11.82, 204.1, 0.23, 0.092, 2.08, pale)
  }
  // Cylindrical tank at the end of the long roof.
  const tx = 441.84,
    tz = 205.48
  box(tx, 11.08, tz, 3.66, 0.36, 3.66, stone)
  box(tx, 12.72, tz, 2.97, 2.98, 2.97, 0xe4dfd1, 'plain', cyl)
  const lid = new T.CylinderGeometry(0.25, 0.5, 1, 32)
  box(tx, 14.35, tz, 2.97, 0.31, 2.97, 0xebe6d9, 'plain', lid)
  box(tx, 14.56, tz, 1.09, 0.12, 1.09, iron, 'plain', cyl)
  for (let k = 0; k < 8; k++) box(tx, 11.48 + k * 0.352, tz, 3.032, 0.08, 3.032, 0xd7d2c5, 'plain', cyl)
  box(tx + 1.75, 12.94, tz, 0.115, 3.73, 0.115, iron, 'plain', cyl)
  box(tx + 1.23, 14.725, tz, 1.12, 0.137, 0.141, iron)
  box(tx + 0.73, 14.47, tz, 0.117, 0.53, 0.114, iron)
  // Downpipes, wall lights and a power cabinet in the loading court.
  for (const x of [403.16, 439.03]) {
    box(x, 5.72, 209.88, 0.11, 11.11, 0.11, silver, 'plain', cyl)
    for (const h of [1.33, 5.88, 9.63]) box(x, h, 209.87, 0.18, 0.076, 0.26, iron)
    box(x, 0.33, 209.94, 0.34, 0.34, 0.36, stone)
  }
  for (const z of [217.5, 225.51]) {
    box(402.27, 5.01, z, 0.27, 0.23, 0.43, iron)
    box(402.42, 5.01, z, 0.073, 0.165, 0.376, pale)
  }
  for (let j = 0; j < 2; j++) {
    box(402.36, 1.21, 219.87 + j * 0.84, 0.43, 1.47, 0.78, 0xa39e91)
    box(402.62, 1.32, 219.87 + j * 0.84, 0.15, 0.37, 0.57, dark)
    box(402.62, 0.38, 219.87 + j * 0.84, 0.1, 0.53, 0.15, seam)
  }
  // Stepped service terrace, exposed condenser lines and equipment against
  // the blank end wall. The return lane passes outside the terrace.
  box(448.68, 2.29, 204, 6.35, 4.48, 11, stucco)
  box(448.68, 4.58, 204, 6.46, 0.13, 11.02, 0xb2ada4, 'concrete')
  for (const z of [198.57, 209.42]) parapet(448.73, z, 6.37, 0.22, 4.62, 0.9)
  parapet(451.83, 204, 0.22, 11.04, 4.62, 0.9)
  for (const z of [201.57, 206.36]) {
    box(446.21, 5.31, z, 1.16, 1.24, 1.74, pale)
    box(446.81, 5.31, z, 0.078, 1, 1, iron, 'plain', cyl, 0, 0, Math.PI / 2)
    for (let j = -3; j <= 3; j++)
      box(446.874, 5.31 + 0.126 * j, z, 0.046, 0.038, 0.919 - Math.abs(j) * 0.059, aluminum)
    box(446.89, 5.31, z, 0.079, 0.205, 0.205, pale, 'plain', cyl, 0, 0, Math.PI / 2)
    box(445.82, 6.86, z + 0.84, 0.09, 3.61, 0.1, seam)
    box(445.86, 8.66, z + 0.09, 0.124, 0.116, 1.62, seam)
  }
  for (const z of [200.1, 207.98]) box(445.82, 8.9, z, 0.107, 5.65, 0.112, aluminum)
  box(445.82, 7.32, 204.14, 0.094, 0.119, 8.34, iron)
  box(445.83, 7.77, 208.05, 0.32, 0.76, 0.57, 0x9d8d82)
  box(450.6, 6.51, 198.81, 0.094, 2.11, 0.094, dark)
  box(450.6, 7.59, 198.81, 0.205, 0.12, 0.204, sill)
  for (let i = 0; i < 2; i++) {
    const z = 205.3 + i * 1.94
    box(452.49, 0.62, z, 1.16, 1, 1.81, 0x938570)
    box(452.49, 1.183, z, 1.22, 0.16, 1.89, iron)
    for (const s of [-1, 1]) box(452.49, 0.196, z + s * 0.62, 0.8, 0.21, 0.23, inside)
  }
  for (let i = 0; i < 4; i++) {
    const z = 201.3 + i * 0.58
    box(452.28, 1.1, z, 0.43, 1.77, 0.43, [iron, seam, 0x8d6055, dark][i], 'plain', cyl)
    box(452.28, 2.031, z, 0.24, 0.18, 0.24, aluminum, 'plain', cyl)
  }
  for (const z of [201.3, 201.88, 202.46, 203.04]) {
    box(452.28, 2.17, z, 0.089, 0.172, 0.084, dark)
    box(452.28, 2.27, z, 0.207, 0.046, 0.205, 0x977143, 'plain', cyl)
  }
  for (const z of [200.87, 203.5]) box(452.29, 0.9, z, 0.09, 1.56, 0.12, iron)
  for (const z of [205.27, 207.22]) {
    box(453.11, 0.72, z, 0.051, 0.63, 1.51, aluminum)
    for (const h of [0.54, 0.64, 0.74, 0.84]) box(453.15, h, z, 0.065, 0.048, 1.09, iron)
    box(452.58, 1.52, z, 0.14, 0.63, 0.14, iron)
    box(452.22, 1.84, z, 0.85, 0.112, 0.112, iron)
  }
  box(452.29, 1.33, 202.23, 0.74, 0.093, 2.81, dark)
  // The small light-coloured parking shelter has two translucent skylights.
  const sx = 407.71,
    sz = 228.45
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) {
      box(sx + 4.84 * s, 2.025, sz + t * 3.5, 0.17, 3.87, 0.17, aluminum)
      box(sx + 4.84 * s, 0.34, sz + t * 3.5, 0.45, 0.39, 0.45, stone)
    }
    box(sx + 4.84 * s, 3.88, sz, 0.16, 0.34, 7.14, sill)
    box(sx, 3.89, sz + 3.5 * s, 9.86, 0.32, 0.15, sill)
  }
  for (let i = 0; i < 8; i++) {
    box(sx + (i - 3.5) * 1.24, 4.084, sz, 1.243, 0.114, 7.2, 0xc8c5c0, 'sheet')
    box(sx + (i - 3.5) * 1.24, 4.162, sz, 0.047, 0.053, 7.2, silver)
  }
  for (const z of [226.58, 230.27]) {
    box(411, 4.207, z, 2.18, 0.12, 2.36, iron)
    box(411, 4.3, z, 2.04, 0.126, 2.22, 0xe3e9eb)
  }
  box(409.1, 0.74, 224.35, 8.8, 1.26, 0.31, stucco)
  box(409.1, 1.41, 224.35, 9.02, 0.126, 0.41, sill)
  for (const x of [405, 409.1, 413.41]) box(x, 0.88, 224.35, 0.46, 1.49, 0.47, sill)
  // A pair of curved GRC sample chairs placed against the hall.
  for (const x of [405.21, 406.44]) {
    for (let k = 0; k < 13; k++) {
      const a = k * 0.155
      box(
        x,
        0.46 + 0.68 * (1 - Math.cos(a)),
        232.56 + 0.69 * Math.sin(a) - 0.6,
        0.84,
        0.136,
        0.18,
        0xb1c2c5,
        'plain',
        undefined,
        -a,
      )
    }
    block(x, 232.19, 0.84, 1.36)
  }
}

// Jointed concrete in the loading court, a darker perimeter lane and a
// continuous turning apron. Concrete cuts follow the edge of the office.
export function operationsPaving(box: PlaceBox, cyl: T.BufferGeometry) {
  function pour(x: number, z: number, w: number, d: number, c: number, height = 0.136) {
    box(x, height - 0.03, z, w, 0.06, d, c, 'concrete')
  }
  pour(418.3, 194.48, 78, 8.04, 0x8b8b88)
  pour(429.52, 221.45, 54.72, 24, 0xc0bdb6)
  pour(456.53, 206.98, 9.33, 16.96, 0xb6b1a9, 0.132)
  // Smooth the outside edge where the lane widens into the approach.
  for (let i = 0; i < 12; i++)
    pour(
      457.55 + i * 0.6,
      194.48,
      0.604,
      8.04,
      new T.Color(0x8b8b88).lerp(new T.Color(0xc0b4a5), i / 12).getHex(),
      0.131,
    )
  for (const x of [403.85, 445.09]) {
    box(x, 0.294, 211.94, 0.236, 0.274, 2.87, stone)
    box(x, 0.444, 211.94, 0.23, 0.039, 2.89, aluminum)
  }
  for (let j = 0; j < 10; j++) {
    const x = 403.31 + j * 5.76
    box(x, 0.139, 221.51, 0.034, 0.005, 23.71, 0x958f85)
  }
  for (let j = 0; j < 4; j++) box(429.55, 0.139, 211.35 + j * 6.21, 54.66, 0.005, 0.038, 0x918e87)
  for (let j = 0; j < 16; j++) {
    const x = 386.9 + j * 4.36
    pour(x, 190.56, 4.348, 0.42, 0x98948a, 0.283)
    pour(x, 198.1, 4.348, 0.49, 0xc0bbae, 0.26)
  }
  for (const z of [196.62, 213.68]) {
    const left = z < 200 ? 394.1 : 423.3
    const right = z < 200 ? 441.8 : 438.7
    for (const x of [left, right]) {
      box(x, 0.152, z, 1.74, 0.019, 0.83, 0x525455)
      for (let j = -5; j <= 5; j++) box(x + j * 0.142, 0.172, z, 0.061, 0.026, 0.794, 0x888982)
    }
  }
  // Rounded kerb on the service side of the junction, leaving the lane open.
  for (let j = 0; j < 9; j++) {
    const a = ((j + 0.5) * Math.PI) / 18
    box(
      452.06 + 1.88 * Math.cos(a),
      0.224,
      210.06 + 1.88 * Math.sin(a),
      0.264,
      0.183,
      0.341,
      0xd2ccc0,
      'plain',
      undefined,
      0,
      -a,
    )
  }
  for (const z of [200.62, 204.33, 208.1]) pour(453.94, z, 0.27, 3.72, 0xc7c2b6, 0.31)
  for (const x of [448.13, 450.76]) pour(x, 211.958, 2.632, 0.268, 0xccc5b8, 0.314)
  pour(449.45, 210.67, 5.32, 2.24, 0xb9b1a2, 0.21)
  for (const x of [408, 425, 443]) {
    box(x, 0.144, 220.3, 1.18, 0.012, 1.18, 0x7f7c74, 'plain', cyl)
    box(x, 0.154, 220.3, 1, 0.012, 1, 0x96958f, 'plain', cyl)
  }
}
