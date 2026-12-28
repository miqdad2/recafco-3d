import * as T from 'three'
import type { PlaceBox } from './factories'

// The gate slides along local X. Positive Z faces the driveway.
// The whole panel runs behind the piers on the factory side of the fence.
const angle = Math.atan2(7.5, -7),
  c = Math.cos(angle),
  s = Math.sin(angle)
const rail = -0.95,
  travel = 10.55,
  half = 5.12
export function makeSlidingGate(box: PlaceBox, cube: T.BufferGeometry, cylinder: T.BufferGeometry) {
  const root = new T.Group()
  root.name = 'Operations entrance'
  root.position.set(534.5, 0, 193.75)
  root.rotation.y = angle
  const charcoal = 0x222c32,
    zinc = 0xaeb6b6,
    slate = 0x45545e,
    silver = 0xdfe1da,
    red = 0xe82a1e
  function fixed(u: number, y: number, v: number, w: number, h: number, d: number, tint: number, mat = 'plain') {
    box(534.5 + c * u + s * v, y, 193.75 - s * u + c * v, w, h, d, tint, mat, undefined, 0, angle)
  }
  // Guide rollers, receiver, geared motor and fixed photoelectric sensors.
  fixed(-5.69, 0.39, -1.5, 1.05, 0.52, 0.83, 0xaaa597, 'concrete')
  fixed(-5.69, 0.98, -1.5, 0.82, 0.78, 0.65, slate, 'metal')
  fixed(-5.69, 1.4, -1.5, 0.92, 0.13, 0.74, 0xefaf2c)
  for (let i = 0; i < 6; i++) fixed(-5.69, 0.84 + 0.068 * i, -1.84, 0.59, 0.028, 0.045, charcoal)
  for (const side of [-1, 1]) {
    fixed(5.09 * side, 2.89, -0.67, 0.47, 0.28, 0.54, charcoal)
    fixed(5.09 * side, 2.89, -1.17, 0.32, 0.38, 0.13, zinc)
    fixed(5.09 * side, 2.98, rail, 0.48, 0.09, 0.74, zinc)
    fixed(4.64 * side, 1.1, 0.12, 0.12, 0.31, 0.23, charcoal)
    fixed(4.566 * side, 1.1, 0.12, 0.038, 0.13, 0.112, red)
  }
  // Galvanized infill, powder-coated rails, carriage wheels and reflective strips.
  // Use a single movable instanced mesh for the gate's steelwork.
  const pieces: { matrix: T.Matrix4; color: T.Color }[] = []
  function bar(x: number, y: number, z: number, w: number, h: number, d: number, tint: number, r = 0) {
    const m = new T.Matrix4()
      .makeRotationZ(r)
      .scale(new T.Vector3(w, h, d))
      .setPosition(x, y, z)
    pieces.push({ matrix: m, color: new T.Color(tint) })
  }
  for (let bay = 0; bay < 4; bay++) {
    const x = (bay - 1.5) * 2.51
    bar(x, 0.862, 0, 2.46, 1.04, 0.085, slate)
    for (let i = -5; i <= 5; i++) {
      bar(x + i * 0.216, 0.855, 0.054, 0.034, 0.94, 0.046, 0x64727a)
      bar(x + i * 0.216, 2.37, 0, 0.083, 1.98, 0.106, slate)
    }
    bar(x, 2.35, -0.092, 3.05, 0.088, 0.07, 0x849192, (bay < 2 ? 1 : -1) * 0.655)
    for (const y of [0.58, 1.23]) for (const u of [-1.12, 1.12]) bar(x + u, y, 0.09, 0.057, 0.055, 0.04, zinc)
  }
  for (let i = -2; i <= 2; i++) bar(2.51 * i, 1.91, 0, 0.18, 3.12, 0.21, charcoal)
  for (const y of [0.435, 1.37, 3.31, 3.49]) bar(0, y, 0, 10.22, y === 0.435 ? 0.206 : 0.155, 0.238, charcoal)
  bar(0, 3.584, 0, 10.25, 0.045, 0.24, zinc)
  bar(0, 1.56, 0, 10.14, 0.1, 0.15, 0x74828b)
  bar(0, 0.93, 0.092, 9.96, 0.196, 0.03, silver)
  for (let i = 0; i < 10; i++) bar(i - 4.75, 0.93, 0.116, 0.475, 0.183, 0.028, red)
  for (const x of [-5, 5]) {
    bar(x, 1.96, 0.116, 0.108, 2.72, 0.037, 0xefaf2c)
    for (let i = 0; i < 7; i++) bar(x, 0.78 + i * 0.37, 0.14, 0.113, 0.18, 0.036, charcoal)
  }
  const leaf = new T.Group()
  leaf.name = 'Sliding steel gate'
  leaf.position.z = rail
  root.add(leaf)
  const steel = new T.MeshStandardMaterial({ roughness: 0.49, metalness: 0.26 })
  const grille = new T.InstancedMesh(cube, steel, pieces.length)
  pieces.forEach(({ matrix, color }, i) => {
    grille.setMatrixAt(i, matrix)
    grille.setColorAt(i, color)
  })
  grille.receiveShadow = true
  leaf.add(grille)
  const wheelMaterial = new T.MeshStandardMaterial({ color: 0x505b60, metalness: 0.5, roughness: 0.38 })
  for (const x of [-4.4, -4.02, 4.02, 4.4]) {
    const wheel = new T.Mesh(cylinder, wheelMaterial)
    wheel.position.set(x, 0.343, 0)
    wheel.rotation.x = Math.PI / 2
    wheel.scale.set(0.3, 0.139, 0.3)
    leaf.add(wheel)
  }
  // The lamp housing sits on the left pier so the cabin cannot hide it.
  fixed(-5.09, 2.55, 0.568, 0.67, 1.43, 0.254, charcoal)
  fixed(-5.09, 3.29, 0.729, 0.79, 0.1, 0.66, charcoal)
  fixed(-5.09, 2.57, 0.76, 0.72, 0.067, 0.49, charcoal)
  function light(x: number, y: number, z: number, size: number, up = false) {
    const lens = new T.Mesh(cylinder, new T.MeshBasicMaterial())
    lens.position.set(x, y, z)
    lens.scale.set(size, up ? 0.335 : 0.14, size)
    if (!up) lens.rotation.x = Math.PI / 2
    root.add(lens)
    return lens.material
  }
  const stop = light(-5.09, 2.903, 0.742, 0.455),
    go = light(-5.09, 2.212, 0.742, 0.455)
  fixed(-5.09, 3.46, 0.72, 0.39, 0.22, 0.36, charcoal)
  const beacon = light(-5.09, 3.732, 0.72, 0.333, true)
  let fraction = 0,
    progress = 0
  function set(value: number, time: number) {
    progress = T.MathUtils.clamp(value, 0, 1)
    fraction = T.MathUtils.smoothstep(progress, 0, 1)
    leaf.position.x = -travel * fraction
    stop.color.setHex(progress < 1 ? 0xff2316 : 0x471f1e)
    go.color.setHex(progress === 1 ? 0x39ff88 : 0x123f34)
    beacon.color.setHex(progress > 0 && progress < 1 && Math.floor(time * 5) % 2 ? 0xffcf33 : 0x975616)
  }
  set(0, 0)
  function blocked(x: number, z: number) {
    const u = c * (x - 534.5) - s * (z - 193.75),
      v = s * (x - 534.5) + c * (z - 193.75)
    return (
      (Math.abs(v - rail) < 0.555 && Math.abs(u - leaf.position.x) < half + 0.43) ||
      (Math.abs(v + 1.5) < 0.82 && Math.abs(u + 5.69) < 0.94)
    )
  }
  // Hold the opening when a walker is on either side of the threshold.
  function walk(x: number, z: number, dt: number, now: number) {
    const u = c * (x - 534.5) - s * (z - 193.75),
      v = s * (x - 534.5) + c * (z - 193.75)
    const present = Math.abs(u) < 6.6 && Math.abs(v - rail) < 10.5
    const previous = progress
    if (present || progress > 0) set(progress + ((present ? 1 : -1) * dt) / 3.7, now)
    return progress !== previous
  }
  return {
    root,
    blocked,
    walk,
    set,
    get fraction() {
      return fraction
    },
  }
}
