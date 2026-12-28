import { craneStock, craneStockPlan } from './craneStock'
import * as T from 'three'
import type { PlaceBox } from './factories'

// The plant is on the back corner of Precast. +Z runs down its service road.
// Shared extents for the map and the open-sided workshops.
export const shelters = [
  [191.25, 204, 16.8, 9.4, 5.48],
  [208.02, 201.4, 7.25, 12.3, 5.32],
  [215.05, 199.8, 6.73, 9.82, 4.44],
]
const base = 0.23
type Block = (x: number, z: number, w: number, d: number) => void
type Mesh = (name: string, parent: T.Object3D, x?: number, y?: number, z?: number) => T.Mesh
const zinc = 0xbcbdb9,
  bone = 0xd9d7d1,
  iron = 0x4f5052,
  umber = 0x795948,
  coal = 0x323333
export function loadingCourt(scene: T.Scene, box: PlaceBox, block: Block, cyl: T.BufferGeometry) {
  // Dust and swept arcs at the two haul-road junctions. Preserve the original
  // surface at entrances to the rest of the site.
  const tex = document.createElement('canvas')
  tex.width = tex.height = 1536
  const g = tex.getContext('2d')!
  let seed = 77187
  const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  g.scale(16, 16)
  g.translate(-154, -128)
  g.fillStyle = '#bebbb6'
  g.fillRect(154, 128, 96, 96)
  function patch(x: number, z: number, w: number, d: number, tone: string, alpha: number, angle = 0) {
    g.save()
    g.translate(x, z)
    g.rotate(angle)
    g.scale(w, d)
    const radial = g.createRadialGradient(0, 0, 0, 0, 0, 1)
    radial.addColorStop(0, tone)
    radial.addColorStop(1, tone + '00')
    g.globalAlpha = alpha
    g.fillStyle = radial
    g.fillRect(-1, -1, 2, 2)
    g.restore()
  }
  for (let i = 0; i < 760; i++)
    patch(
      162 + rng() * 80,
      128 + rng() * 96,
      1 + rng() * 9,
      1 + rng() * 4,
      ['#80715f', '#dededb', '#7b776d', '#ceb28d'][i % 4],
      rng() * 0.43,
      rng() * 3,
    )
  const strokes = [
    'M164 134 C193 133 176 151 177 166 S175 196 179 224',
    'M168 134 L232 134',
    'M174 212 Q171 174 195 173 L215 172 Q227 172 228 193 L228 224',
    'M201 134 C207 145 205 163 200 172 Q197 175 183 175',
    'M228 222 L228 186 Q228 173 212 173 L172 173',
    'M228 214 Q229 192 225 188 Q218 187 204 192',
    'M174 173 L174 134',
    'M177 172 Q183 155 205 157',
  ]
  for (const [i, path] of strokes.entries()) {
    const p = new Path2D(path)
    g.lineCap = 'round'
    for (let j = 0; j < 10; j++) {
      g.lineWidth = 13 - j * 0.66
      g.globalAlpha = 0.085
      g.strokeStyle = i === 3 || i === 7 ? '#d9d9d8' : '#a6a4a0'
      g.stroke(p)
    }
    for (let k = -1; k <= 1; k += 2)
      for (let j = 0; j < 9; j++) {
        g.save()
        const shift = k * (1.27 + 0.35 * rng())
        g.translate(shift, shift * (i === 4 ? -1 : 1))
        g.strokeStyle = j % 3 ? '#555555' : '#e7e7de'
        g.lineWidth = 0.15 + 0.54 * rng()
        g.globalAlpha = 0.03 + 0.04 * rng()
        g.stroke(p)
        g.restore()
      }
  }
  g.globalAlpha = 1
  for (const [x, z] of [
    [190, 148],
    [184, 167],
    [213, 185],
    [176, 160],
    [202, 191],
    [208, 202],
    [198, 207],
    [193, 162],
    [220, 174],
    [188, 188],
  ]) {
    patch(x, z, 6, 4, '#665a4b', 0.6)
    for (let j = 0; j < 85; j++) {
      const a = rng() * 6.28,
        r = rng() * 4.5
      patch(
        x + r * Math.cos(a),
        z + r * Math.sin(a),
        0.08 + rng() * 0.77,
        0.07 + rng() * 0.4,
        j % 3 ? '#534e46' : '#ddd3c0',
        0.41,
        rng() * 3,
      )
    }
  }
  for (const [x, z, w, d] of shelters) patch(x + w / 2, z + d / 2, w, d, '#252224', 0.97)
  for (const [x, z] of [
    [197, 190],
    [212, 191],
    [185, 205],
    [190, 150],
    [209, 150],
    [195, 180],
  ])
    patch(x, z, 13, 5, '#474441', 0.71)
  for (const [x, z, w, d] of [
    [186, 194, 6, 5],
    [186.8, 206, 6, 13],
    [202, 217, 23, 5],
    [216, 181, 8, 4],
    [186, 180, 5, 3.5],
    [198, 180, 4.1, 4],
    [192, 161, 10, 7],
    [198, 165, 3.3, 4.5],
    [190, 186, 4, 3.2],
    [214, 189, 13, 4.3],
    [197, 190, 9, 4],
  ]) {
    patch(x, z, w, d, '#3f3b39', 0.74)
  }
  craneStockPlan(g, true)
  g.globalAlpha = 0.51
  g.lineWidth = 0.132
  g.strokeStyle = '#f6f6ed'
  g.stroke(new Path2D('M161 139 L173 141 L178 144 M171 148 L169.7 171'))
  const im = g.getImageData(0, 0, 1536, 1536)
  for (let j = 0; j < im.data.length; j += 4) {
    const x = ((j / 4) % 1536) / 16 + 154,
      z = Math.floor(j / 6144) / 16 + 128
    const edge = Math.max(0, Math.min(1, (x - 167) / 5, (235 - x) / 4, (z - 129) / 6, (224 - z) / 6))
    const noise = (rng() + rng() - 1) * 29
    for (let k = 0; k < 3; k++) im.data[j + k] += noise
    im.data[j + 3] = edge * 222
  }
  g.putImageData(im, 0, 0)
  const map = new T.CanvasTexture(tex)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const soil = new T.Mesh(
    new T.PlaneGeometry(96, 96),
    new T.MeshStandardMaterial({ map, roughness: 1, transparent: true, depthWrite: false }),
  )
  soil.position.set(202, 0.226, 176)
  soil.rotation.x = -Math.PI / 2
  soil.renderOrder = -2
  soil.receiveShadow = true
  scene.add(soil)
  // Lean-to roofs with stepped ridges, open fronts and block dividing walls.
  for (const [k, [left, front, w, d, h]] of shelters.entries()) {
    const x = left + w / 2,
      z = front + d / 2,
      bays = k === 0 ? 3 : 1
    const pitch = k === 0 ? 0.087 : -0.068
    const roof = (v: number) => h + pitch * (v - z)
    box(x, base, z, w, 0.14, d, 0x787470, 'concrete')
    box(x, h / 2, front + d, w, h, 0.31, 0xada89e, 'concrete')
    for (let j = 0; j <= bays; j++) {
      const u = left + (j * w) / bays
      box(u, 1.78, z - 0.5, 0.29, 3.55, d + 1.21, 0xb6afa4, 'concrete')
      for (const v of [front, front + d / 2, front + d - 0.2]) {
        box(u, roof(v) / 2, v, 0.172, roof(v), 0.21, iron)
        box(u, 3.49, v, 0.35, 0.2, 0.35, zinc)
      }
      box(u, h - 0.12, z, 0.161, 0.245, d + 0.84, iron, 'metal', undefined, -pitch)
    }
    for (let j = 0; j < 6; j++) {
      const v = front + (j * d) / 5
      box(x, roof(v) - 0.11, v, w + 0.45, 0.186, 0.137, 0x68584b)
    }
    box(x, h + 0.11, z, w + 0.61, 0.19, d + 0.96, k === 1 ? 0xbdbbb7 : 0xdddcd6, 'sheet', undefined, -pitch)
    for (let t = 0; t < w + 0.59; t += 0.245)
      box(
        left - 0.29 + t,
        h + 0.232,
        z,
        0.054,
        0.069,
        d + 0.92,
        k === 1 ? 0x93928d : 0xb8b6af,
        'metal',
        undefined,
        -pitch,
      )
    for (const mul of [-1, 1])
      box(x, roof(z + mul * (d + 0.91) * 0.5), z + mul * (d + 0.91) * 0.5, w + 0.61, 0.36, 0.094, 0xd6d1c9)
    for (let b = 0; b < bays; b++) {
      const mid = left + (w * (b + 0.5)) / bays
      box(mid, roof(front) - 0.44, front, 1.3, 0.14, 0.23, 0xeeeade)
      box(mid, 1.47, front + d - 0.32, w / bays - 0.49, 2.39, 0.13, 0x635751)
    }
  }
  // Rusted open steel moulds lined up in the three shed bays.
  function mould(x: number, z: number, w: number, d: number, h: number) {
    box(x, base + 0.08, z, w, 0.147, d, 0x433d36, 'metal')
    for (const s of [-1, 1]) {
      for (const y of [base + 0.13, base + h]) {
        box(x + s * w * 0.5, y, z, 0.131, 0.109, d + 0.2, 0x8d7360)
        box(x, y, z + s * d * 0.5, w + 0.23, 0.122, 0.155, 0x88725f)
      }
      box(x + s * w * 0.5, base + h * 0.5, z, 0.085, h, d, 0x655143, 'metal')
      box(x, base + h * 0.5, z + s * d * 0.5, w, h, 0.109, 0x5b4737, 'metal')
      for (let j = 0; j <= 4; j++)
        box(x + s * (w / 2 + 0.056), base + h * 0.5, z + (j / 4 - 0.5) * d, 0.081, h, 0.089, 0x877360)
    }
    for (let k = 1; k < 4; k++) box(x, base + h / 2, z + (k / 4 - 0.5) * d, w, h, 0.099, 0x8b7156)
  }
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 2; j++) {
      const x = 192.72 + i * 5.6 + j * 2.45
      mould(x, 200.26, 1.88, 5.3, 0.98 + (i % 2) * 0.23)
      mould(x, 206.8, 1.88, 5.86, 1.32)
    }
  for (const x of [209.93, 212.9]) mould(x, 202.66, 2.26, 6.64, 1.48)
  for (const x of [192.72, 195.17, 198.32, 200.77, 203.92, 206.37]) mould(x, 211.57, 1.88, 2.64, 1.02)
  // A service room, flat roof and condenser on the Hollowcore side.
  box(185.94, 2.16, 194.02, 6.86, 4.23, 6.16, 0xaba495, 'concrete')
  box(185.94, 4.31, 194.02, 7.2, 0.18, 6.47, 0xc8c3b4, 'concrete')
  for (const s of [-1, 1]) {
    box(185.94 + s * 3.46, 4.61, 194, 0.22, 0.57, 6.48, bone)
    box(185.94, 4.61, 194 + s * 3.12, 6.86, 0.57, 0.22, bone)
  }
  box(185.2, 1.52, 190.92, 2.58, 2.98, 0.116, 0x494846)
  for (let j = 0; j < 14; j++) box(185.2, 0.31 + j * 0.19, 190.84, 2.62, 0.032, 0.071, 0x807d77)
  box(187.4, 4.88, 195.26, 1.82, 0.98, 1.56, zinc)
  box(187.4, 5.4, 195.26, 1.11, 0.09, 1.11, iron, 'plain', cyl)
  for (let j = 0; j < 6; j++) box(187.4, 5.46, 194.81 + 0.18 * j, 1.06, 0.022, 0.025, zinc)
  // White ribbed precast sections laid in two stepped groups.
  function sections(x: number, z: number, n: number, w: number, count: number) {
    for (let k = 0; k < n; k++) {
      const u = x + k * 1.24
      for (let j = 0; j < count; j++) {
        const y = base + 0.77 * j
        for (let s of [-1, 1]) {
          box(u, y + 0.055, z + s * w * 0.34, 1.13, 0.1, 0.21, umber)
          box(u + s * 0.466, y + 0.402, z, 0.195, 0.609, w, 0xebece9, 'concrete')
        }
        box(u, y + 0.692, z, 1.18, 0.146, w, j === count - 1 ? 0xffffff : 0xebede8, 'concrete')
        for (let m = -1; m <= 1; m++) box(u, y + 0.793, z + m * w * 0.382, 1.196, 0.084, 0.144, 0xebebe9)
      }
    }
    block(x + 0.62 * (n - 1), z, n * 1.24, w)
  }
  sections(183.56, 201.06, 6, 6.14, 5)
  sections(183.56, 208.93, 6, 8.36, 6)
  sections(184.14, 216.91, 8, 6.12, 4)
  sections(195.1, 217.13, 8, 5.95, 5)
  // Timber-separated kerbs behind the loading truck, with varied row lengths.
  function kerbs(x: number, z: number, n: number, layers: number, len: number) {
    for (let k = 0; k < n; k++) {
      const u = x + 0.645 * k
      const high = layers - (k % 6 === 0 ? 1 : 0)
      for (let j = 0; j < high; j++) {
        const y = base + 0.419 * j,
          v = z + (rng() - 0.5) * 0.23
        if (k % 2 === 0)
          for (let side of [-1, 1]) box(u + 0.31, y + 0.045, v + side * len * 0.327, 1.21, 0.09, 0.17, 0x7c654e)
        box(
          u,
          y + 0.246,
          v,
          0.593,
          0.321,
          len,
          [0xbbbcb9, 0xadadab, 0xc1c2c1, 0x969895][Math.floor(rng() * 4)],
          'concrete',
        )
      }
    }
  }
  kerbs(206.1, 181.09, 2, 4, 4.8)
  craneStock(box, block)
  // A spare split drum form, stored on its side in a cradle.
  const drumX = 184.04,
    drumZ = 163.8
  for (let i = 0; i < 32; i++) {
    const angle = (i * Math.PI) / 16,
      dx = Math.sin(angle),
      dy = Math.cos(angle)
    box(drumX + 1.38 * dx, 1.8 + 1.38 * dy, drumZ, 0.283, 0.082, 3.44, 0x4d4945, 'metal', undefined, 0, 0, -angle)
    for (const j of [-1.7, 0, 1.7])
      box(
        drumX + 1.42 * dx,
        1.8 + 1.42 * dy,
        drumZ + j,
        0.308,
        0.15,
        0.11,
        0xa59e91,
        'metal',
        undefined,
        0,
        0,
        -angle,
      )
  }
  for (const j of [-1, 1]) {
    box(drumX, 0.327, drumZ + j, 3.48, 0.2, 0.38, umber)
    for (const d of [-1, 1]) box(drumX + 1.21 * d, 0.66, drumZ + j, 0.51, 0.48, 0.38, umber)
  }
  block(drumX, drumZ, 3.4, 3.55)
  // Loose shutter boards, bundled bars, pipe offcuts and stacks of block.
  for (const [x, z, n] of [
    [185.9, 185.9, 8],
    [187.8, 160.6, 6],
    [197.6, 160, 5],
  ]) {
    for (let i = 0; i < n; i++) {
      const y = 0.31 + 0.27 * i
      box(x, y, z, 1.9, 0.19, 4.87, i % 3 ? 0x96826b : 0x6a6b66, 'metal', undefined, 0.0, (rng() - 0.5) * 0.17)
      for (const s of [-1, 1]) box(x, y + 0.115, z + s * 1.64, 1.88, 0.092, 0.141, umber)
    }
    block(x, z, 2.12, 5.16)
  }
  for (const [x, z] of [
    [192, 161],
    [197.5, 165.74],
    [189.4, 186.4],
    [190.4, 155.66],
  ]) {
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 5 - j; i++)
        box(
          x + (i + 0.5 * j - 2) * 0.457,
          0.464 + j * 0.4,
          z,
          0.454,
          4.83,
          0.454,
          i % 2 ? 0x7c7974 : 0x93928c,
          'metal',
          cyl,
          Math.PI / 2,
        )
    block(x, z, 2.31, 4.83)
  }
  for (const [x, z] of [
    [192, 164.6],
    [195, 154.11],
    [200, 157.1],
    [187.5, 166.5],
    [208, 165.8],
    [191, 192.33],
  ]) {
    for (let i = 0; i < 23; i++) {
      const rot = rng() * 3
      box(
        x + (rng() - 0.5) * 3.4,
        0.32 + rng() * 0.19,
        z + (rng() - 0.5) * 2.84,
        0.34 + rng() * 0.52,
        0.25,
        0.48 + rng() * 0.94,
        i % 4 ? 0xaca8a2 : 0xd3cfc5,
        'concrete',
        undefined,
        0.3 * rng(),
        rot,
        0.38 * rng(),
      )
    }
  }
  // Stacked shutter frames and projecting angle rails next to the pipe bundles.
  for (let layer = 0; layer < 5; layer++) {
    const y = base + 0.095 + layer * 0.21
    for (const d of [-1, 1]) box(194.92 + d * 0.84, y, 161.86, 0.118, 0.207, 6.47, 0x735347)
    for (let j = 0; j <= 8; j++)
      box(194.92, y, 158.69 + j * 0.79, 1.71, 0.178, 0.093, layer === 4 ? 0x98816b : iron)
  }
  block(194.92, 161.86, 1.8, 6.47)
  for (let k = 0; k < 6; k++) {
    const x = 210.6 + (k % 3) * 1.44,
      z = 186.3 + Math.floor(k / 3) * 1.45
    box(x, 0.69, z, 1.11, 0.91, 1.09, 0x91979c, 'metal')
    for (let i = 0; i < 5; i++) box(x, 0.32 + 0.185 * i, z, 1.17, 0.043, 1.16, 0x59534d)
  }
  for (const x of [216.33, 218.15, 219.97]) {
    box(x, 1.3, 204.5, 1.64, 2.12, 3.74, 0x963b2c, 'metal')
    box(x, 2.55, 204.5, 1.73, 0.39, 3.79, zinc)
    for (let j = 0; j < 6; j++) box(x, 1.23 + j * 0.129, 202.61, 1.35, 0.065, 0.12, coal)
  }
}

// The trailer and the sling use the same load datum. The crane geometry
// follows the suspended load, so the hook stays on a vertical cable.
export function loadingRig(
  scene: T.Scene,
  moving: T.Group,
  fit: Mesh,
  block: Block,
  shade: (p: T.Object3D, x: number, y: number, z: number, w: number, d: number) => T.Mesh,
) {
  const v = new T.Vector3()
  const group = (parent: T.Object3D, x: number, y: number, z: number) => {
    const o = new T.Group()
    parent.add(o)
    o.position.set(x, y, z)
    return o
  }
  const truck = group(scene, 219.15, base, 188.5)
  truck.rotation.y = Math.PI / 2 + 0.2403
  for (const name of ['Tractor', 'GateFlatbed']) fit(name, truck)
  for (const s of [-1, 1]) {
    fit('Axle', truck, 0, 0.73, s * 1.02)
    fit('SteeringWheel', truck, s * 1.5, 0.73, 4.52).scale.x = s
    for (const z of [-10.1, -11.5, -12.9]) fit('LowbedWheel', truck, s * 1.5, 0.56, z).scale.x = s
  }
  for (const z of [-4.51, -6.78, -11.31, -13.58]) fit('KerbPack', truck, 0, 1.5065, z)
  for (let z = -14.8; z <= 5; z += 1.25) {
    v.set(0, 0, z).applyQuaternion(truck.quaternion).add(truck.position)
    block(v.x, v.z, 1.92, 3.96)
  }
  shade(truck, 0, 0.013, -4.5, 6.3, 24.5)
  const crane = fit('ServiceCarrier', scene, 197, base, 190)
  crane.rotation.y = -Math.PI / 2
  shade(scene, 196, base + 0.018, 190, 16, 6)
  block(196, 190, 12.55, 3.82)
  for (const x of [201.19, 192.66]) {
    block(x, 190, 1.52, 11.45)
    for (const s of [-1, 1]) shade(scene, x, 0.249, 190 + s * 4.88, 2.3, 2.54)
  }
  const pivot = group(moving, 197, 2.73, 190)
  fit('ServiceCab', pivot)
  const boom = fit('ServiceBoom', pivot, 0, 1, 0)
  const cable = new T.CylinderGeometry(0.5, 0.5, 1, 10)
  function wire(col: number) {
    const m = new T.Mesh(cable, new T.MeshStandardMaterial({ color: col, metalness: 0.25, roughness: 0.54 }))
    pivot.add(m)
    m.castShadow = true
    return m
  }
  const lines = [wire(0x242426), wire(0x242426)],
    sleeve = wire(0x424a50),
    rod = wire(0xd3d5d2)
  const load = group(moving, 209, base, 181.5)
  fit('KerbPack', load)
  fit('KerbSling', load)
  fit('HallHook', load, 0, 4.22, 0)
  const shadow = shade(moving, 209, 0.244, 181.5, 3.7, 4.2)
  block(209, 181.5, 2, 2.98)
  const vertical = new T.Vector3(0, 1, 0)
  function pose(p: Float32Array) {
    load.position.set(p[271], p[273], p[272])
    load.rotation.y = p[274]
    const dx = p[271] - 197,
      dz = p[272] - 190
    const reach = Math.hypot(dx, dz),
      height = Math.sqrt(20.25 ** 2 - reach ** 2)
    pivot.rotation.y = Math.atan2(dx, dz)
    boom.rotation.x = -Math.atan2(height, reach)
    const top = 3.73 + height,
      drop = top - (p[273] + 4.22)
    lines.forEach((line, i) => {
      line.position.set(i ? 0.144 : -0.144, 1 + height - drop / 2, reach)
      line.scale.set(0.053, drop, 0.053)
    })
    v.set(0, 0.74 + (6.36 * height) / 20.25, (6.36 * reach) / 20.25 - 2.31)
    const len = v.length()
    v.normalize()
    sleeve.quaternion.setFromUnitVectors(vertical, v)
    rod.quaternion.copy(sleeve.quaternion)
    sleeve.position.set(0, 0.26, 2.31).addScaledVector(v, 1.63)
    sleeve.scale.set(0.52, 3.26, 0.52)
    rod.position.set(0, 0.26, 2.31).addScaledVector(v, (len + 3.12) / 2)
    rod.scale.set(0.334, len - 3.12, 0.334)
    shadow.position.set(load.position.x, 0.246, load.position.z)
    shadow.visible = p[273] < 1.4
  }
  return { pose, load, boom }
}
export function drawLoading(g: CanvasRenderingContext2D) {
  for (const [x, z, w, d] of shelters) {
    g.fillStyle = '#97938c'
    g.fillRect(x, z, w, d)
  }
  for (const [x, z, w, d] of [
    [183, 198, 7, 15],
    [184, 214, 34, 6],
    [211, 178, 10, 6],
    [184, 177, 6, 5],
    [182, 191, 7, 6],
  ]) {
    g.fillStyle = '#afafab'
    g.fillRect(x, z, w, d)
  }
  craneStockPlan(g)
  g.save()
  g.translate(219.15, 188.5)
  g.rotate(-0.2403)
  g.fillStyle = '#717a81'
  g.fillRect(-15, -1.95, 16, 3.9)
  g.fillStyle = '#f3f4ef'
  g.fillRect(1, -2, 5, 4)
  g.restore()
  g.fillStyle = '#2d6288'
  g.fillRect(190, 188, 12, 4)
  g.strokeStyle = '#dfa032'
  g.lineWidth = 1.6
  g.beginPath()
  g.moveTo(197, 190)
  g.lineTo(209, 181.5)
  g.stroke()
}
