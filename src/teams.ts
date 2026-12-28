import * as T from 'three'
import { crewFactory } from './crew'

type Job =
  | 'roll'
  | 'float'
  | 'check'
  | 'sample'
  | 'signal'
  | 'valve'
  | 'read'
  | 'switch'
  | 'oil'
  | 'tighten'
  | 'weld'
  | 'drive'
  | 'walk'
  | 'bed'
  | 'grind'
type Tick = (p: Float32Array, t: number) => void
const steel = 0x5c6568,
  silver = 0xb9bdbe,
  black = 0x25282b,
  blue = 0x16586c,
  red = 0xc7341e,
  yellow = 0xf3ab20,
  pale = 0xddd8c9
const V = T.Vector3,
  pi = Math.PI
function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const obj = new T.Group()
  parent.add(obj)
  obj.position.set(x, y, z)
  return obj
}

export function teams(fit: Parameters<typeof crewFactory>[0]) {
  const create = crewFactory(fit),
    ticks: Tick[] = [],
    people: T.Group[] = []
  const box = new T.BoxGeometry(),
    cyl = new T.CylinderGeometry(0.5, 0.5, 1, 18),
    sphere = new T.SphereGeometry(0.5, 12, 9)
  const materials = new Map<number, T.MeshStandardMaterial>()
  function part(
    parent: T.Object3D,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    geo: T.BufferGeometry = box,
  ) {
    let m = materials.get(color)
    if (!m) {
      m = new T.MeshStandardMaterial({ color, roughness: 0.73, metalness: color === silver ? 0.2 : 0 })
      materials.set(color, m)
    }
    const p = new T.Mesh(geo, m)
    p.position.set(x, y, z)
    p.scale.set(w, h, d)
    p.receiveShadow = true
    parent.add(p)
    return p
  }
  // Station coordinates are measured from the floor, facing local +Z.
  function add(parent: T.Group, job: Job, x: number, y: number, z: number, yaw: number, suit: number, n = 0) {
    const id = people.length,
      index = 220 + 4 * (id % 12)
    const station = group(parent, x, y, z)
    station.rotation.y = yaw
    people.push(station)
    station.name = 'Team ' + job + ' ' + id
    station.userData.duty = job
    const scale = job === 'drive' ? 1.13 : job === 'weld' ? 1.32 : 1.239 + 0.021 * (id % 5)
    const { root, head, body, hips, hand, hold, pose } = create(station, suit, scale, id, job === 'drive')
    root.name = 'RECAFCO uniform'
    const tool = group(station)
    const grip = group(tool),
      support = group(station)
    grip.name = 'Handle'
    support.name = 'Rest'
    const at = (v: T.Vector3) => v.applyQuaternion(tool.quaternion).add(tool.position)
    const a = grip.position,
      b = support.position
    let run: (p: Float32Array, t: number, u: number, press: number, look: number, stroke: number) => void = () => {}
    const bench = (height: number) => {
      part(station, 0, height - 0.056, 1.04, 1.67, 0.112, 0.91, steel)
      for (const s of [-1, 1]) {
        for (const j of [-1, 1]) part(station, 0.727 * s, height * 0.5, 1.04 + j * 0.35, 0.082, height, 0.085, blue)
        part(station, 0.727 * s, 0.245, 1.04, 0.067, 0.079, 0.76, silver)
      }
      part(station, 0, 0.243, 1.03, 1.48, 0.08, 0.067, blue)
      part(station, 0, height - 0.075, 0.58, 1.65, 0.035, 0.01, yellow)
    }
    const carry = job === 'walk' ? root.getObjectByName('Tool hand') : undefined
    if (carry) {
      // Offset the case outboard so it clears the knees through a full step.
      const paint = n % 2 ? blue : red
      part(tool, -0.112, -0.243, 0, 0.249, 0.233, 0.526, paint)
      part(tool, -0.112, -0.163, 0, 0.261, 0.031, 0.538, black)
      part(tool, -0.112, -0.116, 0, 0.254, 0.065, 0.534, paint)
      for (const side of [-1, 1]) {
        part(tool, -0.23, -0.151, 0.144 * side, 0.037, 0.068, 0.044, silver)
        part(tool, -0.056, -0.052, 0.106 * side, 0.029, 0.119, 0.032, steel)
      }
      part(tool, -0.032, 0, 0, 0.075, 0.033, 0.256, black)
    } else if (job === 'roll' || job === 'float' || job === 'oil' || job === 'grind') {
      bench(0.984)
      const wet = job === 'roll' || job === 'float'
      part(station, 0, 1.04, 1.04, 1.51, 0.112, 0.81, wet ? 0x8a877f : steel)
      for (const s of [-1, 1]) {
        part(station, s * 0.767, 1.057, 1.04, 0.037, 0.146, 0.856, silver)
        part(station, 0, 1.043, 1.04 + s * 0.42, 1.56, 0.135, 0.034, 0xb28758)
      }
      b.set(0.496, 1.165, 0.626)
      const trail = part(
        station,
        -0.48,
        1.098,
        1.041,
        0.01,
        0.004,
        0.448,
        wet ? 0xaaa89e : job === 'oil' ? 0x454443 : 0x879499,
      )
      const roller = group(tool)
      if (job === 'roll') {
        part(roller, 0, 0, 0, 0.148, 0.446, 0.148, silver, cyl).rotation.x = pi / 2
        for (let k = -8; k <= 8; k++)
          part(roller, 0, 0, 0.024 * k, 0.16, 0.011, 0.16, steel, cyl).rotation.x = pi / 2
        for (const s of [-1, 1]) part(tool, 0, 0.105, s * 0.242, 0.035, 0.239, 0.034, silver)
        part(tool, 0, 0.215, 0, 0.038, 0.043, 0.52, silver)
      } else if (job === 'grind') {
        part(roller, 0, -0.061, 0, 0.268, 0.038, 0.268, black, cyl)
        part(tool, 0, 0.018, 0, 0.13, 0.14, 0.14, silver, cyl)
        part(tool, 0, 0.108, -0.082, 0.152, 0.159, 0.292, blue)
        part(tool, 0, 0.175, 0, 0.089, 0.144, 0.082, steel)
        part(head, 0, 0.129, 0.104, 0.176, 0.051, 0.038, 0x263f4a)
      } else {
        part(tool, 0, -0.06, 0, 0.236, 0.04, 0.442, job === 'oil' ? 0x8a6440 : silver)
        part(tool, 0, -0.023, 0, 0.219, 0.042, 0.438, job === 'oil' ? 0xba8f54 : steel)
        for (const s of [-1, 1]) part(tool, 0, 0.1, 0.11 * s, 0.032, 0.232, 0.036, silver)
        part(tool, 0, 0.216, 0, 0.036, 0.039, 0.254, silver)
      }
      part(tool, 0, 0.24, -0.082, 0.066, 0.3, 0.066, red, cyl).rotation.x = -0.92
      a.set(0, 0.253, -0.101)
      run = (_, t, u, press) => {
        tool.position.set(-0.49 + 0.711 * u, 1.176 + 0.158 * (1 - press), 1.041)
        roller.rotation.z = job === 'roll' ? -tool.position.x / 0.08 : 0
        if (job === 'grind') roller.rotation.y = t * 19
        trail.scale.x = 0.095 + 0.711 * u
        trail.position.x = -0.49 + 0.355 * u
      }
    } else if (job === 'sample') {
      bench(1)
      for (const s of [-1, 1]) {
        part(station, s * 0.34, 1.112, 1, 0.552, 0.23, 0.615, steel)
        part(station, s * 0.34, 1.23, 1, 0.5, 0.012, 0.571, 0x998468)
        for (let k = 0; k < 19; k++)
          part(
            station,
            s * 0.34 + 0.197 * Math.sin(k * 1.73),
            1.234,
            1 + 0.227 * Math.cos(k * 3.6),
            0.084,
            0.071,
            0.071,
            [0x948579, 0x75634e, 0xc0ae91][k % 3],
            sphere,
          )
      }
      part(tool, 0, 0, 0, 0.19, 0.057, 0.283, silver)
      for (const s of [-1, 1]) part(tool, s * 0.091, 0.048, 0, 0.014, 0.094, 0.279, silver)
      const grains = Array.from({ length: 12 }, (_, i) =>
        part(station, 0, 0, 0, 0.038, 0.044, 0.04, i % 2 ? 0x80604a : 0xbc9876, sphere),
      )
      const contents = part(tool, 0, 0.058, 0, 0.167, 0.071, 0.228, 0xb6905f, sphere)
      part(tool, 0, 0.107, -0.184, 0.062, 0.262, 0.061, red, cyl).rotation.x = -0.68
      a.set(0, 0.122, -0.193)
      b.set(0.55, 1.291, 0.71)
      run = (_, t, u, press, look) => {
        tool.position.set(-0.33 + 0.661 * u, 1.286 + 0.219 * Math.sin(pi * u) + 0.136 * look, 0.972)
        tool.rotation.z = -1.21 * look
        const period = 5.7 + 0.33 * ((id % 12) % 5)
        const phase = ((t + 1.8 + 2.581 * (id % 12)) % period) / period
        contents.visible = phase > 0.072 && phase < 0.463
        grains.forEach((grain, k) => {
          const v = (phase - 0.435 - 0.004 * k) * 13
          grain.visible = v > 0 && v < 1
          if (grain.visible)
            grain.position.set(
              0.389 + 0.037 * Math.sin(k * 4) + 0.046 * v,
              1.393 - 0.12 * v * v,
              0.956 + 0.106 * Math.sin(k * 1.43),
            )
        })
      }
    } else if (job === 'check') {
      bench(0.966)
      // Hollow section offcut and sliding gauge.
      part(station, 0, 1.134, 1.04, 1.4, 0.336, 0.808, 0xc3b9ab)
      for (let k = -2; k <= 2; k++)
        part(station, k * 0.26, 1.127, 0.633, 0.19, 0.02, 0.19, 0x484544, cyl).rotation.x = pi / 2
      part(tool, 0, 0, 0, 1.37, 0.046, 0.062, silver)
      for (let k = -22; k < 23; k++)
        part(tool, k * 0.03, 0.024, 0, k % 5 ? 0.004 : 0.008, 0.004, k % 5 ? 0.021 : 0.051, black)
      for (const s of [-1, 1]) part(tool, s * 0.534, 0.063, 0, 0.051, 0.102, 0.067, yellow)
      const slide = group(tool)
      part(slide, 0, 0.066, 0, 0.2, 0.098, 0.104, blue)
      part(slide, 0, 0.085, -0.053, 0.133, 0.046, 0.008, 0xdce3bd)
      part(slide, 0, 0, 0, 0.023, 0.17, 0.022, steel)
      b.set(0.532, 1.437, 0.85)
      run = (_, t, u, press) => {
        tool.position.set(0, 1.351, 0.85)
        slide.position.x = -0.456 + 0.564 * u
        a.set(slide.position.x, 0.118, 0)
      }
    } else if (job === 'switch' || job === 'valve') {
      if (job === 'switch') {
        const panel = group(station, 0, 1.516, 0.821)
        part(panel, 0, -0.77, 0.028, 0.155, 1.49, 0.164, steel)
        part(panel, 0, 0, 0, 0.906, 0.648, 0.21, 0x9baba9)
        part(panel, 0, 0.109, -0.112, 0.746, 0.304, 0.03, black)
        const bars: T.Mesh[] = []
        for (let k = 0; k < 9; k++)
          bars.push(part(panel, -0.3 + 0.075 * k, 0.114, -0.13, 0.052, 0.193, 0.016, k < 7 ? 0x50dfc4 : yellow))
        const buttons: T.Mesh[] = []
        for (const s of [-1, 0, 1]) {
          const cap = part(
            panel,
            0.264 * s,
            -0.144,
            -0.146,
            0.106,
            0.085,
            0.106,
            [0x27a560, yellow, red][s + 1],
            cyl,
          )
          cap.rotation.x = pi / 2
          buttons.push(cap)
        }
        tool.position.set(0, 1.372, 0.632)
        b.set(0.429, 1.598, 0.699)
        run = (p, t, u, press, look, w) => {
          const push = press * Math.pow(Math.cos(pi * u), 6)
          a.set(-0.264 + 0.264 * u, 0.063 * (1 - push), -0.125 * (1 - push))
          buttons[0].position.z = -0.146 + 0.029 * push * (1 - u)
          buttons[1].position.z = -0.146 + 0.029 * push * u
          bars.forEach((bar, i) => {
            bar.scale.y = 0.074 + 0.14 * Math.abs(Math.sin(0.95 * t - i))
            bar.position.y = 0.006 + bar.scale.y / 2
          })
        }
      } else {
        part(station, 0, 0.906, 1.029, 0.261, 1.812, 0.261, steel, cyl)
        for (const y of [0.087, 1.227, 1.72]) part(station, 0, y, 1.029, 0.372, 0.079, 0.372, silver, cyl)
        part(station, 0, 1.446, 0.863, 0.155, 0.396, 0.155, silver, cyl).rotation.x = pi / 2
        part(station, 0, 1.816, 1.029, 0.276, 0.267, 0.28, steel, sphere)
        part(station, 0, 1.816, 1.97, 0.242, 1.87, 0.242, steel, cyl).rotation.x = pi / 2
        part(station, 0, 1.816, 2.87, 0.265, 0.265, 0.266, steel, sphere)
        part(station, 0, 0.908, 2.87, 0.242, 1.816, 0.242, steel, cyl)
        part(station, 0, 1.816, 1.635, 0.34, 0.066, 0.34, silver, cyl).rotation.x = pi / 2
        tool.position.set(0, 1.446, 0.65)
        part(tool, 0, 0, 0, 1, 1, 1, red, new T.TorusGeometry(0.287, 0.026, 8, 38))
        for (let k = 0; k < 3; k++) part(tool, 0, 0, 0, 0.563, 0.028, 0.025, red).rotation.z = (k * pi) / 3
        part(tool, 0, 0, 0, 0.094, 0.091, 0.094, silver, cyl).rotation.x = pi / 2
        a.set(-0.287, 0, 0)
        run = (_, t, u) => {
          tool.rotation.z = -0.78 + 1.44 * u
          at(b.set(0.287, 0, 0))
        }
      }
    } else if (job === 'bed' || job === 'tighten') {
      const height = job === 'bed' ? 1.163 : 1.178
      if (job === 'tighten') {
        bench(0.998)
        part(station, 0, 1.046, 0.91, 1.36, 0.092, 0.544, 0x895039)
        for (let j = -3; j < 4; j++) part(station, j * 0.19, 1.129, 0.92, 0.104, 0.072, 0.104, silver, cyl)
      }
      part(station, 0, height + 0.026, 0.91, 0.121, 0.062, 0.121, steel, cyl)
      tool.position.set(0, height + 0.057, 0.91)
      part(tool, 0, 0.062, 0, 0.104, 0.125, 0.104, black, cyl)
      part(tool, -0.183, 0.113, 0, 0.388, 0.044, 0.052, silver)
      part(tool, -0.335, 0.113, 0, 0.074, 0.232, 0.074, red, cyl).rotation.z = pi / 2
      a.set(-0.331, 0.113, 0)
      b.set(0.399, height + 0.055, 0.887)
      run = (_, t, u, press, look, w) => {
        tool.rotation.y = -0.57 + 0.469 * w * press
      }
    } else if (job === 'read') {
      tool.position.set(0.048, 1.497, 0.509)
      part(tool, 0, 0, 0, 0.44, 0.025, 0.335, black)
      part(tool, 0, 0.014, 0, 0.405, 0.009, 0.295, 0xc8e4e6)
      for (let k = 0; k < 6; k++) part(tool, -0.028, 0.02, -0.11 + 0.04 * k, 0.257, 0.004, 0.007, blue)
      const pen = group(tool)
      part(pen, 0, 0.095, 0, 0.021, 0.182, 0.021, 0x283b52, cyl)
      part(pen, 0, 0.18, 0, 0.023, 0.025, 0.023, red, cyl)
      run = (_, t, u, press, look, w) => {
        tool.rotation.x = -0.465 + 0.185 * look
        pen.position.set(-0.164 + 0.22 * u, 0.019 + 0.048 * (1 - press), -0.041 + 0.038 * w)
        a.copy(pen.position)
        a.y += 0.066
        at(b.set(0.21, 0, 0.017))
      }
    } else if (job === 'signal') {
      part(tool, 0, 0, 0, 0.123, 0.321, 0.103, yellow)
      for (const s of [-1, 1])
        part(tool, 0, 0.078 * s, -0.062, 0.052, 0.035, 0.052, s > 0 ? red : blue, cyl).rotation.x = pi / 2
      part(tool, 0, 0.224, 0, 0.027, 0.135, 0.027, black, cyl)
      a.set(0, 0, 0)
      run = (_, t, u, press, look, w) => {
        tool.position.set(-0.209, 1.443 + 0.171 * u, 0.438)
        b.set(0.586, 0.944 + 0.883 * u + 0.113 * w, 0.344)
      }
    } else if (job === 'drive') {
      root.position.set(0, 1.677, -0.125)
      for (const s of [-1, 1]) part(station, 0.155 * s, 0.853, 0.568, 0.174, 0.157, 0.243, black)
      const stick = group(station, 0.493, 1.503, 0.195)
      part(stick, 0, 0.163, 0, 0.026, 0.326, 0.026, steel, cyl)
      part(stick, 0, 0.332, 0, 0.084, 0.094, 0.084, black, sphere)
      run = (p, t, u) => {
        const lift = p[14 + 4 * n]
        stick.rotation.x = 0.39 * Math.sin(lift * 3.2)
        b.set(0, 0.332, 0).applyQuaternion(stick.quaternion).add(stick.position)
        const angle = 0.52 * Math.sin(t * 0.731 + n)
        a.set(-0.211 * Math.cos(angle), 1.853, 0.527 + 0.211 * Math.sin(angle))
      }
    } else if (job === 'weld') {
      part(head, 0, 0.076, 0.155, 0.236, 0.256, 0.058, black)
      part(head, 0, 0.119, 0.185, 0.187, 0.089, 0.023, steel)
      part(head, 0, 0.119, 0.199, 0.147, 0.062, 0.009, 0x122523)
      for (const s of [-1, 1]) part(head, s * 0.11, 0.091, 0.076, 0.023, 0.191, 0.144, black)
      run = (p) => {
        const pass = (p[113] - 0.5) * 1.758,
          up = p[115] * 0.23
        a.set(pass, 1.825 + up, 0.84)
        b.set(pass, 1.737 + up, 0.955)
        root.position.x = 0.813 * pass
      }
    }
    ticks.push((p, t) => {
      const u = p[index],
        press = p[index + 1],
        look = p[index + 2],
        w = p[index + 3]
      const walk = job === 'walk',
        seat = job === 'drive'
      if (walk) {
        const k = 142 + n * 4
        station.position.set(x + Math.sin(yaw) * p[k] * 16, y, z + Math.cos(yaw) * p[k] * 16)
        station.rotation.y = yaw + p[k + 1]
      }
      run(p, t, u, press, look, w)
      const low =
        job === 'bed' ||
        job === 'tighten' ||
        job === 'check' ||
        job === 'roll' ||
        job === 'float' ||
        job === 'grind' ||
        job === 'oil' ||
        job === 'sample'
      const lean = walk
        ? 0.052
        : seat
          ? 0.139
          : job === 'weld'
            ? 0.575 - 0.181 * p[115]
            : low
              ? 0.471 + 0.19 * press
              : job === 'read'
                ? 0.162
                : job === 'signal'
                  ? 0.047
                  : 0.231
      const swing = walk ? p[144 + 4 * n] : 0
      hips.position.y = seat ? 0 : walk ? 0.949 - 0.031 * swing * swing : 0.932 - 0.021 * press
      body.rotation.set(
        lean + 0.017 * Math.sin(2.1 * t + id),
        walk ? 0.104 * swing : 0.105 * (u - 0.5),
        low ? (0.5 - u) * 0.118 : 0,
      )
      head.rotation.set(
        walk || seat ? 0.026 : job === 'signal' ? -0.263 : 0.464 - lean * 0.641 - 0.279 * (1 - press),
        seat ? 0.39 * Math.sin(t * 0.66) : 0.163 * Math.sin(t * 1.5 + id),
        0.021 * w,
      )
      hand.copy(a).applyQuaternion(tool.quaternion).add(tool.position).sub(root.position).divideScalar(scale)
      hold.copy(b).sub(root.position).divideScalar(scale)
      pose(walk, swing)
      if (carry) {
        tool.position.copy(carry.position).multiplyScalar(scale)
        tool.rotation.x = 0.13 * swing
      }
    })
    return station
  }
  return {
    create,
    add,
    people,
    update: (p: Float32Array, t: number) => {
      for (const tick of ticks) tick(p, t)
    },
  }
}
