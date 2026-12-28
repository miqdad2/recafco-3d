import type { teams } from './teams'
import { castingHall, cranePlate } from './hall'
import * as T from 'three'
import type { PlaceBox } from './factories'

type Fit = (name: string, parent: T.Object3D, x?: number, y?: number, z?: number) => T.Mesh
type Block = (x: number, z: number, w: number, d: number) => void
export const baysPC = [235, 261, 284, 313, 345]
export function castingYard(
  scene: T.Scene,
  motion: T.Group,
  box: PlaceBox,
  fit: Fit,
  block: Block,
  shade: Block,
  staff: ReturnType<typeof teams>,
) {
  const plan: number[][] = []
  const steel = 0xa69f91,
    ivory = 0xede7db,
    rust = 0x814a31,
    coal = 0x444447,
    rail = 0x736a5c
  const dynamic = new T.Group()
  dynamic.name = 'Precast • outdoor lines'
  motion.add(dynamic)
  const animations: ((p: Float32Array, t: number) => void)[] = []
  function put(parent: T.Object3D, x: number, y: number, z: number) {
    const g = new T.Group()
    g.position.set(x, y, z)
    parent.add(g)
    return g
  }
  // Worn outdoor apron. Reuse the concrete material at a smaller tile size.
  box(289, 0.094, 266, 110, 0.09, 61, 0xbdb4a5, 'castFloor')
  // Deep rolled sections and continuous runway beams. The high roof line
  // continues over the first bay but stops at the other three open beds.
  for (const [i, x] of baysPC.entries()) {
    const end = 295,
      start = 235,
      mid = (end + start) / 2
    for (let j = 0; j <= 6; j++) {
      const z = start + 9.82 * j
      const h = i < 2 && j <= 4 ? 14.4 : 9.41
      box(x, h / 2, z, 0.43, h, 0.28, steel)
      for (const s of [-1, 1]) {
        box(x + s * 0.24, h / 2, z, 0.093, h, 0.68, 0xccc7bb)
        box(x + s * 0.41, 8.93, z, 0.33, 0.95, 0.42, steel)
        box(x + s * 0.38, 9.385, z, 0.51, 0.1, 0.75, ivory)
      }
      box(x, 0.48, z, 0.88, 0.96, 0.96, 0xbeb4a2, 'concrete')
      box(x, 1, z, 0.78, 0.095, 0.83, rail)
      box(x, 3, z + 0.351, 0.38, 0.41, 0.029, j % 2 ? 0xdfa926 : 0x43618a)
      shade(x, z, 1.4, 1.52)
      block(x, z, 0.94, 0.92)
    }
    for (const s of [-1, 1]) {
      if ((s < 0 && !i) || (s > 0 && i === 4)) continue
      const X = x + s * 0.41
      box(X, 9.84, mid, 0.19, 0.8, end - start, steel)
      for (const y of [9.46, 10.2]) box(X, y, mid, 0.46, 0.093, 60, 0xc9bda9)
      box(X, 10.28, mid, 0.121, 0.09, 60, coal)
      for (let j = 0; j < 29; j++) box(X, 9.82, 236 + j * 2.04, 0.3, 0.76, 0.046, 0x8f8675)
      box(X, 10.51, 294.63, 0.45, 0.48, 0.22, rust)
    }
    if (i < 2) {
      box(x, 14.1, 254.6, 0.39, 0.57, 39.5, steel)
      box(x, 12.91, 254.6, 0.18, 1.9, 39.5, 0xc5bbab, 'metal')
      for (let j = 0; j <= 4; j++) {
        const z = 235 + 9.82 * j
        box(x + (i ? -6.5 : 6.5), 15.56, z, 13.3, 0.48, 0.32, steel, 'plain', undefined, 0, 0, (i ? -1 : 1) * 0.17)
      }
    }
  }
  // The lifting points always lie on timber dunnage. Each pair of bridges
  // has disjoint travel limits, including room for projecting loads.
  const bridges = [
    [235, 261, 254, 248, 215, 261],
    [235, 261, 248, 256, 285, 290],
    [261, 284, 267, 278, 240, 251],
    [284, 313, 298, 307, 258, 245],
    [313, 345, 320, 338, 245, 267],
  ]
  bridges.forEach(([a, b, x1, x2, z1, z2], i) => {
    const center = (a + b) / 2,
      bridge = put(dynamic, center, 10.33, z1)
    bridge.name = 'Casting bridge ' + (i + 3)
    const shell = fit('PCBridge' + Math.min(i, 2), bridge)
    shell.scale.x = (b - a - 0.83) / 25.88
    if (i < 2) cranePlate(bridge, i + 3)
    else {
      const plate = document.createElement('canvas')
      plate.width = 384
      plate.height = 144
      const c = plate.getContext('2d')!
      c.fillStyle = '#eeeade'
      c.fillRect(0, 0, 384, 144)
      c.fillStyle = '#28302f'
      c.fillRect(0, 0, 138, 144)
      c.fillStyle = '#fffcf3'
      c.font = 'bold 94px sans-serif'
      c.fillText('0' + (i + 3), 14, 106)
      c.fillStyle = '#252926'
      c.font = 'bold 44px sans-serif'
      c.fillText('RECAFCO', 155, 64)
      c.fillStyle = '#ac3930'
      c.fillRect(152, 76, 216, 5)
      c.font = 'bold 27px sans-serif'
      c.fillText('PRECAST', 195, 119)
      const map = new T.CanvasTexture(plate)
      map.colorSpace = T.SRGBColorSpace
      const tag = new T.Mesh(new T.PlaneGeometry(2.39, 0.9), new T.MeshStandardMaterial({ map }))
      tag.position.set(1.8, 0.69, 0.97)
      bridge.add(tag)
    }
    const winch = put(bridge, 0, 0, 0)
    fit('PCWinch', winch, 0, 1.46, 0)
    const load = fit('PCPick', winch)
    const ropes = [-1, 1].flatMap((s) =>
      [-1, 1].map((v) => {
        const rope = new T.Mesh(
          new T.CylinderGeometry(0.023, 0.023, 1, 6),
          new T.MeshStandardMaterial({ color: 0x342f2c }),
        )
        rope.position.set(s * 0.57, 0, v * 0.23)
        winch.add(rope)
        return rope
      }),
    )
    for (const [x, z] of [
      [x1, z1],
      [x2, z2],
    ]) {
      for (const s of [-1, 1]) box(x, 0.2, z + s * 2.25, 3.24, 0.16, 0.35, 0x956e4c)
      block(x, z, 3, 6.5)
    }
    animations.push((p) => {
      const k = 118 + i * 4
      bridge.position.z = z1 + (z2 - z1) * p[k]
      winch.position.x = x1 + (x2 - x1) * p[k + 2] - center
      load.position.y = p[k + 1] - 10.33
      load.rotation.y = p[k + 3]
      for (const rope of ropes) {
        rope.scale.y = 1.38 - load.position.y - 2.46
        rope.position.y = 1.38 - rope.scale.y * 0.5
      }
    })
  })
  // Use separate poured, stripped and reinforced beds in staggered rows.
  let machines = 0
  function bed(x: number, z: number, style: number) {
    fit('PCBed', scene, x, 0.14, z)
    plan.push([x, z, 4.93, 9.23])
    block(x, z, 4.93, 9.23)
    shade(x, z, 5.1, 9.6)
    if (style === 1) fit('PCMesh', scene, x, 0.14, z)
    if (style === 2) {
      box(x, 0.993, z, 4.03, 0.53, 8.68, 0x99948a, 'concrete')
      const head = fit('PCScreed', dynamic, x, 1.27, z)
      const j = machines++
      animations.push((p, t) => {
        head.position.z = z - 3.96 + 7.92 * p[138 + (j % 4)]
        head.position.y = 1.274 + 0.012 * Math.sin(t * 38)
      })
    }
    if (style === 3) {
      for (let i = -1; i <= 1; i++) {
        const X = x + 1.25 * i
        box(X, 1.31, z, 0.96, 1.2, 8.45, 0xd7d2c9, 'concrete')
        for (let k = 0; k < 7; k++) box(X - 0.36 + 0.117 * k, 1.59, z + 4.36, 0.034, 0.47, 0.048, rust)
      }
    }
  }
  for (const args of [
    [240, 241, 1],
    [240, 253, 2],
    [240, 283, 0],
    [248, 242, 0],
    [248, 272, 3],
    [256, 242, 1],
    [256, 253, 0],
    [256, 265, 2],
    [256, 277, 0],
    [267, 263, 2],
    [267, 275, 1],
    [267, 287, 3],
    [278, 262, 0],
    [278, 274, 3],
    [278, 286, 1],
    [298, 244, 3],
    [298, 271, 2],
    [298, 284, 1],
    [307, 265, 0],
    [307, 281, 1],
    [320, 261, 0],
    [320, 273, 1],
    [330, 249, 0],
    [330, 264, 1],
    [338, 248, 3],
    [338, 282, 1],
  ] as const)
    bed(args[0], args[1], args[2])
  // Finished wall frames, parapets and exposed starter bars.
  function stack(x: number, z: number, n: number, kind: number, w = 6.2, d = 4.7) {
    const h = kind === 1 ? 0.86 : 0.46
    for (let j = 0; j < n; j++) {
      const y = 0.14 + 0.16 + j * (h + 0.16),
        X = x + 0.055 * Math.sin(j * 7 + x)
      const tint = [0xe5dfd5, 0xc9c4b9, 0xe0dcd2, 0xdad4c6, 0xebe5da][(j + Math.floor(x)) % 5]
      for (const s of [-1, 1]) {
        box(x + s * w * 0.34, y - 0.08, z, 0.22, 0.16, d * 0.95, 0x876340)
        if (kind === 1) {
          box(X + s * (w / 2 - 0.19), y + h / 2, z, 0.38, h, d, tint, 'concrete')
          box(X, y + h / 2, z + s * (d / 2 - 0.25), w - 0.76, h, 0.5, tint, 'concrete')
        }
      }
      if (kind !== 1) box(X, y + h / 2, z, w, h, d, tint, 'concrete')
      if (kind === 2)
        for (let k = 0; k < 23; k++) {
          const u = X + ((k - 11) * w) / 24
          box(u, y + 0.25, z + d / 2 + 0.3, 0.033, 0.033, 0.73, 0x745345)
          if (j === n - 1) box(u, y + 0.77, z + d * 0.35, 0.038, 0.77, 0.038, 0x725649)
        }
    }
    plan.push([x, z, w, d])
    block(x, z, w, d)
    shade(x, z, w * 1.12, d * 1.11)
  }
  stack(230, 282, 4, 1)
  stack(231, 270, 5, 2, 4.75, 8)
  // Cast panels stored flat on timber, with exposed edge bars and two rows
  // of bent starter loops. Keep the projecting steel inside the footprint.
  function mat(x: number, z: number, w: number, d: number, levels: number) {
    const rods = Math.floor(w / 0.27)
    for (let j = 0; j < levels; j++) {
      const X = x + 0.06 * Math.sin(5 * j + x),
        Z = z + 0.08 * Math.cos(j * 3 + z),
        y = 0.36 + j * 0.76
      const material = [0xaca293, 0xd5cbbd, 0xc0bbb3, 0xe0d7c9][(j + Math.floor(z)) % 4]
      for (const s of [-1, 1]) {
        box(X + s * w * 0.32, y - (j ? 0.22 : 0.11), Z, 0.21, j ? 0.44 : 0.22, d - 0.38, 0x6e4e36)
        box(X, y + 0.33, Z + s * (d / 2 - 0.12), w + 0.63, 0.04, 0.041, rail)
      }
      box(X, y + 0.16, Z, w, 0.32, d, material, 'concrete')
      for (let k = 0; k < rods; k++) {
        const u = X + w * ((k + 0.5) / rods - 0.5),
          color = k % 4 ? 0x744733 : 0x59483c
        box(u, y + 0.19, Z, 0.041, 0.041, d + 0.96, color)
        if (j === levels - 1)
          for (const s of [-1, 1]) {
            const v = Z + s * (d / 2 - 0.44),
              ht = 0.56 + 0.03 * Math.sin(k)
            for (const sign of [-1, 1]) box(u, y + 0.3 + ht / 2, v + sign * 0.135, 0.041, ht, 0.041, color)
            box(u, y + 0.3 + ht, v, 0.041, 0.041, 0.31, color)
          }
      }
      for (let k = 0.1; k < d; k += 0.29)
        box(X, y + 0.22, Z + k - d / 2, w + 1.03, 0.04, 0.04, k % 1 < 0.5 ? rust : rail)
    }
    occupied(x, z, w + 1.15, d + 1.15)
  }
  function occupied(x: number, z: number, w: number, d: number) {
    plan.push([x, z, w, d])
    block(x, z, w, d)
    shade(x, z, w * 1.05, d * 1.04)
  }
  // Deep box forms, open on top. Rusted side sheets sit behind welded
  // stiffeners and sloping braces, with polished lips and through ties.
  function shutter(x: number, z: number, w: number, d: number, layers = 1) {
    for (let j = 0; j < layers; j++) {
      const y = 0.14 + 1.11 * j,
        X = x + 0.04 * j
      const skin = [0x714b36, 0x544a42, 0x89563a][(Math.floor(x) + j) % 3]
      box(X, y + 0.1, z, w, 0.18, d, 0x382f2a, 'metal')
      for (const s of [-1, 1]) {
        const face = z + (s * d) / 2,
          end = X + (s * w) / 2
        box(end, y + 0.56, z, 0.1, 1, d, skin, 'metal')
        box(X, y + 0.56, face, w, 0.99, 0.1, skin, 'metal')
        for (const h of [0.15, 0.57, 1.05]) {
          const c = h > 1 ? 0xafa494 : h > 0.5 ? 0x594337 : 0x473833
          box(X, y + h, face + s * 0.06, w + 0.36, 0.075, 0.215, c)
          box(end + s * 0.06, y + h, z, 0.21, 0.075, d, c)
        }
        const ribs = Math.ceil(w / 0.74)
        for (let i = 0; i <= ribs; i++) {
          const u = X + w * (i / ribs - 0.5)
          box(u, y + 0.58, face + s * 0.1, 0.084, 1.03, 0.185, i % 2 ? rail : rust)
          if (i % 2 === 0) {
            box(u, y + 0.52, face + s * 0.31, 0.083, 1.05, 0.085, 0x544135, 'plain', undefined, -s * 0.39)
            box(u, y + 0.067, face + s * 0.3, 0.23, 0.124, 0.6, rail)
            box(u, y + 0.9, face + s * 0.19, 0.13, 0.127, 0.121, steel)
          }
        }
        for (let k = 0.52; k < d; k += 0.59)
          box(end + s * 0.09, y + 0.55, z - d / 2 + k, 0.145, 0.97, 0.082, 0x493c33)
      }
    }
    occupied(x, z, w + 0.52, d + 1.2)
  }
  // West apron, stacked slab beds beyond the mobile crane.
  mat(187, 280, 8.65, 5.9, 5)
  mat(209, 288.4, 4.6, 6.7, 5)
  stack(209.4, 295.47, 5, 0, 5.4, 4.77)
  stack(204.9, 297.36, 3, 0, 2.77, 2.48)
  stack(190.4, 297.05, 4, 0, 6.95, 3)
  stack(185.15, 297.15, 3, 1, 2.84, 2.74)
  stack(213.66, 296, 6, 0, 2.38, 4.12)
  shutter(205.25, 278.21, 2.92, 8.48, 2)
  shutter(204.64, 266, 2.52, 7.82)
  // Tightly packed island on the bend. The two drives separate here.
  mat(219.4, 277.82, 4.22, 6.82, 5)
  stack(221.05, 285.04, 4, 0, 3.36, 5.12)
  shutter(222.1, 291.87, 2.48, 6.16, 2)
  mat(231.49, 292.57, 4.55, 5.29, 5)
  shutter(232.55, 297.43, 4.18, 1.97, 2)
  stack(231, 277.76, 4, 0, 5.58, 2.58)
  // Reusable forms in the spare strips beside the working beds.
  shutter(240.26, 264.61, 4.06, 2.18, 2)
  shutter(248.45, 265.08, 4.36, 2.54)
  shutter(248.3, 298.37, 4.53, 1.38)
  shutter(264.91, 297.3, 4.05, 2.47, 2)
  shutter(271.52, 289, 2.38, 5.25, 2)
  shutter(312.13, 294.2, 2.38, 4.74, 2)
  shutter(317.9, 296.1, 6.85, 3.23)
  mat(324.33, 295.45, 4.45, 5.32, 4)
  stack(315.93, 282.34, 4, 1, 4.35, 4.41)
  stack(331.37, 297.63, 5, 0, 6.72, 2.34)
  stack(286.8, 289.54, 4, 0, 3.68, 6.15)
  // Low beams along the first rail leave the loading operation visible.
  for (let i = 0; i < 5; i++) {
    const z = 311.85 + 1.42 * i,
      h = 0.83 + 0.06 * i
    for (const s of [-1, 1]) box(236.65 + 2.9 * s, 0.25, z, 0.28, 0.23, 1.14, 0x7b5c40)
    box(236.65, 0.52, z, 8.52, 0.33, 1.05, ivory, 'concrete')
    box(236.65, 0.68 + h / 2, z, 8.52, h, 0.33, i % 2 ? 0xd0cabf : ivory, 'concrete')
    for (const s of [-1, 1]) {
      const u = 236.65 + 2.48 * s
      box(u, 0.69 + h, z, 0.32, 0.035, 0.28, rail)
      for (const q of [-1, 1]) box(u + 0.095 * q, 0.76 + h, z, 0.035, 0.19, 0.036, coal)
      box(u, 0.85 + h, z, 0.225, 0.036, 0.036, coal)
    }
  }
  occupied(236.65, 314.69, 8.55, 6.84)
  // Narrow rebar moulds run lengthwise between the access road and rail.
  shutter(227.63, 317.58, 1.52, 6.6, 1)
  stack(227.57, 325.61, 4, 0, 1.84, 6.54)
  for (let k = 0; k < 4; k++) box(227.15 + k * 0.31, 0.67, 317.58, 0.05, 0.05, 6.38, rail)
  for (let k = 0; k < 23; k++) box(227.62, 0.704, 314.46 + k * 0.28, 1.27, 0.041, 0.041, rust)
  mat(252.95, 315.69, 8.01, 9.24, 4)
  mat(209, 315.2, 9.13, 8.1, 5)
  shutter(208.23, 322.52, 7.88, 3.39, 2)
  stack(212.01, 329.65, 3, 1, 4.06, 5.79)
  stack(205.8, 329.28, 6, 0, 6.75, 6.18)

  stack(248, 251, 3, 1, 4.2, 4.6)
  stack(271, 295, 4, 0)
  stack(279, 295, 3, 1)
  stack(306, 293, 4, 2, 9, 6)
  stack(320, 288, 6, 0, 9, 6)
  stack(329, 284, 2, 1)
  stack(338, 293, 6, 2)
  stack(331, 274, 5, 0, 6, 6)
  stack(306, 254, 3, 1)
  stack(223, 258, 4, 2, 6, 6)
  for (const x of [240, 256, 265, 334]) {
    const z = x === 256 ? 297 : 293
    for (let i = 0; i < 5; i++) {
      const X = x + i * 0.76 - 1.52
      box(X, 0.52, z, 0.69, 0.78, 3.8, 0xcfc9bc, 'concrete')
      box(X, 1.33, z - 1.56, 0.69, 1.45, 0.68, 0xe3ddd3, 'concrete')
    }
    block(x, z, 3.85, 3.84)
  }
  // Open steel shutters and scraps beside the bed ends.
  for (const [x, z] of [
    [238, 296.7],
    [258, 283],
    [272, 267],
    [312, 277],
    [328, 289],
    [281, 242],
    [232, 258],
  ]) {
    for (let j = 0; j < 6; j++) {
      const Y = 0.23 + j * 0.23
      for (const s of [-1, 1])
        box(x, Y, z + s * 0.78, 3.8, 0.18, 0.16, j % 2 ? rust : rail, 'plain', undefined, 0, 0.037 * j)
      for (let i = -2; i <= 2; i++) box(x + i * 0.82, Y, z, 0.1, 0.14, 1.72, i % 2 ? steel : rust)
    }
    block(x, z, 4, 2)
  }
  // A separate parked red cab at the casting apron, clear of the gate route.
  function paint(asset: T.Mesh, match: (r: number, g: number, b: number) => boolean, hex: number) {
    const geo = asset.geometry.clone(),
      colors = geo.getAttribute('color')
    const paint = new T.Color(hex)
    for (let i = 0; i < colors.count; i++)
      if (match(colors.getX(i), colors.getY(i), colors.getZ(i))) colors.setXYZ(i, paint.r, paint.g, paint.b)
    asset.geometry = geo
    return asset
  }
  const truck = put(scene, 240, 0.15, 305.98)
  truck.name = 'Precast parked flatbed'
  truck.rotation.y = -1.54
  const cab = fit('Tractor', truck)
  paint(cab, (r, g, b) => r > 0.7 && g > 0.65 && b > 0.57, 0xc12018)
  fit('GateFlatbed', truck)
  for (const s of [-1, 1]) {
    fit('Axle', truck, 0, 0.73, s * 1.02)
    fit('SteeringWheel', truck, s * 1.5, 0.73, 4.52).scale.x = s
    for (const z of [-10.1, -11.5, -12.9]) fit('LowbedWheel', truck, s * 1.5, 0.56, z).scale.x = s
  }
  block(244.8, 306, 21.7, 3.91)
  shade(245, 306, 22, 4.2)
  for (const x of [235.48, 238.98, 241.02, 250.1, 251.5, 252.9]) {
    for (const side of [-1, 1]) shade(x, 306 + 1.45 * side + (240 - x) * 0.031, 1.72, 1.22)
  }
  // Small amber lamps, glass headlamps and plate on the cab front.
  for (const s of [-1, 1]) {
    box(234.13, 1.41, 306.16 + s * 1.19, 0.16, 0.25, 0.64, 0xf7e7c4)
    box(234.13, 1.41, 306.16 + s * 1.6, 0.16, 0.25, 0.15, 0xee9015)
  }
  box(247, 1.89, 305.77, 12, 0.42, 2.85, 0xc6bba9, 'concrete', undefined, 0, 0.03)
  for (let j = 0; j < 32; j++) box(241.4 + j * 0.35, 2.37, 307.35 - j * 0.01, 0.039, 0.59, 0.039, rust)
  // Short orange pick crane on deployed beam jacks, west of the runway.
  const mobile = put(scene, 201, 0.13, 290)
  mobile.scale.setScalar(0.82)
  fit('RoadCarrier', mobile)
  const rotate = put(dynamic, 201, 0.13, 290)
  rotate.scale.setScalar(0.82)
  const house = put(rotate, 0, 2.5, 0)
  const upper = fit('GoldHouse', house),
    jib = fit('GoldBoom', house, 0, 1, 0)
  paint(upper, (r, g, b) => b > r * 2 && g > r * 2, 0xe96821)
  paint(jib, (r, g, b) => r > g * 1.4 && r > b * 2, 0xf17418)
  jib.scale.z = 0.5
  const fall = new T.Mesh(
    new T.CylinderGeometry(0.039, 0.039, 1, 6),
    new T.MeshStandardMaterial({ color: 0x1d2024 }),
  )
  house.add(fall)
  const hook = new T.Mesh(new T.BoxGeometry(0.45, 0.68, 0.5), new T.MeshStandardMaterial({ color: 0xc67529 }))
  house.add(hook)
  animations.push((p) => {
    house.rotation.y = -2.43 + 0.33 * p[138]
    const angle = 1.08 + 0.08 * p[120],
      drop = 6.3 + (3.4 * p[119]) / 5.2
    jib.rotation.x = -angle
    fall.scale.y = drop
    fall.position.set(0, 1 + 16.5 * Math.sin(angle) - drop / 2, 16.5 * Math.cos(angle))
    hook.position.copy(fall.position)
    hook.position.y -= drop / 2
  })
  block(201, 290.5, 9.4, 10.7)
  shade(201, 290, 9.5, 11)
  // Distinct wall returns with cutouts, plates of rebar and stacked timber.
  stack(218.45, 270, 5, 2, 4.3, 6)
  stack(230.5, 287, 4, 2, 4, 3.6)
  stack(232, 249, 4, 0, 4.2, 6.4)
  stack(188, 269, 5, 2, 5, 6)
  stack(203, 247, 6, 2, 4.3, 5.3)
  stack(248, 295, 2, 1, 5.8, 3.6)
  stack(267, 251, 4, 2, 5.7, 6.2)
  stack(270, 307, 4, 1, 7.1, 3.2)
  for (const [x, z, n] of [
    [238, 260, 7],
    [261, 297, 7],
    [280, 256, 9],
    [315, 275, 6],
    [231, 264, 9],
    [248, 277.8, 7],
    [298, 253, 6],
    [343, 285, 12],
  ]) {
    for (let j = 0; j < n; j++) {
      const u = 0.04 * Math.sin(j + x)
      for (let k = 0; k < 6; k++)
        box(
          x + (k - 2.5) * 0.37,
          0.32 + j * 0.24,
          z + u,
          0.32,
          0.2,
          3.65,
          [0x745b43, 0x9a704b, 0x635143, 0x87644d][(k + j) % 4],
          'plain',
          undefined,
          0,
          u,
        )
      if (j % 3 === 0) for (const s of [-1, 1]) box(x, 0.2 + j * 0.24, z + s * 1.4, 2.43, 0.072, 0.15, coal)
    }
    block(x, z, 2.16, 3.76)
  }
  for (const [x, z, n] of [
    [226.87, 267, 15],
    [272, 263, 18],
    [282, 278, 17],
    [311, 261, 12],
    [334, 257, 15],
    [251, 297.7, 9],
    [240, 275, 12],
    [249, 256, 8],
  ]) {
    for (let j = 0; j < n; j++) {
      const a = Math.sin(x + j) * 0.27,
        d = 0.8 + Math.abs(Math.sin(j + z)) * 2.5
      box(
        x + Math.cos(j * 4) * 0.78,
        0.21 + j * 0.076,
        z + a,
        0.13,
        0.105,
        d,
        [rail, 0x473326, rust, steel, 0x9f7251][j % 5],
        'plain',
        undefined,
        a * 0.21,
        a * 1.5,
      )
    }
    block(x, z, 1.7, 3.3)
  }
  // Thin cage stirrups, shuttering ribs and control cabinets alongside the work.
  for (const [x, z, len] of [
    [236.66, 246, 14],
    [272, 278, 12],
    [281.5, 286, 7],
    [309, 271, 11],
    [321, 251, 11],
    [342, 270, 15],
    [252, 254, 7],
  ]) {
    for (const v of [-0.47, 0.47]) {
      for (const y of [0.43, 1, 1.61]) box(x + v, y, z, 0.08, 0.065, len, rail)
      for (let k = 0; k < len; k += 0.52) {
        box(x + v, 0.94, z - len / 2 + k, 0.047, 1.37, 0.057, rust)
        box(x, v < 0 ? 0.31 : 1.62, z - len / 2 + k, 1.05, 0.045, 0.047, 0x745242)
      }
    }
    block(x, z, 1.03, len)
  }
  for (const x of [235, 261, 284, 313, 345])
    for (const z of [246, 275.4, 292.5]) {
      box(x, 1.34, z, 0.74, 1.51, 0.72, 0x465f71, 'plain')
      box(x, 1.35, z + 0.38, 0.64, 1.43, 0.058, 0xa2b6bd)
      for (const s of [-1, 0, 1])
        box(x + s * 0.19, 1.65, z + 0.45, 0.088, 0.087, 0.1, s === 0 ? 0xab3313 : 0x31604d)
      for (let j = 0; j < 6; j++) box(x, 0.89 + j * 0.068, z + 0.415, 0.46, 0.024, 0.026, 0x36434b)
      block(x, z, 0.75, 0.8)
    }
  for (const [x, z, length] of [
    [254, 279, 7],
    [241, 259, 6],
    [278, 260, 9],
    [237, 286, 5],
    [309, 276, 7],
    [335, 290, 5],
  ]) {
    const outside =
      x === 241 ? 236.65 : x === 237 ? 236.55 : x === 254 ? 252 : x === 278 ? 274.98 : x === 309 ? 310.68 : 333
    for (let k = 0; k < 11; k++) {
      const t = z + ((k - 5) * length) / 11
      box(outside, 0.83, t, 0.23, 1.4, 0.15, 0x8a6e50, 'plain', undefined, 0.03, 0, 0.12)
      box(outside + 0.36, 0.22, t, 0.92, 0.145, 0.13, rail)
      box(outside + 0.14, 1.45, t, 0.52, 0.099, 0.122, 0x684937)
    }
    box(outside, 0.64, z, 0.24, 0.24, length + 0.25, 0x5a4c44)
    block(outside, z, 0.6, length)
  }
  // Tire, spare steel shutters, trestles and a weathered blue tool cabinet.
  for (const [x, z] of [
    [241.1, 297.3],
    [263, 283],
    [334, 242],
    [281, 296],
    [253, 247],
    [323, 253],
  ]) {
    const ring = new T.Mesh(new T.TorusGeometry(0.69, 0.24, 8, 22), new T.MeshStandardMaterial({ color: 0x393631 }))
    ring.rotation.x = 1.36
    ring.position.set(x, 0.53, z)
    scene.add(ring)
    box(x + 1.45, 0.67, z, 0.78, 1.19, 0.95, 0x547396, 'metal')
    box(x + 1.45, 1.28, z, 0.84, 0.09, 1.02, 0xb6b0a3)
    box(x + 1.45, 0.96, z + 0.5, 0.32, 0.054, 0.08, coal)
    block(x + 0.68, z, 2.74, 1.74)
  }
  // Paired rails under the three rows of moulds. Gravel tracks and broken
  // concrete joints keep the long slabs from reading as a single flat tile.
  for (const x of [240, 248, 256, 267, 278, 298, 307, 320, 338]) {
    for (const s of [-1, 1]) {
      box(x + s * 2.19, 0.144, 266, 0.12, 0.068, 57, 0x635746)
      box(x + s * 2.19, 0.184, 266, 0.055, 0.021, 57, 0xa39688)
    }
  }
  for (let j = 0; j < 8; j++) box(289, 0.148, 238 + 8.37 * j, 110, 0.007, 0.026, 0x85796e)
  for (let i = 0; i < 14; i++) box(236 + i * 8.31, 0.148, 266, 0.032, 0.008, 61, 0x8b8072)
  // Extra yellow cross beams visible above the side lines and the green
  // return beam deep in the third shop.
  for (const [x, w, z] of [
    [272.5, 23, 258],
    [298.5, 29, 272],
    [329, 32, 281],
    [298.5, 29, 210],
  ]) {
    const girder = fit(z === 210 ? 'PCBridge0' : 'PCBridge2', dynamic, x, 10.33, z)
    girder.scale.x = (w - 0.84) / 25.88
    const hoist = fit('PCWinch', dynamic, x + 3, 11.79, z)
    animations.push((p) => {
      girder.position.z = hoist.position.z = z + 2 * p[138 + (Math.floor(x) % 4)]
      hoist.position.x = x + 3 - 6 * p[141]
    })
  }

  // Four walking routes and four fitters at the long mould flanges.
  const jobs = [
    [241, 300, Math.PI / 2],
    [247, 303, Math.PI / 2],
    [245.15, 290, Math.PI],
    [273.95, 270, 0],
    [243, 283, -Math.PI / 2],
    [253, 277, Math.PI / 2],
    [270, 275, -Math.PI / 2],
    [301, 284, -Math.PI / 2],
  ]
  jobs.forEach(([x, z, dir], i) => {
    const person = staff.add(dynamic, i < 4 ? 'walk' : 'bed', x, 0.14, z, dir, (i + 1) % 3, i)
    person.name = 'Precast crew ' + (i + 1)
    if (i >= 4) block(x, z, 0.5, 0.5)
  })
  animations.push(castingHall(scene, motion, box, fit, block, shade))
  return {
    plan,
    update: (p: Float32Array, t: number) => {
      for (const tick of animations) tick(p, t)
    },
  }
}
