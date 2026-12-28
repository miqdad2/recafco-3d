import { shopCrew } from './crew'
import * as T from 'three'
import type { PlaceBox } from './factories'
type Fit = (key: string, parent: T.Object3D, x?: number, y?: number, z?: number) => T.Mesh
type Rect = (x: number, z: number, w: number, d: number) => void

export function cranePlate(bridge: T.Group, number: number) {
  // The power cable hangs in loose loops across the front of each girder.
  const wire = new T.MeshStandardMaterial({ color: 0x332e27, roughness: 0.61 })
  let start = -11.93
  for (const span of [0.67, 0.79, 0.89, 1.04, 1.27, 1.51, 1.92, 2.75]) {
    const spanDepth = 1.28 - 0.117 * span
    const cable = new T.QuadraticBezierCurve3(
      new T.Vector3(start, 1.21, 1.06),
      new T.Vector3(start + span / 2, 1.21 - 2 * spanDepth, 1.28),
      new T.Vector3(start + span, 1.21, 1.06),
    )
    bridge.add(new T.Mesh(new T.TubeGeometry(cable, 14, 0.021, 5, false), wire))
    start += span
  }
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 176
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#f6f2e5'
  ctx.fillRect(0, 16, 121, 140)
  ctx.fillRect(160, 0, 352, 176)
  ctx.fillStyle = '#1c2529'
  ctx.font = 'bold 134px sans-serif'
  ctx.fillText(String(number), 22, 137)
  ctx.textAlign = 'center'
  ctx.font = 'bold 39px sans-serif'
  ctx.fillText('RECAFCO', 336, 51)
  ctx.fillStyle = '#9f3b27'
  ctx.fillRect(180, 62, 312, 4)
  ctx.fillStyle = '#343731'
  ctx.font = 'bold 32px sans-serif'
  ctx.fillText('PRECAST', 336, 108)
  ctx.fillText('16 T   S.W.L.', 336, 151)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const mat = new T.MeshBasicMaterial({ map, alphaTest: 0.5 })
  for (const s of [-1, 1]) {
    const sign = new T.Mesh(new T.PlaneGeometry(2.32, 0.798), mat)
    sign.position.set(0.89, 0.697, s * 0.991)
    if (s < 0) sign.rotation.y = Math.PI
    bridge.add(sign)
  }
}

export function castingHall(scene: T.Scene, motion: T.Group, box: PlaceBox, fit: Fit, block: Rect, shade: Rect) {
  const bay = new T.Group()
  bay.name = 'Precast • west casting hall'
  motion.add(bay)
  const rust = 0x845037,
    iron = 0x464441,
    zinc = 0xaaa295,
    brown = 0x6b503a,
    sand = 0xc3ad83
  const ticks: ((p: Float32Array, t: number) => void)[] = []
  function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
    const g = new T.Group()
    parent.add(g)
    g.position.set(x, y, z)
    return g
  }
  function line(x: number, y: number, z: number, u: number, v: number, w: number, d: number, color: number) {
    const vec = new T.Vector3(u - x, v - y, w - z)
    const e = new T.Euler().setFromQuaternion(
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), vec.clone().normalize()),
    )
    box((x + u) / 2, (y + v) / 2, (w + z) / 2, d, vec.length(), d, color, 'plain', undefined, e.x, e.y, e.z)
  }
  // Visible undersides of the sloping sheets, longitudinal purlins, portal flanges
  // and translucent roof strips underneath the existing external roof.
  const angle = Math.atan2(2.28, 13)
  for (const s of [-1, 1]) {
    const x = 248 + s * 6.5,
      edge = 248 + s * 12.58
    box(x, 15.36, 189.3, 13.16, 0.082, 91.2, 0x605d54, 'sheet', undefined, 0, 0, -s * angle)
    for (let k = 0; k <= 8; k++) {
      const u = k * 1.55
      box(
        248 + s * u,
        15.988 + 0.2 - (u * 2.28) / 13,
        189.3,
        0.103,
        0.215,
        91.2,
        0x75644b,
        'plain',
        undefined,
        0,
        0,
        -s * angle,
      )
    }
    for (let k = 0; k < 9; k++) {
      const z = 149 + 10 * k
      box(x, 15.262, z, 12.63, 0.085, 1.29, 0xffebb1, 'lamp', undefined, 0, 0, -s * angle)
      for (let i = 0; i < 31; i++)
        box(
          248 + s * (0.47 + 0.4 * i),
          16.271 - ((0.47 + 0.4 * i) * 2.28) / 13,
          z,
          0.026,
          0.055,
          1.29,
          0xe6cb86,
          'lamp',
        )
      for (const n of [-1, 1])
        box(x, 15.206, z + n * 0.66, 12.88, 0.075, 0.067, iron, 'plain', undefined, 0, 0, -s * angle)
      const lampX = 248 + s * 5.95
      line(lampX, 14.93, z - 2.2, lampX, 13.54, z - 2.2, 0.037, iron)
      fit('HallLamp', scene, lampX, 13.54, z - 2.2)
      box(lampX, 12.983, z - 2.2, 0.46, 0.018, 0.46, 0xffefa9, 'lamp')
      if (k % 3 === 0)
        for (const q of [-1, 1]) line(248, 15.99, z + q * 4.72, edge, 13.77, z - q * 4.72, 0.038, zinc)
    }
    for (let z = 144; z < 235; z += 10) {
      for (const dy of [0, -0.52])
        box(x, 15.077 + dy, z, 13.2, 0.092, 0.48, sand, 'plain', undefined, 0, 0, -s * angle)
      box(x, 14.82, z, 13.19, 0.5, 0.104, 0xa48b66, 'plain', undefined, 0, 0, -s * angle)
      line(edge, 12.94, z, 248 + s * 9.43, 14.05, z, 0.295, 0x927c5d)
      box(edge, 6.96, z, 0.29, 13.91, 0.29, zinc)
      for (const dir of [-1, 1]) box(edge + dir * 0.175, 6.96, z, 0.068, 13.94, 0.57, 0xc3bca9)
      box(edge, 1.21, z, 0.51, 2.08, 0.6, 0xae6948)
      box(edge, 9.154, z, 1.04, 0.37, 0.72, iron)
      block(edge, z, 0.53, 0.68)
    }
    // Continuous rails meet the existing outdoor runway at the threshold.
    const track = 248 + s * 12.59
    box(track, 9.83, 189.5, 0.205, 0.825, 91, 0x6a5b45)
    for (const y of [9.42, 10.19]) box(track, y, 189.5, 0.55, 0.109, 91, sand)
    box(track, 10.284, 189.5, 0.136, 0.085, 91, iron)
    for (let k = 0; k < 47; k++) box(track, 9.85, 144 + k * 1.966, 0.47, 0.73, 0.05, brown)
    for (const y of [8.85, 9.07]) box(track - s * 0.33, y, 189.5, 0.041, 0.055, 91, 0x8a472b)
  }
  // Blockwork, corrugated lining, pipework and amber clerestory windows.
  box(235.43, 7.42, 189, 0.09, 9.25, 90, 0x857e6c, 'metal')
  for (let j = 0; j < 395; j++) box(235.51, 7.74, 144 + j * 0.229, 0.088, 8.19, 0.081, 0x9c9688)
  box(235.53, 1.93, 189.3, 0.144, 3.55, 90.4, 0xaca693, 'concrete')
  for (let j = 0; j < 9; j++) {
    const z = 149 + 10 * j
    box(235.44, 12.88, z, 0.085, 1.76, 9.57, 0xffda84, 'lamp')
    for (let i = -20; i <= 20; i++) box(235.5, 12.88, z + i * 0.226, 0.045, 1.82, 0.025, 0xf3b44e, 'lamp')
    for (const y of [11.96, 13.79, 3.74, 6.6]) box(235.62, y, z, 0.14, 0.171, 10, iron)
    if (j % 2 === 0) line(235.68, 4, z - 4.6, 235.68, 11.86, z + 4.6, 0.092, zinc)
    for (let n = 0; n < 10; n++) box(235.61, 0.33 + n * 0.35, z, 0.014, 0.026, 10, 0x666256)
    for (let n = 0; n < 13; n++)
      for (let k = 0; k < 5; k++) box(235.613, 0.676 + k * 0.7, z - 4.7 + n * 0.76, 0.017, 0.342, 0.026, 0x777367)
    for (const y of [1.1, 1.32, 2.97, 5.87]) {
      box(235.86, y, z, 0.09, 0.105, 10, y === 5.87 ? 0x456174 : iron)
      for (const q of [-3, 0, 3]) box(235.84, y, z + q, 0.22, 0.167, 0.121, zinc)
    }
    if (j % 2) {
      box(235.94, 1.72, z, 0.14, 3.12, 1.47, 0x9b3823)
      box(236.12, 1.83, z, 0.35, 1.29, 1.01, 0xb5ad98)
      for (let k = 0; k < 3; k++)
        box(236.33, 2.17, z + 0.244 * k - 0.24, 0.132, 0.13, 0.137, [0x2e6749, 0xff9934, 0x9e3114][k])
      for (let n = 0; n < 2; n++)
        for (let k = 0; k < 16; k++) {
          const t = (k * Math.PI) / 8,
            h = ((k + 1) * Math.PI) / 8
          line(
            236.18,
            1.62 + 0.69 * Math.cos(t),
            z + 1.4 + Math.sin(t) * (0.4 + n * 0.065),
            236.18,
            1.62 + 0.69 * Math.cos(h),
            z + 1.4 + Math.sin(h) * (0.4 + n * 0.065),
            0.062,
            n ? iron : rust,
          )
        }
    }
  }
  // Worn floor channels with steel edges separating the work from the walkway.
  for (const x of [237, 242.86, 245.44, 251.41, 258.81]) {
    box(x, 0.174, 191, 0.34, 0.021, 85, 0x332f29)
    for (const s of [-1, 1]) box(x + s * 0.19, 0.197, 191, 0.058, 0.067, 85, 0x80796b)
    for (let j = 0; j < 17; j++) box(x, 0.192, 151 + 5 * j, 0.32, 0.022, 0.051, 0x514a43)
  }
  box(244.15, 0.172, 190, 2.11, 0.016, 88.8, 0x918576, 'concrete')
  for (let i = 0; i < 21; i++) box(244.15, 0.183, 149 + 4 * i, 2.12, 0.009, 0.023, 0x776e5c)
  // Forms, exposed reinforcement and finished strips in different stages.
  function form(x: number, z: number, mode: number) {
    fit('HallForm', scene, x, 0.16, z)
    shade(x, z, 4.97, 10.22)
    block(x, z, 4.68, 9.91)
    if (mode === 1 || mode === 3)
      for (const dx of [-0.76, 0.76])
        for (const dz of [-2.37, 2.37]) fit('HallCage', scene, x + dx, mode === 1 ? 0.65 : 1.46, z + dz)
    if (mode >= 2) {
      box(x, 0.89, z, 3.19, 0.87, 9.35, mode === 3 ? 0x999185 : 0xd2c9b8, 'concrete')
      for (const s of [-1, 1])
        for (let i = 0; i < 30; i++) box(x + 1.35 * s, 1.532, z - 4.47 + i * 0.303, 0.039, 0.58, 0.043, iron)
    }
  }
  ;[225, 213.65, 202.32, 190.81, 179.18, 167.4].forEach((z, j) => form(248.78, z, [1, 3, 0, 2, 1, 0][j]))
  ;[201.68, 189, 177.72].forEach((z, j) => form(255.61, z, j))
  for (const z of [224.8, 212.2, 198.8, 185.8, 172.35, 158.3]) {
    const x = 239.75
    for (const s of [-1, 1]) {
      box(x + 1.48 * s, 0.69, z, 0.12, 0.156, 10.04, iron)
      for (let i = -2; i < 3; i++) {
        box(x + 1.48 * s, 0.409, z + i * 2.38, 0.106, 0.57, 0.114, rust)
        box(x + 1.48 * s, 0.216, z + i * 2.38, 0.57, 0.105, 0.23, iron)
        box(x, 0.642, z + i * 2.38, 3.15, 0.087, 0.12, brown)
      }
    }
    for (let i = 0; i < 14; i++) box(x - 1.53 + i * 0.234, 0.789, z, 0.034, 0.034, 9.89, iron)
    for (let i = 0; i < 42; i++) box(x, 0.813, z - 4.855 + i * 0.234, 3.23, 0.032, 0.032, i % 3 === 0 ? rust : iron)
    for (const s of [-1, 1]) fit('HallCage', scene, x + 1.01, 0.864, z + s * 2.38)
    block(x, z, 3.29, 10.1)
    shade(x, z, 3.49, 10.6)
    const rack = z === 212.2 ? 236.59 : 237.28
    for (let i = 0; i < 21; i++)
      box(
        rack - 0.248 + (i % 7) * 0.091,
        0.24 + 0.086 * Math.floor(i / 7),
        z + 0.24 * Math.cos(i),
        0.076,
        0.072,
        8.65 + 0.37 * Math.sin(i),
        i % 3 ? iron : rust,
      )
    for (const v of [-2.97, 2.95]) box(rack, 0.35, z + v, 0.65, 0.31, 0.082, 0x393739)
    block(rack, z, 0.71, 9.36)
  }
  // Spare stop plates, channels and timber under the right-hand runway.
  for (const z of [221.6, 209.65, 178.1, 192, 164]) {
    const x = z > 206 ? 258.45 : 259.02
    for (let j = 0; j < 8; j++) {
      const y = 0.32 + j * 0.21
      for (const s of [-1, 1]) box(x + s * 0.48, y, z, 0.093, 0.19, 7.28, j % 2 ? rust : iron)
      for (let i = -4; i <= 4; i++) box(x, y, z + i * 0.86, 1.01, 0.143, 0.094, brown)
    }
    shade(x, z, 1.46, 7.41)
    block(x, z, 1.19, 7.41)
  }
  for (const z of [219.6, 210.25, 232.6]) {
    for (let j = 0; j < 5; j++) {
      const x = 252.44 + j * 0.84
      box(x, 0.83, z, 0.748, 1.36, 1.61, 0xbdb5a6, 'concrete')
      for (const q of [-0.21, 0, 0.21]) box(x + q, 1.58, z, 0.038, 0.36, 0.043, rust)
    }
    block(254.12, z, 4.22, 1.64)
    shade(254.12, z, 4.6, 1.89)
  }
  // Continuous crane rails carry the first two bridges. The third bridge
  // crosses the entrance on its way out to the stock yard.
  for (let i = 0; i < 2; i++) {
    const bridge = group(bay, 248, 10.33, 0)
    bridge.name = 'Hall bridge ' + (i + 1)
    const beams = fit('PCBridge0', bridge)
    beams.scale.x = 25.17 / 25.88
    cranePlate(bridge, i + 1)
    const trolley = group(bridge)
    fit('PCWinch', trolley, 0, 1.46, 0)
    const item = fit(i ? 'HallHook' : 'PCPick', trolley)
    const ropes = [-1, 1].flatMap((s) =>
      [-1, 1].map((v) => {
        const rope = new T.Mesh(
          new T.CylinderGeometry(0.026, 0.026, 1, 6),
          new T.MeshStandardMaterial({ color: 0x252629 }),
        )
        rope.position.set(s * (i ? 0.244 : 0.57), 0, v * (i ? 0.09 : 0.23))
        trolley.add(rope)
        return rope
      }),
    )
    ticks.push((p) => {
      const j = 174 + i * 3
      bridge.position.z = p[j]
      trolley.position.x = p[j + 1] - 248
      item.position.y = p[j + 2] - 10.33
      for (const rope of ropes) {
        rope.scale.y = 1.38 - item.position.y - (i ? 0.16 : 2.46)
        rope.position.y = 1.38 - rope.scale.y * 0.5
      }
    })
  }
  for (const [x, z] of [
    [248.4, 151],
    [253.8, 164],
  ]) {
    for (const s of [-1, 1]) box(x, 0.23, z + s * 2.31, 3.25, 0.14, 0.38, 0x876443)
    block(x, z, 3.2, 6.5)
  }
  // A shallow maintenance office and stacked forms visible in the next bay.
  box(266, 2.09, 202, 7.55, 3.88, 7.45, 0xe2d9c4, 'concrete')
  for (const side of [-1, 1]) {
    box(262.2, 2.47, 202 + side * 1.57, 0.08, 1.66, 2.72, 0x37434a)
    for (const i of [-1, 0, 1]) box(262.13, 2.47, 202 + side * 1.57 + i * 1.32, 0.085, 1.7, 0.065, 0xe5e0ce)
  }
  box(266, 4.08, 202, 7.93, 0.21, 7.78, zinc)
  block(266, 202, 7.72, 7.6)
  // Bundles beside the drainage channels with a little clearance at each crossing.
  for (const [x, z, len] of [
    [242.68, 220.9, 5.8],
    [245.56, 218, 6.83],
    [242.64, 202, 5.9],
    [245.58, 187.6, 8.22],
    [242.65, 230, 4.1],
  ]) {
    for (let i = 0; i < 17; i++) {
      const dz = 0.22 * Math.cos(i * 32.1)
      box(
        x + ((i % 6) - 2.5) * 0.068,
        0.22 + 0.066 * Math.floor(i / 6),
        z + dz,
        0.055,
        0.057,
        len + dz,
        i % 4 === 0 ? rust : iron,
        'plain',
        undefined,
        0,
        0.008 * Math.sin(i),
      )
    }
    for (const s of [-1, 1]) box(x, 0.278, z + len * s * 0.33, 0.445, 0.208, 0.064, 0x5c5550)
    shade(x, z, 0.74, len)
  }
  // Stock of spare shutters beside a tall ribbed mould, with lifting eyes.
  for (const [x, z, n] of [
    [247.55, 227, 3],
    [247.3, 192.32, 2],
    [254.16, 201, 4],
    [257.48, 214, 3],
  ]) {
    const bottom = x < 250 ? 1.51 : x < 256 ? 1.55 : 0.18
    if (bottom > 0.2)
      for (const side of [-1, 1]) box(x + (n - 1) * 0.205, bottom - 0.066, z + side * 1.68, 3.85, 0.132, 0.22, iron)
    else block(x + (n - 1) * 0.205, z, n * 0.41, 4.83)
    for (let i = 0; i < n; i++) {
      const u = x + i * 0.41,
        h = 1.05 - i * 0.15,
        c = [0x564436, 0x7a5437, 0x3d4550, 0x443932][i]
      box(u, bottom + h * 0.5, z, 0.145, h, 4.7, c, 'metal')
      for (const y of [bottom + 0.06, bottom + h - 0.06]) box(u, y, z, 0.34, 0.095, 4.81, zinc)
      for (let k = 0; k < 8; k++) box(u, bottom + h * 0.5, z + 2.29 - k * 0.657, 0.315, h, 0.076, c)
      for (const s of [-1, 1]) {
        for (const q of [-1, 1]) box(u, bottom + h + 0.087, z + s * 1.58 + q * 0.087, 0.049, 0.21, 0.05, brown)
        box(u, bottom + h + 0.19, z + s * 1.58, 0.05, 0.055, 0.22, brown)
      }
    }
  }
  // Low side wall extinguisher stations, hose coils and short timber offcuts.
  for (const z of [151, 191, 205, 219, 230]) {
    const x = 236.55
    for (let i = 0; i < 4; i++) {
      const ring = new T.Mesh(
        new T.TorusGeometry(0.61 - 0.047 * i, 0.035, 5, 32),
        new T.MeshStandardMaterial({ color: i === 0 ? iron : 0x8a3824 }),
      )
      ring.rotation.x = Math.PI / 2
      ring.position.set(x + 0.039 * i, 0.22 + 0.052 * i, z)
      scene.add(ring)
    }
    box(x - 0.45, 1.13, z - 0.85, 0.38, 1.7, 0.52, 0x9d3924, 'metal')
    box(x - 0.229, 1.52, z - 0.85, 0.067, 0.41, 0.31, 0xf5ece0)
    for (let i = 0; i < 7; i++)
      box(
        x + 0.38,
        0.196 + 0.072 * i,
        z + 1.07,
        0.093,
        0.071,
        1.51 + 0.14 * Math.cos(i),
        i % 2 ? 0x966b43 : 0xb99565,
        'plain',
        undefined,
        0,
        0.36 * Math.sin(i),
      )
  }
  // A small tool trolley at the end of the bay.
  for (const z of [218.01, 205.31, 171.26]) {
    const x = 241.18
    for (const s of [-1, 1])
      for (const q of [-1, 1]) box(x + s * 0.52, 0.284, z + q * 0.286, 0.14, 0.243, 0.16, iron)
    box(x, 0.768, z, 1.33, 0.79, 0.81, 0x36495a, 'metal')
    for (let i = 0; i < 4; i++) box(x + 0.68, 0.54 + i * 0.15, z, 0.093, 0.051, 0.52, zinc)
    box(x, 1.19, z, 1.41, 0.063, 0.85, iron)
    box(x, 1.26, z, 0.34, 0.07, 0.51, 0xd1bd94)
    block(x, z, 1.44, 0.88)
    shade(x, z, 1.56, 1.26)
  }
  ticks.push(shopCrew(bay, fit, block, shade))
  return (p: Float32Array, t: number) => {
    for (const tick of ticks) tick(p, t)
  }
}
