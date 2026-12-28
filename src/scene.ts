import { loadingCourt, loadingRig, drawLoading } from './loading'
import { teams } from './teams'
import { castingYard, baysPC } from './casting'
import { buildOperations, operationsPaving, returnWing, serviceWing } from './operations'
import { grcCourt, grcEnvelope, drawGRC } from './grc'
import { makeSlidingGate } from './sliding'
import { entryPath, buildDrive, drawDrive, drivePoint, cabinBlocked } from './drive'
import {
  AX,
  AZ,
  R as adminAngle,
  S as adminScale,
  toRoom,
  toSite,
  inService,
  addService,
  addAdminDetails,
  addOperationsGate,
  drawAdminPlan,
} from './admin'
import { buildFence, drawFencePlan, fenceRuns, stepsX, stepsZ, stepsLift } from './boundary'
import { buildPlant, plantRoutes, chambers } from './plant'
import { frontRoutes, buildFront, belts } from './front'
import { adminX, buildEast, eastWings, eastBays, eastTrailers, eastRoutes } from './east'
import { buildFactories, serviceTrees, factoryRoutes, annexes, factories } from './factories'
import { stock, bays as bayCenters, mobilePads } from './stock'
import { readPreference, savePreference } from './preferences'
import * as T from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { siteLanguage } from './language'
import { inflate, assetURL, loadController, loadMeshes, type GeometryLibrary } from './runtime'
import { clockText, kuwaitSun, minutesAt, describe, weatherURL, validWeather, type Conditions } from './weather'
import { $, all } from './ui'
import { checkpoint, revealTour } from './opening'

export async function startScene(): Promise<void> {
  const mark = document.querySelector<HTMLImageElement>('#title img')!
  // Fetch alongside geometry. First-frame shader compilation can block the UI thread.
  let live = true,
    lightingReady = false,
    reading: Conditions | null = null,
    pending: AbortController | null = null,
    nextPoll = 0,
    unavailable = false
  void refreshWeather()
  const startupFiles = Promise.all([
    inflate('equipment'),
    loadController(),
    mark.decode(),
    document.fonts.load('700 16px ArabicUI', 'المصنع'),
  ])
  // Observe early failures during the paint yields. The original await below
  // still propagates them to the retry screen.
  void startupFiles.catch(() => {})
  await checkpoint('Starting the 3D engine…')
  const V = T.Vector3,
    scene = new T.Scene(),
    camera = new T.PerspectiveCamera(52, 1, 0.12, 5400),
    r = new T.WebGLRenderer({ antialias: true })
  document.body.append(r.domElement)
  const gl = r.getContext() as WebGL2RenderingContext,
    debug = gl.getExtension('WEBGL_debug_renderer_info')
  const software = /swiftshader|software|llvmpipe/i.test(
    debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : '',
  )
  let fence = null
  const obstacles: [number, number, number, number][] = []
  const controls = new OrbitControls(camera, r.domElement)
  Object.assign(controls, {
    maxPolarAngle: Math.PI * 0.486,
    minDistance: 14,
    maxDistance: 2000,
    screenSpacePanning: false,
    zoomToCursor: true,
  })
  scene.background = new T.Color(0xb4d5ec)
  const fog = (scene.fog = new T.FogExp2(0xf7e2c8, 0.0012))
  r.shadowMap.enabled = true
  r.shadowMap.type = T.PCFSoftShadowMap
  r.shadowMap.autoUpdate = false
  const sun = new T.DirectionalLight(0xffebcc, 2.35)
  sun.target.position.set(320, 0, 280)
  sun.position.set(650, 437, 530)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -410, right: 410, top: 370, bottom: -370, far: 1250 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.17
  sun.shadow.bias = -0.00009
  const hemi = new T.HemisphereLight(0xd5e5ff, 0xc2a88a, 1.4)
  scene.add(sun, sun.target, hemi)
  let seed = 763
  function rand() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const pick = (a) => a[Math.floor(rand() * a.length)],
    loader = new T.TextureLoader(),
    batch: Record<string, { geo: T.BufferGeometry; mat: T.Material; items: [T.Matrix4, T.Color][] }> = {},
    cube = new T.BoxGeometry(),
    cyl = new T.CylinderGeometry(0.5, 0.5, 1, 24),
    cone = new T.CylinderGeometry(0.5, 0.09, 1, 24),
    leaf = new T.IcosahedronGeometry(0.5, 0)
  let draw = () => {}
  const mats: Record<string, T.MeshBasicMaterial | T.MeshStandardMaterial> = {
    plain: new T.MeshStandardMaterial({ roughness: 0.86 }),
  }
  for (let name of ['ground', 'metal', 'concrete', 'logo']) {
    let map = loader.load(assetURL(name + (name == 'logo' ? '.svg' : '.jpg')), () => draw())
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    map.wrapS = map.wrapT = T.RepeatWrapping
    if (name == 'ground') map.repeat.set(78, 78)
    mats[name] = new T.MeshStandardMaterial({ map, roughness: 0.87, transparent: name == 'logo' })
  }
  const silver = 0xbbbbbb,
    cream = 0xe9e2d4,
    white = 0xfaf9f3,
    dark = 0x343638,
    steel = 0x676963,
    red = 0xd22214,
    glass = 0x384f5c
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color = cream,
    m = 'plain',
    geo: T.BufferGeometry = cube,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    if (
      h > 0.3 &&
      y - h / 2 < 2.4 &&
      y + h / 2 > 0.42 &&
      x > 48 &&
      x < 706 &&
      z > 30 &&
      z < 520 &&
      w < 400 &&
      d < 500
    )
      obstacles.push([x - w / 2 - 0.54, x + w / 2 + 0.54, z - d / 2 - 0.54, z + d / 2 + 0.54])
    let key = m + geo.id,
      b = (batch[key] ??= { geo, mat: mats[m], items: [] })
    let o = new T.Object3D()
    o.position.set(x, y, z)
    o.scale.set(w, h, d)
    o.rotation.set(rx, ry, rz)
    o.updateMatrix()
    b.items.push([o.matrix, new T.Color(color)])
  }
  function bar(x: number, y: number, z: number, a: number, b: number, c: number, w: number, col: number) {
    let v = new V(a - x, b - y, c - z),
      e = new T.Euler().setFromQuaternion(
        new T.Quaternion().setFromUnitVectors(new V(0, 1, 0), v.clone().normalize()),
      )
    box((a + x) / 2, (b + y) / 2, (c + z) / 2, w, v.length(), w, col, 'plain', cube, e.x, e.y, e.z)
  }
  function slab(x: number, z: number, w: number, d: number, col: number, h = 0.08) {
    box(x, h / 2 - 0.2, z, w, h + 0.4, d, col, 'concrete')
  }
  // Tiling the ground keeps very large clipped triangles from hiding the
  // driveway and stop line in low-angle software WebGL views.
  const groundPlane = new T.PlaneGeometry(1, 1, 64, 64).rotateX(-Math.PI / 2)
  box(300, 0, 250, 10200, 1, 10200, 0xe5caa7, 'ground', groundPlane)
  slab(189.5, 313, 251, 392, 0xc7bdae)
  slab(347, 317.5, 64, 383, 0xc7bdae)
  slab(232, 86, 166, 85, 0xcabfac)
  // The two reference views face opposite ways. Use the labeled plan as +Z down.
  // Anchor the irregular eastern service lot to the same vertices in 3D and on the map.
  const eastLot = [
    [379, 190],
    [531, 190],
    [615, 150],
    [678, 244],
    [698, 279],
    [704, 310],
    [701, 324],
    [690, 333],
    [675, 335],
    [634, 314],
    [379, 314],
  ]
  const eastShape = new T.Shape(eastLot.map(([x, z]) => new T.Vector2(x, -z)))
  const apron = new T.ShapeGeometry(eastShape)
  const tex = apron.attributes.uv
  for (let i = 0; i < tex.count; i++) tex.setXY(i, tex.getX(i) / 55, tex.getY(i) / 55)
  const surface = new T.Mesh(
    apron,
    new T.MeshStandardMaterial({ map: mats.concrete.map, color: 0xc3b6a4, roughness: 0.91 }),
  )
  surface.rotation.x = -Math.PI / 2
  surface.position.y = 0.08
  surface.receiveShadow = true
  scene.add(surface)
  function access(x, z, u, v, width) {
    const angle = Math.atan2(z - v, u - x),
      len = Math.hypot(u - x, v - z)
    box((x + u) / 2, 0.08, (z + v) / 2, len, 0.12, width, 0x94938f, 'concrete', cube, 0, angle)
    for (let i = 3; i < len; i += 7)
      box(x + ((u - x) * i) / len, 0.147, z + ((v - z) * i) / len, 3, 0.012, 0.13, cream, 'plain', cube, 0, angle)
  }
  // Service vehicles and parked transport racks follow the stripes of the east apron.
  function serviceRack(x, z, angle, loaded) {
    const c = Math.cos(angle),
      s = Math.sin(angle)
    function piece(u, y, v, w, h, d, color, geo = cube, rx = 0) {
      const previous = obstacles.length
      box(x + u * c + v * s, y, z - u * s + v * c, w, h, d, color, 'plain', geo, rx, angle)
      obstacles.length = previous
    }
    for (let i = -8; i <= 8; i += 2) block(x + i * c, z - i * s, 2.85, 2.85)
    piece(0, 1.18, 0, 18, 0.5, 3.75, dark)
    piece(0, 1.5, 0, 18.3, 0.16, 3.84, 0x9e8773)
    for (const side of [-1, 1]) {
      piece(0, 1.31, side * 1.91, 18, 0.28, 0.09, 0xad482d)
      for (let i = -8; i <= 8; i += 2) piece(i, 1.3, side * 1.97, 1, 0.16, 0.06, cream)
      for (const i of [-7.55, -6, -4.45]) {
        // Wheel faces use a common axle direction.
        const wx = x + i * c + side * 1.65 * s,
          wz = z - i * s + side * 1.65 * c
        const prev = obstacles.length
        box(wx, 0.9, wz, 1.32, 0.51, 1.32, 0x27282b, 'plain', cyl, Math.PI / 2, 0, -angle)
        box(
          wx + side * 0.272 * s,
          0.9,
          wz + side * 0.272 * c,
          0.76,
          0.09,
          0.76,
          silver,
          'plain',
          cyl,
          Math.PI / 2,
          0,
          -angle,
        )
        obstacles.length = prev
      }
      piece(5, 0.68, side * 1.39, 0.24, 1.08, 0.25, steel)
    }
    if (loaded) {
      for (let j = 0; j < 3; j++) piece(0, 1.92 + j * 0.64, 0, 16, 0.56, 3.57, 0xe1ddd2)
      for (const q of [-5, 5]) piece(q, 3.5, 0, 0.14, 0.05, 3.61, 0xd58739)
    }
  }
  for (const { x, z, angle, loaded } of eastTrailers) {
    box(x, 0.132, z, 22, 0.1, 5.4, 0xb8ab98, 'concrete', cube, 0, angle)
    serviceRack(x, z, angle, loaded)
  }
  // Public road along the oblique outer boundary of the staging lot.
  access(529, 0, 735, 303, 16.4)
  for (let z of [530, 551, -18, 0]) {
    slab(300, z, 2500, 17, 0x686b71, 0.16)
    for (let i = -300; i < 1050; i += 13) if (i < 174 || i > 215) box(i, 0.169, z, 6, 0.015, 0.22, cream)
  }
  for (let x of [40, 21, 735]) slab(x, 250, 16, 1400, 0x6e6b68, 0.125)
  slab(368, 317.5, 11, 382, 0xaaa497, 0.2)
  slab(105, 355.5, 10, 102, 0xa8a396, 0.2)
  access(105, 404, 99.5, 434, 4.5)
  access(99.5, 434, 101, 455, 4.5)
  access(101, 455, 116, 468, 5)

  slab(220, 468, 311, 11, 0xa9a59c, 0.18)
  for (let i = 0; i < 230; i++) {
    let x = rand() * 2100 - 750,
      z = rand() * 1700 - 600
    if (x > -30 && x < 800 && z > -255 && z < 610) continue
    let h = 6 + rand() * 12
    box(x, h / 2, z, 20 + rand() * 90, h, 30 + rand() * 70, pick([cream, 0xd1c7b4, 0xbab6ad]), 'metal')
  }
  function hall(x, z, w, d, h, n) {
    let span = w / n
    const openBay = x === 142 && z === 242
    const customRoof = openBay || (x === 248 && z === 257)
    if (!openBay) box(x, h / 2, z, w, h, d, x === 405 && z === 373 ? 0x879fac : 0xd5d1c6, 'metal')
    else {
      for (let side of [-1, 1]) box(x + side * 25.9, 8.5, z, 0.28, 17, 96, 0xd2cbba, 'metal')
      box(142, 8.5, 289.8, 52, 17, 0.37, 0x837867, 'metal')
      box(142, 15.1, 194, 52, 3.8, 0.31, 0xddd6c6, 'metal')
      box(142, 13.12, 194, 52, 0.38, 0.54, 0x9f4527)
      for (let z = 194; z < 290; z += 8) {
        for (let x of [116, 142, 168]) box(x, 8.5, z, 0.75, 17, 0.8, 0x894834)
        for (let x of [129, 155]) {
          box(x, 14.7, z, 26, 0.24, 0.24, steel)
          for (let i = -12; i < 12; i += 3) bar(x + i, 14.7, z, x + i + 1.5, 17, z, 0.16, 0x746353)
          box(x, 14.39, z, 4, 0.16, 0.64, white)
        }
      }
    }
    for (let i = 0; i < n; i++) {
      let a = x - w / 2 + span * (i + 0.5)
      for (let side of [-1, 1]) {
        if (!customRoof) {
          box(
            a + (side * span) / 4,
            h + span * 0.025,
            z,
            span / 2 + 0.7,
            0.48,
            d + 1.6,
            pick([white, cream, 0xe2e1dc]),
            'metal',
            cube,
            0,
            0,
            -side * 0.1,
          )
          box(a + side * span * 0.3, h + span * 0.02 + 0.32, z, 1.3, 0.15, d - 3, 0xb4bec1)
        }
        let f = z + side * (d / 2 + 0.12)
        if (openBay && side === -1) continue
        box(a, h * 0.35, f, span * 0.64, h * 0.7, 0.4, 0x373938)
        box(a, h * 0.67, f + side * 0.25, span * 0.65, 1.5, 0.35, steel)
        box(a, h * 0.74, f + side * 1.6, span * 0.78, 0.25, 4, 0xb8b6ac)
        box(a, h * 0.89, f, span * 0.85, 1.55, 0.45, glass)
        for (let j = -4; j <= 4; j++) box(a + span * j * 0.1, h * 0.89, f + side * 0.28, 0.19, 1.65, 0.2, cream)
      }
      if (customRoof) continue
      box(a, h + span * 0.05 + 0.3, z, 0.8, 0.45, d + 2, cream)
      for (let j = -d / 2 + 9; j < d / 2; j += 19) box(a, h + span * 0.05 + 0.8, z + j, 2, 1.3, 6, 0xaaa99f)
    }
    for (let side of [-1, 1]) {
      let a = x + side * (w / 2 + 0.12)
      box(a, 1.6, z, 0.4, 3, d, 0xa69d90)
      box(a, h * 0.74, z, 0.36, 2, d, glass)
      for (let j = -d / 2; j <= d / 2; j += 8) box(a + side * 0.26, h * 0.5, z + j, 0.36, h, 0.44, cream)
    }
  }

  function stacks(x, z, n, m) {
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        let X = x + i * 16 + rand(),
          Z = z + j * 6 + rand() * 0.45
        if (rand() < 0.12) continue
        let count = 2 + Math.floor(rand() * 6),
          c = pick([0xd9d6ce, 0xc6c4c0, 0xe5dfd7, 0xc1bfbb])
        if ((z === 150 && j < 6) || z === 218 || z === 222 || z === 104) continue // leave the Operations approach clear
        for (let k = 0; k < count; k++) {
          box(X, 0.55 + k * 0.87, Z, 13, 0.72, 4.5, c, 'concrete')
          for (let s of [-4, 4]) box(X + s, 0.965 + k * 0.87, Z, 0.4, 0.17, 4.22, 0x89725a)
        }
      }
  }

  stacks(248, 104, 4, 4)
  stacks(503, 222, 2, 14)
  stacks(398, 218, 4, 2)

  const plantData = []
  function tree(x, z) {
    // Advance the original seeded sequence to keep the rest of the site unchanged.
    const width = 0.84 + rand() * 0.235,
      yScale = 0.825 + rand() * 0.209,
      angle = rand() * 2 * Math.PI
    for (let k = 3; k < 54; k++) rand()
    plantData.push({ name: 'Shade', x, z, width, yScale, angle })
    block(x, z, 0.82, 0.82)
  }
  for (let i = 0; i < 16; i++) {
    for (let n = 0; n < 3 * 54; n++) rand() // Keep distant vegetation unchanged
    tree(74 + i * 5.22, 119)
  }
  for (const [x, z, scale] of belts) {
    plantData.push({
      name: 'Shade',
      x,
      z,
      width: scale,
      yScale: scale * (0.94 + 0.09 * Math.cos(x + z)),
      angle: (x * 0.9 + z * 3.12) % 6.28,
    })
    block(x, z, 0.94, 0.94)
  }
  // Preserve the site's random stream while C++ controls the parking rows.
  for (let i = 0; i < 77; i++)
    for (let z of [480, 490]) {
      const x = 71 + 3.9 * i
      if ((x < 187 || x > 208) && rand() < 0.8) rand()
    }
  function vehicle(x, z) {
    let c = pick([white, white, cream, 0x7c898e, 0x3f464e, 0xb9b9b6, white])
    box(x, 1, z, 4, 1, 19, dark)
    box(x, 2, z - 2, 4, 0.84, 14, cream)
    box(x, 2.5, z + 9.9, 3.9, 1.1, 0.18, 0x35373a)
    for (let i of [-1, 1]) {
      box(x + i * 1.5, 1.58, z + 9.84, 0.81, 0.4, 0.16, 0xffedbd)
      box(x + i * 2.2, 3, z + 9, 0.39, 0.75, 0.29, dark)
    }
    box(x, 2.6, z + 8, 4.1, 4, 3.6, c)
    box(x, 3, z + 8, 4.2, 1.35, 3.7, glass)
    for (let s of [-1, 1])
      for (let j of [-1, 1]) box(x + s * 1.9, 0.79, z + j * 7, 1.6, 0.44, 1.6, 0x222324, 'plain', cyl, 0, 0, 1.57)
  }
  for (const [x, z] of [
    [83, 233],
    [349, 200],
    [658, 280],
  ])
    vehicle(x, z)
  // Use the same open runs for fences, walk collisions and both maps.
  buildFence((...args) => {
    const before = obstacles.length
    box(...args)
    obstacles.length = before
  }, block)
  for (let x = 80; x < 380; x += 35) {
    if (x === 185 || x === 220) continue
    box(x, 6, 475, 0.22, 12, 0.22, steel)
    box(x, 12, 475, 3, 0.25, 0.7, dark)
  }

  for (let x of [362, 374]) {
    for (let z = 150; z < 298; z += 7) if (Math.abs(z - 303) > 6) box(x, 0.14, z, 0.23, 0.025, 6, 0xe1be73)
  }

  for (let z of [475, 501])
    for (let i = 0; i < 144; i++) {
      let x = 75 + i * 2
      if (x < 179 || x > 210) box(x, 0.27, z, 2, 0.42, 0.5, i % 2 ? dark : 0xf2bf55)
    }
  for (let z of [510, 521]) slab(194, z, 22, 14, 0x8c8a85, 0.2)
  for (let i = 0; i < 12; i++) {
    tree(152.5 + Math.cos(i) * 0.56, 55 + i * 5.6)
    tree(544 + i * 5.45, 173 - i * 2.6)
  }
  for (let i = 0; i < 14; i++) {
    let x = i * 92 - 306
    if (x < 65 || x > 386) {
      let z = i % 2 ? 531 : 552
      box(x, 1, z, 17, 1, 3.7, dark)
      box(x, 3, z, 14, 3, 3.7, cream)
      box(x + 9, 2.5, z, 3.6, 4, 3.8, white)
      box(x + 9, 3, z, 3.7, 1.3, 3.9, glass)
      for (let j of [-1, 1])
        for (let k of [-6, 5, 9]) box(x + k, 0.9, z + j * 1.86, 1.6, 0.5, 1.6, dark, 'plain', cyl, 1.57)
    }
  }
  for (let i = 0; i < 6; i++) {
    let x = 40 + i * 136
    slab(x, -170, 130, 163, 0xbfb8a6)
    hall(x, -175, 88, 110, 12, 3)
  }
  // Surrounding industrial district and skyline are illustrative.
  for (let i = 0; i < 21; i++) {
    const x = rand() * 1700 - 610,
      z = -305 - rand() * 530,
      h = 26 + rand() * 74
    box(x, h / 2, z, 5, h, 5, 0x9c8b75, 'plain', cyl)
    for (let j = 0; j < 3; j++) box(x, h - j * 8, z, 5.15, 4, 5.15, j % 2 ? white : 0xab3b28, 'plain', cyl)
    for (let j = 0; j < 4; j++) {
      let a = x + rand() * 73,
        b = z + rand() * 80,
        l = 18 + rand() * 34
      box(a, l / 2, b, 6, l, 6, steel, 'plain', cyl)
      for (let k = 5; k < l; k += 8) box(a, k, b, 9, 1, 9, 0x797779)
    }
  }
  for (let i = 0; i < 42; i++) {
    let x = -600 + i * 49
    for (let z of [-55, 640]) {
      if (i % 7 >= 4) continue
      let d = 25 + rand() * 14
      box(x, 9, z, d, 18, d, 0xddd8cd, 'plain', cyl)
      box(x, 18, z, d + 1, 0.92, d + 1, 0x9f9c9d, 'plain', cyl)
      box(x, 14, z, d + 0.3, 1, d + 0.3, 0xaa6348, 'plain', cyl)
    }
  }
  for (let i = 0; i < 220; i++) {
    let x = rand() * 1460 - 450,
      z = rand() * 1050 - 270
    if (x > 0 && x < 764 && z > -35 && z < 580) continue
    tree(x, z)
  }
  function palm(x, z, h) {
    const width = 0.91 + rand() * 0.151,
      angle = rand() * 2 * Math.PI
    for (let k = 2; k < 30; k++) rand()
    if (x === 214 && z === 504) x = 216.77
    plantData.push({ name: 'Date', x, z, width, yScale: 0.964 + (h - 9.18) * 0.068, angle })
    block(x, z, 0.92, 0.92)
  }
  for (let x = 74; x < 376; x += 14) {
    if (x < 177 || x > 213) palm(x, 502.4, 7 + rand() * 5)
  }
  for (let i = 0; i < 6; i++) {
    palm([132, 144, 164, 217, 235, 257][i], 475.34, 10)
    palm(182 + [-18.25, -12.55, -6.72, 6.72, 12.55, 18.25][i], 436, i === 2 || i === 3 ? 15.5 : 10)
  }
  for (let z of [127, 287, 332, 389, 401])
    for (let x of z === 127 ? [90, 230, 359] : z === 287 ? [90, 374] : [99, 228, 373]) {
      box(x, 6, z, 0.25, 12, 0.25, steel, 'plain', cyl)
      box(x, 12, z, 3, 0.2, 0.74, dark)
    }
  // Roof extensions visible on the aerial. Keep the walkable main halls intact.
  function officeWing(x, z, w, d, h, plant = true) {
    box(x, h / 2, z, w, h, d, 0xdcd6c7, 'concrete')
    box(x, h + 0.18, z, w + 0.56, 0.36, d + 0.56, 0xc6c1b6, 'concrete')
    for (const side of [-1, 1]) {
      box(x + (side * w) / 2, h + 0.48, z, 0.23, 0.48, d, cream)
      box(x, h + 0.48, z + (side * d) / 2, w, 0.48, 0.23, cream)
      for (let j = 2; j < d - 1; j += 3.12)
        for (let y = 2.52; y < h - 1; y += 3.86)
          box(x + side * (w / 2 + 0.05), y, z - d / 2 + j, 0.15, 1.86, 2.27, glass)
      for (let k = 2; k < w - 1; k += 3.12)
        box(x - w / 2 + k, 2.52, z + side * (d / 2 + 0.04), 2.22, 1.86, 0.13, glass)
    }
    if (plant)
      for (let j = 0; j < 3; j++) {
        box(x - 3 + j * 3, h + 1, z - 2, 2, 1.33, 3.14, cream, 'metal')
        for (const dz of [-0.7, 0.7]) box(x - 3 + j * 3, h + 1.7, z - 2 + dz, 1.13, 0.12, 1.13, steel, 'plain', cyl)
      }
  }
  officeWing(182, 390.25, 22, 32.5, 7.7, false)
  for (const [l, t, w, d, h] of eastWings) officeWing(l + w / 2, t + d / 2, w, d, h, false)
  for (const [x, z] of serviceTrees) tree(x, z)
  await checkpoint('Building the factories…')
  buildFactories(scene, box, mats, block)
  buildEast(box, cyl, block)
  operationsPaving(box, cyl)
  for (const [x, z, scale] of [
    [494.65, 260.6, 1.07],
    [492, 261.53, 1.13],
  ]) {
    plantData.push({ name: 'Shade', x, z, width: scale, yScale: scale, angle: z })
    block(x, z, 0.76, 0.76)
  }
  addService((...args) => {
    const n = obstacles.length
    box(...args)
    obstacles.length = n
  })
  buildFront(box, cyl)
  buildPlant(scene, box, cyl)
  loadingCourt(scene, box, block, cyl)
  // Retain the trees on the unmarked open side of the truck lot.
  {
    const [x, z] = eastLot[2],
      [u, v] = eastLot[3]
    const n = Math.ceil(Math.hypot(u - x, v - z) / 5)
    for (let j = 1; j < n; j += 3) {
      if (j === 1) tree(...drivePoint(82, 17.4))
      else tree(x + ((j + 0.5) * (u - x)) / n - 6.4, z + ((j + 0.5) * (v - z)) / n + 3.2)
    }
  }
  // Narrow planted beds and the shared access lane above the parking row.
  const greenAngle = Math.atan2(40, 84)
  for (let i = 0; i < 6; i++) {
    const x = 549 + i * 9.2,
      z = 171.3 - i * 4.38
    box(x, 0.06, z, 9.9, 0.11, 11.2, 0xa39774, 'concrete', cube, 0, greenAngle)
    box(x, 0.127, z, 9.15, 0.08, 10.6, [0x809047, 0x67713c, 0x859252][i % 3], 'concrete', cube, 0, greenAngle)
    for (const j of [-1, 1])
      box(x + j * 2.2, 0.18, z - j * 1.05, 0.065, 0.09, 10.4, 0x9b9b6e, 'plain', cube, 0, greenAngle)
  }
  for (let j = 0; j < 4; j++)
    for (let k = 0; k < 8; k++) {
      const x = 548 + 5.45 * k + j * 2.3 + Math.cos(k),
        z = 151 - k * 3.15 - j * 5.3 + 0.94 * Math.sin(j + 3 * k)
      const scale = 1.32 + 0.19 * Math.cos(k * 4 + j)
      plantData.push({ name: 'Shade', x, z, width: scale, yScale: scale * 0.93, angle: j * 1.21 + k * 2.34 })
      block(x, z, 0.86, 0.86)
    }
  // Exterior service approach ends at the north face of the wall, as in the
  // photo. The driveway into the yard uses the opening to its south.
  const driveAngle = Math.atan2(34, 26)
  box(518.3, 0.122, 166, 43, 0.049, 12.1, 0xa19a8f, 'concrete', cube, 0, -driveAngle)
  for (const side of [-1, 1])
    box(518.3 - side * 1.7, 0.15, 166 + side * 1.3, 43, 0.02, 0.61, 0x928d87, 'concrete', cube, 0, -driveAngle)
  for (const [x, z, w, d, h] of [
    [480, 169, 18, 29, 6],
    [500, 177, 12, 14, 4.7],
    [469, 180, 9, 9, 4.4],
  ]) {
    box(x, h / 2, z, w, h, d, 0xb9b1a6, 'metal')
    box(x, h + 0.11, z, w + 0.43, 0.32, d + 0.43, 0xcec9bd, 'sheet')
    for (let k = -1; k <= 1; k++) box(x + k * w * 0.32, h + 0.33, z, 0.13, 0.16, d + 0.48, 0x93928e)
  }

  // The neighboring works are visible beyond Operations, outside the site.
  slab(458, 151, 148, 71, 0xc6bba6)
  slab(500, 99, 102, 30, 0xc5b395)

  for (const [x, z, w, d, h] of [
    [388, 153, 13, 65, 7],
    [425, 138, 59, 14, 6],
    [460, 158, 17, 23, 7],

    [425, 98, 95, 12, 8],
  ]) {
    box(x, h / 2, z, w, h, d, 0xb1aca6, 'metal')
    box(x, h + 0.19, z, w + 0.77, 0.43, d + 0.61, 0xbec1be, 'sheet')
    box(x, h * 0.57, z + d * 0.5, w * 0.62, h * 0.78, 0.17, 0x514f4c)
    for (let u = 2; u < w; u += 4.68) box(x - w / 2 + u, h + 0.45, z, 0.08, 0.11, d, 0x9b9d9b)
  }
  for (const x of [408, 420, 432, 444]) {
    box(x, 4.79, 154, 10.9, 9.44, 10.9, 0xc1c0b9, 'metal', cyl)
    box(x, 9.54, 154, 11.2, 0.29, 11.2, 0xc8c2ac, 'plain', cyl)
    box(x, 9.9, 154, 2.3, 0.48, 2.3, 0x777467, 'plain', cyl)
    box(x, 5.43, 154, 11, 0.66, 11, 0xc0a275, 'plain', cyl)
    for (const z of [163, 172, 180]) {
      box(x, 2.63, z, 7.62, 5, 5, 0x82776b, 'metal')
      box(x, 5.2, z, 8.34, 0.4, 5.56, 0xb4aaa0)
      for (const a of [-2, 2]) box(x + a, 6, z, 2.78, 1.51, 2.78, 0x9e9d98, 'plain', cyl)
    }
    for (const height of [5.7, 6.25, 6.8]) box(x - 4, height, 171, 0.42, 0.39, 24, 0xb68547)
  }
  for (const x of [402, 430, 458, 485, 516]) {
    box(x, 1, 119, 18, 1.8, 4, steel)
    for (const dx of [-7, 0, 7]) box(x + dx, 2, 119, 5.6, 0.67, 4, 0xc9bcac)
  }
  for (const x of [501, 513, 525, 537]) {
    box(x, 2, 108, 8, 3.9, 6, 0xaaaa9c, 'concrete')
    for (let k = 0; k < 4; k++) box(x, 4.14, 105.9 + k * 1.38, 7.9, 0.3, 0.57, 0x645b51)
  }
  // Unlabeled adjacent sheds and pallet yard outside the site perimeter.
  slab(487, 412, 210, 187, 0xb9b1a3)
  hall(405, 373, 36, 94, 12, 2)
  for (let j = 0; j < 10; j++) {
    const z = 331 + j * 9.3
    box(423.39, 8.57, z, 0.19, 3.18, 9.45, 0x879fac, 'metal')
    for (let k = 0; k < 3; k++) {
      box(423.53, 8.49, z - 2.78 + k * 2.79, 0.13, 2.18, 2.63, 0xc9cac5)
      box(423.62, 8.5, z - 2.78 + k * 2.79, 0.13, 1.89, 2.37, 0x535c60)
    }
  }
  hall(556, 384, 39, 81, 11, 2)
  hall(420, 441, 36, 22, 8, 1)
  hall(551, 441, 45, 22, 8, 2)
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 13; j++) {
      if (i === 4 || j === 5 || (i * 3 + j * 7) % 13 === 0) continue
      const x = 431 + 10.5 * i,
        z = 327 + 7 * j
      box(x, 1.34, z, 8, 2.5, 5, [0xb0a89a, 0xc8bdaf, 0xb1b6b2, 0x958d82][(i + j) % 4], 'concrete')
      for (let n = -2; n <= 2; n++) box(x + 1.58 * n, 2.99, z, 1.49, 0.48, 4.96, 0xbdb7ab, 'concrete')
      for (let k = -1; k <= 1; k++) box(x + k * 2.6, 2.74, z, 2.45, 0.45, 5, 0xbeb9af, 'concrete')
    }
  for (let i = 0; i < 22; i++) tree(390 + i * 9, 475)
  // Industrial storage beyond the west boundary in the wider aerial.
  slab(-53, 305, 120, 352, 0xafa89d)
  hall(-56, 230, 108, 136, 15, 4)
  hall(-67, 390, 75, 169, 13, 3)
  for (let z = 315; z < 462; z += 7) {
    for (let k = 0; k < 4; k++) box(-14, 0.58 + k * 0.68, z, 18, 0.58, 5.7, 0xc0bdb8, 'concrete')
  }
  for (let i = 0; i < 13; i++) tree(68, 127 + 6 * i)
  // Use the same original bilingual mark for all UI and sign faces.
  await checkpoint('Loading equipment…')
  const [coreGeometry, motion] = await startupFiles
  await checkpoint('Preparing machinery…')
  const brand = getComputedStyle(document.documentElement)
  const brandRed = brand.getPropertyValue('--brand-red').trim(),
    charcoal = brand.getPropertyValue('--charcoal').trim()
  const signMaterials = new Map(),
    signPainters = []
  // Share the same canvas textures between languages and keep the logo unchanged.

  function board(text, w, h, kind = 'entrance', number = 0) {
    const ratio = w / h,
      key = [text, ratio.toFixed(2), kind, number].join('|')
    if (!signMaterials.has(key)) {
      const c = document.createElement('canvas'),
        H = 256,
        W = Math.round(H * ratio)
      c.width = W
      c.height = H
      const g = c.getContext('2d')
      const rect = (x, y, w, h, color) => {
        g.fillStyle = color
        g.fillRect(x, y, w, h)
      }
      function print(str, x, w, size) {
        g.fillStyle = 'white'
        g.textBaseline = 'middle'
        g.textAlign = 'center'
        const ar = siteLanguage.ar && /[؀-ۿ]/.test(str)
        g.font = 'bold ' + (ar ? size * 0.89 : size) + 'px ' + (ar ? 'ArabicUI' : 'Arial')
        g.direction = ar ? 'rtl' : 'ltr'
        g.fillText(str, x + w / 2, ar ? H * 0.49 : H * 0.54, w - 46)
      }
      function paintBoard() {
        rect(0, 0, W, H, charcoal)
        let start = 0
        const logoWidth = H * 1.24
        if (kind === 'equipment') {
          rect(0, 0, W, H, 'white')
          for (const x of [0, W * 0.5 + logoWidth * 0.56]) {
            rect(x, H * 0.41, W * 0.5 - logoWidth * 0.56, H * 0.097, charcoal)
            rect(x, H * 0.55, W * 0.5 - logoWidth * 0.56, H * 0.055, brandRed)
          }
          g.drawImage(mark, (W - logoWidth * 0.91) / 2, H * 0.045, logoWidth * 0.91, H * 0.91)
        } else {
          if (kind !== 'small') {
            rect(0, 0, logoWidth, H, 'white')
            g.drawImage(mark, logoWidth * 0.07, H * 0.07, logoWidth * 0.86, H * 0.86)
            start = logoWidth
          }
          if (number) {
            rect(start, 0, H * 0.83, H, brandRed)
            print(String(number).padStart(2, '0'), start, H * 0.83, 120)
            start += H * 0.83
          } else {
            rect(start, 0, 16, H, brandRed)
            start += 16
          }
          print(siteLanguage.text(text).toUpperCase(), start, W - start, kind === 'entrance' ? 152 : 130)
          if (kind === 'entrance') rect(start, H - 13, W - start, 13, brandRed)
        }
      }
      paintBoard()
      const map = new T.CanvasTexture(c)
      map.colorSpace = T.SRGBColorSpace
      map.anisotropy = Math.min(8, r.capabilities.getMaxAnisotropy())
      signMaterials.set(key, new T.MeshBasicMaterial({ map }))
      if (siteLanguage.translate(text) !== text)
        signPainters.push(() => {
          paintBoard()
          map.needsUpdate = true
        })
    }
    return new T.Mesh(new T.PlaneGeometry(w, h), signMaterials.get(key))
  }
  const factoryNames = {
    hollowcore: 'Hollowcore factory',
    precast: 'Precast factory',
    grc: 'GRC factory',
  } as const
  function sign(x, y, z, text, w, h, angle = 0) {
    const face = board(text, w, h)
    face.rotation.y = angle
    face.position.set(x, y, z)
    scene.add(face)
    box(
      x - 0.12 * Math.sin(angle),
      y,
      z - 0.12 * Math.cos(angle),
      w + 0.09,
      h + 0.09,
      0.2,
      dark,
      'plain',
      cube,
      0,
      angle,
    )
  }
  const atGate = obstacles.length
  const gateBlocked = addOperationsGate(box, cyl, sign)
  buildDrive(scene, box, mats.concrete, sign)
  const sliding = makeSlidingGate(box, cube, cyl)
  scene.add(sliding.root)
  obstacles.length = atGate

  sign(437, 13.64, 307.1, factoryNames.grc, 22, 3.94)

  for (let x of [82, 324]) {
    for (let z of [107, 115])
      for (let j = 0; j < 3; j++)
        box(x, 1.7 + j * 3.3, z, 14, 3.2, 3.3, pick([0x923b2f, 0x365b6e, 0x577780]), 'metal')
  }
  // Load packed Blender triangles and native C++ controller compiled for WebAssembly.
  const lib: GeometryLibrary = {}
  loadMeshes(lib, coreGeometry)
  let detailPending = false
  function loadNearbyTrees() {
    if (detailPending) return
    detailPending = true
    inflate('trees')
      .then((buffer) => {
        loadMeshes(lib, buffer)
        if (cache) cache.key = ''
        r.shadowMap.needsUpdate = true
        draw()
      })
      .catch((error) => {
        console.warn('Using medium detail trees', error)
        setTimeout(() => {
          detailPending = false
        }, 30000)
      })
  }
  const equipment = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.64,
    metalness: 0.09,
    map: mats.concrete.map,
    color: new T.Color(1.44, 1.44, 1.44),
  })
  // Shared Blender geometry. Only the nearest crowns need continuous animation
  // when the software renderer reuses a cached background.
  const stillPlants = group(),
    nearFoliage = group(),
    plantNodes = []
  const breeze = { value: new T.Vector4() },
    gust = { value: new T.Vector4() }
  const bark = new T.MeshLambertMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    map: mats.concrete.map,
    color: new T.Color(1.57, 1.47, 1.37),
  })
  bark.onBeforeCompile = (shader) => {
    sway(shader)
    shader.vertexShader =
      'varying vec3 barkPoint;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n barkPoint=position;')
    shader.fragmentShader =
      `
  varying vec3 barkPoint;
  float fibre(vec2 p){
   vec2 index=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   vec4 a=dot(index,vec2(41.,157.))+vec4(0.,41.,157.,198.);
   vec4 h=fract(sin(a)*1597.82);
   return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);
  }
 ` +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
  #include <color_fragment>
  float a=barkPoint.x+.47*barkPoint.z+.02*sin(barkPoint.y*3.+barkPoint.z*22.);
  vec2 p=vec2(48.*a,barkPoint.y*3.9);
  float grain=.38*fibre(p)+.34*fibre(p*2.7)+.28*fibre(p*vec2(.46,4.));
  diffuseColor.rgb *= .53+.96*grain;
 `,
      )
  }
  const foliage = new T.MeshLambertMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    color: new T.Color(1.09, 1.16, 1.08),
  })
  function sway(shader) {
    shader.uniforms.breeze = breeze
    shader.uniforms.gust = gust
    shader.vertexShader =
      'uniform vec4 breeze, gust;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
  #include <begin_vertex>
  float phase=dot(modelMatrix[3].xz,vec2(.143,.21))+dot(position.xz,vec2(.451,.365));
  float impulse=dot(gust.xy,vec2(cos(phase),sin(phase)));
  float angle=2.72*phase+position.y*1.73;
  float flutter=dot(gust.zw,vec2(sin(angle),cos(angle)));
  float lever=smoothstep(.41,4.7,length(position.xz));
  float strength=.085*smoothstep(2.,7.,position.y)+lever*(.49+.215*impulse+.098*flutter);
  vec2 offset=breeze.xy*strength+breeze.zw*lever;
  transformed.xz+=vec2(dot(modelMatrix[0].xz,offset),dot(modelMatrix[2].xz,offset));
  transformed.y+=lever*(breeze.z*.52+breeze.w*.26+.127*flutter*length(breeze.xy));
 `,
      )
  }
  foliage.onBeforeCompile = (shader) => {
    sway(shader)
    // Transmitted light keeps thin blades readable on the shaded side.
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
  outgoingLight += diffuseColor.rgb * .087 * (ambientLightColor + hemisphereLights[0].skyColor);
  #include <opaque_fragment>
 `,
    )
  }
  const plantSoil = new T.MeshStandardMaterial({ color: 0x8a6744, map: mats.ground.map.clone(), roughness: 1 })
  plantSoil.map.repeat.set(1.73, 1.73)
  const planterRim = new T.MeshStandardMaterial({ color: 0xb0a18b, map: mats.concrete.map, roughness: 0.96 })
  const rimGeo = new T.TorusGeometry(0.879, 0.061, 6, 28)
  const rooted = new T.CircleGeometry(0.884, 28)
  const shadowTex = document.createElement('canvas')
  shadowTex.width = shadowTex.height = 128
  const sc = shadowTex.getContext('2d'),
    rad = sc.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (const [t, v] of [
    [0, 0.8],
    [0.19, 0.61],
    [0.33, 0.34],
    [0.62, 0.13],
    [1, 0],
  ])
    rad.addColorStop(t, 'rgba(35,21,9,' + v + ')')
  sc.fillStyle = rad
  sc.fillRect(0, 0, 128, 128)
  const softSoil = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(shadowTex),
    transparent: true,
    depthWrite: false,
  })
  const rootShadow = new T.PlaneGeometry(4.34, 4.34)
  function plantMesh(geo, material, parent, y, angle = 0) {
    const m = new T.Mesh(geo, material)
    m.position.y = y
    m.rotation.x = angle
    m.receiveShadow = true
    parent.add(m)
    return m
  }
  for (const { x, z, name, yScale, width, angle } of plantData) {
    const local = x >= 48 && x <= 706 && z >= 30 && z <= 520
    const date = name === 'Date'
    const h = !local ? 0 : z === 504 ? 0.105 : z >= 475 && z <= 477 ? 0.182 : x === 176 ? 0.2 : 0.102
    const base = group(stillPlants)
    base.position.set(x, h, z)
    base.rotation.y = angle
    if (local) {
      plantMesh(rooted, plantSoil, base, 0.052, -Math.PI / 2)
      plantMesh(rimGeo, planterRim, base, 0.053, -Math.PI / 2)
      plantMesh(rootShadow, softSoil, base, 0.066, -Math.PI / 2)
    }
    const wood = plantMesh(lib[name + 'Wood2'], bark, stillPlants, h)
    wood.position.set(x, h, z)
    wood.rotation.y = angle
    wood.scale.set(width, yScale, width)
    wood.castShadow = local
    const crown = plantMesh(lib[name + 'Leaves2'], foliage, stillPlants, h)
    crown.position.set(x, h, z)
    crown.rotation.y = angle
    crown.scale.copy(wood.scale)
    crown.castShadow = local
    plantNodes.push({ wood, crown, name, x, z, y: h + (date ? 9 : 6) * yScale, level: 2 })
  }
  // The C++ plan is also used by the site map, footpath collision and cameras.
  const planPtr = motion.parkingPlan(),
    lot = [],
    parkRows = [],
    fleet = ['Dune', 'Saloon', 'Crossover', 'CrewCab', 'GT', 'Van']
  const finishes = [0xfffdf4, 0xe6e0d4, 0xb5bac0, 0xab906e, 0x252831, 0x435469, 0xbc2430, 0x21473c, 0x637076]
  const bayCount = motion.parkingCount()
  for (let i = 0; i < bayCount; i++) {
    const [x, z, row, kind, col, covered, cx, cz, angle, len, width, height] = new Float32Array(
      motion.memory.buffer,
      planPtr + 48 * i,
      12,
    )
    const hq = z < 450
    const bay = {
      i,
      x,
      z,
      row,
      kind,
      col,
      covered,
      cx,
      cz,
      angle,
      len,
      width,
      height,
      hq,
      side: row ? -1 : 1,
      id: hq
        ? 'H' + String(i - bayCount + 11).padStart(2, '0')
        : 'ABCD'[row * 2 + (x > 194 ? 1 : 0)] +
          String(1 + Math.round((x - (x > 194 ? 217 : row ? 152 : 128)) / 4)).padStart(2, '0'),
    }
    lot.push(bay)
    if (kind >= 0) block(cx, cz, width * 2, len * 2)
    if (i % 3 === 1 && covered) parkRows.push(bay)
  }
  const lotY = 0.269
  for (const [x1, x2] of [
    [124, 178],
    [211, 265],
  ]) {
    const mid = (x1 + x2) / 2
    box(mid, 0.154, 488, x2 - x1, 0.222, 25.5, 0x6b6a68, 'concrete')
    // Access markings and broken centre line.
    for (let x = x1 + 3; x < x2 - 3; x += 5) {
      if (Math.abs(x - 265) > 4.5 && Math.abs(x - 124) > 4.5) box(x, 0.274, 488.35, 2.66, 0.012, 0.079, 0xeee6cb)
    }
    for (const dir of [-1, 1])
      for (let x = x1 + 11; x < x2 - 5; x += 27) {
        if (Math.abs(x - 265) < 5 || Math.abs(x - 124) < 5) continue
        const z = 488.35 + dir * 1.82
        box(x, 0.28, z, 2.31, 0.014, 0.183, white)
        for (let s of [-1, 1])
          box(x + dir * 0.701, 0.28, z + s * 0.286, 1.071, 0.014, 0.186, white, 'plain', cube, 0, s * dir * 0.585)
      }
  }
  for (const x of [124, 265]) {
    for (let j = 0; j < 25; j++) box(x, 0.281, 476.46 + j * 0.973, 3.32, 0.018, 0.419, 0xe7e4d8)
    for (const s of [-1, 1]) {
      box(x + 1.826 * s, 0.279, 488, 0.091, 0.02, 24.66, 0xffc044)
      for (const z of [477.83, 498.88]) {
        box(x + s * 1.47, 0.873, z, 0.145, 1.209, 0.145, 0xe5ad24, 'plain', cyl)
        for (const y of [0.815, 1.142]) box(x + s * 1.47, y, z, 0.149, 0.154, 0.149, 0x222427, 'plain', cyl)
      }
    }
  }
  // Keep local equipment dimensions and transforms intact. Translate every new
  // static instance, independent mesh and walk collider by the same site offset.
  function placeAssembly(dx: number, dz: number, build: () => void) {
    const start = scene.children.length,
      first = obstacles.length
    const counts = new Map(Object.entries(batch).map(([key, b]) => [key, b.items.length]))
    build()
    for (const child of scene.children.slice(start)) {
      child.position.x += dx
      child.position.z += dz
    }
    for (const [key, bucket] of Object.entries(batch)) {
      for (const [matrix] of bucket.items.slice(counts.get(key) ?? 0)) {
        matrix.elements[12] += dx
        matrix.elements[14] += dz
      }
    }
    for (const rect of obstacles.slice(first)) {
      rect[0] += dx
      rect[1] += dx
      rect[2] += dz
      rect[3] += dz
    }
  }
  // Entry forecourt at Headquarters. Keep the truck crossing south of the car park.
  placeAssembly(-407, 133, () => {
    const asphalt = 0x847d73,
      paint = 0xf4f1e5,
      amber = 0xeeb540
    const pavement = (x1, x2, z1, z2) =>
      box((x1 + x2) / 2, 0.154, (z1 + z2) / 2, x2 - x1, 0.222, z2 - z1, asphalt, 'concrete')
    pavement(564, 614, 305.45, 321.5)
    pavement(613.9, 621, 313, 321.5)
    pavement(564, 571, 313, 330)
    pavement(609, 621, 313, 330)
    // Narrow paved edge around the turning space and a contrasting kerb.
    box(589, 0.106, 321.89, 38, 0.208, 0.78, 0xb2a99b, 'concrete')
    for (let k = 0; k < 19; k++) box(571 + 2 * k, 0.293, 321.5, 2, 0.235, 0.29, k % 2 ? dark : amber)

    for (const x of [576, 602]) {
      for (let j = 0; j < 10; j++) box(x - 9 + j * 2, 0.31, 305.48, 2, 0.264, 0.28, j % 2 ? dark : amber)
      for (let j = 0; j < 4; j++) box(x - 8 + j * 5, 0.278, 317.27, 2.63, 0.014, 0.099, paint)
      for (const dir of [-1, 1]) {
        const z = 317.27 + dir * 2.02
        box(x, 0.279, z, 2.72, 0.016, 0.19, paint)
        for (const s of [-1, 1])
          box(x + dir * 0.85, 0.279, z + s * 0.301, 1.12, 0.016, 0.191, paint, 'plain', cube, 0, s * dir * 0.605)
      }
    }
    // Paving and protective bollards lead through the palms to the front doors.
    box(589, 0.109, 300.42, 3.98, 0.049, 9.97, 0xe5dcca, 'concrete')
    box(589, 0.274, 309.25, 5.65, 0.015, 7.6, 0xb6aa96, 'concrete')
    for (let i = 0; i < 8; i++) box(589, 0.285, 313.5 + i * 1.02, 3.68, 0.019, 0.5, paint)
    for (const side of [-1, 1]) {
      box(589 + side * 1.95, 0.138, 300.42, 0.093, 0.015, 9.97, 0x938779)
      box(589 + side * 2.76, 0.289, 309.25, 0.107, 0.018, 7.56, amber)
      for (const z of [305.94, 312.43]) {
        const x = 589 + side * 2.17
        box(x, 0.331, z, 0.38, 0.137, 0.38, dark, 'plain', cyl)
        box(x, 0.899, z, 0.214, 1.19, 0.214, 0x41444a, 'plain', cyl)
        for (const y of [1.15, 1.32]) box(x, y, z, 0.219, 0.082, 0.219, amber, 'plain', cyl)
        box(x, 1.491, z, 0.217, 0.074, 0.217, silver, 'plain', cyl)
      }
    }
  })
  function instanced(geometry, material, items, transform, shadows = true) {
    const batch = new T.InstancedMesh(geometry, material, items.length)
    const o = new T.Object3D()
    items.forEach((b, j) => {
      o.rotation.set(0, 0, 0)
      o.scale.set(1, 1, 1)
      o.position.set(0, 0, 0)
      transform(o, b, batch, j)
      o.updateMatrix()
      batch.setMatrixAt(j, o.matrix)
    })
    batch.castShadow = shadows
    batch.receiveShadow = true
    scene.add(batch)
    return batch
  }
  const satin = new T.MeshStandardMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    metalness: 0.21,
    roughness: 0.5,
  })
  const fabric = new T.MeshLambertMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    map: mats.concrete.map,
    color: new T.Color(1.77, 1.73, 1.69),
  })
  function rowPose(o, b) {
    o.position.set(b.x, lotY, b.z)
    o.rotation.y = b.row * Math.PI
  }
  instanced(lib.TensileRoof, fabric, parkRows, rowPose)
  instanced(lib.ShadeFrame, satin, parkRows, rowPose)
  instanced(lib.BayStop, satin, lot, (o, b) => o.position.set(b.x, lotY, b.z - 2.726 * b.side))
  for (const b of parkRows) {
    for (const side of [-1, 1]) block(b.x + side * 5.806, b.z - 3.46 * b.side, 0.582, 0.544)
  }
  for (const b of lot) {
    box(b.x - 1.998, 0.277, b.z, 0.086, 0.016, 7.25, 0xe2e2de)
    if (b.hq ? (b.i - (bayCount - 10)) % 5 === 4 : [11, 23, 29, 41].includes(b.i))
      box(b.x + 2, 0.277, b.z, 0.086, 0.016, 7.25, 0xe2e2de)
    box(b.x, 0.277, b.z - b.side * 3.591, 4, 0.016, 0.103, 0xe2e2de)
    for (const s of [-1, 1]) box(b.x + s * 1.74, 0.277, b.z + b.side * 3.578, 0.521, 0.018, 0.102, white)
  }
  // An atlas keeps unique bay numbers and fictitious Kuwait-style plates in two draws.
  function lotLabels(items, w, h, paint, placement) {
    const c = document.createElement('canvas'),
      cols = 10,
      rows = Math.ceil(items.length / cols)
    c.width = cols * 192
    c.height = rows * 64
    const g = c.getContext('2d'),
      uv = [],
      xyz = []
    items.forEach((b, i) => {
      const x = i % cols,
        y = Math.floor(i / cols)
      g.save()
      g.translate(x * 192, y * 64)
      paint(g, b)
      g.restore()
      for (const matrix of placement(b)) {
        for (const [a, d] of [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 0],
          [1, 1],
          [0, 1],
        ]) {
          const p = new V((a - 0.5) * w, (d - 0.5) * h, 0).applyMatrix4(matrix)
          xyz.push(p.x, p.y, p.z)
          uv.push((x + 0.006 + 0.988 * a) / cols, 1 - (y + 0.017 + 0.966 * (1 - d)) / rows)
        }
      }
    })
    const m = new T.BufferGeometry()
    m.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
    m.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    const map = new T.CanvasTexture(c)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    const mesh = new T.Mesh(
      m,
      new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, alphaTest: 0.26 }),
    )
    scene.add(mesh)
  }
  lotLabels(
    lot,
    1.036,
    0.367,
    (g, b) => {
      g.fillStyle = '#eee9d9'
      g.font = 'bold 52px Arial'
      g.textAlign = 'center'
      g.fillText(b.id, 96, 52)
    },
    (b) => [
      new T.Matrix4()
        .makeRotationY(b.row * Math.PI)
        .multiply(new T.Matrix4().makeRotationX(-Math.PI / 2))
        .setPosition(b.x, 0.287, b.z + b.side * 3.51),
    ],
  )
  lotLabels(
    parkRows,
    1.53,
    0.51,
    (g, b) => {
      g.fillStyle = '#23272a'
      g.fillRect(0, 0, 192, 64)
      g.fillStyle = '#da2529'
      g.fillRect(0, 0, 7, 64)
      g.fillStyle = 'white'
      g.font = 'bold 27px Arial'
      g.textAlign = 'center'
      g.fillText(lot[b.i - 1].id + ' – ' + lot[b.i + 1].id, 99, 42)
    },
    (b) => [new T.Matrix4().makeRotationY(b.row * Math.PI).setPosition(b.x, lotY + 4.225, b.z + 3.755 * b.side)],
  )
  const parked = lot.filter((b) => b.kind >= 0)
  // Reuse the Blender car meshes, their wheel shadows and plate atlas.
  const visitorCars = parked.slice()
  for (const [i, { x: cx, z: cz, angle, filled, kind, col }] of eastBays.entries()) {
    if (!filled) continue
    const car =
      (kind !== undefined ? visitorCars.find((c) => c.kind === kind) : null) ??
      visitorCars[(i * 7 + 4) % visitorCars.length]
    parked.push({
      ...car,
      hq: false,
      i: lot.length + i,
      cx,
      cz,
      angle: kind !== undefined ? angle : angle + (i % 4 === 1 ? Math.PI : 0) + 0.013 * Math.sin(i * 0.91),
      col: col ?? [0, 4, 1, 2, 0, 4, 8, 0, 6, 0, 5, 0, 2][i % 13],
    })
  }
  lotLabels(
    parked,
    0.603,
    0.188,
    (g, b) => {
      g.fillStyle = '#f8f7f0'
      g.fillRect(0, 0, 192, 64)
      g.fillStyle = '#162635'
      g.fillRect(54, 3, 2, 58)
      g.font = 'bold 16px Arial'
      g.fillText('الكويت', 5, 27, 45)
      g.font = 'bold 12px Arial'
      g.fillText('KUWAIT', 5, 46, 45)
      g.font = 'bold 31px Arial'
      g.fillText('00  ' + String(b.i + 101).padStart(4, '0'), 63, 44, 122)
    },
    (b) =>
      [-1, 1].map((s) =>
        new T.Matrix4()
          .makeRotationY(b.angle)
          .setPosition(b.cx, lotY, b.cz)
          .multiply(
            new T.Matrix4()
              .makeRotationY(s > 0 ? 0 : Math.PI)
              .setPosition(0, 0.764, s * ([2.84, 2.736, 2.543, 2.985, 2.508, 2.977][b.kind] + 0.126)),
          ),
      ),
  )
  // Two instanced contact layers keep tyres grounded beyond the shadow-map resolution.
  function contact(alpha, softness) {
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 256
    const g = c.getContext('2d')
    g.filter = 'blur(' + softness + 'px)'
    g.fillStyle = '#090c13'
    g.fillRect(32, 32, 192, 192)
    return new T.MeshBasicMaterial({
      map: new T.CanvasTexture(c),
      transparent: true,
      depthWrite: false,
      opacity: alpha,
    })
  }
  const patch = new T.PlaneGeometry(1, 1)
  instanced(
    patch,
    contact(0.36, 12),
    parkRows,
    (o, b) => {
      o.position.set(b.x, 0.276, b.z)
      o.rotation.x = -Math.PI / 2
      o.scale.set(15.7, 9.87, 1)
    },
    false,
  ).renderOrder = -3
  instanced(
    patch,
    contact(0.91, 7),
    parked,
    (o, b) => {
      o.position.set(b.cx, 0.282, b.cz)
      o.rotation.set(-Math.PI / 2, b.angle, 0, 'YXZ')
      o.scale.set(3.54, b.len * 2.71, 1)
    },
    false,
  ).renderOrder = -2
  instanced(
    patch,
    contact(0.98, 10),
    parked.flatMap((b) => [-1, 1].flatMap((s) => [-1, 1].map((d) => ({ b, s, d })))),
    (o, { b, s, d }) => {
      const x = s * [1.07, 0.99, 1, 1.08, 1, 1.06][b.kind],
        z = d * [1.807, 1.713, 1.601, 1.909, 1.627, 1.976][b.kind]
      o.position
        .set(x, 0, z)
        .applyAxisAngle(new V(0, 1, 0), b.angle)
        .add(new V(b.cx, 0.29, b.cz))
      o.rotation.x = -Math.PI / 2
      o.scale.set(0.63, 0.87, 1)
    },
    false,
  ).renderOrder = -1
  // Separate six-face probes keep the steel shades out of the HQ reflections.
  // Reflection directions follow the camera. Daylight scales with the sky.
  const [probe, hqProbe] = ['parking-atlas.jpg', 'hq-atlas.jpg'].map((file) => {
    const map = loader.load(assetURL(file), () => draw())
    map.colorSpace = T.SRGBColorSpace
    return map
  })
  function carFinish(glass, environment) {
    const m = new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: glass ? 0.25 : 0.32,
      metalness: glass ? 0.14 : 0.18,
      side: T.DoubleSide,
    })
    m.onBeforeCompile = (s) => {
      s.uniforms.parkLight = { value: environment }
      s.fragmentShader =
        'uniform sampler2D parkLight;\n' +
        s.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
   vec3 v=normalize(vViewPosition);
   vec3 refl=inverseTransformDirection(reflect(-v,normal),viewMatrix);
   vec3 a=abs(refl);
   vec2 uv;
   float face;
   float hemiSign;
   if(a.x>max(a.y,a.z)){
    face=0.;hemiSign=sign(refl.x);uv=vec2(hemiSign*refl.z,refl.y)/a.x;
   }else if(a.y>a.z){
    face=1.;hemiSign=sign(refl.y);uv=vec2(-refl.x,-hemiSign*refl.z)/a.y;
   }else{
    face=2.;hemiSign=sign(refl.z);uv=vec2(-hemiSign*refl.x,refl.y)/a.z;
   }
   vec3 localLight=texture2D(parkLight,(vec2(face,step(0.,hemiSign))+.5+.489*uv)/vec2(3.,2.),${glass ? '0.' : '1.4'}).rgb;
   float rim=pow(1.-clamp(dot(v,normal),0.,1.),3.);
   vec3 tint=vec3(.021,.049,.094)*smoothstep(-.15,.52,refl.y);
   outgoingLight*=${glass ? '0.29' : '.82'};
   outgoingLight+=(localLight+tint)*hemisphereLights[0].skyColor*(${glass ? '.34+rim*.42' : '.041+rim*.183'});
   #include <opaque_fragment>
  `,
        )
    }
    m.customProgramCacheKey = () => (glass ? 'solar-glass' : 'parking-paint')
    return m
  }
  // Replay a single approach in the driveway close-ups. Share the existing
  // pickup mesh and paint probes, including the tire contact shadow.
  const drivewayMotion = group(scene),
    pickup = group(drivewayMotion)
  pickup.visible = false
  let driveStart = 0
  const roadShadow = new T.Mesh(patch, contact(0.86, 9))
  roadShadow.rotation.x = -Math.PI / 2
  roadShadow.position.y = 0.026
  roadShadow.scale.set(3.7, 8.26, 1)
  pickup.add(roadShadow)
  for (const hq of [false, true]) {
    const env = hq ? hqProbe : probe
    const enamel = carFinish(false, env),
      glazing = carFinish(true, env)
    fleet.forEach((model, i) => {
      const cars = parked.filter((b) => b.hq === hq && b.kind === i)
      if (!cars.length) return
      for (const [part, material] of [
        ['Body', enamel],
        ['Glass', glazing],
        ['Trim', satin],
      ]) {
        if (!hq && model === 'CrewCab') {
          const piece = new T.Mesh(lib[model + part], material as T.Material)
          piece.receiveShadow = true
          piece.castShadow = !software
          pickup.add(piece)
        }
        instanced(lib[model + part], material, cars, (o, b, batch, j) => {
          o.position.set(b.cx, lotY, b.cz)
          o.rotation.y = b.angle
          if (part === 'Body') batch.setColorAt(j, new T.Color(finishes[b.col]))
        })
      }
    })
  }

  function plantView(): void {
    const pos = camera.position
    const air = motion.wind(
      simulation,
      reading?.wind_speed_10m ?? (weather === 2 ? 35 : 14),
      reading?.wind_direction_10m ?? 325,
    )
    const w = new Float32Array(motion.memory.buffer, air, 8)
    breeze.value.fromArray(w)
    gust.value.fromArray(w, 4)
    for (const node of plantNodes) {
      const { x, z, y, wood, crown, name, level } = node
      const distance = (pos.x - x) ** 2 + (pos.z - z) ** 2 + (pos.y - y) ** 2
      const close = name === 'Date' ? 32 : 24
      let d = distance < (close + (level === 0 ? 3 : 0)) ** 2 ? 0 : distance < (level < 2 ? 89 : 79) ** 2 ? 1 : 2
      if (d === 0 && !lib[name + 'Wood0']) {
        loadNearbyTrees()
        d = 1
      }
      if (d === level) continue
      wood.geometry = lib[name + 'Wood' + d]
      crown.geometry = lib[name + 'Leaves' + d]
      if (!d) nearFoliage.add(wood, crown)
      else if (!level) stillPlants.add(wood, crown)
      node.level = d
    }
  }

  const mix = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.93,
    map: mats.ground.map.clone(),
    color: new T.Color(1.42, 1.42, 1.42),
  })
  mix.map.repeat.set(1, 1)
  mix.map.needsUpdate = true
  function part3(key: string, parent: T.Object3D = scene, x = 0, y = 0, z = 0) {
    let m = new T.Mesh(lib[key], key === 'Hollowcore' ? mix : equipment)
    m.position.set(x, y, z)
    m.castShadow = m.receiveShadow = true
    parent.add(m)
    return m
  }
  function group(p: T.Object3D = scene) {
    let o = new T.Group()
    p.add(o)
    return o
  }
  function block(x: number, z: number, w: number, d: number) {
    obstacles.push([x - w * 0.5 - 0.45, x + w * 0.5 + 0.45, z - d * 0.5 - 0.45, z + d * 0.5 + 0.45])
  }
  let beds = []
  function pile(x, z, n, scale = 1) {
    block(x, z, 2.55, 14 * scale)
    for (let i = 0; i < n; i++) {
      let m = new T.Matrix4().makeScale(1, 1, scale)
      m.setPosition(x + rand() * 0.06, 0.45 + i * 0.51, z + rand() * 0.23)
      beds.push(m)
      for (let k of [-1, 1]) box(x, 0.19 + i * 0.51, z + k * 5 * scale, 2.51, 0.105, 0.18, 0x795d41)
    }
  }
  // The open-ended Hollowcore bays have exposed red steel posts and bridge rails.
  hall(142, 242, 52, 96, 17, 2)
  for (let x of [116, 142, 168]) {
    for (let z = 138; z <= 194; z += 8) {
      box(x, 7.8, z, 0.74, 15.6, 0.71, 0xb35139)
      for (let s of [-1, 1]) box(x + s * 0.4, 7.8, z, 0.12, 15.6, 1.08, 0x9c3826)
      box(x, 0.4, z, 1.5, 0.79, 1.55, 0xa19c92)
      box(x, 14.7, z, 1.9, 1.2, 1.25, 0x914231)
    }
    box(x, 15.68, 166, 1.05, 0.7, 57, 0x9f4a34)
    box(x, 16.13, 166, 0.46, 0.23, 57, steel)
    box(x, 10.56, 166, 0.72, 0.32, 57, 0x973829)
  }
  for (let x of [119, 122.1, 125.2, 134, 137.1, 145, 148.1, 151.2, 160.6, 163.7]) {
    for (let z of [146, 163, 180]) {
      let n = 3 + Math.floor(rand() * 6),
        l = 0.8 + rand() * 0.32
      if (!(z === 163 && x === 151.2)) pile(x, z, n, l)
      else {
        for (let j = 0; j < n; j++) (rand(), rand())
      }
    }
  }
  for (let x of [129, 155.9]) for (let s of [-1, 1]) box(x + s * 2.12, 0.23, 166, 0.17, 0.29, 56, steel)
  part3('Extruder', scene, 155.9, 0.25, 177).rotation.y = Math.PI
  block(155.9, 177, 5, 7)
  sign(142.8, 16.9, 291, factoryNames.hollowcore, 18, 4.14)
  for (let s of [-1, 1]) {
    box(142 + s * 21, 9, 290.8, 0.8, 18, 0.71, steel)
  }
  for (let x of [95, 115, 169, 184]) {
    box(x, 4.52, 289, 0.25, 9, 0.25, silver)
    box(x, 9, 289, 1.12, 0.35, 0.44, steel)
  }
  // Clear the crane runways and use several precast profiles from the yard photos.
  const railCenters = bayCenters.flatMap((x) => [x - 28, x + 28])
  box(147, 0.115, 335, 17, 0.07, 35.8, 0xb6aa99, 'concrete')
  box(118, 0.115, 430, 34, 0.07, 38, 0xb6aa99, 'concrete')
  for (const [x, z, d] of [[156, 384, 28]]) {
    box(x, 0.139, z, 5.2, 0.116, d, 0x988f82, 'concrete')
    for (const side of [-1, 1]) box(x + side * 2.28, 0.202, z, 0.094, 0.01, d - 0.28, 0xf2c651)
  }
  for (let x of railCenters) {
    box(x, 0.18, 382, 0.72, 0.23, 145, 0x5f5b58)
    box(x, 0.31, 382, 0.24, 0.19, 145, silver)
    for (let z = 311; z < 455; z += 2.5) box(x, 0.195, z, 1.21, 0.11, 0.22, steel)
  }
  // Individual stacks are instanced in the existing spatial cells. Use one
  // collision rectangle per bundle, including for open window frames.
  const precastTints = [0xfffdf6, 0xe0d6c1, 0xfff8ec, 0xf8f8fc, 0xc1bfbb, 0xe8e5e0]
  const formTints = [0x5d727d, 0x965f43, 0x417896, 0x786458, 0x8a7664, 0x4e6574]
  for (const { x, z, w, d, kind, n, tint, offset } of stock) {
    const first = obstacles.length,
      col = precastTints[tint]
    const y0 = z > 402 && x > 230 ? 0.187 : 0.107
    box(x, y0 - 0.012, z, w + 0.43, 0.024, d + 0.41, 0x736b60)
    const foot = (y: number, h: number, span: number, depth: number) => {
      for (const sign of [-1, 1]) box(x + sign * span * 0.346, y + h * 0.5, z, 0.24, h, depth, 0x896747)
    }
    if (kind === 'wall' || kind === 'column' || kind === 'form') {
      const form = kind === 'form',
        wall = kind === 'wall',
        lanes = Math.max(2, Math.floor(w / (wall ? 1.12 : form ? 2.28 : 1.56)))
      for (const side of [-1, 1]) box(x, 0.32, z + side * d * 0.36, w, 0.45, 0.43, steel)
      for (let j = 0; j < lanes; j++) {
        const span = w / lanes,
          u = x - w / 2 + span * (j + 0.5)
        const length = d * (0.86 + 0.135 * Math.abs(Math.sin(j + offset * 5)))
        if (form) {
          const c = formTints[(j % 3 === 0 ? tint + 1 : tint) % 6]
          box(u, 0.95, z, span * 0.91, 1.16, length, c, 'metal')
          box(u, 1.54, z, span * 0.72, 0.053, length - 0.32, 0x564b42)
          if ((tint + j) % 4 === 0) {
            box(u, 1.72, z, span * 0.94, 0.35, length * 0.91, tint % 2 ? 0x2c7799 : 0x436990, 'metal')
            for (const side of [-1, 1]) box(u, 1.925, z + side * length * 0.28, span * 0.95, 0.08, 0.14, 0xcaa673)
          } else {
            for (let k = -2; k <= 2; k++) box(u, 1.62, z + length * k * 0.195, span * 0.94, 0.16, 0.16, 0x99765e)
            for (const side of [-1, 1]) box(u + side * span * 0.35, 1.75, z, 0.12, 0.19, length, 0x995733)
          }
        } else if (wall) {
          const h = 3.8 + n * 0.31 + 0.22 * Math.sin(j * 4)
          box(u, h / 2 + 0.47, z, 0.59, h, length, col, 'concrete')
          for (const side of [-1, 1]) box(u, h + 0.5, z + side * length * 0.32, 0.21, 0.08, 0.29, steel)
        } else {
          for (let k = 0; k < Math.ceil(n * 0.65); k++) {
            box(u, 1.03 + k * 1.14, z, span * 0.89, 1.01, length, col, 'concrete')
            if (k)
              for (const side of [-1, 1])
                box(u, 0.464 + k * 1.14, z + side * length * 0.35, span * 0.84, 0.148, 0.24, 0x81684c)
          }
        }
      }
    } else if (kind === 'plank') {
      const lanes = Math.max(2, Math.round(w / 2.34)),
        step = w / lanes
      for (let j = 0; j < lanes; j++) {
        const a = x + step * (j + 0.5 - lanes / 2),
          count = n + (j % 3)
        for (let k = 0; k < count; k++) {
          box(a, 0.49 + k * 0.56, z, step - 0.11, 0.452, d, col, 'concrete')
          for (const side of [-1, 1])
            box(a, 0.207 + k * 0.56, z + side * d * 0.34, step - 0.15, 0.115, 0.21, 0x856745)
        }
      }
    } else {
      const count = n + (offset > 0.65 ? 1 : 0),
        h = 0.48 + offset * 0.32,
        rim = w * (0.14 + offset * 0.18),
        web = d * 0.21
      for (let j = 0; j < count; j++) {
        const y = y0 + j * (h + 0.145)
        foot(y, 0.145, w, d - 0.12)
        const center = y + 0.145 + h * 0.5,
          u = x + 0.06 * Math.sin(j + offset)
        if (kind === 'frame') {
          for (const s of [-1, 1]) {
            box(u + s * (w - rim) * 0.5, center, z, rim, h, d, col, 'concrete')
            box(u, center, z + s * (d - web) * 0.5, w - rim * 2, h, web, col, 'concrete')
          }
        } else box(u, center, z, w, h, d, col, 'concrete')
      }
      const top = y0 + count * (h + 0.145)
      for (const s of [-1, 1])
        for (const k of [-1, 1]) box(x + s * w * 0.395, top + 0.014, z + k * d * 0.381, 0.19, 0.049, 0.21, 0x716f6a)
      if (kind === 'panel' && offset > 0.56 && w > 5 && z < 440) {
        const deck = top + 0.15
        for (const side of [-1, 1]) box(x + side * w * 0.27, top + 0.075, z, 0.18, 0.15, d * 0.89, 0x957552)
        const qty = 1 + (tint % 3)
        for (let j = 0; j < qty; j++) {
          const span = (d * 0.68) / qty,
            dz = z + span * (j - (qty - 1) / 2)
          box(x, deck + 0.28, dz, w * 0.74, 0.56, span - 0.12, 0xf7f6f3, 'concrete')
          for (const side of [-1, 1]) box(x + side * w * 0.226, deck + 0.57, dz, 0.18, 0.04, 0.18, 0x777672)
        }
      } else if (offset > 0.54)
        for (const s of [-1, 1]) box(x + s * w * 0.38, top + 0.074, z, 0.18, 0.15, d * 0.89, 0x947754)
      if (n % 2 === 0)
        box(x + w * 0.28, top - h * 0.48, z + d * 0.5 + 0.01, 0.7, 0.23, 0.05, tint % 2 ? 0xac4932 : 0x467089)
    }
    obstacles.length = first
    block(x, z, w, d)
  }
  // Dusty cross lane and low-sheen wheel paths visible between precast runs.
  const yardLanes = [
    [164, 360],
    [187, 354],
    [215, 337],
    [237, 323],
    [265, 328],
    [290, 334],
    [357, 340],
    [368, 340],
  ]
  for (let i = 1; i < yardLanes.length; i++) {
    const [x, z] = yardLanes[i - 1],
      [u, v] = yardLanes[i]
    const angle = Math.atan2(z - v, u - x),
      length = Math.hypot(u - x, v - z)
    box((x + u) / 2, 0.096, (z + v) / 2, length + 0.6, 0.045, 6.25, 0x978e7f, 'concrete', cube, 0, angle)
  }
  for (const x of [...bayCenters.flatMap((x) => [x - 13, x + 11]), 105, 368]) {
    const mainRoad = x === 105 || x === 180 || x === 221 || x === 368
    const depth = mainRoad ? (x === 105 ? 98 : 136) : 93
    const start = 309
    const surface = mainRoad ? (x === 105 || x === 368 ? 0.203 : 0.14) : 0.124
    if (!mainRoad) box(x, 0.1, start + depth / 2, 6.25, 0.045, depth, 0x999389, 'concrete')
    for (const side of [-1, 1])
      box(x + side * 1.58, surface + 0.004, start + depth / 2, 0.61, 0.008, depth, 0x827e76, 'concrete')
  }
  // One rail-mounted gantry per loading aisle. The yard footprint stays unchanged.
  for (const x of bayCenters) {
    box(x, 0.131, 428, 53.5, 0.106, 52.4, 0xaba494, 'concrete')
    for (const dx of [-13, 11]) {
      box(x + dx, 0.179, 431, 8.6, 0.037, 46, 0x9b978e, 'concrete')
      for (let edge of [-4.1, 4.1]) box(x + dx + edge, 0.205, 432, 0.16, 0.017, 42, 0xf2c651)
    }
    // Leave room for the inside wheels as the trailer follows the loaded turn.
    for (const [a, b, z] of [
      [-1, 2.1, 423.3],
      [2.9, -4.2, 432],
    ]) {
      pile(x + a, z, 5, 0.49)
      pile(x + b, z, 4, 0.49)
    }
    pile(x, 435, 3, 0.49)
    for (let k of [-1, 1])
      for (let j = 0; j < 2; j++) box(x, 0.195, 435 + k * 5.48 + j * 0.42, 6.5, 0.025, 0.168, 0xf3ba4a)
    for (const dx of [-4.4, -1.42, 1.54]) pile(x + dx, 441.65, 4, 0.38)
    pile(x - 4.4, 423.3, 5, 0.49)
    // Curved wheel marks along the actual 12 m radius turn.
    for (const offset of [-1.6, 1.6])
      for (let j = 0; j < 24; j++) {
        const t = (Math.PI * (j + 0.5)) / 24,
          radius = 12 + offset
        box(
          x - 1 - radius * Math.cos(t),
          0.201,
          420 - radius * Math.sin(t),
          0.53,
          0.014,
          radius * 0.135,
          0x999388,
          'concrete',
          cube,
          0,
          -t,
        )
      }
    box(x - 13, 0.221, 419, 7.89, 0.027, 0.344, white)
    for (let i = 0; i < 7; i++) {
      let z = 423 + i * 2.66
      for (let k of [-1, 1]) box(x - 13 + k * 3.2, 0.22, z, 0.15, 0.019, 1.35, cream)
    }
    const n = x === 258 ? '01' : '02'
    const signZ = 442
    box(x - 5.55, 1.85, signZ, 0.123, 3.58, 0.123, steel)
    sign(x - 5.55, 3.22, signZ + 0.135, 'Bay ' + n, 5.49, 1.22)
    for (let s of [-1, 1])
      for (let z of [425.5, 439]) {
        const u = x - 13 + s * 4.12
        box(u, 0.258, z, 0.56, 0.112, 0.56, dark)
        box(u, 0.683, z, 0.52, 0.84, 0.52, 0xe85816, 'plain', cone, Math.PI)
        box(u, 0.715, z, 0.247, 0.14, 0.247, white, 'plain', cyl)
      }
  }
  // Two-way road between the parking rows and the crane runways.
  box(271, 0.16, 462.6, 150, 0.064, 19.72, 0x767571, 'concrete')
  box(194.5, 0.161, 475, 30, 0.062, 20.5, 0x767571, 'concrete')
  for (let x = 218; x < 337; x += 6) box(x, 0.224, 464.75, 3.4, 0.023, 0.17, white)
  for (let z of [461.5, 468])
    for (let x of [224, 287]) {
      const dir = z === 461.5 ? 1 : -1
      box(x, 0.225, z, 4.13, 0.018, 0.32, white)
      for (let s of [-1, 1])
        box(x + dir * 1.43, 0.228, z + 0.535 * s, 1.77, 0.021, 0.305, white, 'plain', cube, 0, s * dir * 0.704)
    }
  // An opaque, off-site transfer shed masks resetting the vehicles between demonstration trips.
  box(194.5, 0.127, 573, 41, 0.127, 50, 0x706c67, 'concrete')
  box(194.5, 10.55, 578, 40, 0.73, 44, 0xbdb6a7, 'metal')
  for (let x of [175, 214]) box(x, 5.28, 578, 0.65, 10.32, 44, 0xb3aaa0, 'concrete')
  box(194.5, 5.28, 599, 39, 10.32, 0.65, 0xb3aaa0, 'concrete')
  box(194.5, 9.15, 556, 39, 2.6, 0.8, 0x66615f, 'metal')
  for (let i = 0; i < beds.length; i += 24) {
    let chunk = beds.slice(i, i + 24),
      mesh = new T.InstancedMesh(lib.Hollowcore, mix, chunk.length)
    chunk.forEach((m, k) => mesh.setMatrixAt(k, m))
    mesh.receiveShadow = true
    mesh.castShadow = true
    scene.add(mesh)
  }
  function placard(text, x, y, z, w, h, parent, back = false) {
    const num = text.split('•')[1]?.trim()
    const m = num ? board('Gantry ' + num, w, h) : board('', w, h, 'equipment')
    parent.add(m)
    m.position.set(x, y, z)
    if (back) m.rotation.y = Math.PI
  }
  const gantries = []
  const overhead = group()
  placard('RECAFCO', 0, 17.1, -2.71, 6.7, 1.49, overhead, true)
  function fixed(x, y, z, w, h, d, color) {
    let m = new T.Mesh(cube, new T.MeshStandardMaterial({ color }))
    m.scale.set(w, h, d)
    m.position.set(x, y, z)
    m.castShadow = true
    overhead.add(m)
  }
  for (let z of [-2, 2]) {
    fixed(0, 16.93, z, 25.85, 1.24, 1.35, 0xeeb518)
    for (let y of [16.25, 17.54]) fixed(0, y, z, 25.95, 0.13, 1.61, 0xd3971e)
  }
  fixed(0, 18, 0, 4, 1.1, 5.2, 0xf3ad2b)
  for (let s of [-1, 1]) fixed(s * 0.65, 13.95, 0, 0.078, 6.8, 0.075, dark)
  fixed(0, 10.31, 0, 2.3, 0.94, 0.96, 0xf9b229)

  const ropeMaterial = new T.MeshStandardMaterial({ color: 0x222323 })
  await checkpoint('Setting up the cranes…')
  const staff = teams(part3)
  const yardMachines = group()
  // The same spreader and slab datum are used by both types of crane.
  function spreader(lift: T.Group) {
    part3('YardSpreader', lift)
    return [-1, 1].map((k) => {
      const jaw = part3('YardGrip', lift)
      jaw.rotation.y = k > 0 ? 0 : Math.PI
      return jaw
    })
  }
  function grip(hoist, amount: number, twist = 0) {
    hoist.lift.rotation.y = twist
    hoist.jaws.forEach((jaw, k) => (jaw.position.x = (k ? 1 : -1) * (1.741 - 0.357 * amount)))
  }
  for (let i = 0; i < 2; i++) {
    let body = group(),
      carriage = group(body),
      lift = group(carriage)
    body.position.x = bayCenters[i]
    placard('RECAFCO   •   0' + (i + 1), -18.35, 20.24, 1.91, 11, 2.49, body)
    part3('Gantry', body)
    part3('Trolley', carriage)
    const jaws = spreader(lift)
    const ropes = []
    for (let s of [-1, 1])
      for (let j of [-1, 1]) {
        let rope = new T.Mesh(cyl, ropeMaterial)
        rope.position.set(0.72 * s, 0, j * 0.42)
        carriage.add(rope)
        ropes.push(rope)
      }
    gantries.push({ body, carriage, lift, ropes, jaws })
  }

  const vehicleContact = contact(0.74, 19)
  function footprint(parent, x, y, z, w, d) {
    const m = new T.Mesh(patch, vehicleContact)
    m.rotation.x = -Math.PI / 2
    m.position.set(x, y, z)
    m.scale.set(w, d, 1)
    parent.add(m)
    return m
  }
  function mobileCrane(name: string, x: number, z: number, floor: number) {
    part3('RoadCarrier', scene, x, floor, z)
    block(x, z + 0.97, 3.86, 12.3)
    footprint(scene, x, floor + 0.012, z + 1, 6, 17)
    for (const dz of [-4.19, 4.34]) {
      block(x, z + dz, 11.4, 1.45)
      for (const s of [-1, 1]) footprint(scene, x + s * 4.88, floor + 0.014, z + dz, 2.6, 2.3)
    }
    const pivot = group(yardMachines)
    pivot.position.set(x, floor + 2.5, z)
    part3(name + 'House', pivot)
    placard('RECAFCO', 0, 1.36, -3.7, 2.67, 0.754, pivot, true)
    const boom = part3(name + 'Boom', pivot, 0, 1, 0)
    const lift = group(yardMachines),
      jaws = spreader(lift)
    const cables = [-1, 1].map((s) => {
      const line = new T.Mesh(cyl, ropeMaterial)
      line.position.x = s * 0.173
      pivot.add(line)
      return line
    })
    const ram = group(pivot)
    ram.position.set(0, 0.27, 2.32)
    const sleeve = new T.Mesh(cyl, new T.MeshStandardMaterial({ color: 0x363c47 }))
    const rod = new T.Mesh(cyl, new T.MeshStandardMaterial({ color: 0xc7cbd1, metalness: 0.32 }))
    ram.add(sleeve, rod)
    sleeve.scale.set(0.436, 3.23, 0.436)
    sleeve.position.y = 1.615
    // Inverse kinematics at the sheave, with a vertical fall to the swivel.
    function pose(X: number, Y: number, Z: number, closure: number, twist = 0) {
      const dx = X - x,
        dz = Z - z,
        radius = Math.hypot(dx, dz)
      const rise = Math.sqrt(33 * 33 - radius * radius)
      pivot.rotation.y = Math.atan2(dx, dz)
      boom.rotation.x = -Math.atan2(rise, radius)
      const dy = 0.73 + (6.1 * rise) / 33,
        reach = (6.1 * radius) / 33 - 2.32
      ram.rotation.x = Math.atan2(reach, dy)
      const length = Math.hypot(dy, reach)
      rod.scale.set(0.283, length - 3, 0.283)
      rod.position.y = (length + 3) / 2
      const drop = pivot.position.y + 1 + rise - Y
      for (const line of cables) {
        line.scale.set(0.061, drop, 0.061)
        line.position.y = 1 + rise - drop / 2
        line.position.z = radius
      }
      lift.position.set(X, Y, Z)
      grip({ lift, jaws }, closure, twist)
    }
    return { pivot, boom, lift, jaws, pose }
  }
  const mobileLifts = mobilePads.map((pad, i) => {
    const crane = mobileCrane(i ? 'Gold' : 'Rose', pad.x, pad.z, 0.15)
    const slab = part3('Hollowcore', yardMachines)
    slab.scale.z = 0.49
    for (const [x, z] of [pad.from, pad.to]) {
      for (const side of [-1, 1]) box(x, 0.45, z + side * 2.48, 2.74, 0.6, 0.394, 0x87613f)
    }
    return { crane, slab, offset: i ? 21 : 8 }
  })
  const forklifts = (['z', 'x'] as const).map((axis, k) => {
    const x = k ? 226.4 : 156
    const root = group(yardMachines)
    root.position.set(x, k ? 0.15 : 0.197, k ? 306 : 0)
    if (k) root.rotation.y = Math.PI / 2
    part3('ForkTruck' + k, root)
    staff.add(root, 'drive', 0, 0, 0, 0, k ? 1 : 0, k)
    footprint(root, 0, 0.022, 0, 3.15, 5.1)
    const wheels = []
    for (const s of [-1, 1])
      for (const z of [-1.125, 0.98]) {
        wheels.push(part3('LiftTyre', root, s * 0.82, 0.452, z))
        footprint(root, s * 0.82, 0.014, z, 1.12, 1.56)
      }
    const carriage = part3('ForkSlide', root)
    const pallet = part3('BlockPallet', yardMachines, x)
    const shade = footprint(yardMachines, x, 0.214, 0, 2.8, 2.54)
    if (k) {
      pallet.rotation.y = Math.PI / 2
      shade.position.y = 0.17
    }
    return { root, carriage, wheels, pallet, shade, axis }
  })
  const serviceCrane = loadingRig(scene, yardMachines, part3, block, footprint)
  function yardCycle(p: Float32Array) {
    serviceCrane.pose(p)
    for (const { crane, slab, offset: n } of mobileLifts) {
      crane.pose(p[n], p[n + 4], p[n + 1], p[n + 3])
      slab.position.set(p[n], p[n + 2], p[n + 1])
    }
    forklifts.forEach(({ root, carriage, wheels, pallet, shade, axis }, i) => {
      const n = 13 + 4 * i
      root.position[axis] = p[n]
      carriage.position.y = p[n + 1]
      pallet.position.copy(root.position)
      pallet.position[axis] = p[n + 2]
      pallet.position.y += p[n + 3]
      shade.position.set(pallet.position.x, shade.position.y, pallet.position.z)
      for (const wheel of wheels) wheel.rotation.x = p[n] / 0.452
    })
  }
  // Interior production lines. Distances are diagram units, including the walkways.
  interface Shop {
    name: string
    x: number
    f: number
    w: number
    d: number
    h?: number
    step?: number
    levels?: number
    stations: string[][]
  }
  await checkpoint('Preparing production lines…')
  const shops: Shop[] = [
    {
      name: factoryNames.precast,
      x: 290,
      f: 235,
      w: 110,
      d: 92,
      h: 14.4,
      step: 20,
      stations: [
        [
          'Steel mesh',
          'A machine welds the steel mesh. Small supports keep it away from the sides of the mould.',
          '014',
          'Steel cage welding',
        ],
        [
          'Pouring concrete',
          'A moving container pours concrete around the steel mesh.',
          '002',
          'Precast production bays',
        ],
        [
          'Smoothing the surface',
          'A vibrating bar levels the concrete. The panel stays in the mould while it hardens.',
          '016',
          'Reinforcement work',
        ],
        [
          'Lifting the panel',
          'Once the panel is strong enough, the crane lifts it by its built-in anchors and moves it to a rack.',
          '000',
          'Panel storage and gantry crane',
        ],
      ],
    },
    {
      name: factoryNames.grc,
      x: 437,
      f: 306.5,
      w: 105,
      d: 73,
      h: 16,
      step: 15,
      stations: [
        [
          'Mixing mortar',
          'GRC means glass fibre reinforced concrete. First, the mixer blends cement, sand and water to make mortar.',
          '108',
          'GRC workshop and mould tables',
        ],
        [
          'Spraying glass fibres',
          'The spray head adds thin layers of mortar and chopped glass fibres. These fibres help strengthen the concrete.',
          '100',
          'GRC moulding tables',
        ],
        [
          'Removing air bubbles',
          'A roller presses the wet layers together to push out trapped air.',
          '101',
          'Curved architectural mould',
        ],
        [
          'Decorative panels',
          'Once the panel hardens, a crane lifts it onto a frame for finishing and checking.',
          '102',
          'GRC geometric screen',
        ],
      ],
    },
  ]
  mats.lamp = new T.MeshBasicMaterial()
  const shopMotion = group(),
    cycles = [staff.update]
  const iron = 0x39434a,
    orange = 0xe89517,
    ochre = 0xf7ba32,
    rust = 0x8c4634,
    teal = 0x24676a
  const workLights = [0, 1, 2].map((_, i) => {
    let l = new T.PointLight(i === 1 ? 0xffe0af : 0xe1f0ff, 0, 31, 2)
    scene.add(l)
    return l
  })
  const shadowCanvas = document.createElement('canvas')
  shadowCanvas.width = shadowCanvas.height = 128
  const ctx = shadowCanvas.getContext('2d')
  ctx.filter = 'blur(9px)'
  ctx.fillRect(16, 16, 96, 96)
  const ao = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(shadowCanvas),
    transparent: true,
    opacity: 0.63,
    depthWrite: false,
  })
  function shade(x, z, w, d) {
    let m = new T.Mesh(new T.PlaneGeometry(w * 1.42, d * 1.43), ao)
    scene.add(m)
    m.position.set(x, 0.167, z)
    m.rotation.x = -Math.PI / 2
  }
  function label(text, x, y, z, w, h, id = 0, back = false) {
    const title = text.replace(/^RECAFCO\s*\/\s*/, '')
    const kind = text === 'RECAFCO' ? 'equipment' : w < 4.2 && !id ? 'small' : id ? 'station' : 'entrance'
    const m = board(title, w, h, kind, id)
    scene.add(m)
    m.position.set(x, y, z)
    box(x, y, z + (back ? 0.1 : -0.1), w + 0.04, h + 0.04, 0.15, iron)
  }
  function workshop({ x, f, w, d, h, stations, step, name }: Shop, g: number) {
    let z = f - d / 2,
      back = f - d,
      W = w / 2,
      span = w / 3,
      col = g ? 0x73604d : rust,
      base = g ? 0xd6b39a : 0xbfb8a7
    // Tiled floor with machine footprints and expansion joints
    for (let a = -5; a <= 5; a++)
      for (let j = 0; j < 9; j++)
        box(
          x + (a * w) / 11,
          0.1,
          f - ((j + 0.5) * d) / 9,
          w / 11 - 0.034,
          0.12,
          d / 9 - 0.035,
          pick([0xaca79e, 0xb9b5aa, 0xaea9a1, 0xb6b2a9]),
          'concrete',
        )
    box(x, 0.163, z, 5.9, 0.009, d, 0x61756f, 'concrete')
    for (let s of [-1, 1]) {
      box(x + s * 3, 0.175, z, 0.17, 0.02, d, ochre)
      if (!g || s < 0) box(x + s * W, h / 2, z, 0.38, h, d, cream, 'metal')
      if (!g || s < 0) box(x + s * (W - 0.22), 2.85, z, 0.32, 5.7, d, base, 'concrete')
      if (g) {
        box(x + (s * (W + 7)) / 2, h / 2, f, W - 7, h, 0.32, cream, 'metal')
        box(x + (s * (W + 7)) / 2, 2, f + 0.14, W - 7, 4, 0.33, base, 'concrete')
        box(x + s * W * 0.51, h * 0.7, f + 0.19, W - 0.3, 2.1, 0.1, 0xd7b66c)
        box(x + s * 7, 5.6, f, 0.62, 11.2, 0.7, col)
        for (let k = 0; k < 6; k++)
          box(x + s * 7, 0.46 + k * 0.41, f + 0.36, 0.64, 0.41, 0.11, k % 2 ? dark : ochre)
      }
      box(x + s * span * 0.5, h - 5, z, 0.55, 0.94, d, iron)
      box(x + s * span * 0.5, h - 4.5, z, 0.23, 0.13, d, silver)
      if (!g || s < 0)
        for (let j = 0; j < 7; j++) {
          box(x + s * (W - 0.3), h - 4, back + 7 + (j * d) / 7, 0.15, 2.2, 6, 0xdcefff, 'lamp')
          for (let k of [-1, 0, 1])
            box(x + s * (W - 0.42), h - 4, back + 7 + (j * d) / 7 + k * 1.52, 0.16, 2.4, 0.1, steel)
        }
    }
    for (let i = 6; i < d; i += 7)
      for (let s of [-1, 1]) box(x + s * 0.54, 0.183, f - i, 1.4, 0.012, 0.19, cream, 'plain', cube, 0, -s * 0.52)
    if (g) grcEnvelope(box)
    else {
      box(x, h / 2, back, w, h, 0.4, cream, 'metal')
      box(x, 3, back + 0.25, w, 6, 0.37, base, 'concrete')
    }
    if (g) box(x, (h + 10) / 2, f, 14, h - 10, 0.37, cream, 'metal')
    if (g) box(x, 10.1, f, 15, 0.45, 0.82, iron)
    label(name + '   /   Production', g ? 432 : x, 7.6, back + 0.32, g ? 14 : 15.5, 2.5)
    if (!g) {
      for (let z = 144; z < 235; z += 10) {
        for (let i = 0; i < 4; i++) {
          const l = baysPC[i],
            r = baysPC[i + 1],
            mid = (l + r) / 2
          if (z < 234) box(l, 7.1, z, 0.37, 14.2, 0.39, steel)
          for (const u of [l, r]) {
            bar(u, 14.04, z, mid, 16.28, z, 0.34, iron)
            if (i > 0) box((mid + u) / 2, 14.27, z, 3.3, 0.1, 0.36, 0xfbf0ca, 'lamp')
          }
        }
      }
    }
    if (g)
      for (let a of [-1, 0, 1]) {
        let X = x + span * a
        for (let j = 0; j <= 8; j++) {
          let Z = f - (d * j) / 8
          box(X, h - 2, Z, span, 0.28, 0.26, col)
          for (let i = 0; i < 16; i++) {
            let l = -span * 0.5 + (i * span) / 16,
              q = l + span / 16
            bar(
              X + l,
              i % 2 ? h + 0.94 - Math.abs(l) * 0.084 : h - 2,
              Z,
              X + q,
              i % 2 ? h - 2 : h + 0.94 - Math.abs(q) * 0.084,
              Z,
              0.14,
              col,
            )
          }
          for (let s of [-1, 1]) {
            let b = X + (s * span) / 2
            if ((a === 0 || a === s) && !(g && (b > x + W - 0.5 || (j === 8 && a === 0)))) {
              box(b, h / 2, Z, 0.68, h, 0.43, col)
              for (let v of [-1, 1]) box(b + v * 0.33, h / 2, Z, 0.12, h, 0.83, col)
              box(b, 1.05, Z, 1.12, 2.1, 1.17, base, 'concrete')
              for (let k = 0; k < 5; k++) box(b, 2.35 + k * 0.34, Z, 0.88, 0.34, 0.86, k % 2 ? dark : ochre)
              shade(b, Z, 2, 2)
            }
            box(X + s * 7, h - 2.65, Z, 4, 0.15, 0.65, steel)
            box(X + s * 7, h - 2.77, Z, 3.85, 0.12, 0.58, 0xfff2db, 'lamp')
            for (let k of [-1, 1]) box(X + s * 7 + k * 1.78, h - 2.32, Z, 0.034, 0.66, 0.034, iron)
          }
        }
      }
    // Production tables, racks and stored products in adjacent bays
    for (let j = 0; j < 4; j++) {
      let Z = f - 14 - j * step
      for (let a of [-42, -28, 11, 28, 42]) {
        if (!g && a === -42) continue
        let X = x + a
        if (Math.abs(a) === 42 || (a === 11 && j % 2)) {
          if (g) {
            if (a === 11 && j === 1) part3('Mashrabiya', scene, X, 0.38, Z)
            else for (let n = 0; n < 3; n++) part3('Arch', scene, X, 0.28, Z + n * 0.71)
            box(X, 0.22, Z + 0.9, 5.8, 0.24, 2.7, steel)
          } else {
            for (let n = -2; n < 3; n++) {
              for (let s of [-1, 1]) box(X + s * 3.24, 2.65, Z + n * 0.83, 3.04, 5, 0.52, cream, 'concrete')
              for (let y of [0.84, 4.45]) box(X, y, Z + n * 0.83, 3.5, 1.35, 0.52, cream, 'concrete')
            }
          }
          shade(X, Z, 10, 4)
        } else {
          part3(g ? 'TimberForm' : 'SteelForm', scene, X, 0.16, Z)
          for (let n = 0; n < 3; n++) box(X, 1.55 + n * 0.34, Z, 9.52, 0.29, 4, g ? white : 0xb8b4ab, 'concrete')
          shade(X, Z, 10, 5)
        }
        block(X, Z, 10, 5)
      }
      for (let a of [j === 2 ? -21 : 21, 7]) {
        let A = x + a,
          B = Z + 4.7
        if (a === 7) {
          if (g || j % 2) part3('Drums', scene, A, 0.16, B)
          else for (let l = 0; l < 6; l++) box(A, 0.31 + l * 0.33, B, 3.8, 0.27, 2.2, 0xe2dacc, 'concrete')
          shade(A, B, 3.6, 2.45)
          block(A, B, 2.5, 2.45)
        } else {
          const jobs = g
            ? (['sample', 'oil', 'roll', 'read'] as const)
            : (['tighten', 'switch', 'float', 'signal'] as const)
          staff.add(shopMotion, jobs[j], A, 0.16, B, Math.PI, 1 + ((j + g) % 2))
          if (j < 3) block(A, B - 1.03, 1.71, 1.04)
          shade(A, B, 1, 0.68)
          block(A, B, 0.52, 0.52)
        }
      }
      if (j < 3) {
        let A = x - 15.27,
          B = Z + 3.72
        staff.add(shopMotion, j === 0 ? 'switch' : j === 1 ? 'read' : 'signal', A, 0.16, B, Math.PI, (j + 1) % 3)
        if (!j) block(A, B - 0.82, 0.934, 0.29)
        shade(A, B, 1, 0.75)
        block(A, B, 0.56, 0.5)
      }
      let X = x - 10
      let signX = X - (j === 3 ? 3.5 : 0),
        signY = j === 3 ? 7.68 : 5.5
      label(stations[j][0], signX, signY, Z + 3.61, 7.18, 1.18, j + 1)
      for (let k of [-1, 1]) {
        box(signX + k * 3.32, (signY + 9.4) * 0.5, Z + 3.54, 0.041, 9.4 - signY, 0.041, steel)
        box(signX + k * 3.32, 9.4, Z + 3.54, 0.16, 0.17, 0.22, steel)
      }
      box(x, 9.4, Z + 3.54, span, 0.24, 0.3, iron)
      // Marking and a local control cabinet on the far end
      for (let s of [-1, 1]) {
        for (let n = -4; n <= 4; n++) box(X + n * 1.42, 0.17, Z + s * 4, 0.95, 0.016, 0.135, ochre)
        box(X + 6, 0.69, Z + s * 3.5, 0.26, 1.18, 0.26, ochre, 'plain', cyl)
        box(X + 6, 1.07, Z + s * 3.5, 0.27, 0.18, 0.27, dark, 'plain', cyl)
      }
      box(X - 6, 1.45, Z + 2, 1.65, 2.6, 0.89, 0x728181, 'metal')
      box(X - 6, 1.45, Z + 2.46, 1.51, 2.48, 0.063, cream)
      box(X - 6, 1.94, Z + 2.5, 1.04, 0.55, 0.08, glass)
      for (let i = 0; i < 4; i++)
        box(X - 6.4 + i * 0.27, 1.36, Z + 2.53, 0.14, 0.14, 0.13, [red, steel, teal, dark][i])
      shade(X, Z, 10.52, 5.82)
      if (j !== 3)
        for (let a of [-4.6, -2.3, 0, 2.3, 4.6]) for (let s of [-1, 1]) shade(X + a, Z + s * 1.82, 1.33, 1.16)
      if (g && j === 0) shade(X, Z, 6, 5.8)
      block(X, Z, 11, 6.4)
      const machine = group(shopMotion)
      machine.position.set(X, 0.16, Z)
      const assembly = group(machine)
      if (j !== 3 && !(g && j === 0)) part3(g ? 'TimberForm' : 'SteelForm', scene, X, 0.16, Z)
      if (!g && j < 2) part3('Reinforcement', scene, X, 0.16, Z)
      if (j === 3) {
        // Spreader moves on the bridge. Slings shorten on the lift, before transfer.
        const top = h - 5.4
        for (let s of [-1, 1]) {
          box(x, top + 0.84, Z + s * 0.85, span + 1, 1.32, 0.69, orange)
          box(x, top + 0.13, Z + s * 0.85, span + 1, 0.14, 0.76, iron)
          box(x, top + 1.56, Z + s * 0.85, span + 1, 0.13, 0.83, ochre)
        }
        placard('RECAFCO', x, top + 0.85, Z + 1.21, 4.4, 1.01, scene)
        part(assembly, cube, iron, 0, top, 0, 3, 0.77, 2.5)
        let carrier = group(assembly),
          ropes = []
        for (let s of [-1, 1]) {
          let rope = part(assembly, cyl, iron, s, 0, 0, 0.083, 1, 0.083)
          ropes.push(rope)
          part(carrier, cube, dark, s * 3.48, 4.67, 0, 0.072, 1.25, 0.072)
          for (let dir of [0, -2.4]) box(X + s * 3.52 + dir, 0.41, Z, 1, 0.5, 2.15, steel)
        }
        part(carrier, cube, orange, 0, 5.34, 0, 7.72, 0.44, 0.48)
        if (g) part3('Mashrabiya', carrier)
        else {
          for (let s of [-1, 1]) part(carrier, cube, cream, s * 3.3, 2.02, 0, 3.1, 4.05, 0.49)
          for (let y of [0.56, 3.49]) part(carrier, cube, cream, 0, y, 0, 3.5, 1.1, 0.49)
        }
        block(X - 1, Z, 12.7, 2.2)
        for (let s of [-1, 1]) {
          let A = X - 2.4 + s * 3.52
          box(A, 2.05, Z - 0.56, 0.19, 3.64, 0.17, iron)
          bar(A, 3.74, Z - 0.56, A, 0.38, Z - 2.06, 0.17, iron)
          box(A, 0.38, Z - 1.33, 0.24, 0.28, 2.25, steel)
          box(A, 0.78, Z + 0.65, 0.42, 0.58, 0.26, orange)
          block(A, Z - 1.28, 0.75, 2.7)
        }
        box(X - 2.4, 2.7, Z - 0.56, 7.1, 0.18, 0.15, iron)
        let contact = part(assembly, new T.PlaneGeometry(13, 1.5), ao, 0, 0.018, 0, 1, 1, 1)
        contact.rotation.x = -Math.PI / 2
        cycles.push((p) => {
          carrier.position.y = 0.58 + 2.52 * p[60 + g * 2]
          assembly.position.x = -2.4 * p[61 + g * 2]
          contact.scale.y = 1 + carrier.position.y * 0.43
          for (let m of ropes) {
            m.scale.y = top - 5.3 - carrier.position.y
            m.position.y = top - m.scale.y * 0.5
          }
        })
      } else if (g && j === 0) {
        part3('Pan', scene, X, 0.16, Z)
        for (let i = 0; i < 8; i++)
          shade(X + 2 * Math.sin((Math.PI * i) / 4), Z + 2 * Math.cos((Math.PI * i) / 4), 1.23, 1.22)
        placard('RECAFCO', X, 1.37, Z + 2.39, 1.24, 0.34, scene)
        let rotor = part3('Agitator', machine)
        for (let a = 0; a < 3; a++) {
          let b = (a * 2 * Math.PI) / 3
          part(rotor, cube, 0xf86922, 1.78 * Math.cos(b), 2.225, 1.78 * Math.sin(b), 0.2, 0.19, 0.2)
        }
        cycles.push((p) => (rotor.rotation.y = p[55]))
        for (let s of [-1, 1]) {
          box(X + s * 3.91, 1.04, Z - 2, 0.25, 2, 0.25, teal)
          box(X + s * 3.91, 2.93, Z - 2, 1.84, 2, 1.84, cream, 'metal', cyl)
          box(X + s * 3.91, 1.51, Z - 2, 1.84, 0.92, 1.84, steel, 'plain', cone)
          bar(X + s * 3.9, 1.23, Z - 2, X + s * 1.51, 2.2, Z, 0.23, steel)
        }
      } else if (!g && j === 1) {
        part3('Hopper', assembly)
        let fill = part(machine, cube, 0x88837b, 0, 1.374, 0, 1, 0.36, 4.1)
        placard('RECAFCO', 0, 5.58, 1.526, 1.49, 0.41, assembly)
        let pour = part(assembly, cyl, 0x837b71, 0, 2, 0, 0.47, 1.1, 0.47)
        for (let s of [-1, 1]) part(assembly, cyl, iron, s * 0.44, 10.47, 0, 0.069, 6.5, 0.069)
        box(x, 14.45, Z, span, 1.1, 1.05, ochre)
        part(assembly, cube, iron, 0, 13.68, 0, 2, 0.67, 1.5)
        cycles.push((p) => {
          assembly.position.x = 9.1 * (p[52] - 0.5)
          fill.scale.x = Math.max(0.02, 9.6 * p[51])
          fill.position.x = -4.8 + fill.scale.x * 0.5
          fill.visible = p[51] > 0.001
          pour.visible = !!p[53]
          pour.scale.x = 0.45 + Math.sin(p[59] * 3) * 0.038
        })
      } else {
        for (let s of [-1, 1]) box(X, 0.27, Z + s * 2.75, 11, 0.21, 0.19, steel)
        part3('Slide', assembly)
        if (j === 2) {
          box(X, 1.52, Z, 9.63, 0.31, 4.09, g ? 0xddd7c6 : 0x93918c, 'concrete')
          let roller = part(assembly, cyl, g ? 0x8a9b9e : 0x686c6c, 0, 1.79, 0, 0.55, 4.14, 0.55)
          roller.rotation.x = Math.PI * 0.5
          for (let n = -8; n <= 8; n++) part(roller, cyl, 0x50595a, 0, n * 0.056, 0, 1.036, 0.012, 1.036)
          for (let n = 0; n < 8; n++) {
            let a = (n * Math.PI) / 4
            part(roller, cube, g ? 0xb7bfc1 : 0x414849, 0.5 * Math.cos(a), 0, 0.5 * Math.sin(a), 0.058, 0.96, 0.058)
          }
          for (let s of [-1, 1]) part(assembly, cube, teal, 0, 2.13, s * 2.04, 0.19, 0.77, 0.12)
          cycles.push((p) => {
            assembly.position.x = p[g ? 58 : 54]
            roller.rotation.y = -assembly.position.x / 0.275
          })
        } else {
          let head = part3('Tool', assembly)
          // Service hose from carriage to the traversing tool
          let hose = Array.from({ length: 12 }, () => part(assembly, cyl, 0x212528, 0, 0, 0, 0.098, 1, 0.098))
          const upAxis = new V(0, 1, 0)
          const spark = new T.MeshBasicMaterial({ color: g ? 0xe7d9bd : 0xffb226 })
          let trail = new T.InstancedMesh(cube, spark, 68)
          head.add(trail)
          let dot = new T.Object3D()
          let arc = part(head, cyl, new T.MeshBasicMaterial({ color: 0xbbefff }), 0, 1.55, 0, 0.12, 0.29, 0.12)
          if (g) {
            arc.visible = false
            box(X, 1.444, Z, 9.65, 0.16, 4.13, 0xbbb5a6, 'concrete')
            for (let a of [-3, -1, 1, 3]) box(X + a, 1.57, Z, 0.13, 0.19, 4.14, cream)
          }
          cycles.push((p, t) => {
            assembly.position.x = p[g ? 56 : 49]
            head.position.z = p[g ? 57 : 50]
            let prev = new V(0, 3.23, 2.52)
            for (let n = 1; n <= 12; n++) {
              let u = n / 12,
                point = new V(0, 3.22 + Math.sin(Math.PI * u) * 1.2, 2.52 + (head.position.z - 2.52) * u),
                v = point.clone().sub(prev)
              let m = hose[n - 1]
              m.position.copy(prev).lerp(point, 0.5)
              m.scale.y = v.length() + 0.036
              m.quaternion.setFromUnitVectors(upAxis, v.normalize())
              prev = point
            }
            if (!g) arc.scale.x = 0.14 + 0.08 * Math.cos(p[59] * 4)
            for (let i = 0; i < 68; i++) {
              let u = (i * 0.618 + t * (g ? 3.6 : 1.9)) % 1,
                a = i * 2.4,
                rad = g ? 0.55 : u * 0.28 + 0.68
              dot.position.set(
                Math.cos(a) * rad * u,
                g ? 1.7 - u * 0.5 : 1.4 + u * (1 - u) * (i % 6) * 0.63,
                Math.sin(a) * rad * u,
              )
              dot.rotation.set(0, -a, g ? 1 : Math.sin(i) * u * 3)
              dot.scale.set(g ? 0.071 : 0.102, 0.022, 0.022)
              dot.updateMatrix()
              trail.setMatrixAt(i, dot.matrix)
            }
            trail.instanceMatrix.needsUpdate = true
          })
        }
      }
    }
  }
  shops.forEach(workshop)
  const castMap = mats.concrete.map.clone()
  castMap.repeat.set(13, 8)
  castMap.needsUpdate = true
  mats.castFloor = new T.MeshStandardMaterial({ map: castMap, roughness: 0.96 })
  // Occlusion of skylight deep in the open sheds. Blend back to the
  // original work lighting as the visitor enters from the apron.
  for (const m of [mats.plain, mats.concrete, mats.metal, mats.sheet, equipment]) {
    m.onBeforeCompile = (shader) => {
      shader.vertexShader =
        'varying vec3 vShop;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `#include <project_vertex>
      vec4 pcPoint=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      pcPoint=instanceMatrix*pcPoint;
      #endif
      vShop=(modelMatrix*pcPoint).xyz;`,
        )
      shader.fragmentShader =
        'varying vec3 vShop;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
      float pcExtent=mix(235.,274.,1.-smoothstep(260.,262.,vShop.x));
      float pcInside=smoothstep(235.,236.,vShop.x)*(1.-smoothstep(344.,345.,vShop.x))
        *smoothstep(141.,143.,vShop.z)*(1.-smoothstep(pcExtent-26.,pcExtent+1.,vShop.z))
        *(1.-smoothstep(13.7,14.42,vShop.y));
      outgoingLight*=1.-pcInside*mix(.11,.91,smoothstep(235.,286.,cameraPosition.z));
      // Warm spill from translucent roof strips across the west bay.
      float hall=smoothstep(235.,236.,vShop.x)*(1.-smoothstep(261.,265.,vShop.x))
       *smoothstep(142.,144.,vShop.z)*(1.-smoothstep(228.,238.,vShop.z))*(1.-smoothstep(13.9,14.5,vShop.y));
      float stripe=abs(fract((vShop.z-149.+.36*(14.-vShop.y))*.1+.5)-.5);
      float ambient=.58+.42*(1.-smoothstep(.048,.173,stripe))+.17*smoothstep(214.,235.,vShop.z);
      outgoingLight*=mix(vec3(1.),vec3(1.06,1.,.92)*ambient,hall);
      if (hall>.0){
        // Fine aggregate, rubbed metal and dust break up the broad surfaces.
        vec2 uv=vShop.xz+vShop.y*vec2(.42,.83);
        vec3 n=fract(vec3(uv.xyx)*vec3(23.1,19.3,17.1));
        n+=dot(n,n.yzx+33.33);
        float grain=fract((n.x+n.y)*n.z);
        float dirt=sin(uv.x*3.+sin(uv.y*3.25))*sin(uv.y*2.74+sin(uv.x*2.));
        float floorMix=1.-smoothstep(.17,.32,vShop.y);
        float wear=(grain-.5)*.138+dirt*.067;
        outgoingLight*=1.+hall*(wear*(1.+floorMix)-.127*floorMix);
        float green=step(diffuseColor.r*1.45,diffuseColor.g)*step(9.6,vShop.y);
        outgoingLight+=hall*green*vec3(.039,.178,.083);
      }
      
      #include <opaque_fragment>`,
        )
    }
  }
  const outdoor = castingYard(
    scene,
    shopMotion,
    (...a) => {
      const n = obstacles.length
      box(...a)
      obstacles.length = n
    },
    part3,
    block,
    shade,
    staff,
  )
  cycles.push(outdoor.update)
  // Keep clear of forklift paths, gantry rails and the centre of the loading lanes.
  for (const [job, X, Y, Z, dir, suit] of [
    ['read', 242.53, 0.158, 362, -Math.PI / 2, 1],
    ['signal', 267.43, 0.15, 376, -Math.PI / 2, 0],
    ['read', 336.48, 0.158, 364, -Math.PI / 2, 2],
    ['signal', 152.94, 0.197, 389, Math.PI / 2, 1],
    ['read', 492.7, 0.11, 276.8, 1.2, 1],
    ['grind', 496, 0.11, 294.35, 0, 2],
    ['tighten', 504.1, 0.11, 295.16, 0, 1],
  ] as const) {
    staff.add(shopMotion, job, X, Y, Z, dir, suit)
    block(X, Z, 0.59, 0.54)
    if (job === 'tighten' || job === 'grind') block(X, Z + 1.04, 1.7, 0.93)
  }
  const grcStart = obstacles.length
  const footprints: number[][] = []
  grcCourt(scene, box, cyl, part3, (x, z, w, d) => footprints.push([x, z, w, d]))
  // Use one collision box per group of fine details, not each rib and screw.
  obstacles.length = grcStart
  for (const [x, z, w, d] of [
    ...footprints,
    [492.93, 249.4, 4.53, 18.9],
    [495.91, 243.9, 1.7, 7],
    [430, 229, 9, 3],
    [426, 232.6, 4.5, 0.2],
    [433, 232.6, 4.5, 0.2],
    [463, 232.6, 4.5, 0.2],
    [531.3, 231.88, 25.6, 9.54],
    [512.73, 204.66, 20.42, 9.03],
    [533.7, 223, 5.85, 9.2],
    [532, 261, 13, 21],
    [537.5, 282, 13, 23],
    [531.35, 303, 33.41, 11.6],
  ])
    block(x, z, w, d)
  for (let j = 0; j < 3; j++)
    for (const a of [-1, 1])
      for (const b of [-1, 1]) block(496 + 8.1 * j + a * 2.14, 295.7 + 0.81 * j + b * 4.65, 1.21, 1.94)
  // Hollowcore is entered from the open stacking apron. Its casting axes run towards +Z.
  shops.push({
    name: factoryNames.hollowcore,
    x: 142,
    w: 52,
    f: 290,
    d: 96,
    step: 22,
    stations: [
      [
        'Tightening steel cables',
        'A jack pulls the steel cables tight. The concrete will form around them.',
        '008',
        'Hollowcore hall and floor rails',
      ],
      [
        'Shaping the slab',
        'The green machine, called an extruder, moves along the rails. It shapes the concrete and leaves six long holes through the slab.',
        '009',
        'Hollowcore extrusion machine',
      ],
      [
        'Cutting the slab',
        'After the concrete hardens and the steel tension is released, a water-cooled saw cuts the slab to length.',
        '021',
        'Cut slabs and hollow sections',
      ],
      [
        'Overhead cranes',
        'Clamps grip the slab. The crane moves it across the hall and lowers it onto supports.',
        '017',
        'Yellow bridge cranes over the storage bays',
      ],
    ],
  })
  function hollowcoreShop() {
    const bed = 135,
      deck = 0.46,
      clad = 0x9f9b8c,
      beam = 0x735042
    const hc = group(shopMotion)
    function dynamic(parent, x, y, z) {
      let node = group(parent)
      node.position.set(x, y, z)
      return node
    }
    function darken(parent, w, d) {
      let shadow = part(parent, new T.PlaneGeometry(w, d), ao, 0, 0.009, 0, 1, 1, 1)
      shadow.rotation.x = -Math.PI / 2
    }
    function section(x, z, length, height = deck + 0.21, parent: T.Object3D = scene) {
      let unit = part3('Hollowcore', parent, x, height, z)
      unit.scale.z = length / 14
      return unit
    }
    function warning(parent, x, y, z, w) {
      let c = document.createElement('canvas')
      c.width = 384
      c.height = 96
      let g = c.getContext('2d')
      g.fillStyle = '#ffbb1a'
      g.fillRect(0, 0, 384, 96)
      g.fillStyle = '#272821'
      for (let i = -1; i <= 6; i++) {
        g.beginPath()
        g.moveTo(i * 66, 0)
        g.lineTo(i * 66 + 32, 0)
        g.lineTo(i * 66 + 92, 96)
        g.lineTo(i * 66 + 60, 96)
        g.fill()
      }
      let map = new T.CanvasTexture(c)
      map.colorSpace = T.SRGBColorSpace
      let decal = new T.Mesh(new T.PlaneGeometry(w, w * 0.164), new T.MeshBasicMaterial({ map }))
      decal.rotation.y = Math.PI
      decal.position.set(x, y, z)
      parent.add(decal)
    }
    function machineSign(txt: string, x: number, y: number, z: number, w: number, h: number, num = 0) {
      const first = scene.children.length
      label(txt, x, y, z, w, h, num, true)
      scene.children[first].rotation.y = Math.PI
      box(x, y, z + 0.195, w + 0.05, h + 0.05, 0.12, iron)
    }
    // Recessed loading bays, shutter ribs, exposed steel purlins and bands of skylights.
    for (let j = 0; j < 12; j++) {
      let Z = 198 + j * 8
      for (let x of [119.5, 125.5, 131.5, 137.5, 143.5, 149.5, 155.5, 161.5, 166.5])
        box(
          x,
          0.098,
          Z,
          x === 166.5 ? 3.96 : 5.974,
          0.124,
          7.968,
          pick([0xb8ad98, 0xc5b9a7, 0xb2a999, 0xb4ab9d]),
          'concrete',
        )
      for (let a of [129, 155]) {
        for (let s of [-1, 1]) {
          box(a + s * 6.45, 17.16, Z, 12.96, 0.17, 8.01, 0x686159, 'metal', cube, 0, 0, -s * 0.1)
          box(a + s * 6.5, 16.96, Z, 3.74, 0.105, 3.35, 0xffffee, 'lamp', cube, 0, 0, -s * 0.1)
          for (let k of [-1, 0, 1])
            box(a + s * 6.5, 16.865, Z + k * 1.64, 3.93, 0.063, 0.097, steel, 'plain', cube, 0, 0, -s * 0.1)
          for (let n = 0; n < 5; n++) box(a + s * (1.22 + 2.58 * n), 17.49 - 0.259 * n, Z, 0.15, 0.26, 8, 0x464342)
          box(a + s * 7.3, 14.32, Z - 4, 3.61, 0.069, 0.38, 0xf4f8ff, 'lamp')
          for (let k = 0; k < 4; k++)
            bar(a + s * 3 * k, 16.8, Z - 4, a + s * (3 * k + 1.5), 14.72, Z - 4, 0.105, beam)
        }
      }
      for (let x of [116.6, 142, 167.4]) {
        box(x, 5.27, Z - 4, 1.03, 10.45, 0.24, rust)
        for (let s of [-1, 1]) box(x + s * 0.478, 5.19, Z - 4, 0.12, 10.31, 0.74, 0xa34b35)
        box(x, 1.02, Z - 4, 1.15, 1.8, 1.12, 0xb4a894, 'concrete')
        for (let k = 0; k < 5; k++) box(x, 2.07 + 0.308 * k, Z - 4, 1.02, 0.308, 0.792, k % 2 ? iron : ochre)
        box(x, 9.55, Z - 4, 2.15, 0.64, 1.1, beam)
        shade(x, Z - 4, 2, 2)
      }
      box(119, 4.98, Z, 4.9, 4.62, 7.91, clad, 'metal')
      for (let n = -7; n <= 7; n++) box(121.48, 4.92, Z + n * 0.497, 0.104, 4.34, 0.078, 0xb1ab98)
      for (let y of [2.78, 7.16]) box(121.56, y, Z, 0.238, 0.14, 7.97, iron)
      box(119.2, 1.44, Z - 4, 4.84, 2.82, 0.56, 0xb7ab9b, 'concrete')
      box(117.49, 1.42, Z, 1.55, 2.67, 7.72, 0x302d28)
      box(119.7, 0.34, Z, 4.6, 0.35, 7.6, 0xab9c87, 'concrete')
      if (j % 3 !== 1) {
        box(119.43, 1.12, Z, 3.36, 0.29, 6.76, 0xa84d29)
        box(119.43, 1.35, Z, 3.39, 0.17, 6.86, iron)
        for (let k of [-1, 1]) box(119.24, 0.81, Z + k * 2.65, 2.84, 0.57, 0.146, steel)
      }
      if (j % 2 === 0) {
        box(121.568, 4.58, Z, 0.025, 0.77, 1.52, white)
        box(121.591, 4.78, Z, 0.018, 0.222, 1.5, red)
      }
      for (let side of [-1, 1]) {
        box(128.6 + side * 2.54, 0.17, Z, 0.114, 0.015, 8, ochre)
        box(128.6 + side * 2.21, 0.17, Z, 0.051, 0.014, 8, cream)
        box(128.6 + side * 0.39, 0.17, Z, 1, 0.018, 0.12, white, 'plain', cube, 0, side * 0.61)
      }
      for (let x of [124, 135, 139, 145, 149, 154, 159, 164]) {
        if (j % 2 === 0) shade(x, Z + 4, 3.18, 16.2)
      }
    }
    for (let x of [117, 141, 143, 167]) {
      box(x, 9.94, 242, 0.684, 0.64, 95.5, beam)
      box(x, 10.29, 242, 0.35, 0.13, 95.5, steel)
    }
    for (let x of [124, 135, 139, 145, 149, 154, 159, 164]) {
      box(x, 0.282, 242, 3.45, 0.34, 90, 0x8b867b, 'concrete')
      box(x, 0.452, 242, 2.93, 0.016, 89.96, 0x685e54, 'metal')
      block(x, 242, 3.62, 90)
      for (let s of [-1, 1]) {
        box(x + s * 1.69, 0.345, 242, 0.128, 0.236, 90, steel)
        box(x + s * 1.69, deck, 242, 0.203, 0.037, 90, silver)
        for (let z = 198; z < 287; z += 2.5) box(x + s * 1.528, 0.472, z, 0.213, 0.054, 0.196, iron)
      }
      if (x === 135 || x === 139) continue
      for (let j = 0; j < 6; j++) {
        if ((x === 149 || x === 154) && j > 3) continue
        if (x === 124 && j === 0) continue
        section(x, 205 + j * 14.3, 13.9)
        if (x === 164 || x === 159)
          for (let n = 0; n < 2; n++) {
            for (let s of [-1, 1]) box(x, 0.936 + n * 0.55, 205 + j * 14.3 + s * 5, 2.52, 0.115, 0.18, 0x957557)
            section(x, 205 + j * 14.3, 13.9, 1.21 + n * 0.55)
          }
      }
    }
    for (let x of [135, 139]) {
      for (let j = 0; j < 8; j++) box(x + (j - 3.5) * 0.316, 0.543, 216, 0.026, 0.034, 34, silver)
    }
    for (let k = 0; k < 4; k++) {
      let z = 204 + 22 * k
      machineSign(
        shops[2].stations[k][0],
        136.1,
        k === 0 ? 5.19 : k === 2 ? 5.54 : 6.68,
        k === 3 ? 285 : z + 3,
        7.18,
        1.14,
        k + 1,
      )
      for (let s of [-1, 1]) {
        box(
          136.1 + s * 3.28,
          k === 0 ? 6.835 : k === 2 ? 7 : 7.56,
          k === 3 ? 285 : z + 3,
          0.045,
          k === 0 ? 3.17 : k === 2 ? 2.88 : 1.68,
          0.045,
          steel,
        )
        box(137.5, 8.44, k === 3 ? 285 : z + 3, 8.62, 0.16, 0.164, iron)
        box(131.51, 0.791, z + s * 7, 0.195, 1.26, 0.195, ochre, 'plain', cyl)
        box(131.51, 1.127, z + s * 7, 0.208, 0.21, 0.208, iron, 'plain', cyl)
      }
      const work = ['switch', 'read', 'check', 'signal'] as const
      staff.add(hc, work[k], 126.63, 0.16, z + 4.75, Math.PI, k % 3)
      if (k === 2 || k === 0) block(126.63, z + 3.78, k === 2 ? 1.68 : 0.92, 0.98)
      block(126.63, z + 4.75, 0.57, 0.48)
    }
    machineSign('RECAFCO', 124, 5.45, 289.48, 9, 1.63)
    machineSign('RECAFCO    /    HOLLOWCORE FACTORY', 129, 15.17, 193.69, 17, 2.32)
    // Strand anchorage beam and hydraulic jack.
    box(bed, 0.851, 200, 3.87, 1.11, 0.54, 0x535a59)
    for (let x of [133.32, 136.68]) box(x, 0.786, 200, 0.31, 1.201, 0.92, orange)
    for (let i = 0; i < 8; i++) {
      let X = bed + (i - 3.5) * 0.316
      box(X, 0.863, 207, 0.043, 0.044, 14, 0xd2c9bb)
      for (let z of [199.69, 200.33]) box(X, 0.863, z, 0.212, 0.14, 0.212, silver, 'plain', cyl, Math.PI / 2)
    }
    for (let j = 0; j < 3; j++) box(bed, 0.64 + j * 0.148, 212, 3.06, 0.072, 0.15, steel)
    box(bed, 0.613, 212, 3.54, 0.37, 0.42, 0x8b3d25)
    box(133.22, 1.105, 203, 0.9, 1.28, 1.52, 0x2b7378, 'metal')
    box(133.22, 1.79, 203, 0.97, 0.12, 1.56, iron)
    for (let z of [202.55, 202.98, 203.41])
      box(133.24, 1.982, z, 0.275, 0.12, 0.275, cream, 'plain', cyl, 0, 0, 1.57)
    let jack = dynamic(hc, 134.52, 0.86, 199.57)
    for (let [z, d, l, col] of [
      [-0.24, 0.465, 0.45, steel],
      [-0.95, 0.57, 1.08, ochre],
      [-1.54, 0.61, 0.141, dark],
      [-2.16, 0.24, 1.16, silver],
    ]) {
      part(jack, cyl, col, 0, 0, z, d, l, d).rotation.x = Math.PI / 2
    }
    for (let j = 0; j < 3; j++) {
      let z = 202.55 + j * 0.43
      box(133.086, 1.982, z, 0.233, 0.02, 0.233, 0xf7f0dd, 'plain', cyl, 0, 0, 1.57)
      bar(133.064, 1.982, z, 133.064, 2.056, z + (j - 1) * 0.063, 0.016, 0x222020)
    }
    for (let x of [133.04, 133.32]) {
      box(x, 1.105, 202.196, 0.079, 0.86, 0.083, silver)
      box(x, 1.18, 202.184, 0.143, 0.18, 0.14, iron)
    }
    for (let k = 0; k < 6; k++) box(132.74, 0.942 + 0.096 * k, 203, 0.055, 0.044, 0.926, iron)
    box(133.25, 1.158, 202.47, 1.026, 1.42, 0.102, teal)
    box(133.22, 0.578, 203, 1.22, 0.18, 1.88, iron)
    box(135, 0.68, 197.56, 3.83, 0.39, 0.54, 0x555459)
    for (let i = 0; i < 2; i++) box(134.52 + i * 0.94, 0.966, 197.56, 0.24, 0.29, 0.55, orange)
    let ram = part(jack, cyl, iron, 0, 0, -2, 0.41, 0.52, 0.41)
    ram.rotation.x = Math.PI / 2
    for (let s of [-1, 1]) {
      let pts = [
        new V(133.22 + s * 0.16, 1.8, 202.67),
        new V(133 + s * 0.16, 1.65, 201.6),
        new V(133.26 + s * 0.11, 1.71, 199.68),
        new V(133.51 + s * 0.15, 1.17, 198.74),
        new V(134.44, 1.045, 198.62 + s * 0.22),
      ]
      let pipe = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 28, 0.039, 8), ropeMaterial)
      scene.add(pipe)
    }
    cycles.push((p) => (ram.position.z = -2.57 + p[80]))
    // The extruder advances along its rails, leaving a six-core strip with an exposed end.
    let feed = dynamic(hc, bed, deck, 224)
    part3('HCExtruder', feed)
    warning(feed, 0, 4.16, -0.51, 1.52)
    darken(feed, 4.54, 7.13)
    const rollers = []
    for (let side of [-1, 1])
      for (let s of [-1, 1]) {
        rollers.push(part3('RailRoller', feed, side * 1.69, 0.257, s * 2.13))
      }
    // Contact darkening follows the moving outlet, including the top of the new concrete.
    let outletShadow = dynamic(feed, 0, 0.42, -2.72)
    darken(outletShadow, 3.17, 1.02)
    let fresh = section(0, 0, 5, 0.21, hc)
    fresh.position.x = bed
    fresh.position.y = deck + 0.21
    let beacon = part(
      feed,
      cyl,
      new T.MeshBasicMaterial({ color: 0xffa321 }),
      -1.44,
      4.476,
      -0.14,
      0.19,
      0.136,
      0.19,
    )
    cycles.push((p, t) => {
      feed.position.z = 221.4 + p[64]
      const length = 221.4 + p[81] - 2.41 - 214
      fresh.position.z = 214 + length / 2
      fresh.scale.z = length / 14
      rollers.forEach((m) => (m.rotation.x = p[65]))
      beacon.visible = p[66] === 1 && Math.sin(9 * t) > 0
    })
    // Cross-cut on a cured section. The blade remains inside its shroud on the return stroke.
    let saw = dynamic(hc, bed, deck, 250)
    part3('SawPortal', saw)
    for (let s of [-1, 1]) warning(saw, s * 1.61, 2.825, 0.206, 0.91)
    warning(saw, 0, 2.825, 0.206, 1.41)
    for (let s of [-1, 1]) for (let k of [-1, 1]) part3('RailRoller', saw, s * 1.69, 0.257, k * 1.08)
    section(bed, 241.975, 15.92)
    section(bed, 258.025, 15.92)
    let wet = dynamic(saw, 0, 0.42, 0)
    darken(wet, 3.28, 2.51)
    let bladeHead = dynamic(saw, 0, 0, 0)
    part3('SawGuard', bladeHead)
    let hose = new T.Mesh(
      new T.TubeGeometry(
        new T.CatmullRomCurve3([
          new V(-0.78, 0.18, -0.14),
          new V(-0.93, 0.68, -0.074),
          new V(-0.61, 1.06, 0.18),
          new V(-0.29, 1.17, 0.23),
        ]),
        18,
        0.037,
        8,
      ),
      new T.MeshStandardMaterial({ color: 0x224476 }),
    )
    bladeHead.add(hose)
    let disk = part3('DiamondBlade', bladeHead)
    const slideBlock = part(saw, cube, 0x596466, 0, 2.439, 0.075, 1.01, 0.536, 0.506)
    let seam = part(saw, cube, 0xaaa7a1, 0, 0.215, 0, 2.52, 0.411, 0.136)
    const droplets = new T.InstancedMesh(
      cube,
      new T.MeshBasicMaterial({ color: 0xd4eaf0, opacity: 0.7, transparent: true }),
      174,
    )
    const o = new T.Object3D()
    saw.add(droplets)
    cycles.push((p, t) => {
      bladeHead.position.set(p[67], 1.384 - p[68] * 0.556, 0)
      slideBlock.position.x = p[67]
      disk.rotation.z = p[69]
      droplets.visible = !!p[70]
      seam.scale.x = Math.max(0.001, (1 - p[71]) * 2.52)
      seam.position.x = 1.26 - seam.scale.x / 2
      if (droplets.visible) {
        for (let n = 0; n < 174; n++) {
          let u = (t * 2.6 + 0.618 * n) % 1,
            s = n % 2 ? 1 : -1
          o.position.set(
            p[67] + s * (0.42 + u * 0.52),
            0.437 + u * (1 - u) * (0.68 + (n % 5) * 0.36),
            Math.sin(n * 19) * u * 0.83,
          )
          o.scale.set(0.026, 0.021, 0.043)
          o.rotation.x = n * t
          o.rotation.z = n
          o.updateMatrix()
          droplets.setMatrixAt(n, o.matrix)
        }
        droplets.instanceMatrix.needsUpdate = true
      }
    })
    // Independent longitudinal and cross-travel drives, hoist and lifting clamps on two spans.
    for (let i of [0, 1]) {
      let x = i ? 155 : 129,
        X = i ? 149 : 135,
        X2 = i ? 154 : 139
      let bridge = dynamic(hc, x, 10.36, 273),
        trolley = group(bridge),
        carrier = group(trolley)
      part3('HCBridge', bridge)
      part3('HCWinch', trolley)
      part3('HCClamps', carrier)
      warning(carrier, 0, 3.478, -0.373, 0.75)
      placard('RECAFCO', 0, 0.872, -1.466, 4.34, 1, bridge, true)
      let load = section(0, 0, 13.72, 0, carrier)
      let lines = []
      for (let s of [-1, 1])
        for (let q of [-1, 1]) {
          lines.push(part(trolley, cyl, 0x212327, 0.419 * s, 0, 0.203 * q, 0.053, 1, 0.053))
        }
      let contact = dynamic(hc, X, deck, 273)
      darken(contact, 3.34, 16)
      cycles.push((p) => {
        let k = 72 + i * 4
        bridge.position.z = 273 + p[k + 2] * 4
        trolley.position.x = X - x + (X2 - X) * p[k + 1]
        carrier.position.y = deck + 0.21 - 10.36 + p[k] * 4.02
        contact.position.set(x + trolley.position.x, deck, bridge.position.z)
        let bottom = carrier.position.y + 3.48
        for (let rope of lines) {
          rope.scale.y = 1.535 - bottom
          rope.position.y = (bottom + 1.535) * 0.5
        }
      })
    }
  }
  hollowcoreShop()

  // Coordinates of the batching equipment are local to the original assembly.
  const plantShift = new V(81, 0, -145)
  const siloCenters = [136, 142, 148]
  const siloDepth = 288
  shops.push({
    name: 'Batching',
    x: 142 + plantShift.x,
    w: 23.8,
    f: 314 + plantShift.z,
    d: 29,
    stations: [
      [
        'Conveyor belts',
        'Belts carry sand and stone from the bins to containers that weigh each load.',
        '007',
        'Previous batching plant',
      ],
      [
        'Cement silos',
        'Three white silos store dry cement. The middle silo feeds both mixers through separate screw conveyors.',
        '001',
        'Previous batching plant',
      ],
      [
        'Concrete mixers',
        'Sand, stone, cement and water go into the mixer. Two shafts turn in opposite directions to mix them.',
        '010',
        'Previous batching plant',
      ],
      [
        'Moving the concrete',
        'The mixer empties into a bucket. The bucket takes the concrete to the casting hall and returns empty.',
        '007',
        'Previous batching plant',
      ],
    ],
  })
  const batchingMotion = group(shopMotion),
    shields = [],
    phaseData = new Float32Array(2)
  let cutaway = true,
    inspect = false,
    batchOffset = 0
  const plantCycles = []
  function batchingPlant() {
    part3('BatchHouse', scene, 142, 0, 295)
    block(130.4, 295, 5.6, 7.28)
    block(110, 295, 5.7, 4.85)
    for (const side of [-1, 1]) block(119.2, 295 + 1.5 * side, 0.35, 0.35)
    const enamel = equipment.clone()
    enamel.color.setRGB(2.07, 2.08, 2.13)
    enamel.roughness = 0.55
    for (const X of siloCenters) {
      const shell = part3('Silo', scene, X, 0, siloDepth)
      shell.material = enamel
      shell.scale.set(0.8, 1, 0.8)
      shell.rotation.y = Math.PI
      block(X, siloDepth, 4.85, 5.29)
      bedShadow(X, siloDepth, 5.25, 5.31)
      box(X, 5.93, siloDepth, 0.806, 1.25, 0.806, steel, 'plain', cyl)
    }
    const clay = 0xa34334,
      blue = 0x256389
    const greyMix = new T.MeshStandardMaterial({
      map: mats.concrete.map,
      color: 0xa39f99,
      roughness: 0.61,
      metalness: 0.04,
    })
    function at(p, x, y, z) {
      const m = group(p)
      m.position.set(x, y, z)
      return m
    }
    function casing(m) {
      shields.push(m)
      m.visible = !cutaway
      return m
    }
    function link(p, a, b, d, color, geo = cyl) {
      let delta = b.clone().sub(a),
        m = part(p, geo, color, 0, 0, 0, d, delta.length(), d)
      m.position.lerpVectors(a, b, 0.5)
      m.quaternion.setFromUnitVectors(new V(0, 1, 0), delta.normalize())
      return m
    }
    function bedShadow(x, z, w, d) {
      let m = part(scene, new T.PlaneGeometry(w, d), ao, x, 0.196, z, 1, 1, 1)
      m.rotation.x = -Math.PI * 0.5
    }
    function stream(parent, x, y, z, h, color, d, geo = cyl) {
      const m = part(parent, geo, color, x, y - h / 2, z, d, h, d)
      return (amount, t) => {
        m.visible = amount > 0.012
        m.scale.x = m.scale.z = d * amount * (1 + 0.057 * Math.sin(t * 35))
      }
    }
    function grit(parent, count, colors, size) {
      const m = new T.InstancedMesh(leaf, mats.plain, count),
        o = new T.Object3D()
      m.frustumCulled = false
      parent.add(m)
      const style = Array.from({ length: count }, (_, k) => {
        m.setColorAt(k, new T.Color(pick(colors)))
        return [rand(), rand() - 0.5, rand() - 0.5, size * (0.5 + 0.76 * rand())]
      })
      return (fn) => {
        let n = 0
        for (let k = 0; k < count; k++) {
          const [u, a, b, s] = style[k]
          if (!fn(o.position, u, a, b, k)) continue
          o.scale.set(s * 1.23, s * 0.82, s)
          o.rotation.set(a * 4, b * 5, u * 7)
          o.updateMatrix()
          m.setMatrixAt(n++, o.matrix)
        }
        m.count = n
        m.visible = n > 0
        m.instanceMatrix.needsUpdate = true
      }
    }
    // Belt coordinate frame: local X along travel, Y normal to the belt and Z across it.
    function belt(a: T.Vector3, b: T.Vector3, w: number, color: number) {
      let delta = b.clone().sub(a),
        length = delta.length(),
        X = delta.normalize(),
        Z = X.clone()
          .cross(new V(0, 1, 0))
          .normalize()
      const matrix = new T.Matrix4().makeBasis(X, Z.clone().cross(X), Z)
      const frame = at(scene, a.x, a.y, a.z),
        drive = at(batchingMotion, a.x, a.y, a.z)
      frame.quaternion.setFromRotationMatrix(matrix)
      drive.quaternion.copy(frame.quaternion)
      function f(x, y, z, l, h, d, c, geo: T.BufferGeometry = cube) {
        return part(frame, geo, c, x, y, z, l, h, d)
      }
      f(length / 2, -0.063, 0, length, 0.126, w, 0x27282a)
      f(length / 2, -0.61, 0, length, 0.081, w, 0x373736)
      const drums = []
      for (let s of [-1, 1]) {
        f(length * 0.5, -0.34, s * (w * 0.5 + 0.084), length + 0.68, 0.364, 0.146, color)
        f(length * 0.5, 0.095, s * (w * 0.5 + 0.024), length, 0.374, 0.067, steel)
        for (let i = 0; i <= length; i += 1.25) {
          f(i, -0.338, s * (w * 0.5 + 0.172), 0.211, 0.211, 0.061, iron, cyl).rotation.x = 1.571
          f(i, -0.33, s * (w * 0.5 + 0.24), 0.087, 0.087, 0.097, silver, cyl).rotation.x = 1.571
        }
      }
      for (let x of [0, length]) {
        let drum = at(drive, x, -0.33, 0)
        drums.push(drum)
        part(drum, cyl, steel, 0, 0, 0, 0.657, w + 0.39, 0.657).rotation.x = 1.571
        for (let s of [-1, 1]) {
          part(drum, cyl, ochre, 0, 0, s * (w * 0.5 + 0.236), 0.437, 0.15, 0.437).rotation.x = 1.571
          part(drum, cube, dark, 0, 0.12, s * (w * 0.5 + 0.32), 0.064, 0.14, 0.024)
        }
      }
      const ribs = new T.InstancedMesh(cube, mats.plain, Math.ceil(length / 0.82)),
        o = new T.Object3D()
      ribs.frustumCulled = false
      drive.add(ribs)
      for (let k = 0; k < ribs.count; k++) ribs.setColorAt(k, new T.Color(0x565755))
      plantCycles.push((p, t) => {
        for (let m of drums) m.rotation.z = (-t * 6.8) / 0.33
        for (let k = 0; k < ribs.count; k++) {
          o.position.set(((length * k) / ribs.count + t * 6.8) % length, 0.047, 0)
          o.scale.set(0.084, 0.105, w * 0.95)
          o.updateMatrix()
          ribs.setMatrixAt(k, o.matrix)
        }
        ribs.instanceMatrix.needsUpdate = true
      })
      return { length, drive }
    }
    // Red transfer gallery under the raised control room.
    belt(new V(110, 7.21, 295), new V(133.5, 7.21, 295), 1.84, 0x9e332a)
    for (let j = 0; j < 5; j++)
      for (let k = 0; k < 5; k++)
        box(
          130.1 + 4.5 * j,
          0.139,
          287.9 + 5.2 * k,
          4.47,
          0.088,
          5.17,
          pick([0xbab6af, 0xc0bdb7, 0xc5bfb6]),
          'concrete',
        )
    box(141, 0.26, 303, 23, 0.021, 3.58, 0x8e8e85, 'concrete')
    for (const side of [-1, 1]) box(141, 0.273, 303 + side * 1.83, 23, 0.025, 0.087, 0xe1c281)
    // One valve per silo. The central outlet feeds either screw, never both at once.
    siloCenters.forEach((X, j) => {
      const hand = at(batchingMotion, X, 6.35, siloDepth - 1.23)
      part(hand, new T.TorusGeometry(0.33, 0.048, 6, 20), red, 0, 0, 0, 1, 1, 1)
      for (let k = 0; k < 3; k++) part(hand, cube, red, 0, 0, 0, 0.662, 0.045, 0.052).rotation.z = (k * Math.PI) / 3
      box(X, 6.34, siloDepth - 0.6, 0.157, 0.157, 1.2, steel)
      box(X, 6.34, siloDepth - 0.87, 0.47, 0.47, 0.31, clay)
      plantCycles.push((p) => (hand.rotation.z = 2.08 * p[268 + j]))
    })
    // Repeated towers, twin drives, pipework and rail buckets.
    for (let i of [0, 1]) {
      const side = i ? 1 : -1,
        x = 142 + side * 5,
        id = 82 + 13 * i,
        line = at(batchingMotion, x, 0, 295)
      part3('BatchTower', scene, x, 0, 295)
      casing(part3('BatchCover', scene, x, 0, 295))
      block(x, 295.4, 6.31, 9.6)
      bedShadow(x, 295.5, 8.6, 10)
      const rotors = [-1, 1].map((s) => part3('BatchRotor', line, 0, 6.51, s * 0.762))
      let tank = part(line, cube, greyMix, 0, 5.68, 0, 4.45, 0.1, 3.31)
      const coarse = grit(line, 146, [0x77736e, 0xb6aea2, 0x948d81, 0x6a665d], 0.194)
      const wet = grit(line, 370, [0x736f66, 0x9e998d, 0xa9a390, 0x857f76], 0.231)
      let vessel = part(line, cube, 0x847969, 0, 9.84, 0, 3.84, 0.2, 2.6)
      const surfGeo = new T.PlaneGeometry(4.45, 3.31, 38, 28)
      surfGeo.rotateX(-Math.PI / 2)
      const skin = part(line, surfGeo, greyMix, 0, 5.6, 0, 1, 1, 1)
      const water = Array.from({ length: 8 }, (_, j) =>
        stream(line, (j - 3.5) * 0.515, 7.76, 1.22, 1.97, 0x7ec3dd, 0.068),
      )
      const gates = [-1, 1].map((s) => part(line, cube, iron, s * 0.339, 3.225, 0, 0.696, 0.12, 1.35))
      let discharge = stream(line, 0, 3.25, 0, 2.506, greyMix, 0.716)
      const drops = grit(line, 85, [0x736f68, 0x8e887a, 0xaaa290], 0.171)
      const skip = at(line, 0, 0.17, 0)
      part3('BatchSkip', skip)
      const fill = part(skip, cube, greyMix, 0, 0.62, 0, 2.64, 0.1, 1.92)
      const bucketTop = grit(skip, 136, [0x827d75, 0x979287, 0x9c9588], 0.19)
      for (let s of [-1, 1]) {
        box(x + s * 1.26, 0.211, 293.73, 0.138, 0.081, 6.72, iron)
        box(x + s * 1.26, 0.272, 293.73, 0.19, 0.041, 6.72, silver)
        box(x + s * 2.1, 1.68, 290.68, 0.22, 3.18, 0.32, ochre)
        for (let k = 0; k < 7; k++) box(x + s * 2.1, 0.42 + k * 0.407, 290.86, 0.223, 0.201, 0.03, iron)
      }
      box(x, 1.68, 290.48, 4.12, 3.34, 0.17, 0x242425)
      box(x, 3.44, 290.72, 4.62, 0.33, 0.31, ochre)
      label('LINE ' + (i ? 'B' : 'A'), x, 4.36, 290.78, 4, 0.69)
      for (let j = 0; j < 8; j++) box(x, 0.225, 290.95 + j * 0.756, 3.21, 0.041, 0.14, steel)
      // Visible load indicator tied to this line's discharge sequence.
      const statusLamp = part(line, cyl, new T.MeshBasicMaterial(), 2.36, 4.7, 2.23, 0.194, 0.394, 0.194)
      box(x + 2.36, 4.43, 297.23, 0.27, 0.158, 0.276, iron)
      plantCycles.push((p) =>
        statusLamp.material.color.set(p[id + 6] > 0.1 ? 0xfaa318 : p[id + 5] > 0.1 ? 0x5fef8a : 0xca4433),
      )
      // Water riser and pneumatic cylinders on the bottom doors.
      box(x + side * 2.5, 4.25, 296.22, 0.17, 7.27, 0.17, blue, 'plain', cyl)
      for (let y of [1.34, 3.82, 5.3, 7.51])
        box(x + side * 2.5, y, 296.22, 0.256, 0.125, 0.256, silver, 'plain', cyl)
      for (let s of [-1, 1]) bar(x + s * 0.597, 3.44, 295.7, x + s * 1.639, 4.337, 296.39, 0.142, steel)
      // Two enclosed augers per mixer. Each reaches the shared silo and its own outer silo.
      const screws = [],
        cementCloud = []
      for (let k = 0; k < 2; k++) {
        const X = siloCenters[k ? 1 : i * 2]
        const a = new V(X + (k ? side * 0.32 : 0), 5.75, siloDepth),
          b = new V(x + (k ? -1 : 1) * side * 1.23, 9.24, 294.51),
          vec = b.clone().sub(a)
        link(scene, b, new V(x + side * 1.74, 9.13, 295.87), 0.49, steel)
        let shaft = at(batchingMotion, a.x, a.y, a.z)
        shaft.quaternion.setFromUnitVectors(new V(1, 0, 0), vec.clone().normalize())
        let helix = part3('Auger', shaft)
        helix.scale.x = vec.length()
        screws.push(helix)
        const trail = grit(shaft, 172, [0xd6cab3, 0xb5b0a6, 0xb3a990], 0.068)
        cementCloud.push((u, t) =>
          trail((pos, v, a, b) => {
            let d = (v * vec.length() + 3 * t) % vec.length()
            if (u - d / 3 < 1 || u - d / 3 > 5.45) return false
            pos.set(d, -0.218 + a * 0.074, b * 0.46)
            return true
          }),
        )
        const base = at(scene, a.x, a.y, a.z)
        base.quaternion.copy(shaft.quaternion)
        let guard = part(base, cyl, clay, vec.length() / 2, 0, 0, 0.74, vec.length(), 0.74)
        guard.rotation.z = Math.PI / 2
        casing(guard)
        for (let j = 0; j < 5; j++) {
          let u = (j / 4) * vec.length()
          part(
            base,
            cyl,
            j === 0 || j === 4 ? clay : iron,
            u,
            0,
            0,
            0.811,
            j === 0 || j === 4 ? 0.65 : 0.097,
            0.811,
          ).rotation.z = Math.PI / 2
        }
        part(base, cyl, teal, -0.654, 0, 0, 0.619, 1.17, 0.619).rotation.z = Math.PI / 2
        for (let j = 0; j < 7; j++)
          part(base, cyl, iron, -1.11 + j * 0.097, 0, 0, 0.676, 0.042, 0.676).rotation.z = Math.PI / 2
        part(base, cube, clay, vec.length() / 2, -0.31, 0, vec.length(), 0.128, 0.526)
      }
      box(x + side * 1.75, 9, 295.86, 1.17, 1.32, 1.17, 0xacb4b5, 'plain', cyl)
      box(x + side * 1.75, 8.03, 295.86, 0.39, 0.62, 0.391, silver, 'plain', cyl)
      let powder = stream(line, side * 1.75, 7.76, 0.86, 1.74, 0xe1d4b6, 0.27)

      // Bulk bins and collector. Each packet travels through both conveyors to its hopper.
      let X0 = 142 + side * 10.45,
        X1 = 142 + side * 2.18
      const lower = belt(new V(X0, 1.33, 310), new V(X1, 1.33, 310), 1.47, clay)
      const upper = belt(new V(X1, 0.887, 309.73), new V(X1, 11.21, 295.28), 1.19, clay)
      const sands = [0xc4a16d, 0xd1b682, 0xb39366],
        gravel = [0x716e6a, 0x504c48, 0x9b9487]
      for (let n = 0; n < 3; n++) {
        let X = 142 + side * (9.2 - 3.2 * n),
          D = Math.abs(X - X0)
        part3('AggregateBin', scene, X, 0, 310).scale.x = 0.5
        block(X, 310, 3.12, 4.58)
        bedShadow(X, 310, 3.14, 4.37)
        let palette = n === 0 ? sands : gravel
        box(X, 5.41, 310, 2.88, 0.36, 4.03, palette[1], 'concrete')
        for (let j = 0; j < 21; j++)
          box(
            X + rand() * 1.94 - 0.97,
            5.57,
            310 + rand() * 2.26 - 1.13,
            0.88,
            rand() * 0.79 + 0.71,
            1.47,
            pick(palette),
            'plain',
            leaf,
            rand(),
            rand(),
          )
        let marker = scene.children.length
        label(['SAND', 'GRAVEL', 'STONE'][n], X, 4.92, 307.654, 2.53, 0.58, n + 1, true)
        scene.children[marker].rotation.y = Math.PI
        const gate = part(batchingMotion, cube, steel, X, 2.025, 310, 1.38, 0.155, 1.2)
        let falling = grit(batchingMotion, 48, palette, 0.172)
        let goods = grit(lower.drive, 218, palette, 0.215),
          rise = grit(upper.drive, 211, palette, 0.218)
        plantCycles.push((p, t) => {
          gate.position.z = 310 + 0.93 * p[id + 1]
          falling((pos, u, a, b) => {
            if (p[id + 1] <= 0) return false
            pos.set(X + a * 0.834, 2.14 - ((u + 4 * t) % 1) * 0.696, 310 + b * 0.88)
            return true
          })
          // Belt feed is offset by the horizontal and incline travel times.
          const path = (out, len, delay, start = 0) =>
            out((pos, u, a, b) => {
              let k = (u * len + 6.8 * t) % len
              let age = (p[id] - (delay + k) / 6.8 + 20) % 20
              if (age > 3.6) return false
              pos.set(start + k, 0.153 + Math.abs(a) * 0.34, b * 1.01)
              return true
            })
          path(goods, lower.length - D, 0, D)
          path(rise, upper.length, lower.length - D)
        })
      }
      block(X1, 308.45, 2.26, 3.94)
      for (let s of [-1, 1]) {
        bar(X1 + s * 0.86, 2.69, 307.15, X1 + s * 0.86, 0.33, 308.81, 0.13, steel)
        box(X1 + s * 0.86, 1.644, 307.15, 0.184, 2.902, 0.182, iron)
        box(X1 + s * 0.87, 4.81, 297.995, 0.23, 9.53, 0.249, iron)
        box(X1 + s * 0.876, 1.47, 307.12, 0.256, 0.48, 0.244, ochre)
        bar(X1 + s * 0.73, 11.03, 295.28, x - side * 1.18, 10.3, 295, 0.19, steel)
      }
      let spill = grit(batchingMotion, 95, gravel.concat(sands), 0.181)
      // Guarded weigh gate opening, moving concrete level and load transfer.
      plantCycles.push((p, t) => {
        let u = p[id]
        phaseData[i] = u
        for (let k of [0, 1]) {
          cementCloud[k](u, t)
          rotors[k].rotation.x = (k ? 1 : -1) * p[id + 9] + (k ? 1.571 : 0)
          screws[k].rotation.x = (i ? 1 : -1) * p[id + 10]
          gates[k].position.x = (k ? 1 : -1) * (0.339 + 0.654 * p[id + 6])
        }
        spill((pos, v, a, b) => {
          if (u < 2.65 || u > 7.46) return false
          let f = (t * 2.05 + v) % 1
          pos.set(X1 + side * f * 1.87 + a * 0.61, 11.36 - f * f * 1.46, 295.29 + b * 0.73)
          return true
        })
        const mixHeight = 1.18 * p[id + 5]
        tank.scale.y = 0.012 + mixHeight
        tank.position.y = 5.55 + mixHeight * 0.5
        skin.position.y = 5.554 + mixHeight
        skin.visible = !!mixHeight
        if (skin.visible) {
          let pos = surfGeo.attributes.position
          for (let j = 0; j < pos.count; j++) {
            let x = pos.getX(j),
              z = pos.getZ(j)
            pos.setY(
              j,
              (0.13 +
                0.069 * Math.sin(x * 4 - z * 2 + t * 6) +
                0.05 * Math.cos(5 * z + t * 3) +
                0.021 * Math.sin(x * 21 + z * 19 + t * 5)) *
                p[id + 5],
            )
          }
          pos.needsUpdate = true
          surfGeo.computeVertexNormals()
        }
        vessel.scale.y = 0.1 + p[id + 11] * 0.56
        vessel.position.y = 9.75 + vessel.scale.y * 0.5
        for (let jet of water) jet(p[id + 4], t)
        powder(p[id + 3], t)
        discharge(p[id + 6], t)
        coarse((pos, v, a, b) => {
          if (v > p[id + 3]) return false
          pos.set(a * 0.91, 8.2 - ((v + t * 1.32) % 1) * 2.51, b * 0.71)
          return true
        })
        wet((pos, v, a, b) => {
          if (v > p[id + 5]) return false
          pos.set(
            a * 4.19,
            5.57 + mixHeight + 0.102 * Math.sin(7 * t + b * 20) + 0.08 * Math.cos(11 * a + 4 * t),
            b * 3.064,
          )
          return true
        })
        drops((pos, v, a, b) => {
          if (v > p[id + 6]) return false
          pos.set(a * 0.87, 3.2 - ((t * 1.5 + v) % 1) * 1.75, b * 0.874)
          return true
        })
        skip.position.z = -3 * p[id + 8]
        const amount = p[id + 7]
        fill.scale.set(2.56 + amount * 0.79, 0.02 + amount * 0.89, 1.9 + 0.605 * amount)
        fill.position.y = 0.636 + amount * 0.44
        bucketTop((pos, v, a, b) => {
          if (v > amount) return false
          pos.set(3 * a, 0.67 + amount * 0.907 + 0.103 * Math.cos(a * 4) * Math.cos(b * 4), b * 2.28)
          return true
        })
      })
    }
    // Stairs and maintenance platforms between the two modules.
    for (let k = 0; k < 22; k++) {
      let y = 0.293 + k * 0.241,
        z = 299.13 - k * 0.323
      box(142, y, z, 1.98, 0.122, 0.359, steel)
      if (k % 3 === 0) for (let s of [-1, 1]) box(142 + s * 0.955, y + 0.57, z, 0.077, 1.21, 0.077, ochre)
    }
    for (let s of [-1, 1]) {
      bar(142 + s * 0.96, 1.49, 299.1, 142 + s * 0.96, 6.58, 292.31, 0.094, ochre)
      bar(142 + s * 0.96, 0.187, 299.1, 142 + s * 0.96, 5.25, 292.31, 0.174, steel)
      for (let y of [5.3, 5.95, 6.56]) box(142, y, 291.43, 17.08, 0.087, 0.107, ochre)
    }
    block(142, 295.28, 2, 8.2)
    box(142, 5.22, 292.14, 17.34, 0.231, 1.54, steel)
    for (let x = 133.6; x < 151; x += 1.2) box(x, 5.86, 291.44, 0.083, 1.45, 0.078, ochre)
    for (let x of [137, 147]) placard('RECAFCO', x, 11.86, 297.71, 4.42, 1.04, scene)
    sign(142, 6.58, 312.51, 'Batching plant', 10.4, 1.56)
    sign(142, 6.58, 311.96, 'Batching plant', 10.4, 1.56, Math.PI)
    for (let x of [137, 147]) box(x, 3.23, 312.21, 0.15, 6.47, 0.2, iron)
    for (const [x, job, uniform] of [
      [130, 'sample', 2],
      [133.4, 'valve', 1],
      [150.76, 'switch', 0],
      [144, 'read', 0],
    ] as const) {
      staff.add(batchingMotion, job, x, 0.187, 299.71, Math.PI, uniform)
      if (job !== 'read') block(x, 298.74, job === 'sample' ? 1.7 : 0.95, 1)
      bedShadow(x, 299.71, 1.16, 0.81)
      block(x, 299.71, 0.58, 0.47)
    }
    for (let x of [130, 133, 139, 145, 151]) {
      box(x, 0.824, 300.27, 0.191, 1.26, 0.191, ochre, 'plain', cyl)
      box(x, 1.075, 300.27, 0.205, 0.175, 0.205, iron, 'plain', cyl)
    }
  }
  placeAssembly(plantShift.x, plantShift.z, batchingPlant)
  batchingMotion.position.copy(plantShift)

  // Maintenance workshop occupies the northern footprint on the company site plan.
  shops.push({
    name: 'Maintenance',
    x: 218,
    w: 78,
    f: 93,
    d: 26,
    stations: [
      [
        'Lifting the drive',
        'A hoist lifts the part that powers the conveyor and moves it to a repair stand.',
        '017',
        'RECAFCO lifting equipment in the storage bays',
      ],
      [
        'Repairing the shaft',
        'A lathe spins the shaft. A cutting tool smooths the area where the bearing fits.',
        '016',
        'Steelwork in RECAFCO’s production hall',
      ],
      [
        'Welding a bracket',
        'A clamp holds the bracket still. The glowing line shows where the welder has joined the metal.',
        '014',
        'RECAFCO reinforcement welding',
      ],
      [
        'Testing the roller',
        'A motor spins the repaired roller. The gauges show its speed and how much the bearing vibrates.',
        '009',
        'RECAFCO equipment in the Hollowcore yard',
      ],
    ],
  })
  const servicePhases = new Float32Array(4),
    serviceMotion = group(shopMotion)
  let toolsView = false
  function maintenance() {
    const navy = 0x325465,
      gird = 0x8a412c,
      grey = 0xbdb9ae,
      slate = 0x424749,
      pale = 0xe3dece
    const ground = 0.158
    function bay(x, z) {
      let g = group(serviceMotion)
      g.position.set(x, ground, z)
      return g
    }
    function member(parent, w, col) {
      return part(parent, cyl, col, 0, 0, 0, w, 1, w)
    }
    const Y = new V(0, 1, 0)
    function span(m, a, b) {
      const v = b.clone().sub(a)
      m.position.lerpVectors(a, b, 0.5)
      m.scale.y = v.length()
      m.quaternion.setFromUnitVectors(Y, v.normalize())
    }
    function lit(x, y, z, w, h, d) {
      box(x, y, z, w, h, d, 0xfff7e3, 'lamp')
    }
    function strip(x, y, z, w, h, d) {
      box(x, y, z, w, h, d, iron)
      lit(x, y - 0.069, z, w - 0.061, 0.066, d - 0.04)
    }
    function wall(x, z, w, d) {
      box(x, 5.1, z, w, 10.2, d, pale, 'metal')
      box(x, 1.25, z, w + 0.064, 2.5, d + 0.064, 0xc9c1ad, 'concrete')
      box(x, 1.005, z, w + 0.112, 1.97, d + 0.112, navy)
      box(x, 2.07, z, w + 0.121, 0.138, d + 0.119, ochre)
    }
    // Two open doors, the west entrance and a south vehicle bay.
    wall(218, 67, 78, 0.32)
    wall(257, 80, 0.32, 26)
    wall(179, 73.5, 0.32, 13)
    wall(179, 90.5, 0.32, 5)
    wall(180.3, 93, 2.6, 0.32)
    wall(223.35, 93, 67.3, 0.32)
    for (let [x, z, s] of [
      [179, 84, 1],
      [185.65, 93, 0],
    ]) {
      box(x, 8.16, z, s ? 0.37 : 8.42, 4.11, s ? 8.23 : 0.36, grey, 'metal')
      for (let k = 0; k < 9; k++) box(x, 6.25 + k * 0.154, z, s ? 0.72 : 8.42, 0.058, s ? 8.21 : 0.72, steel)
      for (let a of [-1, 1]) {
        let X = x + (s ? 0 : a * 4.11),
          Z = z + (s ? a * 4.11 : 0)
        box(X, 3.17, Z, 0.488, 6.34, 0.48, gird)
        for (let k = 0; k < 8; k++) box(X, 0.315 + k * 0.31, Z, 0.525, 0.308, 0.525, k % 2 ? dark : ochre)
      }
    }
    sign(199, 7.05, 93.44, 'Maintenance', 16.8, 2.74)
    sign(178.55, 8.64, 84, 'Maintenance', 13.6, 2.4, -Math.PI / 2)
    // Floor joints and a continuous marked route.
    for (let j = 0; j < 13; j++)
      for (let k = 0; k < 5; k++)
        box(
          182 + 6 * j,
          0.109,
          69.6 + 5.2 * k,
          5.965,
          0.098,
          5.17,
          pick([0xa7a49d, 0xb3afa7, 0xb5b2ac, 0xbab7ac]),
          'concrete',
        )
    box(216.4, 0.164, 84, 79.4, 0.012, 4.11, 0x486c66, 'concrete')
    for (let s of [-1, 1]) {
      box(216.4, 0.178, 84 + s * 2.08, 79.4, 0.018, 0.127, ochre)
      for (let x = 180; x < 256; x += 5.65)
        box(x, 0.179, 84 + s * 0.361, 1.039, 0.022, 0.167, cream, 'plain', cube, 0, s * 0.692)
    }
    for (let j = 0; j <= 10; j++) {
      let x = 179 + j * 7.8
      for (let s of [-1, 1]) {
        let Z = 80 + s * 12.49
        box(x, 5.16, Z, 0.367, 10.32, 0.42, gird)
        for (let k of [-1, 1]) box(x, 5.21, Z + k * 0.223, 0.539, 10.37, 0.073, gird)
        box(x, 1.03, Z, 0.776, 2.06, 0.822, 0x9c9183, 'concrete')
        bar(x, 7.14, Z, x, 9.5, Z - s * 3.25, 0.211, gird)
        if (j < 10) {
          box(x + 3.9, 7.68, Z, 0.01, 1, 0.01, steel)
          lit(x + 3.9, 7.44, Z - s * 0.051, 6.22, 1.335, 0.115)
          for (let k of [-3, -2, -1, 0, 1, 2, 3]) box(x + 3.9 + k, 7.44, Z - s * 0.14, 0.082, 1.38, 0.096, iron)
          for (let y of [6.79, 8.12]) box(x + 3.9, y, Z - s * 0.149, 6.322, 0.082, 0.093, iron)
          if (j % 2 === 0) {
            lit(x + 3.9, 10.52, 80 + s * 5.66, 3.078, 0.146, 4.32)
            for (let d of [-1, 0, 1]) box(x + 3.9, 10.42, 80 + s * 5.66 + d * 2.08, 3.14, 0.084, 0.079, grey)
          }
        }
      }
      box(x, 8.995, 80, 0.22, 0.181, 25.5, iron)
      for (let n = -8; n < 8; n++) {
        let z = 80 + 1.57 * n
        bar(
          x,
          n % 2 ? 10.96 - Math.abs(n) * 0.128 : 9,
          z,
          x,
          (n + 1) % 2 ? 10.96 - Math.abs(n + 1) * 0.128 : 9,
          z + 1.57,
          0.106,
          iron,
        )
      }
      if (j < 10)
        for (let z of [71, 77, 84, 89]) {
          strip(x + 3.91, 8.622, z, 4.43, 0.109, 0.416)
          for (let s of [-1, 1]) box(x + 3.91 + s * 1.826, 8.935, z, 0.036, 0.659, 0.037, iron)
        }
    }
    for (let s of [-1, 1]) {
      // The ribbed external roof is built with the adjacent service sheds.
      box(218, 10.537, 80 + s * 6.69, 79.52, 0.093, 13.59, 0x686358, 'metal', cube, s * 0.1)
      for (let j = 1; j <= 6; j++) box(218, 10.956 - 0.19 * j, 80 + s * 2 * j, 78.57, 0.193, 0.145, iron)
      for (let j = 0; j < 3; j++)
        box(218, 5.99 + 0.174 * j, 80 + s * 12.236, 77.91, 0.093, 0.093, [0x35638b, 0xb13f2b, steel][j])
    }

    // Service stores with belts, pipe blanks, drums and bins on the other side of the aisle.
    for (let i = 0; i < 4; i++) {
      const x = 192 + 17 * i
      for (let s of [-1, 1]) {
        box(x + s * 3.91, 2.537, 91.075, 0.127, 4.95, 0.154, navy)
        box(x + s * 3.91, 2.537, 89.07, 0.127, 4.95, 0.154, navy)
        for (let k = 0; k < 3; k++)
          bar(x + s * 3.91, 0.28 + k * 1.45, 89.07, x + s * 3.91, 1.75 + k * 1.45, 91.075, 0.086, steel)
      }
      for (let k = 0; k < 4; k++) {
        let y = 0.402 + k * 1.41
        box(x, y, 90.08, 7.9, 0.165, 2.13, orange)
        if (k === 3) continue
        if ((i + k) % 2) {
          for (let l = 0; l < 5; l++) {
            box(x - 3.07 + l * 1.539, y + 0.514, 90.08, 1.336, 0.848, 1.81, [0x876641, 0x3c5a76, 0x577682][k])
            box(x - 3.07 + l * 1.539, y + 0.563, 89.166, 0.497, 0.294, 0.026, cream)
          }
        } else
          for (let n = 0; n < 10; n++)
            box(x - 3.33 + n * 0.74, y + 0.475, 90.08, 0.676, 1.87, 0.676, steel, 'plain', cyl, 1.57)
      }
      shade(x, 90, 8.37, 2.44)
      block(x, 90, 8.04, 2.35)
      part3('Drums', scene, x + 6.23, 0.16, 90.18)
      block(x + 6.23, 90.18, 2.19, 2.31)
      shade(x + 6.23, 90.18, 2.84, 2.84)
      // A backlit bench, portable tool chest and ceiling service points in each bay.
      let BX = x + 5.84
      part3('ToolBench', scene, BX, ground, 72.626)
      strip(BX, 3.809, 72.469, 4.571, 0.1, 0.268)
      block(BX, 72.626, 5.24, 1.47)
      shade(BX, 72.626, 5.641, 2.05)
      part3('ToolCart', scene, x + 4.964, ground, 77.29).rotation.y = -0.397
      block(x + 4.964, 77.29, 2.089, 1.38)
      shade(x + 4.964, 77.29, 2.362, 1.57)
      if (i !== 2) {
        let opX = x - (i === 0 ? 5.65 : 4.589),
          opZ = i === 0 ? 79.18 : 75.853
        staff.add(
          serviceMotion,
          i === 0 ? 'signal' : i === 1 ? 'switch' : 'read',
          opX,
          ground,
          opZ,
          i === 0 ? 2.14 : 1.11,
          i === 0 ? 1 : i === 1 ? 0 : 2,
        )
        if (i === 1) block(opX + 0.73, opZ + 0.36, 0.55, 0.96)
        block(opX, opZ, 0.72, 0.68)
        shade(opX, opZ, 1.183, 0.963)
      }
      for (let s of [-1, 1]) {
        for (let j = 0; j < 8; j++) box(x - 5.63 + j * 1.57, 0.171, 75 + s * 4.71, 1.084, 0.014, 0.117, ochre)
        box(x + s * 4.34, 0.722, 79.702, 0.178, 1.124, 0.178, ochre, 'plain', cyl)
        box(x + s * 4.34, 1.003, 79.702, 0.184, 0.181, 0.184, dark, 'plain', cyl)
      }
      let signZ = i === 0 ? 72.16 : 75.27,
        signY = i === 0 ? 5.493 : 5.012
      label(shops[4].stations[i][0], x, signY, signZ, 6.397, 1.049, i + 1)
      for (let s of [-1, 1])
        box(x + s * 2.733, (8.884 + signY) * 0.5, signZ - 0.11, 0.037, 8.884 - signY, 0.037, iron)
      box(x, 8.89, signZ - 0.11, 6.119, 0.131, 0.143, iron)
      box(x - 5.286, 1.873, 68.194, 1.754, 3.435, 1.482, 0x617776, 'metal')
      for (let s of [-1, 1]) {
        box(x - 5.286 + s * 0.439, 1.862, 68.959, 0.813, 3.262, 0.113, 0x83948d)
        for (let j = 0; j < 5; j++) box(x - 5.286 + s * 0.439, 3.184 - j * 0.091, 69.022, 0.542, 0.037, 0.062, iron)
        box(x - 5.286 + s * 0.118, 1.883, 69.089, 0.058, 0.261, 0.059, steel)
      }
      block(x, 76, i === 0 ? 11.37 : i === 1 ? 7.89 : 6.43, 4.87)
      shade(x, 76, i === 0 ? 10 : 6.6, 3.384)
    }
    // 01. Bridge trolley picks up a geared conveyor motor and shifts it across the bay.
    for (let s of [-1, 1]) {
      for (let k of [-1, 1]) {
        let x = 192 + s * 6.43,
          z = 76 + k * 2.28
        box(x, 4.108, z, 0.265, 8.022, 0.292, gird)
        box(x, 0.519, z, 0.59, 0.851, 0.642, grey)
        box(x, 1.437, z, 0.32, 0.921, 0.334, ochre)
        for (let j = 0; j < 3; j++) box(x, 1.122 + j * 0.308, z, 0.326, 0.126, 0.346, dark)
      }
      box(192 + s * 6.43, 7.783, 76, 0.449, 0.425, 5.07, iron)
      box(192, 7.473, 76 + s * 0.471, 13.39, 0.674, 0.396, ochre)
      box(192, 7.133, 76 + s * 0.471, 13.399, 0.079, 0.479, 0xbf7618)
      let X = 192 + s * 2.659
      box(X, 0.912, 76, 4.944, 0.235, 2.642, iron)
      for (let a of [-1, 1])
        for (let b of [-1, 1]) box(X + a * 1.936, 0.499, 76 + b * 0.961, 0.252, 0.854, 0.246, teal)
    }
    placard('RECAFCO', 192, 7.488, 76.678, 2.92, 0.588, scene)
    let crane = bay(192, 76),
      pickUp = group(crane)
    part3('DriveUnit', pickUp)
    part3('LiftingRig', pickUp)
    part(crane, cube, iron, 0, 7.373, 0, 1.744, 0.363, 1.549)
    part(crane, cyl, orange, 0, 6.936, 0, 0.673, 1.364, 0.673).rotation.z = Math.PI / 2
    let runs = [-1, 1].map(() => member(crane, 0.041, 0x1b2021))
    // 02. A live chuck, cutting carriage, operator screen and swarf.
    part3('Lathe', scene, 209, ground, 76)
    let lathe = bay(209, 76),
      turning = part3('TurningShaft', lathe, 0, 2.608, 0),
      feed = part3('LatheFeed', lathe)
    const clearGuard = new T.MeshStandardMaterial({
      color: 0xb7e1f3,
      opacity: 0.147,
      transparent: true,
      depthWrite: false,
      roughness: 0.2,
    })
    part(scene, cube, clearGuard, 207.64, 2.951, 76.837, 1.428, 1.342, 0.048)
    for (let s of [-1, 1]) box(207.64 + s * 0.704, 2.956, 76.837, 0.068, 1.377, 0.067, orange)
    box(207.64, 3.636, 76.837, 1.486, 0.068, 0.078, orange)
    const swarf = new T.InstancedMesh(
      new T.TorusGeometry(0.032, 0.007, 4, 9, 4.72),
      new T.MeshStandardMaterial({ color: 0xcbd3db }),
      54,
    )
    swarf.frustumCulled = false
    lathe.add(swarf)
    // 03. Extracted welding bench and two-link arm motion on a travelling weld pass.
    part3('WeldingJig', scene, 226, ground, 76)
    for (let s of [-1, 1]) {
      let x = 226 + s * 3.412
      for (let j = 0; j < 15; j++)
        box(x + 0.065 * (j % 2), 2.38, 72.2 + j * 0.318, 0.12, 4.284, 0.343, j % 2 ? 0xa54527 : 0x85331c)
      box(x, 4.58, 74.421, 0.183, 0.19, 5.522, steel)
      box(x, 2.363, 77.102, 0.112, 4.51, 0.117, iron)
    }
    box(226, 2.39, 71.864, 6.972, 4.51, 0.163, 0x692e1e)
    box(226, 3.76, 74.39, 2.973, 0.414, 1.892, steel, 'metal')
    box(226, 3.54, 74.483, 2.63, 0.067, 1.578, 0x1b2021)
    box(226, 6.16, 74.381, 0.766, 4.706, 0.766, grey, 'metal', cyl)
    for (let j = 0; j < 20; j++) box(226, 4.054 + j * 0.219, 74.381, 0.798, 0.033, 0.798, iron, 'plain', cyl)
    const weld = bay(226, 76)
    staff.add(weld, 'weld', 0, 0, -1.219, 0, 0)
    let torch = member(weld, 0.067, steel),
      handle = member(weld, 0.107, 0x18415c)
    let arc = part(weld, cyl, new T.MeshBasicMaterial({ color: 0xebfbff }), 0, 1.414, -0.1, 0.133, 0.144, 0.135)
    const glow = document.createElement('canvas')
    glow.width = glow.height = 128
    let gc = glow.getContext('2d'),
      glowGrad = gc.createRadialGradient(64, 64, 1, 64, 64, 64)
    for (let [u, c] of [
      [0, 'white'],
      [0.13, '#cef7ffef'],
      [0.32, '#5dc6ff85'],
      [1, '#2975fa00'],
    ])
      glowGrad.addColorStop(Number(u), String(c))
    gc.fillStyle = glowGrad
    gc.fillRect(0, 0, 128, 128)
    let lightArc = new T.Sprite(
      new T.SpriteMaterial({
        map: new T.CanvasTexture(glow),
        blending: T.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    )
    weld.add(lightArc)
    const seam = part(weld, cube, 0xaba49a, 0, 1.419, -0.148, 1, 0.079, 0.074)
    const sparks = new T.InstancedMesh(cube, mats.lamp, 116)
    for (let n = 0; n < 116; n++) sparks.setColorAt(n, new T.Color([0xffb42c, 0xffe4a1, 0xf57514][n % 3]))
    weld.add(sparks)
    sparks.frustumCulled = false
    const leadMat = new T.MeshStandardMaterial({ color: 0x282523 })
    let cable = Array.from({ length: 17 }, () => member(weld, 0.042, leadMat))
    // 04. Drive roller and analogue instruments behind a clear screen.
    part3('RollerBench', scene, 243, ground, 76)
    const bench = bay(243, 76),
      roller = part3('TestRoller', bench, 0, 1.96, 0)
    const needles = [-1, 1].map((s) => {
      let hub = group(bench)
      hub.position.set(s * 0.582, 3.286, -0.617)
      part(hub, cube, red, 0, 0.129, 0, 0.033, 0.307, 0.025)
      part(hub, cyl, dark, 0, 0, 0.017, 0.085, 0.041, 0.085).rotation.x = 1.571
      return hub
    })
    part(scene, cube, clearGuard, 243, 2.345, 76.86, 4.35, 1.588, 0.052)
    for (let s of [-1, 1]) box(243 + s * 2.18, 2.341, 76.86, 0.076, 1.61, 0.073, ochre)
    box(243, 3.139, 76.86, 4.425, 0.051, 0.065, ochre)
    for (let s of [-1, 1]) label(s < 0 ? 'RPM' : 'VIBRATION', 243 + s * 0.582, 4.049, 75.393, 1.047, 0.252)
    let animObj = new T.Object3D()
    cycles.push((p, t) => {
      pickUp.position.y = 0.88 + 1.315 * p[108]
      crane.position.x = 189.341 + 5.318 * p[109]
      for (let k = 0; k < 2; k++) {
        let rope = runs[k],
          bottom = pickUp.position.y + 4.554
        rope.position.set((k - 0.5) * 0.523, (bottom + 6.991) / 2, 0)
        rope.scale.y = 6.991 - bottom
      }
      turning.rotation.x = p[110]
      feed.position.set(1.046 - 1.69 * p[111], 0, p[112] * 0.258)
      swarf.visible = p[112] < 0.11
      for (let n = 0; n < swarf.count; n++) {
        let u = (n * 0.618 + t * 1.761) % 1
        animObj.position.set(
          feed.position.x + 0.206 * u * Math.sin(n * 3.1),
          2.603 - 0.768 * u * u,
          0.281 + 0.593 * u,
        )
        animObj.rotation.set(n, 4 * u, n + t)
        animObj.scale.setScalar(1 - u * 0.4)
        animObj.updateMatrix()
        swarf.setMatrixAt(n, animObj.matrix)
      }
      swarf.instanceMatrix.needsUpdate = true
      const x = (p[113] - 0.5) * 1.758,
        extra = p[115] * 0.23
      let tip = new V(x, 1.425 + extra, -0.148),
        grip = new V(x, 1.698 + extra, -0.216),
        prev = new V(x, 1.901 + extra, -0.478)
      span(torch, tip, grip)
      span(handle, grip, prev)
      for (let j = 0; j < cable.length; j++) {
        let u = (j + 1) / cable.length
        let q = new V(
          x * (1 - u) + 1.854 * u,
          1.901 + extra * (1 - u) - 0.83 * u + 0.451 * Math.sin(u * Math.PI),
          -0.478 - 0.762 * Math.sin(u * Math.PI),
        )
        span(cable[j], prev, q)
        prev = q
      }
      seam.position.x = (x - 0.879) / 2
      seam.scale.x = Math.max(0.001, x + 0.879)
      seam.visible = !p[115]
      arc.visible = sparks.visible = lightArc.visible = !!p[114]
      arc.position.copy(tip)
      lightArc.position.copy(tip)
      lightArc.position.z += 0.101
      lightArc.scale.setScalar(0.808 + 0.046 * Math.sin(t * 11))
      for (let n = 0; n < sparks.count; n++) {
        let u = (t * (1.77 + 0.15 * (n % 7)) + n * 0.618) % 1,
          vx = Math.sin(71.369 * n) * 1.562,
          vy = 0.403 + (n % 13) * 0.104
        animObj.position.set(x + vx * u, 1.436 + vy * u - 2.296 * u * u, -0.073 + u * (0.221 + (n % 9) * 0.189))
        animObj.rotation.set(0, 0, Math.atan2(vy - 4.592 * u, vx))
        animObj.scale.set(0.105 * (1 - u), 0.011, 0.012)
        animObj.updateMatrix()
        sparks.setMatrixAt(n, animObj.matrix)
      }
      sparks.instanceMatrix.needsUpdate = true
      roller.rotation.x = p[116]
      needles[0].rotation.z = -0.17 - 0.556 * p[117]
      needles[1].rotation.z = 0.82 + 0.087 * Math.sin(t * 9.5) + 0.281 * p[117]
      servicePhases.set([p[109], p[112], p[114], p[117]])
    })
  }
  maintenance()
  // Ground-floor offices. Local u runs across each facade and t runs into the building.
  const officeShops = [
    {
      name: 'Headquarters',
      x: 182,
      w: 30,
      f: 427.5,
      d: 21,
      levels: 3,
      stations: [
        [
          'Reception',
          'Go right around the desk for the boardroom or left for the design studio.',
          '203',
          'Architectural lighting · RECAFCO',
        ],
        ['Visitor lounge', 'Go through the glass doors to reach the boardroom.', '204', 'Kuwait skyline · RECAFCO'],
        [
          'Boardroom',
          'The screen shows the factory and storage yard. The design studio is across the lobby.',
          '002',
          'Production and storage yard',
        ],
        [
          'Design studio',
          'Look around the desks and GRC samples. The glass doors lead back to reception.',
          '102',
          'GRC decorative screen',
        ],
      ],
    },
    {
      name: 'Administration',
      x: adminX,
      w: 23,
      f: 302,
      d: 43,
      levels: 2,
      stations: [
        [
          'Visitor reception',
          'Follow the middle aisle past the front desk and seats to reach the offices.',
          '202',
          'RECAFCO production team',
        ],
        [
          'Open office',
          'Walk between the desks to reach the document office.',
          '201',
          'Measuring steelwork · RECAFCO',
        ],
        [
          'Document office',
          'Walk past the shelves, drawing tables and copiers to reach the meeting room.',
          '016',
          'Reinforcement work',
        ],
        [
          'Meeting room',
          'The screen shows the factory yard. Walk back along the aisle or press 0 to return to the entrance.',
          '017',
          'Hollowcore storage yard',
        ],
      ],
    },
  ]
  shops.push(...officeShops)
  const officeMaps: Record<string, T.MeshBasicMaterial> = {}
  function finishMap(kind) {
    const c = document.createElement('canvas')
    c.width = c.height = 512
    const g = c.getContext('2d')
    let state = 7921
    const pixels = g.createImageData(512, 512)
    const noise = () => (state = (16807 * state) % 2147483647) / 2147483647
    for (let y = 0; y < 512; y++)
      for (let x = 0; x < 512; x++) {
        let u = x + 3 * Math.sin(0.017 * y + 0.012 * x) + 1.2 * Math.sin(0.08 * y)
        let v = y + 0.37 * x + 22 * Math.sin(0.031 * x + 0.01 * y) + 6 * Math.sin(0.057 * y) + 0.7 * noise()
        let tone =
          kind === 'oak'
            ? 211 + 16 * Math.sin(0.21 * u) + 6 * Math.sin(2.51 * u) + 18 * noise() + 7 * Math.sin(0.76 * u)
            : kind === 'stone'
              ? 245 +
                6 * noise() -
                17 * Math.pow(Math.abs(Math.sin(0.041 * v)), 22) -
                14 * Math.pow(Math.abs(Math.sin(0.027 * v + 0.018 * x)), 54)
              : 210 + 34 * noise() + 7 * Math.cos(x * 2)
        const offset = (512 * y + x) * 4
        pixels.data[offset] = pixels.data[offset + 1] = pixels.data[offset + 2] = tone
        pixels.data[offset + 3] = 255
      }
    g.putImageData(pixels, 0, 0)
    const map = new T.CanvasTexture(c)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    mats[kind] = new T.MeshStandardMaterial({ map, roughness: kind === 'stone' ? 0.25 : 0.72 })
  }
  for (let k of ['oak', 'stone', 'fabric']) finishMap(k)
  mats.glazing = new T.MeshStandardMaterial({
    transparent: true,
    opacity: 0.135,
    color: 0xb8deeb,
    depthWrite: false,
    roughness: 0.15,
  })
  const officeImages = ['001', '009', '021', '201', '202', '203', '204', '002', '017', '102']
  // Pictures are used on walls and screens. Keep the materials stable for the
  // existing meshes, then refresh cached camera views after a picture arrives.
  for (const key of officeImages) officeMaps[key] = new T.MeshBasicMaterial({ color: 0x55616a })
  const requestedPhotos = new Set()
  function loadOfficeImages(keys) {
    for (const key of keys) {
      if (requestedPhotos.has(key)) continue
      requestedPhotos.add(key)
      loader.load(
        assetURL('ref' + key + '.jpg'),
        (tex) => {
          tex.colorSpace = T.SRGBColorSpace
          tex.anisotropy = 4
          const mat = officeMaps[key]
          mat.map = tex
          mat.color.set(0xffffff)
          mat.needsUpdate = true
          if (opsMotion && (key === '009' || key === '021')) updateBoards(simulation, opsMotion, true)
          if (cache) cache.key = ''
          draw()
        },
        undefined,
        () => requestedPhotos.delete(key),
      )
    }
  }
  const logoPanel = document.createElement('canvas')
  logoPanel.width = 1044
  logoPanel.height = 840
  logoPanel.getContext('2d').drawImage(mark, 0, 0, 1044, 840)
  const officeLogo = new T.CanvasTexture(logoPanel)
  officeLogo.needsUpdate = true
  officeLogo.colorSpace = T.SRGBColorSpace
  officeMaps.logo = new T.MeshBasicMaterial({ map: officeLogo, transparent: true, alphaTest: 0.25 })
  const flatScreen = document.createElement('canvas')
  flatScreen.width = 720
  flatScreen.height = 400
  {
    const g = flatScreen.getContext('2d')
    g.fillStyle = '#20292e'
    g.fillRect(0, 0, 720, 400)
    g.fillStyle = '#363f44'
    g.fillRect(0, 0, 720, 40)
    g.font = 'bold 18px Arial'
    g.fillStyle = 'white'
    g.fillText('RECAFCO     /     DETAIL   01', 17, 26)
    g.strokeStyle = '#354146'
    g.lineWidth = 1
    for (let i = 0; i < 40; i++) {
      g.beginPath()
      g.moveTo(i * 20, 40)
      g.lineTo(i * 20, 400)
      g.stroke()
      g.beginPath()
      g.moveTo(0, i * 20 + 40)
      g.lineTo(720, i * 20 + 40)
      g.stroke()
    }
    g.strokeStyle = '#c8dce0'
    g.lineWidth = 3
    g.strokeRect(78, 155, 564, 92)
    for (let j = 0; j < 6; j++) {
      g.beginPath()
      g.arc(125 + j * 94, 201, 34, 0, 7)
      g.stroke()
    }
    g.strokeStyle = '#efaf58'
    g.lineWidth = 2
    g.strokeRect(78, 102, 564, 1)
    g.font = '16px Arial'
    g.fillStyle = '#efaf58'
    g.fillText('HOLLOWCORE   /   SECTION', 245, 88)
    g.fillStyle = '#ea262a'
    g.fillRect(0, 394, 720, 6)
    const tex = new T.CanvasTexture(flatScreen)
    tex.colorSpace = T.SRGBColorSpace
    officeMaps.drawing = new T.MeshBasicMaterial({ map: tex })
  }
  // Operations visitor demo. Real site photos, model motion and a fictional order are kept distinct.
  await checkpoint('Building the offices…')
  const opsIndex = shops.length
  const operations = {
    name: 'Operations',
    x: 418,
    f: 209.5,
    w: 55,
    d: 11,
    levels: 2,
    stations: [
      [
        'Shift plan',
        'Choose View order to plan when the factory will make eight Hollowcore slabs.',
        '002',
        'Precast production and storage',
      ],
      [
        'Production',
        'Watch the mixers, extruder and saw. Choose View order to mark the work as finished.',
        '009',
        'Hollowcore extrusion equipment',
      ],
      [
        'Quality check',
        'Choose View order to check the test results before sending the slabs to the yard.',
        '021',
        'Hollowcore slabs in storage',
      ],
      [
        'Truck selection',
        'Choose View order to pick a truck for the slabs and create a pickup ticket.',
        '017',
        'Gantry cranes in the storage yard',
      ],
    ],
  }
  const opsCenters = [-19.89, -6.82, 6.82, 19.89]
  const orderStates = ['Ready to plan', 'Planned', 'Needs a check', 'Approved', 'Sent to truck']
  const demoOrder = { step: 0, held: false, truck: 0 }
  const displayGroup = group(scene)
  const boards = opsCenters.map(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 1200
    canvas.height = 480
    const tex = new T.CanvasTexture(canvas)
    tex.colorSpace = T.SRGBColorSpace
    tex.anisotropy = 4
    return { canvas, tex, material: new T.MeshBasicMaterial({ map: tex }) }
  })
  let opsVisible = false,
    opsLast = -1,
    opsMotion = null
  function updateBoards(t, p, force = false) {
    opsMotion = p
    if (!force && (!opsVisible || Math.floor(t * 4) === opsLast)) return
    opsLast = Math.floor(t * 4)
    boards.forEach(({ canvas, tex }, j) => {
      if (!force && j !== 1 && j !== 3) return
      const g = canvas.getContext('2d')
      const fg = '#f6f7fa',
        dim = '#aebcca',
        aqua = '#68dbc3',
        amber = '#ffbd62',
        card = '#24313d',
        bg = '#121c26'
      const rect = (x, y, w, h, c) => {
        g.fillStyle = c
        g.fillRect(x, y, w, h)
      }
      function txt(v, x, y, size, c = fg, weight = 650, align: CanvasTextAlign = 'left') {
        v = siteLanguage.text(v)
        g.font = weight + ' ' + size + 'px Inter, ArabicUI, Arial, sans-serif'
        g.direction = siteLanguage.ar ? 'rtl' : 'ltr'
        g.textAlign = align
        g.fillStyle = c
        g.fillText(v, x, y, align === 'left' ? Math.max(10, 1188 - x) : 1100)
      }
      function photo(key, x, y, w, h) {
        const im = officeMaps[key].map?.image
        if (!im) return rect(x, y, w, h, card)
        const r = Math.max(w / im.width, h / im.height)
        g.drawImage(im, (im.width - w / r) / 2, (im.height - h / r) / 2, w / r, h / r, x, y, w, h)
      }
      function tag(x, y, label, c) {
        rect(x, y, 11, 24, c)
        txt(label, x + 24, y + 21, 24, c)
      }
      const status = demoOrder.held ? 'On hold' : orderStates[demoOrder.step]
      rect(0, 0, 1200, 480, bg)
      rect(0, 0, 1200, 82, '#fbfaf8')
      g.drawImage(mark, 19, 6, 87, 70)
      rect(124, 15, 3, 52, brandRed)
      txt('0' + (j + 1), 152, 55, 39, brandRed, 800)
      txt(operations.stations[j][0], 226, 55, 39, charcoal, 780)
      rect(941, 21, 236, 39, '#e5e7ea')
      txt('SIMULATION', 1059, 49, 23, '#3a4046', 770, 'center')
      if (j === 0) {
        txt('SHIFT PLAN', 24, 130, 25, dim, 710)
        txt('08:00', 362, 129, 23, dim)
        txt('10:00', 550, 129, 23, dim)
        txt('12:00', 738, 129, 23, dim)
        txt('14:00', 926, 129, 23, dim)
        const rows: [string, string, number, number][] = [
          [shops[2].name, 'HC-08  /  8 slabs', 365, 317],
          [shops[0].name, 'PC-14  /  Panels', 474, 356],
          [shops[1].name, 'GR-05  /  Screens', 726, 388],
        ]
        rows.forEach(([name, id, x, w], k) => {
          const y = 149 + k * 85
          rect(22, y, 1156, 76, card)
          txt(name, 44, y + 49, 28)
          for (let m = 0; m < 5; m++) rect(362 + m * 188, y, 1, 76, '#4a5762')
          rect(x, y + 7, w, 62, k ? '#45576a' : demoOrder.step ? '#197863' : '#a63840')
          txt(id, x + 17, y + 48, 26)
        })
      } else if (j === 1) {
        const batch = (u) =>
          u < 5 ? 'Weighing' : u < 9 ? 'Filling' : u < 13.6 ? 'Mixing' : u < 17.1 ? 'Emptying' : 'Moving'
        const rows: [string, string, number][] = [
          ['Mixer A', batch(p[82]), p[82] / 20],
          ['Mixer B', batch(p[95]), p[95] / 20],
          ['Extruder', p[66] ? 'Casting' : 'Return', p[64] / 8],
          ['Cross-cut saw', p[70] ? 'Cutting' : 'Reset', (p[67] + 1.54) / 3.08],
        ]
        for (let k = 0; k < 4; k++) {
          const [name, state, v] = rows[k],
            y = 100 + k * 78
          rect(22, y, 647, 69, card)
          txt(name, 40, y + 44, 28)
          txt(state, 311, y + 44, 25, aqua)
          rect(473, y + 29, 173, 12, '#43515f')
          rect(473, y + 29, 173 * Math.min(1, Math.max(0, v)), 12, aqua)
        }
        photo('009', 689, 100, 489, 264)
        txt('HOLLOWCORE    /    FACTORY PHOTO', 690, 396, 21, dim)
      } else if (j === 2) {
        photo('021', 22, 101, 450, 300)
        const rows = ['Order number and drawing', 'Inspection record', 'Test record']
        rows.forEach((label, k) => {
          const y = 101 + k * 103
          rect(491, y, 687, 94, card)
          txt(label, 516, y + 58, 29)
          const active = demoOrder.step >= 2,
            held = demoOrder.held && k === 2
          tag(
            955,
            y + 35,
            !active ? 'Pending' : held ? 'Check again' : 'Verified',
            !active ? dim : held ? amber : aqua,
          )
        })
      } else {
        rect(22, 100, 648, 303, card)
        const px = (v) => 40 + (v - 72) * 2.02,
          pz = (v) => 129 + (Math.min(v, 537) - 305) * 1.061
        g.beginPath()
        for (const item of stock) {
          if (item.z < 305) continue
          rect(
            px(item.x - item.w / 2),
            pz(item.z - item.d / 2),
            item.w * 2.02,
            item.d * 1.061,
            item.kind === 'form' ? '#425464' : '#546373',
          )
        }
        g.strokeStyle = '#748492'
        g.lineWidth = 17
        g.lineJoin = 'round'
        for (let a of [0, 68]) {
          g.moveTo(px(203.5), pz(537))
          for (let [x, z] of [
            [203.5, 474.5],
            [216, 461.5],
            [232 + a, 461.5],
            [245 + a, 448.5],
            [245 + a, 420],
            [257 + a, 408],
            [269 + a, 420],
            [269 + a, 455],
            [256 + a, 468],
            [198, 468],
            [185.5, 481],
            [185.5, 537],
          ])
            g.lineTo(px(x), pz(z))
        }
        g.stroke()
        for (let k = 0; k < gantries.length; k++) {
          const x = px(bayCenters[k]),
            y = pz(p[k * 4])
          rect(x - 66, y - 6, 132, 12, '#657384')
          rect(x - 6 + p[k * 4 + 1] * 2.02, y - 11, 12, 22, amber)
        }
        {
          for (const { crane } of mobileLifts) {
            const base = crane.pivot.position,
              hook = crane.lift.position
            g.beginPath()
            g.moveTo(px(base.x), pz(base.z))
            g.lineTo(px(hook.x), pz(hook.z))
            g.strokeStyle = amber
            g.lineWidth = 5
            g.stroke()
            rect(px(base.x) - 7, pz(base.z) - 9, 14, 18, amber)
          }
          for (const { root } of forklifts) rect(px(root.position.x) - 5, pz(root.position.z) - 7, 10, 14, aqua)
          const k = tripId,
            x = px(gateTruck.p[0]),
            y = pz(gateTruck.p[1])
          g.beginPath()
          g.arc(x, y, 23, 0, 7)
          g.fillStyle = k === demoOrder.truck ? brandRed : '#f1f4f7'
          g.fill()
          txt(String(k + 1), x, y + 9, 26, k === demoOrder.truck ? fg : bg, 780, 'center')
        }
        txt('YARD VEHICLES', 704, 137, 26, dim)
        txt('1 truck / 4 cranes / 2 forklifts', 702, 193, 30)
        rect(701, 217, 475, 2, '#48535e')
        txt(demoOrder.step === 4 ? 'ASSIGNED TRUCK' : 'CHOSEN TRUCK', 703, 269, 23, dim)
        txt('Truck 0' + (demoOrder.truck + 1), 700, 339, 51)
        tag(
          703,
          366,
          demoOrder.step === 4 ? 'Ticket issued' : 'Sample assignment',
          demoOrder.step === 4 ? aqua : amber,
        )
      }
      rect(0, 421, 1200, 59, '#2d3945')
      rect(0, 421, 11, 59, brandRed)
      txt('HC-08    /    8 slabs', 29, 461, 28)
      txt(status.toUpperCase(), 1170, 461, 27, demoOrder.held ? amber : aqua, 750, 'right')
      tex.needsUpdate = true
    })
    const mirror = $('boardCanvas')
    if (mirror && $('orderPanel').open && station >= 0)
      mirror.getContext('2d').drawImage(boards[station].canvas, 0, 0)
  }

  const doors = []
  function officeBuilding(s, admin) {
    const ops = s === operations
    const { x: X, f: F, w, d, levels } = s,
      W = w / 2,
      H = 5.64,
      ground = 0.174
    const snow = 0xf7f4eb,
      stone = 0xe6dfd3,
      wood = admin ? 0xb2845c : 0xa77048,
      ink = 0x302e2a,
      brass = 0xc8a16a,
      slate = 0x505654
    const b = (x, y, t, w, h, d, col, mat = 'plain', shape: T.BufferGeometry = cube) =>
      box(X + x, y, F - t, w, h, d, col, mat, shape)
    const lit = (x, y, t, w, h, d) => b(x, y, t, w, h, d, 0xfff1d7, 'lamp')
    function contact(x, t, w, d) {
      const m = new T.Mesh(new T.PlaneGeometry(w * 1.55, d * 1.55), ao)
      m.rotation.x = -Math.PI / 2
      m.position.set(X + x, 0.205, F - t)
      scene.add(m)
    }
    function fit(key, x, t, a = 0, w = 0, d = 0, y = ground) {
      const obj = part3(key, scene, X + x, y, F - t)
      obj.rotation.y = a
      if (w) {
        block(X + x, F - t, w, d)
        contact(x, t, w, d)
      }
      return obj
    }
    function pic(key, x, y, t, w, h, a = 0, frame = false) {
      if (frame) {
        const side = Math.abs(Math.sin(a)) > 0.5
        b(x, y, t, side ? 0.094 : w + 0.16, h + 0.16, side ? w + 0.16 : 0.094, ink)
        x += 0.055 * Math.sin(a)
        t -= 0.055 * Math.cos(a)
      }
      const m = new T.Mesh(new T.PlaneGeometry(w, h), officeMaps[key])
      m.position.set(X + x, y, F - t)
      m.rotation.y = a
      scene.add(m)
    }
    function plant(x, t) {
      fit('OfficePalm', x, t, 0, 0.88, 0.88)
    }
    function post(x, t, y = H / 2) {
      b(x, y, t, 0.105, H, 0.105, ink)
    }
    function pane(x, t, len, side = false) {
      const n = Math.ceil(len / 3.1)
      b(x, 2.74, t, side ? 0.04 : len, 5.21, side ? len : 0.04, snow, 'glazing')
      for (let i = 0; i <= n; i++) post(x + (side ? 0 : len * (i / n - 0.5)), t + (side ? len * (i / n - 0.5) : 0))
      for (let y of [0.235, 2.02, 2.15, 4.36, 5.44])
        b(
          x,
          y,
          t,
          side ? 0.081 : len,
          y < 2.2 && y > 1 ? 0.045 : 0.115,
          side ? len : 0.081,
          y < 2.2 && y > 1 ? 0xecebe5 : ink,
        )
    }
    function ceiling(x, t, w, d) {
      b(x, H - 0.04, t, w, 0.18, d, ink)
      lit(x, H - 0.147, t, w - 0.13, 0.047, d - 0.106)
    }
    // Structural shell, open portal, glass curtain walls and recessed window reveals.
    b(0, ground - 0.09, d / 2, w, 0.17, d, 0x817c73)
    const cols = Math.round(w / 2.05),
      rows = Math.round(d / 2.05)
    for (let u = 0; u < cols; u++)
      for (let j = 0; j < rows; j++) {
        const x = w * ((u + 0.5) / cols - 0.5),
          t = (d * (j + 0.5)) / rows
        const carpet = ops ? t > 3.75 : admin ? t > 13 && Math.abs(x) > 2.1 : t > 11.38
        b(
          x,
          ground - 0.012,
          t,
          w / cols - 0.012,
          0.031,
          d / rows - 0.012,
          carpet ? ((j + u) % 2 ? 0x777570 : 0x7c7a76) : (u + j) % 3 ? 0xf2ece2 : 0xeee7da,
          carpet ? 'fabric' : 'stone',
        )
      }
    b(0, H + 0.16, d / 2, w + 0.53, 0.34, d + 0.54, snow)
    // Recessed acoustic ceiling with linear diffusers and a warm perimeter cove.
    const soffit = document.createElement('canvas')
    soffit.width = 512
    soffit.height = 512
    const g = soffit.getContext('2d'),
      grad = g.createLinearGradient(0, 0, 512, 0)
    for (const [u, c] of [
      [0, '#bdb2a1'],
      [0.049, '#f4e9d4'],
      [0.21, '#e0d7ca'],
      [0.5, '#f2ebe1'],
      [0.79, '#e0d7ca'],
      [0.951, '#f4e9d4'],
      [1, '#bdb2a1'],
    ])
      grad.addColorStop(Number(u), String(c))
    g.fillStyle = grad
    g.fillRect(0, 0, 512, 512)
    g.fillStyle = '#635b511f'
    for (let j = 0; j < cols; j++) g.fillRect((512 * j) / cols, 0, 0.75, 512)
    for (let j = 0; j < rows; j++) g.fillRect(0, (512 * j) / rows, 512, 0.65)
    const finish = new T.CanvasTexture(soffit)
    finish.colorSpace = T.SRGBColorSpace
    const ceilingFace = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: finish }))
    ceilingFace.rotation.x = Math.PI / 2
    ceilingFace.position.set(X, H - 0.018, F - d / 2)
    scene.add(ceilingFace)
    for (let t = 3.5; t < d; t += 8.1)
      for (let s of [-1, 1]) {
        const x = s * (W - 4.74)
        b(x, H - 0.049, t, 1.503, 0.055, 0.526, snow)
        for (let i = -2; i <= 2; i++) b(x, H - 0.084, t + i * 0.081, 1.331, 0.018, 0.039, slate)
      }
    b(0, H / 2, d, w, H, 0.24, stone, 'stone')
    for (let signum of [-1, 1]) {
      const side = signum * W
      if (!ops) {
        pane((signum * (W + 2.18)) / 2, 0, W - 2.18)
        b(side, 0.518, d / 2, 0.37, 0.99, d, stone)
        const n = Math.round(d / 4.25)
        for (let j = 0; j < n; j++) {
          const t = ((j + 0.5) * d) / n
          b(side, 2.87, t, 0.057, 4.01, d / n, white, 'glazing')
          b(side, 2.84, (j * d) / n, 0.48, 5.69, 0.26, snow)
          b(side, 3.02, t, 0.106, 0.09, d / n, ink)
          b(side, 4.97, t, 0.52, 1.36, d / n, stone)
          b(side - signum * 0.12, 1, t, 0.55, 0.13, d / n, wood, 'oak')
          b(side - signum * 0.19, 4.29, t, 0.34, 0.17, d / n, ink)
          if (j % 3 === 1)
            for (let k = 0; k < 9; k++)
              b(side - signum * 0.14, 4.15 - k * 0.146, t, 0.09, 0.09, d / n - 0.33, 0xd4cdc0)
        }
      }
      b(signum * 2.16, 2.65, -0.05, 0.185, 5.3, 0.24, ink)
      if (!ops) {
        b(signum * 4.07, 2.71, -2.39, 0.32, 5.34, 0.32, ink)
        b(signum * 4.07, 2.71, -2.39, 0.34, 5.34, 0.18, brass)
        b(signum * (W - 0.38), 2.87, 0, 0.9, 5.7, 1.02, stone, 'stone')
        plant(signum * 5.32, -1.28)
      }
    }
    b(0, 4.98, 0, 4.45, 1.21, 0.26, ink)
    if (ops) b(0, 4.59, -0.96, 5.9, 0.17, 2.45, 0xe3e1da)
    else b(0, 5.55, -1.54, 11, 0.44, 3.7, ink)
    if (ops) lit(0, 4.478, -1.72, 4.56, 0.046, 0.15)
    else lit(0, 5.31, -2.99, 10.42, 0.04, 0.1)
    if (ops) {
      for (let ix = -2; ix <= 2; ix++)
        for (let j = 0; j < 3; j++) b(ix * 1.12, 0.154, -0.54 - j * 0.78, 1.11, 0.045, 0.772, 0xb8b3aa, 'concrete')
    } else b(0, 0.14, -2.6, 13, 0.05, 5.18, 0xccc6b7, 'stone')
    b(0, 0.186, 0.34, 4.2, 0.014, 1.94, 0x484442, 'fabric')
    for (let i = 0; i < 15; i++) b(0, 0.196, -0.53 + i * 0.12, 4.1, 0.008, 0.021, 0x696661)
    for (let sgn of [-1, 1]) {
      const wing = group(scene)
      wing.position.set(X + sgn * 1.04, 0, F + 0.042)
      for (let ix of [-1, 1]) part(wing, cube, ink, ix * 1.01, 2.25, 0, 0.073, 4.26, 0.09)
      for (let y of [0.185, 4.34, 1.93, 2.14])
        part(wing, cube, y < 2.2 && y > 1 ? snow : ink, 0, y, 0, 2.05, 0.08, 0.085)
      part(wing, cube, mats.glazing, 0, 2.25, 0, 2.04, 4.1, 0.048)
      doors.push({ wing, x: X, f: F, sgn })
    }
    if (!ops) {
      for (let j = 1; j < (admin ? 1 : levels); j++) {
        const y = H + 0.34 + 4.63 * (j - 1)
        b(0, y + 2.31, d / 2, w, 4.62, d, stone, 'stone')
        b(0, y + 2.26, d / 2, w + 0.095, 2.67, d + 0.099, 0x3b5058)
        b(0, y + 4.22, d / 2, w + 0.77, 0.46, d + 0.73, snow)
        for (let i = 0; i <= cols; i++)
          for (let k of [0, d]) b(w * (i / cols - 0.5), y + 2.37, k, 0.19, 4.47, 0.39, snow)
        for (let i = 0; i <= rows; i++)
          for (let k of [-W, W]) b(k, y + 2.37, (d * i) / rows, 0.44, 4.51, 0.23, snow)
      }
      const roof = H + 0.34 + 4.63 * (admin ? 0 : levels - 1)
      b(0, roof, d / 2, w + 0.65, 0.36, d + 0.7, stone)

      sign(X, 8.546, F + 0.52, admin ? 'Administration' : 'Headquarters', admin ? 14.5 : 15, 2.32)
    } else sign(X, 5.45, F + 0.43, 'Operations', 5.48, 0.96)
    for (let t = 2; t < d - 1; t += 4.31) for (let x of [-W + 2.4, -4.5, 4.5, W - 2.4]) ceiling(x, t, 0.31, 2.8)
    for (let x of [-W + 0.67, W - 0.67]) lit(x, H - 0.12, d / 2, 0.156, 0.076, d - 0.67)
    if (s === operations) {
      const rail = 0x303b41,
        plaster = 0xdcd9ce
      // Shared glazed aisle with four work bays along the north wall.
      for (const u of [-13.4, 13.4]) {
        pane(u, 7.78, 5.74, true)
        plant(u, 4.31)
      }
      for (let j = 0; j < 4; j++) {
        const x = opsCenters[j]
        const screen = (u, y, t, w, h, mat) => {
          const face = new T.Mesh(new T.PlaneGeometry(w, h), mat)
          face.position.set(X + u, y, F - t)
          displayGroup.add(face)
        }
        // Timber acoustic strips and a recessed LED wall.
        b(x, 2.85, 10.69, 12.81, 5.54, 0.224, rail)
        for (let i = -34; i <= 34; i++)
          b(x + i * 0.182, 2.884, 10.554, 0.138, 5.426, 0.119, i % 4 ? wood : 0x986a41, 'oak')
        b(x, 3.32, 10.394, 9.427, 3.926, 0.24, 0x181d22)
        screen(x, 3.32, 10.254, 9.24, 3.696, boards[j].material)
        b(x, 1.32, 10.24, 9.71, 0.104, 0.47, rail)
        lit(x, 1.252, 10.15, 9.534, 0.047, 0.121)
        for (const k of [-1, 1]) {
          b(x + k * 5.31, 3.51, 10.39, 0.418, 1.49, 0.267, 0x1f2124)
          for (let n = 0; n < 6; n++) b(x + k * 5.31, 3.028 + n * 0.16, 10.244, 0.341, 0.064, 0.034, 0x44454a)
          b(x + k * 4.88, 5.264, 7.78, 0.031, 0.722, 0.031, rail)
          ceiling(x + k * 3.63, 6.77, 0.316, 4.1)
        }
        b(x, 4.91, 7.78, 9.96, 0.109, 0.21, rail)
        lit(x, 4.846, 7.78, 9.891, 0.029, 0.154)
        b(x, 0.189, 6.952, 10.9, 0.022, 5.94, j % 2 ? 0x696962 : 0x636968, 'fabric')
        for (let k of [-1, 1]) b(x, 0.203, 6.952 + k * 2.916, 10.86, 0.006, 0.041, 0xcfc8b5)
        const deskT = 6.69,
          top = 1.433
        fit('ControlDesk', x, deskT, 0, 6.81, 1.854)
        const pair = (u, lKey, rKey) => {
          fit('MonitorPair', u, deskT, 0, 0, 0, top)
          for (let q of [-1, 1]) {
            const key = q === -1 ? lKey : rKey
            screen(
              u + q * 0.666,
              top + 0.606,
              deskT + 0.196,
              1.245,
              0.699,
              typeof key === 'number' ? boards[key].material : officeMaps[key],
            )
          }
        }
        if (j === 2) {
          fit('SampleKit', x - 1.607, deskT, 0, 0, 0, top)
          pair(x + 1.42, 'drawing', 2)
        } else {
          pair(x - 1.563, j === 3 ? '017' : '002', j)
          pair(x + 1.564, j === 0 ? 'drawing' : j === 1 ? '001' : 3, j === 3 ? '002' : '009')
        }
        for (const k of [-1, 1])
          fit('TaskChair', x + 1.562 * k, deskT - 1.49, Math.PI + k * (j % 2 ? 0.235 : 0.12), 0.97, 0.949)
        if (j === 1 || j === 3) fit('DispatchRadio', x - 0.284, deskT - 0.503, 0, 0, 0, top)
        if (j === 0 || j === 2) {
          fit('Copier', x + 4.74, 8.07, 0, 1.36, 1.25)
          // Shelf with drawing rolls and indexed sample folders.
          const u = x - 4.68
          b(u, 0.826, 8.669, 1.992, 1.36, 0.959, plaster)
          b(u, 1.564, 8.669, 2.061, 0.124, 1.035, wood, 'oak')
          for (let n = 0; n < 8; n++) {
            b(u - 0.796 + n * 0.209, 1.976, 8.672, 0.193, 0.694, 0.608, [rail, rail, 0xa3483a, 0x858575][n % 4])
            b(u - 0.796 + n * 0.209, 2.037, 8.358, 0.128, 0.296, 0.019, snow)
          }
          for (let k of [-1, 1]) b(u + k * 0.207, 1.01, 8.179, 0.145, 0.035, 0.048, rail)
        } else {
          for (const k of [-1, 1]) plant(x + 4.833 * k, 8.915)
        }
        // A low illuminated wayfinding strip along the front of each bay.
        b(x, 0.187, 3.66, 10.73, 0.012, 0.046, 0xb9a583)
        for (let k of [-1, 1]) b(x + k * 4.893, 0.188, 3.66, 0.937, 0.017, 0.099, 0xc53431)
      }
      b(0, 2.92, 8.66, 2.77, 5.495, 0.37, stone, 'stone')
      pic('logo', 0, 3.63, 8.449, 2.154, 1.733)
      b(0, 1.247, 8.667, 2.95, 2.104, 0.813, wood, 'oak')
      lit(0, 2.336, 8.435, 2.84, 0.048, 0.375)
      for (let k of [-1, 1]) {
        lit(k * 1.39, 3.91, 8.438, 0.052, 3.133, 0.055)
        plant(k * 1.86, 7.929)
      }
      return
    }

    // Oak battens, stone inset, original mark and illuminated reveal.
    const r = admin ? -5.87 : 0,
      wall = admin ? 9.36 : 10.36,
      desk = wall - 3.22
    b(r, 2.9, wall, 10.21, 5.5, 0.4, 0x473022)
    for (let i = -25; i <= 25; i++)
      b(r + i * 0.198, 2.9, wall - 0.223, 0.155, 5.45, 0.142, i % 3 ? wood : 0x905839, 'oak')
    b(r, 2.9, wall - 0.36, 5.91, 5.5, 0.184, 0xfff8e8, 'stone')
    for (let s of [-1, 1]) lit(r + s * 3.042, 2.91, wall - 0.357, 0.065, 5.44, 0.09)
    pic('logo', r, 3.44, wall - 0.47, 3.67, 2.956)
    b(r, 1, desk, 6.7, 1.48, 1.46, wood, 'oak')
    b(r, 1.748, desk, 6.93, 0.139, 1.64, snow, 'stone')
    b(r - 0.93, 1, desk - 0.769, 4.88, 1.47, 0.112, 0xf3efea, 'stone')
    b(r - 0.93, 0.298, desk - 0.838, 4.92, 0.084, 0.057, brass)
    lit(r, 0.246, desk - 0.732, 6.73, 0.086, 0.12)
    for (let i = 0; i < 13; i++) b(r + 1.63 + i * 0.138, 1.021, desk - 0.79, 0.094, 1.34, 0.104, wood, 'oak')
    b(r, 1.018, desk + 1.04, 6.42, 0.139, 0.88, wood, 'oak')
    contact(r, desk, 7.82, 2.23)
    for (let s of [-1, 1]) {
      fit('Desktop', r + 1.664 * s, desk + 1.06, Math.PI, 0, 0, 1.094)
      fit('TaskChair', r + 1.664 * s, desk + 2.127, s * 0.19, 0.84, 0.81)
      plant(r + s * 4.28, desk - 0.14)
      for (let j = 0; j < 3; j++) {
        const x = r + s * ((admin ? 3.63 : 1.58) + j * 0.346),
          yy = 3.923 + (j % 2) * 0.51
        b(x, (yy + H) / 2, desk, 0.027, H - yy, 0.027, ink)
        b(x, yy, desk, 0.32, 0.43, 0.32, brass, 'plain', cyl)
        b(x, yy - 0.22, desk, 0.302, 0.04, 0.302, 0xffe4b2, 'lamp', cyl)
      }
    }
    for (let k = 0; k < 3; k++) b(r - 2.4, 1.847 + k * 0.063, desk, 0.783, 0.054, 0.467, k === 2 ? 0xbb3231 : snow)
    b(r + 2.79, 1.96, desk, 0.318, 0.314, 0.318, brass, 'plain', cyl)
    for (let j = 0; j < 9; j++)
      b(
        r + 2.79 + 0.158 * Math.sin(j * 2),
        2.21 + 0.128 * Math.cos(j),
        desk + 0.14 * Math.cos(j * 2),
        0.254,
        0.25,
        0.262,
        j % 2 ? 0x5c7534 : 0x849449,
        'plain',
        leaf,
      )
    // Seating and gallery
    const lounge = admin ? 6.57 : 10.47
    function seating(x, t) {
      b(x, 0.184, t, 6.1, 0.026, 6.68, 0x817b71, 'fabric')
      b(x, 0.198, t, 5.77, 0.009, 6.36, 0xbeb39f, 'fabric')
      for (let k of [1, -1]) fit('Settee', x, t + k * 2.16, k > 0 ? 0 : Math.PI, 3.72, 1.48)
      b(x, 0.503, t, 1.38, 0.567, 1.38, wood, 'oak', cyl)
      b(x, 0.824, t, 2.19, 0.134, 2.19, snow, 'stone', cyl)
      contact(x, t, 2, 2)
      block(X + x, F - t, 2, 2)
      b(x - 0.278, 0.935, t, 0.65, 0.07, 0.82, ink)
      b(x - 0.278, 0.992, t, 0.65, 0.049, 0.82, 0xaf3028)
      plant(x + 2.69, t + 2.52)
    }
    seating(lounge, 5.87)
    if (!admin) seating(-lounge, 5.87)
    function gallery(x, t, num, angle = 0, width = 5.12) {
      const side = angle !== 0,
        h = width * 0.569
      b(x, 2.975, t, side ? 0.32 : width + 0.56, h + 0.56, side ? width + 0.56 : 0.32, snow)
      pic(num, x + 0.18 * Math.sin(angle), 2.975, t - 0.18 * Math.cos(angle), width, h, angle, true)
    }
    for (let s of [-1, 1]) gallery(s * (W - 0.56), 5.92, s === 1 ? '204' : '203', (-s * Math.PI) / 2, 4.57)
    function meeting(x, t, z, picture) {
      // Boardroom sight line along the conference table toward a wall display.
      b(x, 1.378, t, 3.12, 0.163, 6.56, wood, 'oak')
      b(x, 1.29, t, 2.97, 0.04, 6.29, brass)
      for (let i of [-1, 1]) {
        b(x, 0.764, t + 2.12 * i, 2.07, 1.05, 0.392, ink)

        b(x + i * 3.58, 2.86, z - 0.19, 1.33, 5.54, 0.26, wood, 'oak')
        lit(x + i * 2.878, 2.86, z - 0.32, 0.06, 5.18, 0.045)
        plant(x + i * 4.74, z - 1.127)
        for (let j = -1; j <= 1; j++) {
          const p = t + j * 1.99
          fit('TaskChair', x + 2.158 * i, p, (-i * Math.PI) / 2, 0.912, 0.884)
          b(x + 1.09 * i, 1.48, p, 0.678, 0.055, 0.82, ink)
          b(x + 1.09 * i, 1.512, p, 0.603, 0.014, 0.73, snow)
          b(x + 1.09 * i, 1.529, p + 0.2, 0.521, 0.018, 0.036, 0x203c5a)
          b(x + 0.834 * i, 1.602, p + 0.624, 0.168, 0.28, 0.168, snow, 'plain', cyl)
          b(x + 0.834 * i, 1.746, p + 0.624, 0.142, 0.012, 0.142, 0x5d3726, 'plain', cyl)
        }
      }
      contact(x, t, 3.46, 6.3)
      for (let j of [-1, 0, 1]) b(x, 1.463, t + j * 2, 0.404, 0.023, 0.79, ink)
      pic(picture, x, 3.093, z - 0.37, 5.41, 3.046, 0, true)
      for (let s of [-1, 1]) b(x, (H + 4) / 2, t + s * 1.942, 0.035, H - 4, 0.035, ink)
      b(x, 4.062, t, 0.197, 0.216, 5.36, ink)
      lit(x, 3.938, t, 0.162, 0.05, 5.3)
    }
    function deskPair(x, t) {
      b(x, 1.317, t, 6.249, 0.113, 1.75, wood, 'oak')
      b(x, 1.907, t + 0.793, 6.23, 1.103, 0.076, 0x64807e, 'fabric')
      for (let j of [-1, 1]) {
        b(x + j * 2.811, 0.748, t, 0.133, 1.141, 1.36, ink)
        const u = x + j * 1.49
        fit('Desktop', u, t, 0, 0, 0, 1.377)
        pic(j > 0 ? 'drawing' : '002', u, 2.13, t + 0.153, 1.357, 0.764)
        fit('TaskChair', u, t - 1.31, Math.PI + j * 0.12, 0.85, 0.85)
        for (let k = 0; k < 3; k++) {
          b(x + j * 2.308, 0.404 + k * 0.348, t, 0.767, 0.334, 1.268, stone)
          b(x + j * 2.308, 0.45 + k * 0.348, t - 0.651, 0.34, 0.029, 0.067, ink)
        }
      }
      contact(x, t, 6.5, 2.18)
    }
    function library(x, t) {
      b(x, 2.08, t + 0.48, 6.5, 3.86, 0.084, 0x493426, 'oak')
      for (let i = 0; i <= 5; i++) b(x, 0.271 + i * 0.734, t, 6.603, 0.076, 1.192, wood, 'oak')
      for (let i = -2; i <= 2; i++) b(x + i * 1.617, 2.09, t, 0.093, 3.748, 1.202, wood, 'oak')
      for (let i = 0; i < 4; i++)
        for (let k = 0; k < 5; k++) {
          const X = x - 3.04 + 1.617 * i,
            Y = 0.584 + 0.735 * k
          if ((k + i) % 5 === 1) {
            b(X + 0.495, Y, t - 0.123, 1.096, 0.496, 0.753, 0xc1b498)
            b(X + 0.495, Y, t - 0.508, 0.507, 0.118, 0.029, snow)
            continue
          }
          for (let j = 0; j < 6; j++) {
            const u = X + 0.221 * j
            b(u, Y, t - 0.12, 0.193, 0.563, 0.676, [0x3e4847, 0x9b4738, 0xc8c7bd, 0x3c5367][(i + k) % 4])
            b(u, Y + 0.067, t - 0.475, 0.132, 0.245, 0.027, snow)
            b(u, Y - 0.139, t - 0.475, 0.071, 0.059, 0.028, ink)
          }
        }
      contact(x, t, 6.5, 1.65)
    }
    if (admin) {
      for (let t of [13, 22, 31]) {
        for (let s of [-1, 1]) {
          pane(s * 6.81, t, 9.32)
          plant(s * 3.187, t - 1.107)
        }
        b(0, 4.83, t, 4.34, 1.619, 0.16, ink)
        const m = board(
          t === 13 ? 'Open office' : t === 22 ? 'Document control' : 'Meeting room',
          6.15,
          1.16,
          'entrance',
        )
        scene.add(m)
        m.position.set(X, 4.71, F - t + 0.127)
      }
      for (let s of [-1, 1]) {
        for (let t of [25.25]) {
          const u = s * 4.63
          b(u, 1.296, t, 3.871, 0.112, 1.49, wood, 'oak')
          for (let edge of [-1, 1]) b(u + edge * 1.661, 0.704, t, 0.115, 1.123, 1.29, ink)
          b(u, 1.361, t, 2.58, 0.022, 1.227, snow)
          const plan = new T.Mesh(new T.PlaneGeometry(1.978, 1.069), officeMaps.drawing)
          plan.position.set(X + u, 1.375, F - t)
          plan.rotation.x = -Math.PI / 2
          scene.add(plan)
          contact(u, t, 4, 1.75)
          block(X + u, F - t, 3.87, 1.49)
        }
        deskPair(s * 6.247, 18.9)
        library(s * 6.42, 29.5)
        fit('Copier', s * 8.62, 25.4, 0, 1.423, 1.29)
        gallery(s * (W - 0.67), 36.8, s > 0 ? '201' : '202', (-s * Math.PI) / 2, 5.63)
        plant(s * 9.14, 32.9)
        library(s * 7.98, 41.92)
      }
      meeting(0, 37.49, 42.89, '017')
      for (let t = 14; t < 42; t += 4.35) ceiling(0, t, 0.54, 2.97)
    } else {
      // A pair of openings through a glazed divider connect the three main rooms.
      for (let s of [-1, 1]) {
        pane(s * 11.792, 11.28, 6.4)
        pane(s * 2.865, 11.28, 5.69)
        const m = board(s > 0 ? 'Boardroom' : 'Design studio', 4.66, 0.967, 'entrance')
        scene.add(m)
        m.position.set(X + s * 8.242, 4.772, F - 11.2)
        b(s * 8.242, 4.75, 11.28, 4.86, 1.32, 0.116, ink)
      }
      b(0, 2.834, 16.2, 0.294, 5.604, 9.58, stone)
      meeting(7.546, 16.24, 20.81, '002')
      deskPair(-10.985, 15.225)
      deskPair(-4.34, 18.72)
      gallery(-10.43, 20.73, '102')
      plant(-1.362, 12.64)
      plant(-13.51, 19.23)
    }
  }
  officeBuilding(officeShops[0], false)
  // Keep furniture, doors, signs and batched geometry in one common local frame.
  // Collision checks use its inverse so the diagonal walls never close off the aisle.
  function buildAdmin() {
    const start = scene.children.length,
      first = obstacles.length
    const counts = new Map(Object.entries(batch).map(([key, b]) => [key, b.items.length]))
    const office = officeShops[1]
    officeBuilding(office, true)
    addAdminDetails(box, cyl, office.x, office.f)
    const transform = new T.Matrix4()
      .makeTranslation(AX, 0, AZ)
      .multiply(new T.Matrix4().makeRotationY(adminAngle))
      .scale(new V(adminScale, 1, adminScale))
      .multiply(new T.Matrix4().makeTranslation(-office.x, 0, -office.f))
    for (const [key, bucket] of Object.entries(batch))
      for (const [matrix] of bucket.items.slice(counts.get(key) ?? 0)) matrix.premultiply(transform)
    const parts = scene.children.slice(start)
    const root = group(scene)
    root.matrixAutoUpdate = false
    root.matrix.copy(transform)
    root.add(...parts)
    return obstacles.splice(first)
  }
  const adminObstacles = buildAdmin()
  shops.push(operations)
  officeBuilding(operations, false)
  buildOperations(box, cyl, block)
  // Map-relative entrance, illustrated visitor office and two-way logistics demonstration.
  await checkpoint('Preparing the main gate…')
  const gateIndex = shops.length,
    gateRoot = group(),
    lanes = []
  let gateTruck,
    tripId = 0
  const tripName = (i) => 'Truck 0' + (i + 1)
  const gateSite = {
    name: 'Main gate',
    x: 194.5,
    f: 512,
    w: 37,
    d: 21,
    stations: [
      [
        'Entry lane',
        'The truck stops while security checks the driver’s pass and pickup booking. Then the barrier rises.',
        '001',
        'RECAFCO production yard',
      ],
      [
        'Security office',
        'The screens show both lanes. Choose Check truck to try a practice check.',
        '401',
        'RECAFCO site team',
      ],
      [
        'Exit lane',
        'Watch the exit signal. The barrier stays up until the entire truck has passed.',
        '021',
        'Hollowcore slabs in storage',
      ],
      [
        'Inside the gate',
        'Choose Follow a truck to see how a truck gets loaded in the storage yard.',
        '017',
        'RECAFCO storage yard',
      ],
    ],
  }
  shops.push(gateSite)
  const officer = staff.add(gateRoot, 'read', 194.5, 0.25, 503.991, 0, 0)
  block(194.5, 503.99, 0.77, 0.62)
  const gateScreen = document.createElement('canvas')
  gateScreen.width = 960
  gateScreen.height = 396
  const gateTex = new T.CanvasTexture(gateScreen)
  gateTex.colorSpace = T.SRGBColorSpace
  gateTex.anisotropy = 4
  const gateMaterial = new T.MeshBasicMaterial({ map: gateTex })
  let gateClock = 0,
    gatePrevious = 0,
    gatePaused = false,
    gateLast = '',
    gateReview = null,
    gateVisible = false
  function buildEntrance() {
    const X = 194.5,
      graphite = 0x292e33,
      accent = 0xd3232b,
      sand = 0xe4ddce,
      amber = 0xffbe24
    const face = (mesh, x, y, z, a = 0, parent: T.Object3D = scene) => {
      mesh.position.set(x, y, z)
      mesh.rotation.y = a
      parent.add(mesh)
      return mesh
    }
    const tag = (txt, x, y, z, w, h, a = 0) => face(board(txt, w, h, 'small'), x, y, z, a)
    const plane = (m, x, y, z, w, h, a = 0, parent: T.Object3D = scene) =>
      face(new T.Mesh(new T.PlaneGeometry(w, h), m), x, y, z, a, parent)
    const light = (x, y, z, w, h, d) => box(x, y, z, w, h, d, 0xfff3db, 'lamp')
    const color = (c) => new T.MeshBasicMaterial({ color: c })
    const road = 0x686868
    box(X, 0.14, 510, 30, 0.102, 57, road, 'concrete')
    box(X, 0.149, 537, 31, 0.09, 26, road, 'concrete')
    box(X, 0.136, 480, 29, 0.09, 15, 0x888681, 'concrete')
    // Precast canopy, expansion joints, inset light strips and bilingual identity.
    box(X, 7.53, 507, 34.2, 0.53, 12.16, sand, 'concrete')
    box(X, 8.59, 507, 34.65, 2.04, 12.39, graphite, 'metal')
    box(X, 9.64, 507, 34.8, 0.18, 12.5, white)
    for (const side of [-1, 1]) {
      const z = 507 + 6.212 * side,
        angle = side < 0 ? Math.PI : 0
      box(X, 7.75, z, 34.66, 0.19, 0.11, accent)
      face(board(side > 0 ? 'Main gate' : 'RECAFCO', 13.2, 2.39), X, 8.71, z + 0.098 * side, angle)
      for (let k of [-1, 1]) {
        let x = X + k * 10
        tag(k > 0 ? '01   ENTRY' : '02   EXIT', x, 8.72, z + 0.065 * side, 5.78, 1.17, angle)
        for (let j = 0; j < 6; j++) box(X + k * (13.8 + j * 0.48), 8.76, z, 0.094, 1.48, 0.092, steel)
      }
    }
    for (let j = 0; j < 24; j++) box(X, 7.255, 501.25 + j * 0.5, 33, 0.033, 0.046, steel)
    for (let k of [-1, 1]) {
      const post = X + k * 15.51
      for (let z of [502.13, 511.84]) {
        box(post, 3.78, z, 1.38, 7.36, 1.76, sand, 'stone')
        for (let i = 0; i < 8; i++) box(post, 0.38 + i * 0.283, z, 1.455, 0.284, 1.85, i % 2 ? graphite : amber)
        for (let s of [-1, 1]) box(post + s * 0.706, 4.98, z, 0.067, 4.47, 0.41, accent)
      }
      for (let i = 0; i < 3; i++) light(X + k * (5.43 + i * 4.15), 7.19, 507, 0.174, 0.07, 10.83)
      for (let i = 0; i < 6; i++) box(X + k * 12.91, 0.22, 492.3 + i * 5.32, 0.14, 0.028, 3.49, cream)
      for (let z of [496, 502, 516, 522]) {
        let x = X + k * 14.24
        box(x, 0.832, z, 0.33, 1.29, 0.33, amber, 'plain', cyl)
        for (let y of [0.84, 1.23]) box(x, y, z, 0.342, 0.164, 0.342, graphite, 'plain', cyl)
        box(x, 0.242, z, 0.54, 0.111, 0.54, steel, 'plain', cyl)
      }
      // The stop stripe sits beyond the nose of a stopped truck.
      const laneX = X + k * 9
      box(laneX, 0.222, 509 + k * 2.5, 7.92, 0.023, 0.45, white)
      for (const offset of [10, -11]) {
        let z = 509 + offset * k
        box(laneX, 0.226, z, 0.42, 0.018, 3.83, white)
        for (let s of [-1, 1])
          box(laneX + 0.6 * s, 0.229, z - k * 1.3, 0.4, 0.02, 1.98, white, 'plain', cube, 0, -k * s * 0.72)
      }
      for (let i = 0; i < 15; i++)
        box(X + k * 4.63, 0.328, 496.2 + i * 1.67, 0.38, 0.287, 1.66, i % 2 ? graphite : amber)
      for (let i = 0; i < 9; i++) box(X + k * 2.22, 0.238, 515 + i * 1.04, 0.125, 0.021, 0.716, amber)
      const door = group()
      door.position.set(X + k * 1.04, 0, 512.07)
      for (const j of [-1, 1]) part(door, cube, graphite, j * 1.014, 2.166, 0, 0.059, 3.88, 0.095)
      for (const y of [0.279, 1.84, 2, 4.074])
        part(door, cube, y === 1.84 ? accent : y === 2 ? white : graphite, 0, y, 0, 2.04, 0.091, 0.09)
      part(door, cube, mats.glazing, 0, 2.15, 0, 2.034, 3.83, 0.049)
      doors.push({ wing: door, x: X, f: 512, sgn: k })
    }
    // Security office. Side glazing gives a direct view of both vehicle lanes.
    box(X, 0.189, 506, 8.35, 0.091, 12.33, 0xbbb8ae, 'stone')
    box(X, 2.783, 500, 8.17, 5.24, 0.31, sand, 'stone')
    box(X, 5.312, 506, 8.93, 0.51, 12.89, graphite)
    box(X, 5.61, 506, 9.01, 0.12, 12.98, accent)
    for (let k of [-1, 1]) {
      let x = X + 4 * k
      box(x, 0.758, 506, 0.261, 1.16, 12, sand, 'stone')
      box(x, 2.93, 506, 0.052, 3.29, 12, white, 'glazing')
      for (let j = 0; j < 7; j++) box(x, 3.04, 500 + 2 * j, 0.17, 3.89, 0.126, graphite)
      for (let y of [1.352, 4.423, 4.89]) box(x, y, 506, 0.35, 0.145, 12.05, graphite)
      box(X + k * 3.08, 0.747, 512, 1.99, 1.185, 0.18, sand, 'stone')
      box(X + k * 3.08, 2.899, 512, 1.975, 3.13, 0.07, white, 'glazing')
      for (let m of [2.08, 3.97]) box(X + k * m, 2.62, 512, 0.148, 4.89, 0.226, graphite)
      for (let y of [1.34, 4.038]) box(X + k * 3.08, y, 512, 1.98, 0.136, 0.24, graphite)
      part3('OfficePalm', scene, X + k * 3.212, 0.232, 510.75)
      block(X + k * 3.212, 510.75, 0.71, 0.71)
      light(X + 2.575 * k, 5.027, 506, 0.21, 0.06, 10.62)
      for (let i = 0; i < 9; i++)
        box(X + k * (2.713 + i * 0.152), 2.655, 500.235, 0.119, 4.82, 0.191, 0x945d38, 'oak')
    }
    box(X, 4.6, 512.136, 8.277, 1.14, 0.29, graphite)
    face(board('Security', 6.41, 1.114), X, 4.618, 512.294)
    light(X, 4.004, 512.204, 4.16, 0.05, 0.137)
    face(board('Security', 6.22, 1.183), X, 3.21, 499.825, Math.PI)
    box(X, 3.49, 500.287, 5.52, 2.388, 0.18, graphite)
    plane(gateMaterial, X, 3.49, 500.39, 5.39, 2.223, 0, gateRoot)
    box(X, 0.245, 506.07, 7.26, 0.016, 6.91, 0x626264, 'fabric')
    part3('ControlDesk', scene, X, 0.249, 505.13)
    block(X, 505.13, 6.8, 1.87)
    box(X, 0.871, 505.916, 6.01, 1.177, 0.123, graphite)
    box(X, 0.354, 505.99, 6, 0.105, 0.064, accent)
    plane(officeMaps.logo, X, 0.914, 506.003, 0.96, 0.766)
    for (let k of [-1, 1]) {
      const u = X + 1.724 * k
      part3('TaskChair', scene, u, 0.25, 503.32).rotation.y = k * 0.15
      block(u, 503.32, 1.03, 1.02)
      part3('MonitorPair', scene, u, 1.504, 505.02)
      for (let q of [-1, 1])
        plane(
          q === k ? officeMaps[k > 0 ? '001' : '017'] : gateMaterial,
          u + q * 0.666,
          2.111,
          504.824,
          1.246,
          0.694,
          0,
          gateRoot,
        )
    }
    part3('PassReader', scene, X, 1.506, 505.634)
    part3('DispatchRadio', scene, X - 0.222, 1.505, 504.914)
    box(X + 0.64, 1.522, 505.57, 0.58, 0.035, 0.742, cream)
    for (let i = 0; i < 8; i++) box(X + 0.64, 1.545, 505.32 + 0.066 * i, 0.414, 0.009, 0.013, steel)
    // Barrier pairs, traffic signals and stop indicators.
    for (let i = 0; i < 2; i++) {
      const k = i ? -1 : 1,
        x = X + k * 4.995
      part3('BarrierDrive', scene, x, 0.205, 509)
      block(x, 509, 0.829, 0.858)
      const pivot = group(gateRoot)
      pivot.position.set(x, 1.906, 509 + 0.514 * k)
      part3('BarrierArm', pivot).rotation.y = i ? Math.PI : 0
      const tip = group(pivot)
      tip.position.x = k * 4.5
      part3('BarrierTip', tip).rotation.y = i ? Math.PI : 0
      const bulbs = []
      for (let dir of [-1, 1]) {
        const base = group(gateRoot)
        base.position.set(X + 13.428 * k, 0.216, 509)
        base.rotation.y = dir < 0 ? Math.PI : 0
        if (dir === k) {
          part3('GateSignal', base)
          block(base.position.x, 509, 0.7, 0.55)
        }
        for (let j = 0; j < 2; j++) {
          const lens = part(base, cyl, color(0), 0, j ? 2.909 : 3.554, 0.312, 0.443, 0.036, 0.443)
          lens.rotation.x = Math.PI / 2
          bulbs.push(lens.material)
        }
      }
      lanes.push({ pivot, tip, bulbs, state: '', k })
    }
    // The two frames share a pin. The deck, tie-downs and wheels rotate about it together.
    {
      const truck = group(gateRoot),
        trailer = group(gateRoot),
        deck = group(trailer)
      part3('Tractor', truck)
      part3('GateFlatbed', trailer)
      part3('LoadBolsters', deck)
      const cargo = [0, 1].map(() => part3('Hollowcore', gateRoot))
      const spacers = group(deck)
      for (const s of [-1, 1]) part(spacers, cube, 0x975f3b, 0, 0.615, s * 2.058, 2.53, 0.12, 0.271)
      cargo.forEach((o) => (o.scale.z = 0.49))
      const ties = group(deck)
      for (const dz of [-2.06, 2.06]) {
        for (let side of [-1, 1]) {
          part(ties, cube, 0xf47e12, side * 1.543, 0.4725, dz, 0.075, 1.631, 0.155).rotation.z = side * 0.33
          part(ties, cube, 0x393639, side * 1.236, 1.2475, dz, 0.214, 0.073, 0.287)
        }
        part(ties, cube, 0xf47e12, 0, 1.2845, dz, 2.62, 0.058, 0.155)
      }
      const drive = [-1.02, 1.02].map((z) => part3('Axle', truck, 0, 0.73, z))
      const steering = [],
        bogie = [],
        tail = [],
        indicators = []
      for (const side of [-1, 1]) {
        const hub = group(truck)
        hub.position.set(side * 1.5, 0.73, 4.52)
        const wheel = part3('SteeringWheel', hub)
        wheel.scale.x = side
        steering.push({ side, hub, wheel })
        for (const z of [-10.1, -11.5, -12.9]) {
          const wheel = part3('LowbedWheel', trailer, side * 1.5, 0.56, z)
          wheel.scale.x = side
          bogie.push(wheel)
        }
        tail.push(part(trailer, cube, color(0xff4122), side * 1.087, 0.87, -15.48, 0.604, 0.188, 0.038).material)
        const lamp = color(0x9d591e)
        indicators.push({ side, lamp })
        part(trailer, cube, lamp, side * 1.577, 0.87, -15.48, 0.28, 0.189, 0.038)
        part(truck, cube, lamp, 1.65 * side, 1.3, 5.855, 0.148, 0.3, 0.041)
        part(truck, cube, color(0xffedbe), 1.38 * side, 1.29, 5.838, 0.453, 0.221, 0.06)
        plane(officeMaps.logo, side * 1.84, 2.55, 4.531, 0.761, 0.611, (side * Math.PI) / 2, truck)
        face(board('RECAFCO', 1.98, 0.438, 'small'), side * 1.975, 1.255, -6.67, (side * Math.PI) / 2, trailer)
      }
      const plates = Array.from({ length: 4 }, (_, i) => [
        face(board(tripName(i), 3.18, 0.563, 'entrance'), 0, 4.492, 5.814, 0, truck),
        face(board('T0' + (i + 1), 1.43, 0.406, 'small'), 0, 1.246, -15.47, Math.PI, trailer),
      ])
      for (const [parent, z, w, d] of [
        [truck, 1.78, 6.62, 11.32],
        [trailer, -8.8, 6.73, 17.83],
      ] as const) {
        plane(ao, 0, 0.037, z, w, d, 0, parent).rotation.x = -Math.PI / 2
      }
      gateTruck = {
        truck,
        trailer,
        deck,
        drive,
        steering,
        bogie,
        cargo,
        ties,
        tail,
        indicators,
        spacers,
        plates,
        p: new Float32Array(23),
      }
    }
  }
  buildEntrance()
  function gateMotion(t, data) {
    const delta = Math.max(0, t - gatePrevious)
    gatePrevious = t
    if (!gatePaused) gateClock += delta
    officer.rotation.y = 0.25 * Math.sin(gateClock * 0.71)
    const { truck, trailer, deck, drive, steering, bogie, cargo, ties, tail, indicators, p, plates, spacers } =
      gateTruck
    plates.forEach(([front, rear], i) => (front.visible = rear.visible = i === tripId))
    p.set(new Float32Array(motion.memory.buffer, motion.gate(gateClock, tripId), p.length))
    const u = p[5],
      bay = tripId % 2,
      bayX = bayCenters[bay]
    truck.position.set(p[0], 0.211, p[1])
    truck.rotation.y = p[2]
    trailer.position.copy(truck.position)
    trailer.rotation.y = p[18]
    deck.position.set(0, p[22], -p[21])
    drive.forEach((w) => (w.rotation.x = p[3]))
    for (const { side, hub, wheel } of steering) {
      const turn = Math.tan(p[4])
      hub.rotation.y = Math.atan2(4.52 * turn, 4.52 - 1.5 * side * turn)
      wheel.rotation.x = p[3]
    }
    bogie.forEach((w) => (w.rotation.x = p[19]))
    for (const { side, lamp } of indicators)
      lamp.color.set(side * p[4] > 0 && u % 0.78 < 0.41 ? 0xffad21 : 0x9d591e)
    spacers.visible = u >= 45 && u < 126
    tail.forEach((m) => m.color.set(p[17] ? 0xff3c21 : 0x8b1e19))
    ties.visible = p[9] > 0.001
    ties.scale.y = p[9]
    trailer.updateMatrixWorld(true)
    for (let k = 0; k < 2; k++) {
      const slab = cargo[k]
      slab.visible = u < 126
      if (k < p[8]) {
        slab.position.set(0, 0.345 + k * 0.54, 0).applyMatrix4(deck.matrixWorld)
        slab.rotation.y = p[18]
      } else if (p[15] && k === p[14]) {
        slab.position.set(bayX + p[11], p[12], p[10])
        slab.rotation.y = Math.PI + p[20]
      } else {
        slab.position.set(bayX, 2.49 - 0.51 * k, 435)
        slab.rotation.y = Math.PI
      }
    }
    // Only the bridge on the assigned rails travels to the parked trailer.
    const ramp = (v: number) => {
      const q = Math.min(1, Math.max(0, v))
      return q * q * (3 - 2 * q)
    }
    const booked = ramp((u - 4) / 24) - ramp((u - 68) / 24)
    const service = [p[10], p[11], p[12] + 1.8, 0]
    for (let j = 0; j < 4; j++) {
      const target = service[j]
      data[bay * 4 + j] += (target - data[bay * 4 + j]) * booked
    }
    grip(gantries[bay], p[13], p[20])
    grip(gantries[1 - bay], 0)
    lanes.forEach((l, j) => {
      const offset = j ? 105 : 0
      const current = u >= offset && u < offset + 15
      const time = current ? u - offset : 16,
        open = time >= 6 && time < 13
      l.pivot.rotation.z = l.k * p[6 + j] * 1.506
      l.tip.rotation.z = -l.pivot.rotation.z
      l.bulbs.forEach((m, n) => m.color.set(n % 2 ? (open ? 0x36ff87 : 0x10332a) : open ? 0x471115 : 0xff2819))
      l.state =
        time < 2
          ? 'Driver pass'
          : time < 4
            ? j
              ? 'Load check'
              : 'Booking'
            : time < 6
              ? 'Opening'
              : open
                ? 'Passing'
                : time < 15
                  ? 'Closing'
                  : 'Waiting'
      if (gatePaused && gateReview?.lane === j) l.state = 'On hold'
      l.id = current ? tripId + 1 : 0
    })
    const key = lanes.map((l) => l.id + l.state).join('|')
    if (gateLast === key) return
    gateLast = key
    const g = gateScreen.getContext('2d')
    g.textAlign = 'left'
    g.direction = siteLanguage.ar ? 'rtl' : 'ltr'
    g.fillStyle = '#17202a'
    g.fillRect(0, 0, 960, 396)
    g.fillStyle = '#f7f6f4'
    g.fillRect(0, 0, 960, 92)
    g.drawImage(mark, 21, 8, 93, 75)
    g.font = 'bold 40px Arial'
    g.fillStyle = '#29292c'
    g.fillText(siteLanguage.text('Gate traffic'), 141, 61)
    g.fillStyle = brandRed
    g.font = 'bold 24px Arial'
    g.fillText(siteLanguage.text('SIMULATION'), 778, 56)
    lanes.forEach(({ state, id }, i) => {
      const y = 116 + i * 133
      g.fillStyle = '#273747'
      g.fillRect(21, y, 918, 114)
      g.fillStyle = state === 'Passing' ? '#74e7b8' : state === 'On hold' ? '#ff7d72' : '#ffcd6a'
      g.fillRect(21, y, 12, 114)
      g.font = 'bold 37px Arial'
      g.fillText(siteLanguage.text(state), 650, y + 69, 270)
      g.fillStyle = 'white'
      g.fillText(siteLanguage.text(i ? '02   Exit' : '01   Entry'), 65, y + 69)
      g.fillStyle = '#bfcfdf'
      g.fillText(siteLanguage.text(!id ? 'Waiting' : 'Truck 0' + id), 331, y + 69, 290)
    })
    gateTex.needsUpdate = true
    siteLanguage.set(
      document.getElementById('gateStatus'),
      gatePaused ? 'Truck on hold' : 'In · ' + lanes[0].state + '   /   Out · ' + lanes[1].state,
    )
  }

  function moveDoors(x, z) {
    for (const { wing, x: u, f, sgn } of doors) {
      const delta = u === adminX ? Math.hypot(x - AX, z - AZ) / adminScale : Math.hypot(x - u, z - f)
      const amount = T.MathUtils.smoothstep(6 - delta, 0, 4)
      wing.position.x = u + sgn * (1.04 + 2.04 * amount)
    }
  }
  function roomNumber(i, x, t) {
    if (i === gateIndex) return t > 12.7 ? 3 : x > 4.24 ? 0 : x < -4.24 ? 2 : t < 0 ? -1 : 1
    if (t < 0) return -1
    if (i === opsIndex) return x < -13.4 ? 0 : x < 0 ? 1 : x < 13.4 ? 2 : 3
    if (i === 6) return t < 13 ? 0 : t < 22 ? 1 : t < 31 ? 2 : 3
    return t > 11.31 ? (x > 0 ? 2 : 3) : x > 5.84 ? 1 : 0
  }
  function officePose(i, j) {
    const s = shops[i],
      admin = i === 6,
      narrow = innerWidth < 650
    if (i === gateIndex) {
      const [x, z, a, b, y] = [
        [194.5, 529.65, 194.5, 508, narrow ? 4.05 : 4.57],
        [199.84, 503.46, 203.22, 511.89, 2.96],
        [194.5, 509.58, 194.5, 501.12, 2.42],
        [189.48, 515.42, 185.38, 505.08, 2.84],
        [180.53, 491.75, 193.15, 505.82, 4.28],
      ][j + 1]
      return { x, z, yaw: Math.atan2(a - x, z - b), pitch: Math.atan2(2.53 - y, Math.hypot(a - x, z - b)) }
    }
    if (i === opsIndex) {
      if (j < 0) return { x: s.x, z: s.f + 9.46, yaw: 0, pitch: -0.164 }
      const x = opsCenters[j],
        offset = narrow ? 0.28 : 1.95
      return { x: s.x + x - offset, z: s.f - (narrow ? 1.22 : 1.94), yaw: Math.atan2(offset, 7.85), pitch: -0.044 }
    }
    // x, depth behind facade, target x, target depth and target height.
    const [x, t, a, b, y] = (
      admin
        ? [
            [0, -14.8, 0, 0, 4.92],
            [-0.74, 1.33, -5.45, 7.31, 2.47],
            [0.36, 14.938, 5.49, 19.27, 2.05],
            [0.115, 23.12, -6.09, 27.16, 2.15],
            [0, 32.21, 0, 42.7, 2.251],
          ]
        : [
            [0, -9.46, 0, 0, 4.12],
            [0, 1.17, 0, 9.65, 2.48],
            [6.41, 2.791, 10.63, 6.192, 2.011],
            [narrow ? 7.55 : 5.227, 11.977, 7.58, 18.51, 2.317],
            [-7.17, 12.128, -9.11, 16.77, 2.04],
          ]
    )[j + 1]
    if (admin) {
      const p = toSite(x, t),
        goal = toSite(a, b)
      return {
        ...p,
        yaw: Math.atan2(goal.x - p.x, p.z - goal.z),
        pitch: Math.atan2(2.53 - y, Math.hypot(goal.x - p.x, goal.z - p.z)),
      }
    }
    return {
      x: s.x + x,
      z: s.f - t,
      yaw: Math.atan2(a - x, b - t),
      pitch: Math.atan2(2.53 - y, Math.hypot(a - x, b - t)),
    }
  }

  let simulation = 0,
    running = !new URLSearchParams(location.search).has('still'),
    operationFrame = 0
  function driveIn(t: number) {
    if (!pickup.visible) return
    // Inbound approach, deceleration, security stop, then pull through the gate.
    const elapsed = Math.max(0, t - driveStart)
    // The driver waits until the whole opening is clear. The tail must
    // cross the inside sensor before the gate can start closing.
    let distance =
      elapsed < 10 ? elapsed * 8 : elapsed < 19 ? 80 + 8 * (elapsed - 10) - (4 / 9) * (elapsed - 10) ** 2 : 116
    if (elapsed >= 25.6) {
      const k = elapsed - 25.6
      distance += k < 4 ? 0.75 * k * k : 12 + (k - 4) * 6
    }
    sliding.set(Math.min((elapsed - 21) / 4, (35.7 - elapsed) / 4.4), elapsed)
    const u = Math.min(1, distance / entryPath.getLength())
    pickup.position.copy(entryPath.getPointAt(u))
    const tangent = entryPath.getTangentAt(u)
    pickup.rotation.y = Math.atan2(tangent.x, tangent.z)
  }
  function operate(t: number) {
    driveIn(t)
    let ptr = motion.update(t, batchOffset),
      p = new Float32Array(motion.memory.buffer, ptr, 275)
    yardCycle(p)
    gateMotion(t, p)
    for (let cycle of cycles) cycle(p, t)
    for (let cycle of plantCycles) cycle(p, t + batchOffset)
    updateBoards(t, p, opsLast < 0)
    overhead.position.set(129, 0, p[48])
    gantries.forEach(({ body, carriage, lift, ropes }, i) => {
      let j = i * 4
      body.position.z = p[j]
      carriage.position.x = p[j + 1]
      lift.position.y = p[j + 2]
      lift.position.z = p[j + 3]
      for (let rope of ropes) {
        let h = 22 - lift.position.y
        rope.scale.set(0.078, h, 0.078)
        rope.position.y = 22 - h / 2
      }
    })
  }
  if (software) {
    for (let o of [gateRoot, overhead, ...gantries.map((f) => f.body)]) o.traverse((m) => (m.castShadow = false))
  }
  staff.add(shopMotion, 'signal', 204.65, 0.23, 181.4, -0.72, 1)
  staff.add(shopMotion, 'read', 219.2, 0.23, 197.5, Math.PI, 0)
  await checkpoint('Positioning workers and vehicles…')
  operate(0)

  // Place smaller instance groups in local cells for walk-mode frustum culling.
  const cells: typeof batch = {}
  for (const [key, bucket] of Object.entries(batch)) {
    for (const entry of bucket.items) {
      const e = entry[0].elements
      const key2 = key + ':' + Math.floor(e[12] / 135) + ':' + Math.floor(e[14] / 135)
      const cell = (cells[key2] ??= { geo: bucket.geo, mat: bucket.mat, items: [] })
      cell.items.push(entry)
    }
  }
  for (let b of Object.values(cells)) {
    let mesh = new T.InstancedMesh(b.geo, b.mat, b.items.length)
    b.items.forEach(([mat, col], i) => {
      mesh.setMatrixAt(i, mat)
      mesh.setColorAt(i, col)
    })
    mesh.castShadow = b.mat !== mats.ground
    mesh.receiveShadow = true
    scene.add(mesh)
  }
  r.shadowMap.needsUpdate = true
  const skyParams = { zen: { value: new T.Color() }, rim: { value: new T.Color() }, haze: { value: 0 } }
  const sky = new T.Mesh(
    new T.SphereGeometry(4300, 48, 32),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: skyParams,
      vertexShader:
        'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 dir;uniform vec3 zen,rim;uniform float haze;
 float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 float noise(vec2 p){vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);return mix(mix(hash(a),hash(a+vec2(1.,0.)),b.x),mix(hash(a+vec2(0.,1.)),hash(a+vec2(1.)),b.x),b.y);}
 void main(){
 vec3 ray=normalize(dir);float h=max(ray.y,0.);
 vec3 col=mix(rim,zen,1.-exp(-h*5.8));vec2 uv=ray.xz/(h+.04)*1.7;
 float cloud=.52*noise(uv)+.25*noise(uv*2.3)+.14*noise(uv*5.)+.09*noise(uv*12.);
 col=mix(col,rim,smoothstep(.56-.27*haze,.84,cloud)*smoothstep(.01,.15,h));
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`,
    }),
  )
  scene.add(sky)

  const paths = {
    play: 'M6 4L20 12 6 20Z',
    expand: 'M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15',
    fly: 'M3 11L21 3 13 21 10 14 3 11ZM10 14L21 3',
    tour: 'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M16 8L13.5 13.5 8 16 10.5 10.5Z',
    keys: 'M2 5H22V19H2ZM6 9H6.2M10 9H10.2M14 9H14.2M18 9H18.2M6 12H6.2M10 12H10.2M14 12H14.2M18 12H18.2M8 15H16',
    map: 'M2 5L9 2 15 5 22 2V19L15 22 9 19 2 22ZM9 2V19M15 5V22',
    walk: 'M15 4A1.6 1.6 0 1 1 11.8 4 1.6 1.6 0 1 1 15 4M5 13L7 9 12 7 16 12 20 13M12 7L10 14 15 17 16 22M10 14L8 19 4 22',
    menu: 'M3 6H21M3 12H21M3 18H21',
    search: 'M17 10A7 7 0 1 1 3 10 7 7 0 1 1 17 10M15 15L21 21',
    pin: 'M19 10Q19 15 12 22Q5 15 5 10A7 7 0 1 1 19 10M14 10A2 2 0 1 1 10 10 2 2 0 1 1 14 10',
    camera: 'M2 7H7L9 4H15L17 7H22V20H2ZM16 13A4 4 0 1 1 8 13 4 4 0 1 1 16 13',
    home: 'M2 11L12 3 22 11M5 9V21H19V9M10 21V15H14V21',
    prev: 'M15 5L8 12 15 19',
    next: 'M9 5L16 12 9 19',
    pause: 'M9 5V19M15 5V19',
    minus: 'M5 12H19',
    plus: 'M5 12H19M12 5V19',
  }
  const icon = (name) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + paths[name] + '"/></svg>'
  all('[data-icon]').forEach((el) => el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon)))
  for (const h of all('dialog h3, #panel h3, #clock')) {
    const logo = mark.cloneNode() as HTMLImageElement
    logo.alt = ''
    logo.className = 'brandMark'
    const row = document.createElement('div')
    row.className = 'brandRow'
    row.append(logo)
    if (h.id === 'clock') {
      // Keep the live time and the logo together when the viewport changes.
      h.prepend(row)
    } else {
      h.before(row)
      row.append(h)
    }
  }

  const places: [string, number, number, number, number, number, number][] = [
    ['Whole site', 300, 5, 316, 108, 338, 766],
    [shops[2].name, 142, 11.8, 293, 110, 21, 361],
    [shops[0].name, 287, 11, 201, 395, 101, 343],
    ['Storage yard', 292, 9, 394, 292, 58, 504],
    [shops[1].name, 440, 9, 261, 535, 74, 379],
    ['Headquarters', 182, 9, 415, 205, 33, 470],
    ['Administration', 595, 11.6, 288, 641, 42, 254],
    ['Maintenance', 218, 6, 80, 161, 47, 139],
    ['Operations', 418, 5, 204, 466, 39, 156],
    ['Main gate', 194, 5, 499, 205, 15, 543],
    ['Batching plant', 223, 12, 148, 177, 39, 111],
  ]
  const visited = new Set<number>()
  try {
    JSON.parse(readPreference('visited') || '[]').forEach((i) => {
      if (i > 0 && i < places.length) visited.add(i)
    })
  } catch {}
  function stamp(i) {
    if (!i || visited.has(i)) return
    visited.add(i)
    savePreference('visited', JSON.stringify([...visited]))
    passUpdate()
  }
  function passUpdate() {
    siteLanguage.set($('score'), visited.size + '/10')
    siteLanguage.set($('pass'), 'Places visited, ' + visited.size + ' of 10', 'aria-label')
    siteLanguage.set(
      $('discovered'),
      visited.size === 10 ? 'You’ve visited all 10 places.' : 'You’ve visited ' + visited.size + ' of 10 places.',
    )
    $('progress').value = visited.size
    all('#stops button').forEach((b, j) => {
      b.classList.toggle('checked', visited.has(j + 1))
      b.firstChild.textContent = visited.has(j + 1) ? '✓' : String(j + 1).padStart(2, '0')
    })
  }
  places.slice(1).forEach(([name], j) => {
    let el = document.createElement('button')
    el.innerHTML = '<strong></strong>' + name + icon('next')
    el.onclick = () => {
      $('passport').close()
      go(j + 1)
    }
    $('stops').append(el)
  })
  passUpdate()
  $('pass').onclick = () => {
    clearKeys()
    $('passport').showModal()
  }
  let lens = ''
  const views3 = {
    'maintenance-exterior': [
      7,
      'Outside workshop',
      218,
      5,
      81,
      171,
      27,
      127,
      '002',
      'RECAFCO production buildings',
    ],
    'batching-overview': [10, 'Batching plant', 215, 13, 149, 188, 40, 99, '007', 'Previous batching plant'],
    'batching-yard': [10, 'Batching yard', 207, 5, 173, 169, 58, 115],
    'batching-stock': [10, 'Shed storage', 202, 3.5, 191, 171, 38, 162],
    'batching-load': [10, 'Mobile crane', 206, 7.25, 190, 186, 23, 159],
    'batching-road': [10, 'Access roads', 202, 3, 176, 202, 82, 128],
    'batching-side': [10, 'Control cabin', 214, 12, 150, 159, 44, 176, '007', 'Previous batching plant'],
    casting: [1, 'Casting beds', 129, 6, 175, 130, 9, 134, '015', 'Hollowcore production bays'],
    extruder: [1, 'Extruder', 156, 2.3, 176, 150.8, 4.25, 166.6, '009', 'Hollowcore extrusion machine'],
    slabs: [1, 'Stacked slabs', 121, 1.52, 145, 126, 2.3, 133, '021', 'Hollowcore cross sections'],
    yard: [3, 'Storage yard', 289, 4, 384, 253, 126, 531, '000', 'Red rail-mounted gantry crane'],
    'red-crane': [3, 'Red mobile crane', 145, 11.8, 336, 177, 16, 363],
    'yellow-crane': [3, 'Yellow mobile crane', 114, 10.8, 430, 90, 16, 466],
    'forklift-1': [3, 'Forklift 1', 156, 1.32, 386, 162.5, 3.35, 391.8],
    'forklift-2': [3, 'Forklift 2', 227, 1.32, 306, 221, 3.9, 313.4],
    loading: [3, 'Truck road', 366, 3, 345, 377, 6.7, 374, '000', 'Yard and crane structure'],
  }
  let mode = 'intro',
    active = 0,
    show = true,
    weather = 0,
    dirty = true,
    keys = new Set(),
    joy = [0, 0],
    anim = null,
    tourIndex = 0,
    paused = false,
    elapsed = 0,
    drag = null
  const canvas = r.domElement,
    clamp = T.MathUtils.clamp,
    touch = matchMedia('(pointer:coarse)').matches
  draw = () => (dirty = true)
  const worker = new T.Group()
  scene.add(worker)

  function part(parent, geo, col, x, y, z, w, h, d) {
    const mesh = new T.Mesh(geo, col.isMaterial ? col : new T.MeshStandardMaterial({ color: col }))
    mesh.scale.set(w, h, d)
    mesh.position.set(x, y, z)
    parent.add(mesh)
    return mesh
  }
  // Reuse the crew skeleton while keeping the visitor's own helmet and vest choices.
  const visitor = staff.create(worker, 0, 1.28, 0)
  visitor.root.rotation.y = Math.PI
  visitor.pose(true)
  visitor.head.geometry = visitor.head.geometry.clone()
  visitor.body.geometry = visitor.body.geometry.clone()
  function recolor(id: string, hex: string) {
    const geo = (id === 'helmet' ? visitor.head : visitor.body).geometry
    const color = geo.getAttribute('color')
    const pos = geo.getAttribute('position')
    const choice = new T.Color(hex)
    for (let i = 0; i < color.count; i++) {
      const y = pos.getY(i)
      if (id === 'helmet' ? y < 0.166 : y < 0.09 || y > 0.512) continue
      const paint =
        id === 'vest' && ((y > 0.14 && y < 0.2) || (y > 0.252 && y < 0.26)) ? new T.Color(0xe8e8cd) : choice
      color.setXYZ(i, paint.r, paint.g, paint.b)
    }
    color.needsUpdate = true
  }
  worker.position.set(194.5, 0.21, 529.65)
  worker.visible = false
  function colors(id: string, options: Record<string, string>) {
    for (let [name, color] of Object.entries(options)) {
      const b = document.createElement('button')
      b.style.setProperty('--color', color)
      b.title = name + ' ' + id
      b.onclick = () => {
        all('#' + id + ' button').forEach((v) => v.setAttribute('aria-pressed', String(v === b)))
        recolor(id, color)
        draw()
      }
      b.setAttribute('aria-pressed', 'false')
      $(id).append(b)
    }
    $(id).querySelector('button').click()
  }
  colors('helmet', { Yellow: '#ffc21e', White: '#f4f4ec', Red: '#dc4935', Blue: '#3774be' })
  colors('vest', { Orange: '#ff641b', Lime: '#cfed34', Blue: '#238acc', Red: '#cf353a' })
  let followTime = true,
    manualTime = minutesAt(Date.now()),
    manualWeather = 0,
    mist = 1
  const presetNames = ['Clear', 'Cloudy', 'Dusty']
  function selected(el, on) {
    el.classList.toggle('selected', on)
    el.setAttribute('aria-pressed', String(on))
  }
  const weatherIcons = {
    sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5',
    moon: 'M20.5 14.5A9 9 0 0 1 9.5 3.6a9 9 0 1 0 11 10.9Z',
    cloud: 'M6.5 18a4.5 4.5 0 1 1 .5-9A6.5 6.5 0 0 1 19.6 11 3.6 3.6 0 0 1 18.5 18Z',
    rain: 'M6 14a4 4 0 1 1 1-8 6.2 6.2 0 0 1 12 1 3.6 3.6 0 0 1-1 7H6ZM8 17l-1 3M13 17l-1 3M18 17l-1 3',
    fog: 'M3 6h14M6 10h15M3 14h13M8 18h12',
  }
  function showConditions() {
    const c = reading,
      clock = clockText(+$('time').value)
    siteLanguage.set($('now'), clock)
    siteLanguage.set($('kuwaitClock'), clock)
    siteLanguage.set($('time'), clock, 'aria-valuetext')
    $('conditions').hidden = !live
    $('presetsTitle').hidden = live
    $('clock').classList.toggle('synced', !!c)
    selected($('local'), followTime && !live)
    selected($('live'), live)
    all('#weather button').forEach((el, i) => selected(el, !live && i === manualWeather))
    $('retryWeather').hidden = !unavailable
    $('weatherMeta').querySelector('a').hidden = unavailable
    const label = c
      ? Math.round(c.temperature_2m) + '°C · ' + describe(c)
      : unavailable
        ? 'Weather unavailable'
        : 'Getting local weather…'
    siteLanguage.set($('skyText'), live ? label : (followTime ? 'Kuwait · ' : '') + presetNames[manualWeather])
    if (!live) return
    $('weatherIcon').toggleAttribute('hidden', !c)
    if (c) {
      const iconName =
        c.precipitation > 0
          ? 'rain'
          : c.visibility < 4000
            ? 'fog'
            : c.weather_code >= 2
              ? 'cloud'
              : kuwaitSun(+$('time').value).y > 0
                ? 'sun'
                : 'moon'
      $('weatherPath').setAttribute('d', weatherIcons[iconName])
      $('weatherIcon').style.color = iconName === 'sun' ? '#ffce65' : '#baddff'
    }
    siteLanguage.set($('weatherReading'), label)
    siteLanguage.set(
      $('weatherWind'),
      c
        ? ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(c.wind_direction_10m / 45) % 8] +
            ' ' +
            Math.round(c.wind_speed_10m) +
            ' km/h'
        : '',
    )
    siteLanguage.set($('observed'), c ? 'Weather at ' + clockText(minutesAt(c.time * 1000)) : '')
  }
  // Lightweight, wind-slanted precipitation around the camera. Keep covered walkthroughs dry.
  const rainGroup = group(scene),
    rainGeo = new T.BufferGeometry()
  const drops = Array.from({ length: 1750 }, () => [Math.random(), Math.random(), Math.random()])
  const streaks = new T.BufferAttribute(new Float32Array(drops.length * 6), 3)
  rainGeo.setAttribute('position', streaks)
  const rain = new T.LineSegments(
    rainGeo,
    new T.LineBasicMaterial({ color: 0xc7d7ee, transparent: true, opacity: 0.32, depthWrite: false }),
  )
  rain.frustumCulled = false
  rain.visible = false
  rainGroup.add(rain)
  function animateRain() {
    rain.visible = !!reading && reading.precipitation > 0 && !(mode === 'walk' && inside >= 0 && station >= 0)
    if (!rain.visible) return
    const t = performance.now() * 0.001,
      dir = (reading.wind_direction_10m * Math.PI) / 180
    const speed = Math.min(12, reading.wind_speed_10m / 3.6),
      dx = -Math.sin(dir) * speed,
      dz = Math.cos(dir) * speed
    const wrap = (v) => v - Math.floor(v) - 0.5
    const count = Math.min(drops.length, Math.round(260 + reading.precipitation * 1100))
    rain.position.copy(camera.position)
    for (let i = 0; i < count; i++) {
      const [u, v, w] = drops[i],
        x = wrap(u + (t * dx) / 44) * 44,
        y = wrap(v - t * 0.52) * 24,
        z = wrap(w + (t * dz) / 44) * 44
      streaks.setXYZ(i * 2, x, y, z)
      streaks.setXYZ(i * 2 + 1, x + dx * 0.025, y - 0.31, z + dz * 0.025)
    }
    rainGeo.setDrawRange(0, count * 2)
    streaks.needsUpdate = true
  }
  function lighting() {
    if (followTime) $('time').value = String(minutesAt(Date.now()))
    const minutes = +$('time').value,
      a = ((minutes / 60 - 6) * Math.PI) / 12
    const solar = followTime ? kuwaitSun(minutes) : null,
      s = solar ? solar.y : Math.sin(a)
    const day = clamp((s + 0.17) * 3.8, 0, 1),
      gold = clamp(1 - s * (solar ? 3.3 : 1.65), 0, 1)
    const c = reading,
      fog = c && (c.weather_code === 45 || c.weather_code === 48)
    const cover = c
      ? Math.max(c.cloud_cover / 100, c.weather_code >= 3 ? 0.85 : c.weather_code === 2 ? 0.42 : 0)
      : manualWeather === 1
        ? 1
        : 0
    weather = c ? (fog || cover >= 0.4 ? 1 : c.visibility < 4000 ? 2 : 0) : manualWeather
    const haze = weather === 2,
      gray = weather === 1
    mist = c ? clamp(4000 / Math.max(1, c.visibility), fog ? 2.5 : 0.58, 6) : 1
    showConditions()
    if (solar) sun.position.set(320 + solar.x * 490, Math.max(95, 470 * s), 280 + solar.z * 490)
    else sun.position.set(320 - Math.cos(a) * 490, Math.max(112, 470 * s), 520)
    sun.intensity = 0.18 + day * (haze ? 1.45 : 2.47 - 1.55 * cover)
    sun.color.set(0x9fbcff).lerp(new T.Color(0xffefdb).lerp(new T.Color(0xff9748), gold), day)
    hemi.intensity = 0.32 + day * (1.32 + 0.5 * cover)
    hemi.color.set(0x88a5e3).lerp(new T.Color(gray ? 0xebf0fa : 0xdceaff), day)
    let rim = skyParams.rim.value
      .set(0x283451)
      .lerp(new T.Color(haze ? 0xe0be8c : gray ? 0xd3dde7 : 0xf8eede).lerp(new T.Color(0xffac78), gold), day)
    skyParams.zen.value.set(0x071529).lerp(new T.Color(haze ? 0xb9a079 : gray ? 0x6e8698 : 0x317fcd), day)
    skyParams.haze.value = cover
    scene.fog.color.copy(rim)
    r.shadowMap.needsUpdate = true
    draw()
  }
  async function refreshWeather() {
    if (!live || pending) return
    const controller = new AbortController()
    pending = controller
    const timeout = setTimeout(() => controller.abort(), 10000)
    try {
      if (!navigator.onLine) throw Error('Offline')
      const res = await fetch(weatherURL, {
        signal: controller.signal,
        cache: 'no-store',
        referrerPolicy: 'no-referrer',
      })
      if (!res.ok) throw Error('Weather service unavailable')
      const c = (await res.json()).current
      if (!validWeather(c)) throw Error('Missing or stale conditions')
      if (pending !== controller) return
      reading = c
      unavailable = false
      nextPoll = Math.max(Date.now() + 60000, (c.time + 930) * 1000)
    } catch {
      if (pending !== controller) return
      reading = null
      unavailable = true
      nextPoll = Date.now() + 60000
    } finally {
      clearTimeout(timeout)
      if (pending === controller) {
        pending = null
        if (lightingReady) lighting()
      }
    }
  }
  function environmentMode(auto, withWeather) {
    pending?.abort()
    pending = null
    live = withWeather
    followTime = auto
    reading = null
    unavailable = false
    if (!auto) $('time').value = String(manualTime)
    lighting()
    if (live) {
      refreshWeather()
      if (!$('panel').hidden) $('conditions').scrollIntoView({ block: 'nearest' })
    }
  }
  $('live').onclick = () => environmentMode(!live, !live)
  $('local').onclick = () => environmentMode(live || !followTime, false)
  $('time').oninput = () => {
    manualTime = +$('time').value
    environmentMode(false, false)
  }
  all('#weather button').forEach(
    (b, i) =>
      (b.onclick = () => {
        manualWeather = i
        environmentMode(followTime, false)
      }),
  )
  $('retryWeather').onclick = () => {
    unavailable = false
    showConditions()
    refreshWeather()
  }
  function syncEnvironment() {
    if (!followTime || document.hidden) return
    const expired = reading && !validWeather(reading)
    if (expired) {
      reading = null
      nextPoll = 0
    }
    if (expired || +$('time').value !== minutesAt(Date.now())) lighting()
    if (live && Date.now() >= nextPoll) refreshWeather()
  }
  setInterval(syncEnvironment, 1000)
  document.addEventListener('visibilitychange', syncEnvironment)
  window.addEventListener('online', () => {
    if (live) {
      nextPoll = 0
      syncEnvironment()
    }
  })
  const pinsList = []
  function setPanel(open: boolean) {
    if (!open) {
      $('search').value = ''
      updateParkingLink()
      all('#locations button,#quickViews button').forEach((b) => (b.hidden = false))
      empty.hidden = true
    }
    $('menu').setAttribute('aria-expanded', String(open))
    $('panel').hidden = !open
    $('menu').classList.toggle('selected', open)
    $('stick').hidden = open || !touch || mode === 'tour'
    clearKeys()
    draw()
  }
  $('menu').onclick = () => setPanel($('panel').hidden)
  $('names').onclick = () => {
    show = !show
    siteLanguage.set($('aerialNames'), show ? 'Hide names' : 'Show names')
    $('names').classList.toggle('selected', show)
    siteLanguage.set($('names').querySelector('span'), show ? 'Hide names' : 'Show names')
    draw()
  }
  places.forEach(([name, x, y, z], i) => {
    const b = document.createElement('button')
    b.textContent = name
    b.onclick = () => go(i)
    $('locations').append(b)
    if (!i) return
    let el = b.cloneNode(true) as HTMLButtonElement
    el.onclick = () => go(i)
    $('pins').append(el)
    pinsList.push([el, new V(x, [0, 21, 23, 20, 18, 16, 11, 12, 12, 10, 30][i], i === 1 ? 219 : i === 9 ? 506 : z)])
  })
  const hqLink = document.createElement('button')
  hqLink.textContent = 'Headquarters parking'
  hqLink.onclick = () => landscapeView('hq-parking')
  $('locations').append(hqLink)
  const empty = document.createElement('span')
  empty.textContent = 'No places found'
  empty.hidden = true
  $('locations').append(empty)
  // Match both names regardless of display language or optional diacritics.
  const normalizeQuery = (value) =>
    value
      .trim()
      .toLowerCase()
      .replace(/[ً-ْـ]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ة/g, 'ه')
  const searchHints = new Map([
    [hqLink, 'hq parking office parking مواقف المكاتب مواقف الادارة'],
    [all('#locations button')[1], 'بلاطات مفرغة هولوكور هولو كور hollow core'],
    [all('#locations button')[2], 'بريكاست خرسانة مسبقة الصب'],
    [all('#locations button')[3], 'crane gantry mobile crane forklift fork lift رافعة رافعات شوكية كرين فوركلفت'],
    [all('#locations button')[4], 'جي ار سي الياف زجاجية glass fibre'],
    [all('#locations button')[5], 'المكتب الرئيسي head office'],
    [all('#locations button')[10], 'مصنع الخرسانة خلط الاسمنت concrete plant'],
    [$('locations').firstElementChild, 'overview from above'],
    [
      $('lotButton'),
      'main gate parking cars vehicles shades covered parking مواقف سيارات مظلات سيارات مواقف مظللة',
    ],
    [$('menuTrip'), 'truck loading trailer delivery شاحنة تحميل مقطورة نقل'],
    [$('greenery'), 'trees palms شجر نخيل'],
  ])
  function parkingViewForSearch() {
    const q = normalizeQuery($('search').value)
    return /^(cars?|vehicles?|(?:ال)?سيارات|(?:ال)?سياره)$/.test(q)
      ? 'cars'
      : /^(shades?|car shades|covered parking|(?:ال)?مظلات|مواقف مظلله)$/.test(q)
        ? 'shades'
        : 'parking'
  }
  function updateParkingLink() {
    const target = parkingViewForSearch()
    siteLanguage.set(
      $('lotButton'),
      target === 'cars' ? 'Cars' : target === 'shades' ? 'Car shades' : 'Gate parking',
    )
  }
  const searchable = Array.from(all('#locations button,#quickViews button'))
  $('search').oninput = (e) => {
    const query = normalizeQuery($('search').value)
    updateParkingLink()
    for (const b of searchable) {
      const words = normalizeQuery(
        [siteLanguage.source(b), siteLanguage.translate(siteLanguage.source(b)), searchHints.get(b) || ''].join(
          ' ',
        ),
      )
      b.hidden = !words.includes(query)
    }
    empty.hidden = searchable.some((b) => !b.hidden)
  }
  $('search').onkeydown = (e) => {
    if (e.key !== 'Enter') return
    const q = normalizeQuery($('search').value)
    if (/^(?:park(ing)?|(?:ال)?مواقف)$/.test(q)) return landscapeView('parking')
    searchable.find((b) => !b.hidden)?.click()
  }
  // Common geometry for the site directory and the live minimap, in model units.
  function drawGroundPlan(g) {
    const slab = (x, z, w, d, fill) => {
      g.fillStyle = fill
      g.fillRect(x, z, w, d)
    }
    g.save()
    for (const z of [530, 550, 0, -18]) slab(-200, z - 8, 1200, 16, '#c2c1be')
    for (const x of [40, 21, 735]) slab(x - 8, -400, 16, 1400, '#c2c1be')
    g.beginPath()
    for (const [x, y] of [
      [65, 508],
      [65, 117],
      [150, 117],
      [150, 45],
      [315, 45],
      [315, 126],
      [379, 126],
      ...eastLot,
      [379, 508],
    ])
      g.lineTo(x, y)
    g.closePath()
    g.fillStyle = '#dcdcd9'
    g.fill()
    g.save()
    g.clip()
    slab(362, 126, 11, 383, 'white')
    slab(100, 305, 10, 102, 'white')

    slab(65, 462.5, 311, 11, 'white')
    for (const [width, points] of [...factoryRoutes, ...eastRoutes, ...frontRoutes, ...plantRoutes]) {
      g.beginPath()
      for (const [x, z] of points) g.lineTo(x, z)
      g.strokeStyle = 'white'
      g.lineJoin = 'round'
      g.lineWidth = width
      g.stroke()
    }
    for (const [l, t, w, h] of annexes) slab(l, t, w, h, '#908a80')
    for (const [x, z, w, d] of chambers) {
      slab(x - w / 2, z - d / 2, w, d, '#a79d8e')
      slab(x - w / 2 + 0.65, z - d / 2 + 0.65, w - 1.3, d - 1.3, '#766d61')
    }
    slab(191, 148.7, 27, 2.6, '#b14436')
    slab(188.2, 147.6, 5.6, 4.8, '#747575')
    drawLoading(g)
    drawAdminPlan(g)
    drawGRC(g)
    slab(402.8, 224.8, 9.84, 7.22, '#b3afa4')
    for (const { x, z, angle, filled } of eastBays) {
      g.save()
      g.translate(x, z)
      g.rotate(-angle)
      slab(-1.8, -3.8, 3.6, 7.6, filled ? '#838584' : '#c6c3be')
      g.restore()
    }
    for (const { x, z, angle } of eastTrailers) {
      g.save()
      g.translate(x, z)
      g.rotate(-angle)
      slab(-9, -2, 18, 4, '#9e9a91')
      g.restore()
    }
    for (const [x, z, w, d] of outdoor.plan) slab(x - w / 2, z - d / 2, w, d, '#978e81')
    for (const x of baysPC) slab(x - 0.35, 235, 0.7, 60, '#696e70')
    for (const [x, z, col] of [
      [235, 269, '#537854'],
      [235, 285, '#85a464'],
      [261, 249, '#dfaa40'],
      [284, 255, '#dfaa40'],
      [313, 255, '#dfaa40'],
    ] as const)
      slab(x, z, baysPC[baysPC.indexOf(x) + 1] - x, 1.5, col)
    for (const x of bayCenters) {
      for (const dx of [-13, 11]) slab(x + dx - 3.3, 309, 6.6, 145, 'white')
      slab(x - 16, 402, 31, 14, 'white')
      slab(x - 5, 419, 9, 25, '#a39e96')
    }
    for (const { x, z, w, d, kind } of stock)
      slab(x - w / 2, z - d / 2, w, d, kind === 'form' ? '#8a8680' : '#b0afac')
    g.beginPath()
    for (const [x, z] of yardLanes) g.lineTo(x, z)
    g.strokeStyle = '#fff'
    g.lineWidth = 5
    g.stroke()
    slab(199, 454, 142, 18, 'white')
    for (const x of railCenters) slab(x, 310, 1.8, 144, '#737677')
    for (const { body, carriage } of gantries) {
      slab(body.position.x - 33, body.position.z - 1.7, 66, 3.4, '#ae3831')
      slab(body.position.x + carriage.position.x - 2.4, body.position.z - 2.4, 4.8, 4.8, '#e2ac3c')
    }
    for (const { crane } of mobileLifts) {
      const { x, z } = crane.pivot.position
      slab(x - 6, z - 6, 12, 14, '#e4b861')
      slab(x - 2, z - 6, 4, 13, '#464847')
    }
    for (const [x, z] of [[156, 384]]) slab(x - 2.6, z - 13.5, 5.2, 27, '#f7f5ee')
    for (const b of lot) if (!b.hq) slab(b.x - 1.7, b.z - 3.52, 3.4, 7.04, b.covered ? '#b8ae9c' : '#d6d2ce')
    const buildings = [
      [116, 154, 52, 136],
      [235, 143, 110, 92],
      [235, 235, 26, 39.5],
      [384, 233, 105, 73],
      [179, 67, 78, 26],
      [257, 67, 27, 26],
      [179, 57, 18, 10],
      [188, 52, 96, 5],
      [171, 374, 22, 32.5],
      [167, 406.5, 30, 21],
      [386.1, 198.5, 4.4, 11],
      [...returnWing],
      [...serviceWing],
      ...eastWings.map(([l, t, w, d]) => [l, t, w, d]),
      [390, 198, 55, 11],
      [177, 500.8, 35, 12.5],
      [208.5, 145.7, 24, 8.6],
      [212, 162.5, 22, 5],
      [265, 57, 19, 10],
    ]
    for (let [x, y, w, h] of buildings) {
      slab(x + 3, y + 4, w, h, '#0002')
      slab(x, y, w, h, '#595959')
      g.strokeStyle = 'white'
      g.lineWidth = 1.15
      g.strokeRect(x, y, w, h)
      if (x === 116) slab(141.5, y, 1, h, '#d6d4d3')
      else if (x === 235 && w === 110)
        for (const [l, right] of factories) slab(l, y, (right - l) / 2, h, '#ffffff28')
      else if (x === 384) for (let k = 0; k < 3; k++) slab(x, y + (h * k) / 3, w, h / 6, '#ffffff24')
      else if (w > 42) for (let k = 0; k < 3; k++) slab(x + (w * k) / 3, y, w / 6, h, '#ffffff12')
    }
    for (let x of siloCenters) {
      g.beginPath()
      g.arc(x + plantShift.x, siloDepth + plantShift.z, 2.4, 0, Math.PI * 2)
      g.fillStyle = '#ddd'
      g.fill()
    }
    g.restore()
    slab(157, 438, 57, 17, '#e4e2de')
    slab(157, 446, 57, 8, 'white')
    slab(180, 428, 4, 18, 'white')
    for (const [x, z, s] of belts) {
      g.beginPath()
      g.arc(x, z, 2.62 * s, 0, Math.PI * 2)
      g.fillStyle = '#788661'
      g.fill()
    }
    for (const b of lot) if (b.hq) slab(b.x - 1.7, b.z - 3.52, 3.4, 7.04, '#a6a29e')
    drawDrive(g)
    drawFencePlan(g)
    g.restore()
  }
  const overview = $('siteCanvas').getContext('2d')
  overview.scale(2, 2)
  overview.fillStyle = '#f1f0ed'
  overview.fillRect(0, 0, 720, 555)
  drawGroundPlan(overview)
  overview.drawImage(mark, 533, 36, 108, 87)
  const markers = [
    [142, 218],
    [290, 188],
    [294, 388],
    [437, 267],
    [182, 416],
    [595, 288],
    [218, 80],
    [418, 204],
    [194, 506],
    [223, 152],
  ]
  places.slice(1).forEach(([name], idx) => {
    const n = idx + 1,
      code = String(n).padStart(2, '0'),
      [x, z] = markers[idx]
    const point = document.createElement('button'),
      item = document.createElement('button')
    point.className = 'mapPoint'
    point.title = name
    point.setAttribute('aria-label', name)
    point.textContent = code
    point.style.left = x / 7.2 + '%'
    point.style.top = z / 5.55 + '%'
    item.innerHTML = '<strong>' + code + '</strong>' + name + icon('next')
    for (let b of [point, item]) {
      b.onclick = () => {
        $('plan').close()
        go(n)
      }
      for (let event of ['mouseenter', 'focus', 'mouseleave', 'blur'])
        b.addEventListener(event, () => {
          for (let el of [point, item]) el.classList.toggle('linked', event === 'mouseenter' || event === 'focus')
        })
    }
    $('mapSurface').append(point)
    $('directory').append(item)
  })
  const parkingPin = document.createElement('button')
  parkingPin.className = 'mapPoint'
  parkingPin.title = 'Parking'
  parkingPin.setAttribute('aria-label', 'Parking')
  parkingPin.textContent = 'P'
  parkingPin.style.left = '42.3%'
  parkingPin.style.top = '88%'
  parkingPin.onclick = () => {
    $('plan').close()
    landscapeView('parking')
  }
  $('mapSurface').append(parkingPin)
  function mapMode(original) {
    if (original && !$('mapPhoto').src) $('mapPhoto').src = assetURL('map.jpg')
    $('planLayout').hidden = original
    $('mapPhoto').hidden = !original
    $('archiveNote').hidden = !original
    $('mapNote').hidden = original
    for (let b of all('#mapOriginal,#mapExplore')) {
      b.classList.toggle('selected', (b.id === 'mapOriginal') === original)
      b.setAttribute('aria-pressed', String(b.classList.contains('selected')))
    }
  }
  $('mapOriginal').onclick = () => mapMode(true)
  $('mapExplore').onclick = () => mapMode(false)
  function openPlan() {
    mapMode(false)
    $('plan').showModal()
    $('plan').scrollTop = 0
  }

  function paintMap() {
    const g = $('radar').getContext('2d')
    g.resetTransform()
    g.fillStyle = '#f1f0ed'
    g.fillRect(0, 0, 360, 360)
    const tracking = mode === 'dispatch'
    const pos = tracking ? gateTruck.truck.position : mode === 'walk' ? worker.position : controls.target,
      scale = tracking
        ? 1.46
        : inside >= 5
          ? inside === opsIndex
            ? 5.53
            : inside === 5
              ? 8.6
              : 6.1
          : inside === 3
            ? 5.2
            : inside >= 0
              ? 4.2
              : mode === 'walk'
                ? 1.16
                : clamp(220 / camera.position.distanceTo(pos), 0.455, 1.4)
    g.translate(180, 180)
    g.scale(scale, scale)
    g.translate(-pos.x, -pos.z)
    drawGroundPlan(g)
    g.strokeStyle = 'white'
    g.lineWidth = 2
    if (tracking) {
      g.lineWidth = 6
      g.strokeStyle = '#d42b31'
      g.beginPath()
      for (let j = 0; j <= 122; j++) {
        const point = new Float32Array(motion.memory.buffer, motion.gate(j, tripId), 2)
        g.lineTo(point[0], point[1])
      }
      g.stroke()
      g.strokeStyle = 'white'
    } else if (inside >= 0) {
      if (inside >= 5) {
        const { x, w, f, d } = shops[inside]
        g.save()
        if (inside === 6) {
          g.translate(AX, AZ)
          g.rotate(-adminAngle)
          g.scale(adminScale, adminScale)
          g.translate(-x, -f)
        }
        g.fillStyle = '#ebeae6'
        g.fillRect(x - w / 2, f - d, w, d)
        const regions =
          inside === gateIndex
            ? [
                [5, -10, 8, 24],
                [-4, 0, 8, 12],
                [-13, -10, 8, 24],
                [-4, 14, 8, 4],
              ]
            : inside === opsIndex
              ? opsCenters.map((x) => [x - 6.19, 4, 12.38, 6.5])
              : inside === 5
                ? [
                    [-14, 1, 19, 9],
                    [6, 1, 8, 9],
                    [0.6, 11.5, 13.9, 9],
                    [-14.5, 11.5, 14, 9],
                  ]
                : [
                    [-11, 1, 22, 11],
                    [-11, 14, 22, 7],
                    [-11, 23, 22, 7],
                    [-11, 32, 22, 10],
                  ]
        regions.forEach(([a, b, c, e], j) => {
          g.fillStyle = j === station ? brandRed : '#a7a6a3'
          g.fillRect(x + a, f - b - e, c, e)
        })
        g.restore()
      } else if (inside === 4) {
        g.fillStyle = '#ececec'
        g.fillRect(173, 82, 83, 4)
        for (let j = 0; j < 4; j++) {
          g.fillStyle = j === station ? brandRed : '#cdcdcd'
          g.fillRect(186 + j * 17, 71, 12, 8)
        }
      } else if (inside === 3) {
        g.fillStyle = '#525252'
        g.save()
        g.translate(plantShift.x, plantShift.z)
        g.fillRect(127.5, 290.7, 24, 8.6)
        g.fillRect(131, 307.5, 22, 5)
        g.fillStyle = '#777777'
        g.fillRect(129.5, 301, 23, 4)
        g.fillStyle = brandRed
        if (station === 0) g.fillRect(143, 307.5, 10, 5)
        if (station === 1) g.fillRect(133, 285, 18, 6)
        if (station >= 2) g.fillRect(station === 2 ? 144 : 134, 292, 6, 7)
        g.restore()
      } else if (inside === 2) {
        g.fillStyle = '#f4f4f4'
        g.fillRect(126, 190, 5.2, 100)
        for (let j = 0; j < 4; j++) {
          g.fillStyle = j === station ? brandRed : '#c9c9c9'
          g.fillRect(132, 197 + 22 * j, 7, 14)
        }
      } else {
        const { x, f, d, step } = shops[inside]
        g.fillStyle = '#f7f7f7'
        g.fillRect(x - 3, f - d, 6, d + 4)
        for (let j = 0; j < 4; j++) {
          g.fillStyle = j === station ? brandRed : '#c9c9c9'
          g.fillRect(x - 16, f - 18 - j * step, 11, 8)
        }
      }
    } else
      for (let [, v] of pinsList) {
        g.beginPath()
        g.arc(v.x, v.z, 9 / scale, 0, 7)
        g.fillStyle = brandRed
        g.fill()
        g.lineWidth = 2 / scale
        g.stroke()
      }
    g.resetTransform()
    g.translate(180, 180)
    let dir = tracking ? gateTruck.truck.getWorldDirection(new V()) : camera.getWorldDirection(new V())
    g.rotate(Math.atan2(dir.x, -dir.z))
    g.beginPath()
    g.moveTo(0, -26)
    g.lineTo(18, 19)
    g.lineTo(0, 11)
    g.lineTo(-18, 19)
    g.closePath()
    g.fillStyle = '#161616'
    g.fill()
    g.lineWidth = 4
    g.stroke()
  }
  function updateHUD() {
    batchStatus()
    if (mode === 'intro') return
    if (mode === 'walk')
      pinsList.forEach(([, v], i) => {
        if (Math.hypot(worker.position.x - v.x, worker.position.z - v.z) < (i < 4 ? 50 : 21)) stamp(i + 1)
      })
    paintMap()
    const aerial = !$('aerialControls').hidden
    // The red guide is only for reviewing the marked boundary from above.
    const trace = $('fenceTrace')
    trace.hidden = !aerial || !(boundaryFocus || eastFocus) || tilted || camera.position.y < 75
    if (!trace.hidden) {
      const path = fenceRuns
        .map((run) =>
          run
            .map(([x, z], i) => {
              const p = new V(x, 3.12, z).project(camera)
              return (
                (i ? 'L' : 'M') +
                ((p.x + 1) * innerWidth * 0.5).toFixed(2) +
                ' ' +
                ((1 - p.y) * innerHeight * 0.5).toFixed(2)
              )
            })
            .join(' '),
        )
        .join(' ')
      trace.querySelector('path')!.setAttribute('d', path)
    }
    const taken = []
    pinsList.forEach(([el, v], j) => {
      let q = v.clone().project(camera),
        x = ((q.x + 1) * innerWidth) / 2,
        y = ((1 - q.y) * innerHeight) / 2
      // Keep the maintenance caption clear of the northern fence in plan view.
      if (aerial && boundaryFocus && j === 6 && $('flipSite').getAttribute('aria-pressed') === 'false') y += 15
      let small = innerWidth < 800
      // The gate is at the top of the drone view. Put the caption below its pin
      // when the normal position would overlap the time or main toolbar.
      const below =
        aerial &&
        (y < 130 || (eastFocus && !tilted && j === 7 && $('flipSite').getAttribute('aria-pressed') === 'false'))
      el.classList.toggle('below', below)
      const labelY = y + (below ? 33 : -33)
      const halfWidth = [0, 1, 3].includes(j) ? (small ? 55 : 70) : 48
      const spacing = aerial ? (small ? 78 : 100) : small ? 92 : 128
      el.hidden =
        !!garden ||
        (aerial && factoryFocus && ![0, 1, 9].includes(j)) ||
        (aerial && (boundaryFocus || !!detailKey) && tilted) ||
        (aerial && plantFocus && ![6, 9].includes(j)) ||
        (aerial && frontFocus && ![4, 8].includes(j)) ||
        (aerial && eastFocus && ![3, 5, 7].includes(j)) ||
        mode === 'dispatch' ||
        (mode === 'fly' && active === j + 1) ||
        inside >= 0 ||
        !show ||
        !!lens ||
        mode === 'tour' ||
        (mode === 'walk' && (j === 8 || v.distanceTo(worker.position) > 280)) ||
        q.z > 1 ||
        q.z < 0 ||
        x < halfWidth ||
        x > innerWidth - halfWidth ||
        y < ($('aerialControls').hidden ? 110 : 68) ||
        y > innerHeight - ($('aerialControls').hidden ? 103 : 62) ||
        (!$('panel').hidden && x > innerWidth - 450) ||
        (y < 215 && x < 200 && !aerial) ||
        taken.some(
          ([a, b, width]) =>
            Math.abs(a - x) < Math.max(spacing, halfWidth + width + 4) && Math.abs(b - labelY) < (aerial ? 31 : 50),
        )
      if (!el.hidden) {
        taken.push([x, labelY, halfWidth])
        el.style.left = x + 'px'
        el.style.top = y + 'px'
      }
    })
  }
  // Reuse the static site and its depth buffer while a software renderer is stationary.
  let cache = null
  const moving = [
    sliding.root,
    drivewayMotion,
    nearFoliage,
    gateRoot,
    yardMachines,
    rainGroup,
    displayGroup,
    shopMotion,
    overhead,
    ...gantries.map((f) => f.body),
  ]
  const crewPosition = new V()
  function renderCached() {
    for (const station of staff.people) {
      station.getWorldPosition(crewPosition)
      station.visible = crewPosition.distanceToSquared(camera.position) < 160 * 160
    }
    if (!software || !r.capabilities.isWebGL2 || (mode === 'walk' && inside < 0) || mode === 'tour' || anim) {
      if (cache) cache.key = ''
      r.render(scene, camera)
      return
    }
    if (!cache) {
      const rt = new T.WebGLRenderTarget(canvas.width, canvas.height, {
        depthTexture: new T.DepthTexture(canvas.width, canvas.height, T.UnsignedIntType),
        colorSpace: T.SRGBColorSpace,
      })
      rt.samples = 2
      const layer = new T.Scene(),
        orth = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
      layer.add(
        new T.Mesh(
          new T.PlaneGeometry(2, 2),
          new T.ShaderMaterial({
            uniforms: { base: { value: rt.texture }, zbuf: { value: rt.depthTexture } },
            vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
            fragmentShader: `varying vec2 v;
    uniform sampler2D base,zbuf;
    void main(){
     gl_FragDepth=texture2D(zbuf,v).x;
     gl_FragColor=texture2D(base,v);
     #include <colorspace_fragment>
    }`,
          }),
        ),
      )
      cache = { rt, layer, orth, key: '' }
    }
    const { rt, layer, orth } = cache
    const key = [
      canvas.width,
      canvas.height,
      ...camera.position.toArray(),
      ...camera.quaternion.toArray(),
      camera.fov,
      camera.near,
      mode,
      active,
      weather,
      $('time').value,
      mats.ground.map.version,
      mats.metal.map.version,
      mats.logo.map.version,
      mats.concrete.map.version,
      probe.version,
      hqProbe.version,
    ].join('|')
    if (cache.key !== key || r.shadowMap.needsUpdate) {
      cache.key = key
      rt.setSize(canvas.width, canvas.height)
      for (let mesh of moving) mesh.visible = false
      r.setRenderTarget(rt)
      r.render(scene, camera)
      r.setRenderTarget(null)
      for (let mesh of moving) mesh.visible = true
    }
    r.render(layer, orth)
    let bg = scene.background,
      hidden = []
    for (let child of scene.children)
      if (child.visible && !(child instanceof T.Light) && !moving.includes(child)) {
        child.visible = false
        hidden.push(child)
      }
    r.autoClear = false
    scene.background = null
    r.render(scene, camera)
    scene.background = bg
    r.autoClear = true
    for (let child of hidden) child.visible = true
  }

  function render() {
    const eye = camera.position
    // At drone height the walk camera's near plane cannot resolve the small
    // difference between the road surfaces, markings and ground.
    const near =
      detailKey === 'operations-gate' && mode === 'fly' && eye.y > 4
        ? 0.12 + (eye.y - 4) * 0.075
        : detailKey.startsWith('driveway') && mode === 'fly' && eye.y > 30
          ? (eye.y - 30) * 0.08 + 0.12
          : eye.y > 90
            ? (eye.y - 90) * 0.09 + 0.12
            : 0.12
    if (camera.near !== near) {
      camera.near = near
      camera.updateProjectionMatrix()
    }
    if (mode !== 'intro' && eye.y < 50) {
      if (inside === gateIndex || Math.hypot(eye.x - shops[gateIndex].x, eye.z - 506) < 55)
        loadOfficeImages(['001', '017'])
      if (
        (inside >= 5 && inside < gateIndex) ||
        shops
          .slice(5, gateIndex)
          .some((s) => Math.abs(eye.x - s.x) < s.w / 2 + 31 && eye.z < s.f + 31 && eye.z > s.f - s.d - 31)
      )
        loadOfficeImages(officeImages)
    }
    plantView()
    sky.position.copy(camera.position)
    animateRain()
    fog.density =
      Math.max(
        0.00042,
        Math.min(
          [0.0011, 0.0016, 0.004][weather],
          [0.41, 0.7, 1.18][weather] / Math.max(1, camera.position.distanceTo(controls.target)),
        ),
      ) *
      (mode === 'intro' ? 1.09 : !$('aerialControls').hidden && weather === 0 ? 0.34 : 1) *
      mist
    renderCached()
    updateHUD()
    dirty = false
    if (r.capabilities.isWebGL2 && !fence) {
      fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
      gl.flush()
    }
  }
  function startPose() {
    camera.position.set(125, 82, 569)
    controls.target.set(240, 25, 347)
    camera.lookAt(controls.target)
  }
  let inside = -1,
    station = -2
  function setInspection(on) {
    inspect = on
    if (!on) showTools(false)
    siteLanguage.set($('inspectPlant'), on ? 'Walk' : 'Close-up')
    $('inspectPlant').classList.toggle('selected', on)
  }
  function plantPosition(j: number, detail: boolean) {
    const views = detail
      ? [
          [105, 30, 255, 138, 12, 293],
          [152.29, 3.1, 305.16, 147.98, 1.41, 309.6],
          [134.65, 7.64, 283.79, 136, 6.18, 288],
          [146.77, 7.98, 302.59, 147, 6.33, 295.36],
          [136.39, 2.58, 300.25, 137, 2.08, 295],
        ]
      : [
          [152.75, 2.53, 303, 132, 2.53, 303],
          [150, 2.53, 302, 148, 3.08, 310],
          [130.55, 2.53, 285.35, 140, 10.54, 288],
          [147.77, 2.53, 304.76, 147, 6.28, 295.34],
          [136.6, 2.53, 302.97, 137, 2.64, 295],
        ]
    let [x, y, z, a, b, c] = views[j + 1]
    return {
      x: x + plantShift.x,
      y,
      z: z + plantShift.z,
      yaw: Math.atan2(a - x, z - c),
      pitch: Math.atan2(y - b, Math.hypot(x - a, z - c)),
    }
  }
  function servicePosition(j: number, detail: boolean) {
    const X = 192 + Math.max(0, j) * 17,
      narrow = camera.aspect < 0.84
    let pos
    if (j < 0) pos = detail ? [175, 4.2, 84, 195, 3.6, 84] : [173.5, 2.53, 84, 204, 2.53, 84]
    else if (!detail) pos = [X - (narrow ? 1.42 : 3.22), 2.53, 84.4, X, [3.012, 2.32, 2.01, 2.336][j], 76]
    else if (toolsView) pos = [X + 4.58, 2.46, narrow ? 78.783 : 76.93, X + 5.84, 2.281, 72.654]
    else
      pos = [
        [X + 2.14, 3.19, 83.41, X, 2.975, 76],
        [X + 1.86, 3.24, 80.948, X, 2.558, 76],
        [X - 1.557, 3.18, 78.795, X, 1.976, 75.762],
        [X + 1.713, 3.043, 80.966, X, 2.427, 76],
      ][j]
    let [x, y, z, a, b, c] = pos
    if (j >= 0 && narrow && detail && !toolsView) z += j === 0 ? 2.2 : 1.64
    return { x, y, z, yaw: Math.atan2(a - x, z - c), pitch: Math.atan2(y - b, Math.hypot(x - a, z - c)) }
  }
  function inspectionPose(j, detail) {
    return inside === 4 ? servicePosition(j, detail) : plantPosition(j, detail)
  }
  function showTools(value) {
    toolsView = value
    siteLanguage.set($('benchView'), value ? 'Go back' : 'View tools')
    $('benchView').classList.toggle('selected', value)
    siteLanguage.set($('benchView'), value ? 'Return to the repair' : 'Look at the tools', 'title')
  }
  function changeInspection(tools) {
    if (inspect && tools === toolsView) {
      visit(inside, station)
      return
    }
    setInspection(true)
    showTools(tools)
    let pose = inspectionPose(station, true)
    yaw = pose.yaw
    pitch = pose.pitch
    walkCamera()
    draw()
  }
  $('benchView').onclick = () => changeInspection(true)
  $('inspectPlant').onclick = () => {
    if (inspect) visit(inside, station)
    else changeInspection(false)
  }
  $('cutaway').onclick = () => {
    cutaway = !cutaway
    for (let m of shields) m.visible = !cutaway
    $('cutaway').classList.toggle('selected', cutaway)
    siteLanguage.set($('cutaway'), cutaway ? 'Show covers' : 'Hide covers')
    r.shadowMap.needsUpdate = true
    draw()
  }
  function focusBatch(j) {
    if (j < 0) return
    const target = [1.85, 2.4, 5.48, 13.81][j]
    const base = j === 3 ? 15.4 : 25.4
    batchOffset = (target - ((simulation + base) % 20) + 20) % 20
    operate(simulation)
    draw()
  }
  $('replayBatch').onclick = () => {
    if (!running) $('motion').click()
    focusBatch(station)
  }
  function batchStatus() {
    if (inside === 4) {
      let status = toolsView
        ? 'Tools'
        : station < 0
          ? 'Workshop'
          : [
              servicePhases[0] > 0.001 && servicePhases[0] < 0.999 ? 'Moving the hoist' : 'Lifting',
              servicePhases[1] > 0.1 ? 'Tool moving back' : 'Turning the shaft',
              servicePhases[2] ? 'Welding' : 'Torch moving back',
              'Roller running',
            ][station]
      siteLanguage.set($('stage'), status)
      return
    }
    if (inside !== 3) return
    const i = station === 3 ? 0 : 1,
      u = phaseData[i]
    const stage =
      u < 5 ? 'Weighing' : u < 9 ? 'Filling' : u < 13.6 ? 'Mixing' : u < 17.1 ? 'Emptying' : 'Moving concrete'
    const status = 'Line ' + (i ? 'B' : 'A') + ' · ' + stage
    siteLanguage.set($('stage'), status)
    $('batchMeter').style.transform = 'scaleX(' + u / 20 + ')'
  }

  // Eye and target coordinates for the workstations, with forklift 2 tracked along X.
  const teamViews = [
    ['crew-grc', 'GRC factory · Rolling out air bubbles', 413.38, 2.34, 268.48, 416, 1.49, 266.68, 44],
    ['crew-hollowcore', 'Hollowcore factory · Checking the slab', 129.47, 2.29, 253.77, 126.57, 1.51, 252.24, 41],
    ['crew-weld', 'Maintenance · Welding a joint', 228.83, 2.78, 79.15, 226, 1.79, 75.37, 31],
    ['crew-batch', 'Batching · Turning a valve', 211.93, 2.23, 156.05, 214.4, 1.61, 154.37, 44],
    ['crew-sample', 'Batching · Checking the mix', 213.52, 2.6, 156.46, 211, 1.55, 154.2, 41],
    ['crew-precast', 'Precast factory · Smoothing a panel', 271.42, 2.26, 186.74, 269, 1.48, 185.1, 45],
    ['crew-yard', 'Casting yard · Tightening moulds', 244.41, 2.49, 285.42, 242.6, 1.51, 283, 44],
    ['crew-grc-yard', 'GRC yard · Finishing steel', 493.05, 2.44, 293.31, 496, 1.46, 294.94, 42],
    ['crew-stock', 'Storage yard · Checking stock', 243.6, 2.47, 364.92, 242.26, 1.67, 362, 42],
    ['crew-forklift', 'Loading yard · Moving pallets', 1.28, 2.13, 309.48, 0, 1.78, 306, 43],
    ['crew-lathe', 'Maintenance · Operating the lathe', 202.58, 2.12, 78.25, 204.75, 1.61, 76.07, 44],
    ['crew-gate', 'Security · Checking a pass', 197.22, 2.78, 502.02, 194.5, 1.91, 504.26, 42],
  ] as const
  let teamIndex = -1
  function clearTeam() {
    if (teamIndex < 0) return
    teamIndex = -1
    $('hud').classList.remove('teamMode')
    $('teamNav').hidden = true
  }
  function teamCamera(index: number) {
    const i = (index + teamViews.length) % teamViews.length
    const [key, title, x, h, z, a, b, c] = teamViews[i]
    const fx = key === 'crew-forklift' ? forklifts[1].root.position.x : 0
    $('aerialControls').hidden = true
    lens = garden = ''
    setInspection(false)
    worker.position.set(x + fx, 0.16, z)
    change('walk')
    streetView = true
    teamIndex = i
    yaw = Math.atan2(a - x, z - c)
    pitch = Math.atan2(h - b, Math.hypot(a - x, z - c))
    $('teamNav').hidden = false
    $('hud').classList.add('teamMode')
    $('teamNo').textContent = i + 1 + ' / ' + teamViews.length
    siteLanguage.set($('teamTitle'), title)
    walkCamera()
    draw()
  }
  $('seeTeam').onclick = () => teamCamera(0)
  $('teamPrev').onclick = () => teamCamera(teamIndex - 1)
  $('teamNext').onclick = () => teamCamera(teamIndex + 1)
  $('teamExit').onclick = () => {
    clearTeam()
    walkCamera()
    draw()
  }
  const hallViews = [
    ['precast-entry', 'Casting hall', 244.12, 233.8, 0.116, -0.112],
    ['precast-rebar', 'Rebar work', 242.98, 216.68, -0.544, 0.32],
    ['precast-forms', 'Steel moulds', 244.29, 211.44, 0.803, 0.26],
    ['precast-ties', 'Tying rebar', 238.98, 217.94, 0.665, 0.162],
    ['precast-clamps', 'Mould clamps', 247.94, 207.974, -2.44, 0.372],
    ['precast-crane', 'Crane hook', 244.08, 198.8, 0.545, -0.298],
    ['precast-out', 'Look outside', 244.17, 212.36, Math.PI - 0.111, -0.126],
  ] as const
  let hallIndex = 0
  function hallCamera(n: number) {
    hallIndex = n
    const [, , x, z, turn, tilt] = hallViews[n]
    $('aerialControls').hidden = true
    lens = garden = ''
    setInspection(false)
    yaw = turn
    pitch = tilt
    worker.position.set(x, 0.17, z)
    change('walk')
    siteLanguage.action($('yardView'), icon('camera'), hallViews[(n + 1) % hallViews.length][1])
    highlight(2)
  }
  function updateShop() {
    const p = worker.position,
      localAdmin = toRoom(p.x, p.z)
    const i =
      mode === 'walk'
        ? shops.findIndex(({ x, w, f, d }, k) =>
            k === gateIndex
              ? Math.abs(p.x - x) < w / 2 && p.z > 491 && p.z < 535
              : k === 6
                ? Math.abs(localAdmin.x) < w / 2 && localAdmin.t < d && localAdmin.t > -16
                : k >= 5
                  ? Math.abs(p.x - x) < w / 2 && p.z > f - d && p.z < f + 10.4
                  : k === 4
                    ? p.x > 170 && p.x < 257 && p.z > 67 && (p.z < 93 || (Math.abs(p.x - 185.65) < 4.2 && p.z < 98))
                    : Math.abs(p.x - x) < w * 0.5 &&
                      (k === 3
                        ? p.z < f && p.z >= f - d
                        : k === 2
                          ? p.z < 290 && p.z > 183
                          : p.z < f + 11 && p.z > f - d),
          )
        : -1
    if (i !== inside) {
      inside = i
      station = -2
      setInspection(false)
      gateVisible = i === gateIndex
      $('hud').classList.toggle('gate', gateVisible)
      $('gateLine').hidden = !gateVisible
      opsVisible = i === opsIndex
      $('hud').classList.toggle('ops', opsVisible)
      $('opsLine').hidden = true
      siteLanguage.set(
        $('officeNote'),
        gateVisible
          ? 'Example security check'
          : opsVisible
            ? 'This is a practice order.'
            : 'The rooms show an example layout.',
      )
      $('batchDetails').hidden = i !== 3 && i !== 4
      $('track').hidden = $('cutaway').hidden = i !== 3
      $('benchView').hidden = i !== 4
      $('workNote').hidden = i !== 4
      $('workLink').hidden = i !== 4
      siteLanguage.set($('workLink'), 'Site map')
      $('hud').classList.toggle('plant', i === 3 || i === 4)
      $('process').hidden = i < 0
      $('hud').classList.toggle('indoors', i >= 0)
      siteLanguage.set(
        $('district'),
        i >= 0 ? shops[i].name + (i === 4 ? ' workshop' : i === 3 ? ' plant' : '') : 'Mina Abdullah',
      )
      for (let l of workLights) l.intensity = 0
      if (i >= 0) stamp([2, 4, 1, 10, 7, 5, 6, 8, 9][i])
      $('yardView').hidden = i < 2 && i !== 0
      $('motion').hidden = i >= 5 && !opsVisible && !gateVisible
      siteLanguage.action($('yardView'), icon(i >= 5 ? 'walk' : 'fly'), i >= 5 ? 'Entrance' : 'Outside')
    }
    if (i < 0) return
    const s = shops[i],
      j =
        i >= 5
          ? roomNumber(i, i === 6 ? localAdmin.x : p.x - s.x, i === 6 ? localAdmin.t : s.f - p.z)
          : i === 4
            ? p.x < 181 || p.z > 92
              ? -1
              : clamp(Math.floor((p.x - 183.5) / 17), 0, 3)
            : i === 3
              ? p.z < 291 + plantShift.z
                ? 1
                : p.x > 151.75 + plantShift.x
                  ? -1
                  : p.x > 149 + plantShift.x || p.z > 306 + plantShift.z
                    ? 0
                    : p.x > 142 + plantShift.x
                      ? 2
                      : 3
              : i === 2
                ? p.z < 195
                  ? -1
                  : clamp(Math.floor((p.z - 195) / 22), 0, 3)
                : (i === 0 && p.x < 261.0) || p.z > s.f - 3
                  ? -1
                  : clamp(Math.round((s.f - 11 - p.z) / s.step), 0, 3)
    if (j !== station) {
      if (i === 0)
        siteLanguage.action(
          $('yardView'),
          icon('camera'),
          hallViews[p.x >= 261 ? 0 : (hallIndex + 1) % hallViews.length][1],
        )
      station = j
      $('replayBatch').hidden = j < 0 || i === 4
      $('benchView').hidden = i !== 4 || j < 0
      $('refPhoto').hidden = i >= 4 && j < 0
      siteLanguage.set($('refPhoto'), i >= 5 ? 'View company photo' : 'View factory photo', 'title')
      $('officeNote').hidden = i < 5
      $('workLink').hidden = i < 4 || j >= 0
      const [title, detail, ref, caption] =
        j < 0
          ? i === 0
            ? [
                'Casting hall',
                'Workers tie steel bars into cages and fit them into moulds. The green cranes lift the finished pieces.',
                '003',
                'Precast factory',
              ]
            : gateVisible
              ? [
                  'Main gate',
                  'Walk into the security office or use the arrows to see trucks enter and leave.',
                  '001',
                  'RECAFCO yard',
                ]
              : i >= 5
                ? [
                    s.name + ' entrance',
                    'Walk up to the glass doors to open them. Use the arrows to visit each room.',
                    '002',
                    'Factory context',
                  ]
                : i === 4
                  ? [
                      'Maintenance workshop',
                      'Follow the arrows to see how a conveyor is repaired.',
                      '002',
                      'Factory context',
                    ]
                  : i === 3
                    ? [
                        'Batching plant',
                        'Follow the path to the mixers. Select Close-up to see the machines from above.',
                        '007',
                        'Previous batching plant',
                      ]
                    : [
                        'Factory entrance',
                        'Follow the marked path. Drag to look around or use the arrows to see each step.',
                        i === 2 ? '015' : i ? '108' : '003',
                        s.name,
                      ]
          : s.stations[j]
      siteLanguage.set($('stepLabel'), s.name + ' · ' + (j < 0 ? 'Entrance' : j + 1 + ' of 4'))
      siteLanguage.set($('stepName'), title)
      siteLanguage.set($('explain'), detail)
      $('opsLine').hidden = !opsVisible || j < 0
      if (opsVisible && j >= 0) orderUI()
      siteLanguage.set(
        $('otherShop'),
        (gateVisible
          ? j === 1
            ? 'Yard'
            : 'Security'
          : opsVisible
            ? 'Yard'
            : i === 5
              ? 'Administration'
              : i === 6
                ? 'Headquarters'
                : shops[(i + 1) % 5].name) + ' →',
      )
      siteLanguage.set($('originalName'), caption)
      const file = 'ref' + ref + '.jpg'
      $('actual').src = assetURL(file)
      siteLanguage.set($('prevStep'), j < 0 ? 'Last stop' : j === 0 ? 'Entrance' : 'Previous stop', 'title')
      siteLanguage.set($('nextStep'), j === 3 ? 'Entrance' : 'Next stop', 'title')
      for (let b of all('#progressDots button')) {
        const n = +b.dataset.n
        b.classList.toggle('current', n === j)
        const label = n < 0 ? 'Entrance' : s.stations[n][0]
        siteLanguage.set(b, label, 'title')
        siteLanguage.set(b, label, 'aria-label')
        b.setAttribute('aria-current', n === j ? 'step' : 'false')
      }
    }
    workLights.forEach((l, k) => {
      if (i === 0 && p.x < 261) {
        l.position.set([240.1, 248.2, 250.3][k], [6.01, 9.64, 7.1][k], p.z + [-4, -12, 6][k])
        l.intensity = [74, 182, 104][k]
        return
      }
      if (i === gateIndex) {
        l.position.set(194.5 + [0, -3.08, 3.08][k], 4.87, k === 0 ? 504 : 509)
        l.intensity = [27, 17, 17][k]
        return
      }
      if (i === opsIndex) {
        let x = j < 0 ? 0 : opsCenters[j]
        l.position.set(s.x + x + [0, -4.15, 4.15][k], 4.99, s.f - [5.25, 7.23, 7.23][k])
        l.intensity = [27, 19, 20][k]
        return
      }
      if (i >= 5) {
        const admin = i === 6,
          lights = admin
            ? [
                [-5.82, 6.34],
                [5.56, 5.91],
                [0, 1.88],
              ]
            : [
                [0, 7.24],
                [-6.1, 5.52],
                [6.58, 5.72],
              ]
        const [x, t] =
          j < 1
            ? lights[k]
            : admin
              ? [
                  [0, localAdmin.t + 3],
                  [5.8, localAdmin.t + 4],
                  [-5.8, localAdmin.t + 4],
                ][k]
              : j === 1
                ? [
                    [11.4, 6.5],
                    [0, 7],
                    [7.7, 2.8],
                  ][k]
                : [
                    [8, 17],
                    [4, 13],
                    [11, 14.7],
                  ][k]
        if (admin) {
          const light = toSite(x, t)
          l.position.set(light.x, 4.927, light.z)
        } else l.position.set(s.x + (j === 3 ? -x : x), 4.927, s.f - t)
        l.intensity = (j < 1 ? [23, 18, 18] : [22, 17, 17])[k]
        return
      }
      if (i === 4) {
        let x = 192 + 17 * Math.max(0, j)
        l.position.set([x - 1, x + 5.64, p.x + 9][k], [5.164, 4.83, 6.15][k], [79.5, 74.757, 83.7][k])
        l.intensity = [51, 32, 88][k]
        return
      }
      if (i === 3) {
        l.position.set([137, 147, 149][k], [5.72, 6.05, 4][k], [298.85, 298.85, 306][k]).add(plantShift)
        l.intensity = [19, 19, 46][k]
        return
      }
      if (i === 2) {
        let z = 204 + 22 * Math.max(j, 0)
        l.position.set([131, 137, 125][k], [5.3, 8.4, 8][k], [p.z - 1, z + 3, p.z + 15][k])
        l.intensity = [76, 214, 265][k]
        return
      }
      l.position.set(
        k === 0 ? p.x - 1 : k === 1 ? s.x - 9 : s.x + 9,
        k === 0 ? 5.8 : 8.8,
        k === 0 ? p.z + 1 : k === 1 ? s.f - 14 - Math.max(0, j) * s.step : p.z - 11,
      )
      l.intensity = [56, 164, 252][k]
    })
  }
  function visit(i: number, j = 0) {
    if (i === 0 && j < 0) return hallCamera(0)
    // An explicit destination takes precedence over the Walk button's
    // starting point for the current aerial view.
    $('aerialControls').hidden = true
    garden = ''
    setInspection(false)
    let s = shops[i]
    if (i >= 5) {
      let pose = officePose(i, j)
      yaw = pose.yaw
      pitch = pose.pitch
      worker.position.set(pose.x, 0.17, pose.z)
      change('walk')
      highlight(i === gateIndex ? 9 : i === opsIndex ? 8 : i)
      return
    }
    if (i === 4) {
      const pose = servicePosition(j, false)
      yaw = pose.yaw
      pitch = pose.pitch
      worker.position.set(pose.x, 0.17, pose.z)
      change('walk')
      highlight(7)
      return
    }
    if (i === 3) {
      focusBatch(j)
      let pose = plantPosition(j, false)
      yaw = pose.yaw
      pitch = pose.pitch
      worker.position.set(pose.x, 0.17, pose.z)
      change('walk')
      highlight(10)
      return
    }
    if (i === 2) {
      let mobile = innerWidth < 650
      let poses = [
        [128.6, 186, 128.6, 222, 3.45],
        [128.45, 196.4, 134.6, 201.5, 1.12],
        [128.4, 217.45, 135, 224.25, 2.26],
        [129.84, 243.14, 135, 250, 1.99],
        [128.4, 262.15, 136, 274, 4.89],
      ]
      let [x, z, a, b, y] = poses[j + 1]
      if (mobile && j >= 0) {
        x = 127.25
        if (j === 0) {
          a = 134.5
          b = 200.3
        }
        if (j === 3) {
          a = 136.5
          b = 272
        }
        z -= j === 0 ? 0.6 : j === 2 ? 1.1 : 0.24
      }
      yaw = Math.atan2(a - x, z - b)
      pitch = Math.atan2(2.53 - y, Math.hypot(x - a, z - b))
      worker.position.set(x, 0.17, z)
      change('walk')
      highlight(1)
      return
    }
    let entry = j < 0
    yaw = entry ? 0 : j === 3 ? -0.87 : -0.885
    pitch = entry ? -0.005 : j === 3 ? -0.084 : j === 1 && !i ? 0.005 : j === 0 && i ? 0.088 : 0.115
    worker.position.set(
      s.x - (entry ? 0 : innerWidth < 650 ? -1 : j === 3 ? 2 : 0.6),
      0.17,
      entry ? s.f + (i === 1 ? 5.9 : 9) : s.f - 14 - j * s.step + (innerWidth < 650 || j === 3 ? 9 : 7.7),
    )
    change('walk')
    highlight(i ? 4 : 2)
  }
  $('prevStep').onclick = () => visit(inside, station < 0 ? 3 : station - 1)
  $('nextStep').onclick = () => visit(inside, station === 3 ? -1 : station + 1)
  // The training scenario only changes the sample ticket in this browser.
  const opsPanel = $('orderPanel')
  const opsActions = ['Plan this order', 'Mark as finished', 'Send to yard', 'Create ticket']
  const opsDetails = [
    'Plan when to make eight Hollowcore slabs. The other rows show example orders.',
    'Watch the mixer, extruder and saw. Choose Mark as finished to move on to the quality check.',
    'Check the test results. Send the slabs to the yard or put the order on hold for another check.',
    'Choose a truck for the slabs. The numbered dot shows the truck. Gold dots show the cranes.',
  ]
  function orderUI() {
    if (inside !== opsIndex || station < 0) return
    const { step, held, truck } = demoOrder
    const current = station === step,
      done = step === 4
    const state = held ? 'On hold' : orderStates[step]
    siteLanguage.set($('opsStatus'), 'HC-08 · ' + state)
    siteLanguage.set($('orderTitle'), operations.stations[station][0])
    siteLanguage.set(
      $('orderInfo'),
      done
        ? 'Truck 0' + (truck + 1) + ' will carry the eight slabs. You’ve finished the practice order.'
        : held && current
          ? 'The order is on hold. Check the test results again before sending the slabs to the yard.'
          : opsDetails[station],
    )
    siteLanguage.set($('orderState'), 'HC-08   /   ' + state)
    siteLanguage.set(
      $('advanceOrder'),
      done
        ? 'Start over'
        : !current
          ? 'Go to ' + operations.stations[step][0].toLowerCase()
          : held
            ? 'Finish check'
            : opsActions[station],
    )
    $('qualityHold').hidden = !current || station !== 2 || held
    $('truckOptions').hidden = station !== 3 || !current
    all('#truckOptions button').forEach((el, k) => {
      el.classList.toggle('selected', truck === k)
      el.setAttribute('aria-pressed', String(k === truck))
    })
    updateBoards(simulation, opsMotion, true)
    draw()
  }
  $('openBoard').onclick = () => {
    if (inside !== opsIndex || station < 0) return
    clearKeys()
    opsPanel.showModal()
    orderUI()
  }
  $('qualityHold').onclick = () => {
    if (demoOrder.step === 2) {
      demoOrder.held = true
      orderUI()
    }
  }
  all('#truckOptions button').forEach(
    (el, k) =>
      (el.onclick = () => {
        if (demoOrder.step === 3) {
          demoOrder.truck = k
          orderUI()
        }
      }),
  )
  $('advanceOrder').onclick = () => {
    const o = demoOrder
    if (o.step === 4) Object.assign(o, { step: 0, held: false, truck: 0 })
    else if (o.step === station) {
      if (o.held) {
        o.held = false
        orderUI()
        return
      }
      o.step++
      if (o.step === 4) {
        orderUI()
        return
      }
    }
    opsPanel.close()
    visit(opsIndex, o.step)
    orderUI()
  }

  // A visitor can replay a sample stop and choose to hold it for a second check.
  function gateSheet(exit) {
    const form = $('gateDialog')
    if (!gatePaused) {
      gateReview = { lane: exit ? 1 : 0 }
      gateClock = exit ? 105.5 : 0.5
      gatePrevious = simulation
      if (station !== 1) visit(gateIndex, exit ? 2 : 0)
      for (const el of all<HTMLInputElement>('#gateDialog input')) el.checked = false
      operate(simulation)
      draw()
    }
    const out = gateReview.lane
    siteLanguage.set($('gateDialog').querySelector('.close'), gatePaused ? 'Close ×' : 'Cancel ×')
    siteLanguage.set($('gateTitle'), out ? 'Truck leaving' : 'Truck entering')
    const bay = tripId % 2 ? 'Bay 02' : 'Bay 01'
    siteLanguage.set($('passName'), (out ? 'Exit slip · EX-0' : 'Pickup pass · IN-0') + (tripId + 1))
    siteLanguage.set(
      $('passCargo'),
      tripName(tripId) + (out ? '   /   Two Hollowcore slabs' : '   /   Empty truck'),
    )
    siteLanguage.set($('passRoute'), out ? bay + ' · Load secured' : 'Pickup at ' + bay)
    siteLanguage.set($('loadConfirm'), out ? 'Check the exit slip' : 'Check the pickup booking')
    siteLanguage.set($('passConfirm'), gatePaused ? 'Check the driver’s pass again' : 'Check the driver’s pass')
    siteLanguage.set($('reviewHold'), gatePaused ? 'Keep on hold' : 'Hold truck')
    gateReady()
    clearKeys()
    form.showModal()
  }
  function gateReady() {
    $('releaseTruck').disabled = !Array.from(all<HTMLInputElement>('#gateDialog input')).every((el) => el.checked)
  }
  all<HTMLInputElement>('#gateDialog input').forEach((el) => (el.onchange = gateReady))
  $('runCheck').onclick = () => gateSheet(station === 2 || station === 3)
  $('reviewHold').onclick = () => {
    gatePaused = true
    siteLanguage.set($('runCheck'), 'Check again')
    for (const el of all<HTMLInputElement>('#gateDialog input')) el.checked = false
    $('gateDialog').close()
    operate(simulation)
    draw()
  }
  $('releaseTruck').onclick = () => {
    if ($('releaseTruck').disabled) return
    gateClock = gateReview.lane ? 109 : 4
    gatePaused = false
    gateReview = null
    siteLanguage.set($('runCheck'), 'Check truck')
    $('gateDialog').close()
    operate(simulation)
    if (!running) $('motion').click()
    operationFrame = performance.now()
    draw()
  }

  $('otherShop').onclick = () =>
    gateVisible
      ? station === 1
        ? go(3)
        : visit(gateIndex, 1)
      : inside === opsIndex
        ? go(3)
        : visit(inside >= 5 ? 11 - inside : (inside + 1) % 5)
  $('yardView').onclick = () =>
    inside === 0
      ? hallCamera(worker.position.x >= 261 ? 0 : (hallIndex + 1) % hallViews.length)
      : inside >= 5
        ? visit(inside, -1)
        : inside === 4
          ? go(7, 'maintenance-exterior')
          : go(10, 'batching-overview')
  $('workLink').onclick = () => {
    clearKeys()
    openPlan()
  }
  $('refPhoto').onclick = () => {
    const reel = gateVisible ? 'DbX6U2vB-zo' : ['DbX6U2vB-zo', 'DddmihFB8At', 'DbX6U2vB-zo', 'DddmihFB8At'][station]
    $('reelLink').hidden = !opsVisible && !gateVisible
    if (opsVisible || gateVisible) {
      $('reelLink').href = 'https://www.instagram.com/recafco.kw/reel/' + reel + '/'
      const file = reel === 'DbX6U2vB-zo' ? 'ref301.jpg' : 'ref302.jpg'
      $('reelThumb').src = assetURL(file)
      siteLanguage.set(
        $('reelLabel'),
        file === 'ref301.jpg' ? 'Watch the Hollowcore video ↗' : 'Watch the factory video (marked as AI) ↗',
      )
    }
    $('refNote').hidden = inside < 4
    siteLanguage.set(
      $('refNote'),
      gateVisible
        ? 'This photo shows the company. The gate, vehicles and checks are examples.'
        : opsVisible
          ? 'This photo shows the factory. The office and order steps are examples.'
          : inside >= 5
            ? 'This is a company photo. The office layout is an example.'
            : 'This factory photo is for comparison. The workshop layout is an example.',
    )
    siteLanguage.set(
      $('photoCredit'),
      gateVisible && station === 1
        ? 'RECAFCO · Company website · Site team'
        : inside >= 5 && +shops[inside].stations[station][2] > 200
          ? 'RECAFCO · About us · Company photo'
          : 'RECAFCO · 2025 company profile · Company photo',
    )
    clearKeys()
    $('source').showModal()
  }
  for (let j = -1; j < 4; j++) {
    let b = document.createElement('button')
    b.dataset.n = String(j)
    b.title = j === -1 ? 'Entrance' : 'Stop ' + (j + 1)
    b.onclick = () => visit(inside, j)
    $('progressDots').append(b)
  }
  all('[data-shop]').forEach(
    (b) =>
      (b.onclick = () =>
        visit(
          +b.dataset.shop,
          b.dataset.shop === '3' ? 2 : b.dataset.shop === '2' ? 1 : b.dataset.shop === '0' ? -1 : 0,
        )),
  )
  const vehicleViews = [
    ['4×4 SUV', 'B02', 3.42, 1.47],
    ['Sedan', 'B05', -3.29, 1.28],
    ['Crossover', 'B06', 4.15, 1.38],
    ['Pickup', 'B03', -3.96, 1.54],
    ['Sport coupe', 'B08', -4.41, 1.21],
    ['Van', 'D07', 4.08, 1.68],
  ]
  let vehicleIndex = 0
  function vehicleView() {
    const [name, id, dx, y] = vehicleViews[vehicleIndex],
      b = lot.find((b) => b.id === id)
    return [name + ' · ' + id, b.cx, y, b.cz + b.side * 1.66, dx, 0.78, b.side * 5.49]
  }
  const lotViews = Object.freeze({
    'hq-parking': ['Headquarters parking', 182, 5.4, 435.8, 0.65, 6.65, 39],
    parking: ['Main gate parking', 235.5, 2.76, 481.5, -9.64, 1.26, 7.7],
    shades: ['Covered parking', 236, 2.46, 487, -18, 15, 6],
    get cars() {
      return vehicleView()
    },
  })
  let garden = ''
  function landscapeView(key) {
    const inLot = Object.hasOwn(lotViews, key)
    all('#plantViews [data-plant]').forEach(
      (el) => (el.hidden = Object.hasOwn(lotViews, el.dataset.plant) !== inLot),
    )
    change('fly')
    garden = key
    highlight(key === 'hq-parking' ? 5 : 9)
    controls.minDistance = 3.4
    $('plantViews').hidden = false
    $('tip').hidden = true
    $('prevCar').hidden = $('nextCar').hidden = key !== 'cars'
    siteLanguage.set($('district'), key === 'palms' ? 'Main gate' : 'Yard road')
    all('#plantViews [data-plant]').forEach((el) =>
      el.setAttribute('aria-pressed', String(el.dataset.plant === key)),
    )
    if (inLot) {
      const [name, x, y, z, dx, dy, dz] = lotViews[key]
      siteLanguage.set($('district'), name)
      controls.target.set(x, y, z)
      camera.fov = 52 + Math.max(0, 1 - camera.aspect) * 37
      camera.updateProjectionMatrix()
      const scale =
        key === 'hq-parking'
          ? Math.max(1, 0.738 / camera.aspect)
          : Math.min(1.16, Math.max(1, 0.62 / camera.aspect))
      camera.position.copy(controls.target).addScaledVector(new V(dx, dy, dz), scale)
      controls.update()
      draw()
      return
    }
    const palm = key === 'palms'
    controls.target.fromArray(palm ? [211.25, 6.89, 475.7] : [239, 4.95, 475.76])
    const offset = palm ? new V(16.92, -1.62, -14.25) : new V(11.46, -1.96, -10.67)
    camera.position.copy(controls.target).addScaledVector(offset, Math.max(1, 0.741 / camera.aspect))
    controls.update()
    draw()
  }
  all('#plantViews [data-plant]').forEach((b) => (b.onclick = () => landscapeView(b.dataset.plant)))
  for (const [id, delta] of [
    ['prevCar', -1],
    ['nextCar', 1],
  ] as const) {
    $(id).onclick = () => {
      vehicleIndex = (vehicleIndex + delta + vehicleViews.length) % vehicleViews.length
      landscapeView('cars')
    }
  }
  $('lotButton').onclick = () => landscapeView(parkingViewForSearch())
  $('greenery').onclick = () => landscapeView('palms')
  // Fit the same footprint in the plan and the opposite drone orientation.
  let yardFocus = false,
    factoryFocus = false,
    eastFocus = false,
    frontFocus = false,
    plantFocus = false,
    detailKey = '',
    boundaryFocus = false,
    tilted = false
  function aerialView(
    reverse: boolean,
    focus = false,
    halls = false,
    oblique = false,
    east = false,
    front = false,
    plant = false,
    boundary = false,
    detail = '',
  ) {
    const resetDrive = detail !== detailKey || $('aerialControls').hidden
    detailKey = detail
    boundaryFocus = boundary
    siteLanguage.set($('boundaryFocus'), boundary ? 'Whole site' : 'Fence')
    $('boundaryFocus').hidden = halls || east || focus || front || plant
    plantFocus = plant
    siteLanguage.set($('plantFocus'), plant ? 'Whole site' : 'Workshop and batching')
    $('plantFocus').hidden = halls || east || focus || front || boundary
    frontFocus = front
    siteLanguage.set($('frontFocus'), front ? 'Whole site' : 'HQ and gate')
    $('frontFocus').hidden = halls || east || focus || plant || boundary
    eastFocus = east
    siteLanguage.set($('eastFocus'), east ? 'Whole site' : 'GRC factory and offices')
    $('eastFocus').hidden = halls || focus || front || plant || boundary
    const casting = detail.startsWith('pc-')
    $('castingView').hidden = !halls
    siteLanguage.set(
      $('castingView'),
      detail === 'pc-view'
        ? 'Wide view'
        : detail === 'pc-wide'
          ? 'Yellow forklift'
          : detail === 'pc-forklift'
            ? 'Green cranes'
            : detail === 'pc-cranes'
              ? 'Casting beds'
              : detail === 'pc-beds'
                ? 'Yellow cranes'
                : 'Casting yard',
    )
    factoryFocus = halls
    tilted = oblique
    siteLanguage.set($('factoryFocus'), halls ? 'Whole site' : 'Factories')
    $('tiltFactory').hidden = !halls && !east && !front && !plant && !boundary
    siteLanguage.set($('tiltFactory'), oblique ? 'View from above' : boundary ? 'Close-up' : 'Side view')
    $('yardFocus').hidden = halls || east || front || plant || boundary
    $('factoryFocus').hidden = focus || east || front || plant || boundary
    yardFocus = focus
    siteLanguage.set($('yardFocus'), focus ? 'Whole site' : 'Storage yard')
    go(0, '', true)
    $('tip').hidden = true
    $('aerialControls').hidden = false
    pickup.visible = detail.startsWith('driveway') || detail === 'operations-gate'
    $('gateReplay').hidden = !pickup.visible
    const grcView = detail.startsWith('grc-')
    const opsView = detail.startsWith('ops-')
    $('opsView').hidden = !east
    siteLanguage.set(
      $('opsView'),
      detail === 'ops-view'
        ? 'Courtyard'
        : detail === 'ops-parking'
          ? 'AC units'
          : detail === 'ops-roof'
            ? 'Office road'
            : detail === 'ops-road'
              ? 'Side door'
              : 'Operations view',
    )
    $('grcView').hidden = !east
    siteLanguage.set(
      $('grcView'),
      detail === 'grc-view'
        ? 'Loading bays'
        : detail === 'grc-bays'
          ? 'Work yard'
          : detail === 'grc-yard'
            ? 'Wide view'
            : 'GRC factory view',
    )
    $('aerialNames').hidden = (grcView || opsView) && oblique
    $('sideGate').hidden = !east || detail === 'operations-gate'
    if (resetDrive) driveStart = simulation - (detail === 'operations-gate' ? 17.4 : running ? 0 : 7)
    driveIn(simulation)
    $('flipSite').setAttribute('aria-pressed', String(reverse))
    siteLanguage.set($('aerialNames'), show ? 'Hide names' : 'Show names')
    const distance = focus ? Math.max(256, 363 / camera.aspect) : Math.min(1995, Math.max(637, 765 / camera.aspect))
    const dir = reverse ? -1 : 1
    if (focus) controls.target.set(223, 4, 379 + dir * 6)
    else controls.target.set(380, 4, 278 + dir * (reverse ? -1 : 8))
    camera.position.copy(controls.target).add(new V(0, distance, dir * 1.5))
    if (boundary) {
      if (oblique) {
        controls.target.set(194.5 - dir * 15, 3.2, 508)
        camera.position.set(194.5 - dir * 35, 4.6, 520.5)
      } else {
        const clearance = Math.max(0.52, 1 - 245 / innerHeight)
        const height = Math.min(1995, Math.max(496 / clearance, 704 / camera.aspect))
        controls.target.set(382, 3, 276.5 + dir * height * 0.031)
        camera.position.copy(controls.target).add(new V(0, height, dir * 1.5))
      }
    }
    if (plant) {
      const zoom = Math.max(1, 1.48 / camera.aspect)
      controls.target.set(oblique ? 211 : 224, 5, oblique ? 137 : 115)
      camera.position
        .copy(controls.target)
        .add(oblique ? new V(dir * 52, 109, dir * 113).multiplyScalar(zoom) : new V(0, 204 * zoom, dir * 1.5))
    }
    if (front) {
      const zoom = Math.max(1, 1.59 / camera.aspect)
      controls.target.set(199, 4, oblique ? 478 : 439)
      camera.position
        .copy(controls.target)
        .add(oblique ? new V(dir * 47, 102, dir * 124).multiplyScalar(zoom) : new V(0, 223 * zoom, dir * 1.5))
    }
    if (east) {
      const zoom = Math.max(1, 1.38 / camera.aspect)
      // Long-lens plan view limits roof displacement relative to grade.
      const magnification = Math.min(3.7, 1920 / (263 * zoom))
      if (!oblique) {
        camera.fov = 2 * T.MathUtils.radToDeg(Math.atan(Math.tan(T.MathUtils.degToRad(26)) / magnification))
        camera.updateProjectionMatrix()
      }
      controls.target.set(oblique ? 563 : 532, 5, (oblique ? 230 : 235) + dir * 5)
      camera.position
        .copy(controls.target)
        .add(
          oblique
            ? new V(dir * 110, 57, dir * 12).multiplyScalar(zoom)
            : new V(0, 263 * magnification * zoom, dir * 1.5),
        )
    }
    if (halls) {
      const zoom = Math.max(1, 1.55 / camera.aspect)
      controls.target.set(221, 5, 217 + dir * 6)
      camera.position
        .copy(controls.target)
        .add(oblique ? new V(dir * 39, 154, dir * 164).multiplyScalar(zoom) : new V(0, 243 * zoom, dir * 1.5))
    }
    if (casting) {
      const [x, y, z, a, b, c, fov] =
        detail === 'pc-wide'
          ? [226.6, 2.4, 279, 237.8, 18.9, 345, 42]
          : detail === 'pc-forklift'
            ? [232.5, 1.79, 306, 222, 5.49, 318, 39]
            : detail === 'pc-cranes'
              ? [248, 7.5, 277, 251, 11.8, 311, 40]
              : detail === 'pc-beds'
                ? [250, 1.1, 275, 244, 5.4, 294, 50]
                : detail === 'pc-yellow'
                  ? [287, 5.9, 263, 274, 16, 310, 43]
                  : [257, 7.7, 274, 245, 18.8, 334, 43]
      controls.minDistance = 3.5
      controls.target.set(x, y, z)
      camera.fov = oblique ? fov : 48
      camera.updateProjectionMatrix()
      if (oblique)
        camera.position
          .copy(controls.target)
          .addScaledVector(new V(dir * (a - x), b - y, dir * (c - z)), Math.max(1, 1.45 / camera.aspect))
      else camera.position.set(283, Math.max(146, 154 / camera.aspect), 252 + dir)
    } else if (detail) {
      const zoom = Math.max(1, 1.35 / camera.aspect)
      const gate = detail === 'operations-gate'
      if (gate) controls.target.set(536.4, 1.72, 193.7)
      else controls.target.set(598, 4, 288)
      const offset = oblique
        ? gate
          ? new V(dir * 22, 11.2, -dir * 4)
          : new V(dir * 49, 37, -dir * 28)
        : new V(0, gate ? 215 : 349, dir * 1.5)
      camera.position.copy(controls.target).add(offset.multiplyScalar(zoom))
      if (opsView) {
        if (detail === 'ops-steps') controls.minDistance = 2.8
        const [x, y, z, a, b, c, fov] =
          detail === 'ops-steps'
            ? [stepsX + 0.5, 1.52, stepsZ + 0.28, stepsX + 8.1, 4.82, stepsZ + 3.6, 36]
            : detail === 'ops-roof'
              ? [422, 7, 212, 455, 68, 248, 47]
              : detail === 'ops-parking'
                ? [413, 6, 219, 450, 19, 221.5, 33]
                : detail === 'ops-road'
                  ? [428, 4, 204, 475, 23, 181, 36]
                  : [428, 5.1, 212, 551, 40, 215, 18.8]
        controls.target.set(x, y, z)
        if (oblique) {
          camera.fov = fov
          camera.updateProjectionMatrix()
          camera.position
            .copy(controls.target)
            .addScaledVector(new V(dir * (a - x), b - y, dir * (c - z)), Math.max(1, 1.57 / camera.aspect))
        } else camera.position.set(x, 100 * Math.max(1, 1.23 / camera.aspect), z + 1.5 * dir)
      }
      if (grcView) {
        const [x, y, z, a, b, c, fov] =
          detail === 'grc-yard'
            ? [514, 1, 254, 605, 62, 240, 40]
            : detail === 'grc-bays'
              ? [468, 7, 247, 548, 40, 180, 29]
              : detail === 'grc-wide'
                ? [471, 6, 251, 627, 57, 171, 31]
                : [466, 6, 249, 595, 55, 211, 32]
        controls.target.set(x, y, z)
        if (oblique) {
          camera.fov = fov
          camera.updateProjectionMatrix()
          camera.position
            .copy(controls.target)
            .addScaledVector(new V(dir * (a - x), b - y, dir * (c - z)), Math.max(1, 1.65 / camera.aspect))
        } else camera.position.set(x, 220 * zoom, z + 1.5 * dir)
      }
      if (detail.startsWith('driveway')) {
        const [x, z] = drivePoint(oblique ? 54 : 49, 7)
        controls.target.set(x, 1, z)
        const [u, v] = drivePoint((oblique ? 54 : 49) + dir * 46, 7 + dir * 61)
        camera.position
          .copy(controls.target)
          .add(
            (oblique ? new V(u - x, 68, v - z) : new V(0, 328, dir * 1.5)).multiplyScalar(
              Math.max(1, 1.53 / camera.aspect),
            ),
          )
      }
    }
    controls.update()
    draw()
  }
  $('gateReplay').onclick = () => {
    if (!running) $('motion').click()
    driveStart = simulation - (detailKey === 'operations-gate' ? 17.4 : 0)
    driveIn(simulation)
    draw()
  }
  const castingViews = ['pc-view', 'pc-wide', 'pc-forklift', 'pc-cranes', 'pc-beds', 'pc-yellow']
  $('castingView').onclick = () =>
    openView(castingViews[(castingViews.indexOf(detailKey) + 1) % castingViews.length])
  $('opsView').onclick = () =>
    openView(
      detailKey === 'ops-view'
        ? 'ops-parking'
        : detailKey === 'ops-parking'
          ? 'ops-roof'
          : detailKey === 'ops-roof'
            ? 'ops-road'
            : detailKey === 'ops-road'
              ? 'ops-steps'
              : 'ops-view',
    )
  $('grcView').onclick = () =>
    openView(
      detailKey === 'grc-view'
        ? 'grc-bays'
        : detailKey === 'grc-bays'
          ? 'grc-yard'
          : detailKey === 'grc-yard'
            ? 'grc-wide'
            : 'grc-view',
    )
  $('sideGate').onclick = () => openView('operations-gate')
  $('mapAerial').onclick = () => {
    $('plan').close()
    aerialView(false)
  }
  $('flipSite').onclick = () =>
    aerialView(
      $('flipSite').getAttribute('aria-pressed') !== 'true',
      yardFocus,
      factoryFocus,
      tilted,
      eastFocus,
      frontFocus,
      plantFocus,
      boundaryFocus,
      detailKey,
    )
  $('yardFocus').onclick = () => aerialView($('flipSite').getAttribute('aria-pressed') === 'true', !yardFocus)
  $('factoryFocus').onclick = () =>
    aerialView($('flipSite').getAttribute('aria-pressed') === 'true', false, !factoryFocus)
  $('eastFocus').onclick = () =>
    aerialView($('flipSite').getAttribute('aria-pressed') === 'true', false, false, false, !eastFocus)
  $('boundaryFocus').onclick = () =>
    aerialView(
      $('flipSite').getAttribute('aria-pressed') === 'true',
      false,
      false,
      false,
      false,
      false,
      false,
      !boundaryFocus,
    )
  $('plantFocus').onclick = () =>
    aerialView(
      $('flipSite').getAttribute('aria-pressed') === 'true',
      false,
      false,
      false,
      false,
      false,
      !plantFocus,
    )
  $('frontFocus').onclick = () =>
    aerialView($('flipSite').getAttribute('aria-pressed') === 'true', false, false, false, false, !frontFocus)
  $('tiltFactory').onclick = () =>
    aerialView(
      $('flipSite').getAttribute('aria-pressed') === 'true',
      false,
      factoryFocus,
      !tilted,
      eastFocus,
      frontFocus,
      plantFocus,
      boundaryFocus,
      detailKey,
    )
  $('aerialNames').onclick = () => $('names').click()
  function openView(key: string) {
    for (const d of all<HTMLDialogElement>('dialog[open]')) d.close()
    const team = teamViews.findIndex((view) => view[0] === key)
    if (team >= 0) return teamCamera(team)
    const hallView = hallViews.findIndex(([route]) => route === key)
    if (hallView >= 0) return hallCamera(hallView)
    if (castingViews.includes(key)) return aerialView(false, false, true, true, false, false, false, false, key)
    if (
      [
        'ops-view',
        'ops-parking',
        'ops-roof',
        'ops-road',
        'ops-steps',
        'grc-view',
        'grc-bays',
        'grc-yard',
        'grc-wide',
        'admin-view',
        'admin-plan',
        'operations-gate',
        'driveway',
        'driveway-plan',
      ].includes(key)
    )
      return aerialView(false, false, false, !key.endsWith('-plan'), true, false, false, false, key)
    if (key === 'apron' || key === 'apron-side') return aerialView(false, false, false, key === 'apron-side', true)
    if (key === 'fence' || key === 'fence-close')
      return aerialView(false, false, false, key === 'fence-close', false, false, false, true)
    if (key === 'plant' || key === 'plant-side')
      return aerialView(key === 'plant', false, false, key === 'plant-side', false, false, true)
    if (key === 'front' || key === 'front-side')
      return aerialView(key === 'front', false, false, key === 'front-side', false, true)
    if (key === 'east' || key === 'east-side')
      return aerialView(key === 'east', false, false, key === 'east-side', true)
    if (key === 'factories' || key === 'factory-side')
      return aerialView(key === 'factories', false, true, key === 'factory-side')
    if (key === 'stock') return aerialView(true, true)
    if (key === 'factory-map') {
      aerialView(false)
      controls.target.set(353, 0, 271)
      camera.position
        .copy(controls.target)
        .add(new V(0, 490, 220).multiplyScalar(Math.max(1, 1.48 / camera.aspect)))
      controls.update()
      draw()
      return
    }
    if (key === 'aerial' || key === 'drone') return aerialView(key === 'drone')
    if (key === 'palms' || key === 'trees' || Object.hasOwn(lotViews, key)) return landscapeView(key)
    if (key === 'mobile-loading' || key === 'bay-2') return followTruck(35, 1)
    if (key === 'bay-1') return followTruck(35, 0)
    if (key === 'trailer') {
      tripSpeed = 1
      return followTruck(13)
    }
    if (['dispatch', 'crane-loading', 'departure', 'delivery'].includes(key))
      return followTruck(key === 'crane-loading' ? 31 : key === 'departure' ? 105 : key === 'delivery' ? 66 : 0)
    const gateKey = /^(?:gate|main-gate)(?:-(entry|[1-4]))?$/.exec(key)
    if (gateKey || key === 'security')
      return visit(gateIndex, key === 'security' ? 1 : gateKey[1] && gateKey[1] !== 'entry' ? +gateKey[1] - 1 : -1)
    if (key === 'map' || key === 'menu' || key === 'live') {
      go(0, '', true)
      if (key === 'map') openPlan()
      if (key === 'menu' || key === 'live') setPanel(true)
      if (key === 'live' && !live) $('live').click()
    } else deepShop(key)
  }
  function deepShop(key: string) {
    const op = /^(?:operations|ops)(?:-(entry|[1-4]))?$/.exec(key)
    if (op) {
      visit(opsIndex, op[1] === 'entry' ? -1 : +(op[1] || 1) - 1)
      return
    }
    let office = /^(headquarters|hq|administration|admin)(?:-(entry|[1-4]))?$/.exec(key)
    if (office) {
      visit(office[1][0] === 'h' ? 5 : 6, office[2] === 'entry' ? -1 : +(office[2] || 1) - 1)
      return
    }
    let svc = /^maintenance(?:-(entry|[1-4]))?$/.exec(key)
    if (svc) {
      visit(4, svc[1] === 'entry' ? -1 : +(svc[1] || 1) - 1)
      return
    }
    let batch = /^batching(?:-(entry|[1-4]))?$/.exec(key)
    if (batch) {
      visit(3, batch[1] === 'entry' ? -1 : +(batch[1] || 3) - 1)
      return
    }
    let h = /^hollowcore(?:-(entry|[1-4]))?$/.exec(key)
    if (h) {
      visit(2, h[1] === 'entry' ? -1 : +(h[1] || 2) - 1)
      return
    }
    let match = /^(grc|precast)(?:-(entry|[1-4]))?$/.exec(key)
    if (match) visit(+(match[1] === 'grc'), match[2] === 'entry' ? -1 : +(match[2] || 1) - 1)
  }

  let yaw = 0,
    pitch = -0.094,
    stride = 0,
    streetView = false
  function clearKeys() {
    keys.clear()
    joy = [0, 0]
    ;($('stick').firstElementChild as HTMLElement).style.transform = 'none'
    drag = null
  }
  function walkCamera() {
    let p = worker.position
    const lift = stepsLift(p.x, p.z)
    if (Math.abs(p.x - stepsX) < 4 && Math.abs(p.z - stepsZ) < 3) p.y = 0.15 + lift
    updateShop()
    moveDoors(p.x, p.z)
    const fov =
      teamIndex >= 0
        ? clamp(teamViews[teamIndex][8] + (1.29 - camera.aspect) * 35, teamViews[teamIndex][8], 78)
        : inside === gateIndex && station === 3
          ? 82
          : inside >= 5
            ? clamp(70 + (1 - camera.aspect) * 44, 70, 94)
            : inside === 4
              ? clamp((inspect ? 50 : 62) + (0.97 - camera.aspect) * 54, inspect ? 50 : 62, 91)
              : inside === 3
                ? clamp((inspect ? 54 : 65) + (0.98 - camera.aspect) * 46, inspect ? 54 : 65, 91)
                : inside === 2
                  ? clamp(62 + (0.85 - camera.aspect) * 49, 62, 84)
                  : inside === 0 && p.x < 261
                    ? hallIndex === 3 || hallIndex === 4
                      ? clamp((hallIndex === 3 ? 29 : 52) + (1.3 - camera.aspect) * 44, 29, 81)
                      : clamp(62 + (1 - camera.aspect) * 38, 62, 84)
                    : 62
    if (camera.fov !== fov) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }
    const dist = innerWidth < 700 ? 6.2 : 5.45
    let dx = Math.sin(yaw),
      dz = -Math.cos(yaw)
    if (inside >= 0 || streetView) {
      worker.visible = false
      let eye =
        inspect && inside >= 0
          ? inspectionPose(station, true)
          : {
              x: p.x,
              y:
                inside < 0 &&
                streetView &&
                ((p.z > 475 && p.z < 501) || (p.x > 157 && p.x < 214 && p.z > 438 && p.z < 455))
                  ? 2.19
                  : 2.53,
              z: p.z,
            }
      // Ease to pedestrian eye level for headroom under the steel lintel.
      const range = Math.hypot(p.x - stepsX, p.z - stepsZ)
      if (teamIndex >= 0) eye.y = teamViews[teamIndex][3]
      eye.y += lift - 0.69 * clamp((10 - range) / 4, 0, 1)
      camera.position.set(eye.x, eye.y, eye.z)
      controls.target.set(eye.x + dx, eye.y - Math.tan(pitch), eye.z + dz)
      camera.lookAt(controls.target)
      return
    }
    controls.target.set(p.x, 1.62 + lift, p.z)
    let length = dist
    for (let t = 0.35; t < dist; t += 0.26)
      if (blocked(p.x - dx * t, p.z - dz * t)) {
        length = t
        break
      }
    worker.visible = length > 2.05
    camera.position.set(p.x - dx * length, 1.62 + lift + pitch * length, p.z - dz * length)
    camera.lookAt(controls.target)
  }
  function blocked(x, z) {
    if (cabinBlocked(x, z) || sliding.blocked(x, z)) return true
    if (x > 522 && x < 549 && z > 183 && z < 209 && gateBlocked(x, z)) return true
    if (x > 558 && x < 635 && z > 251 && z < 319) {
      if (inService(x, z)) return true
      const q = toRoom(x, z),
        u = adminX + q.x,
        v = officeShops[1].f - q.t
      if (adminObstacles.some(([a, b, c, d]) => u > a && u < b && v > c && v < d)) return true
    }
    for (const { root, pallet, axis } of forklifts) {
      const across = axis === 'x' ? z - root.position.z : x - root.position.x
      const along = (axis === 'x' ? x : z) - root.position[axis]
      if (
        Math.abs(across) < 1.5 &&
        ((along > -2.32 && along < 4.27) || Math.abs(along + root.position[axis] - pallet.position[axis]) < 1.24)
      )
        return true
    }
    if (x > 174 && x < 348 && z > 397) {
      const p = gateTruck.truck.worldToLocal(new V(x, 0, z))
      if (Math.abs(p.x) < 2.52 && p.z > -2.78 && p.z < 6.52) return true
      const deck = gateTruck.trailer.worldToLocal(new V(x, 0, z))
      if (Math.abs(deck.x) < 2.48 && deck.z > -16.05 && deck.z < 0.9) return true
      for (const { k, pivot } of lanes)
        if (
          Math.abs(pivot.rotation.z) < 0.7 &&
          Math.abs(z - pivot.position.z) < 0.55 &&
          Math.abs(x - 194.5 - k * 9) < 4.38
        )
          return true
    }
    return obstacles.some((b) => x > b[0] && x < b[1] && z > b[2] && z < b[3])
  }
  function change(next) {
    clearTeam()
    const castingWalk = next === 'walk' && !$('aerialControls').hidden && detailKey.startsWith('pc-')
    const officeWalk = next === 'walk' && !$('aerialControls').hidden && detailKey.startsWith('ops-')
    const grcWalk = next === 'walk' && !$('aerialControls').hidden && detailKey.startsWith('grc-')
    pickup.visible = false
    sliding.set(0, 0)
    $('aerialControls').hidden = true
    $('fenceTrace').hidden = true
    const loadingWalk =
      next === 'walk' && ['batching-yard', 'batching-road', 'batching-load', 'batching-stock'].includes(lens)
    const yardWalk = next === 'walk' && ['red-crane', 'yellow-crane', 'forklift-1', 'forklift-2'].includes(lens)
    streetView = next === 'walk' && (!!garden || yardWalk)
    if (loadingWalk) {
      worker.position.set(198, 0.23, 173)
      streetView = true
      yaw = Math.atan2(5, -17)
      pitch = -0.24
    } else if (castingWalk) {
      if (detailKey === 'pc-forklift') worker.position.set(221.5, 0.16, 309)
      else worker.position.set(detailKey === 'pc-yellow' ? 290 : 244, 0.16, 300)
      streetView = true
      yaw = detailKey === 'pc-forklift' ? 1.09 : 0
      pitch = -0.14
    } else if (officeWalk && detailKey === 'ops-steps') {
      worker.position.set(stepsX + 6.2, 0.15, stepsZ)
      yaw = -Math.PI / 2
      pitch = 0.135
      streetView = true
    } else if (officeWalk) {
      worker.position.set(418, 0.19, 218.96)
      yaw = 0
      pitch = -0.147
      streetView = true
    } else if (grcWalk) {
      worker.position.set(450, 0.19, 220.8)
      yaw = Math.PI
      pitch = -0.12
      streetView = true
    } else if (yardWalk) {
      const fork = focusedLift()
      const [x, z] =
        lens === 'red-crane'
          ? [153, 350]
          : lens === 'yellow-crane'
            ? [119, 445]
            : lens === 'forklift-2'
              ? [221.5, 309]
              : [fork.root.position.x + 3.4, fork.root.position.z + 4.9]
      worker.position.set(x, 0.21, z)
      yaw =
        lens === 'forklift-2'
          ? 1.09
          : Math.atan2(views3[lens][2] - x, z - (fork ? fork.root.position.z + 1.2 : views3[lens][4]))
      pitch = lens.startsWith('forklift') ? 0.094 : -0.22
    } else if (streetView && garden === 'hq-parking') {
      worker.position.set(182, 0.28, 451.12)
      yaw = 0
      pitch = -0.054
    } else if (streetView && Object.hasOwn(lotViews, garden)) {
      const [, x, , z, dx] = lotViews[garden]
      worker.position.set(x + dx * 0.63, 0.28, 488.24)
      yaw = Math.atan2(-dx * 0.63, 488.24 - z)
      pitch = -0.046
    } else if (streetView) {
      const palm = garden === 'palms'
      worker.position.set(palm ? 220.4 : 248.7, 0.19, 474.05)
      yaw = palm ? -1.799 : -1.742
      pitch = palm ? -0.495 : -0.316
    }
    garden = ''
    $('plantViews').hidden = true
    controls.minDistance = 14
    if (mode === 'dispatch' && next !== 'dispatch' && tripEnded && !running) $('motion').click()
    $('trip').hidden = next !== 'dispatch'
    $('hud').classList.toggle('following', next === 'dispatch')
    lens = ''
    $('inspection').hidden = true
    $('tools').hidden = next === 'tour'
    clearKeys()
    anim = null
    mode = next
    controls.enabled = mode === 'fly'
    worker.visible = mode === 'walk'
    $('intro').hidden = mode !== 'intro'
    $('hud').hidden = mode === 'intro'
    $('guide').hidden = mode !== 'tour'
    $('zoom').hidden = mode !== 'fly'
    siteLanguage.set(
      $('tip'),
      mode === 'walk'
        ? 'Arrow keys to move   ·   Drag to look around   ·   Shift to run'
        : mode === 'fly'
          ? 'Drag to turn   ·   Scroll to zoom   ·   Right-click and drag to move'
          : '',
    )
    $('tip').hidden = mode === 'tour' || touch
    all('#dock button').forEach((b) => b.classList.toggle('selected', b.dataset.mode === mode))
    setPanel(false)
    camera.fov = mode === 'walk' ? 62 : 52
    camera.updateProjectionMatrix()
    if (mode !== 'walk') moveDoors(0, 0)
    if (mode === 'intro') startPose()
    if (mode === 'walk') {
      highlight(0)
      siteLanguage.set($('district'), 'Mina Abdullah')
      walkCamera()
      if (inside >= 0)
        siteLanguage.set(
          $('district'),
          shops[inside].name + (inside === 4 ? ' workshop' : inside === 3 ? ' plant' : ''),
        )
    } else updateShop()
    draw()
  }
  function focusedLift() {
    return lens === 'forklift-1' ? forklifts[0] : lens === 'forklift-2' ? forklifts[1] : null
  }
  function destination(i) {
    const [, x, y, z, a, b, c] = lens ? views3[lens].slice(1) : places[i],
      target = new V(x, y, z)
    let position = new V(a, b, c)
      .sub(target)
      .multiplyScalar(
        Math.max(
          1,
          (lens ? (lens === 'extruder' || lens === 'slabs' ? 0.76 : 1.04) : i === 9 ? 0.74 : i ? 0.64 : 1.33) /
            camera.aspect,
        ),
      )
      .add(target)
    const follow = focusedLift()
    if (follow) {
      const axis = follow.axis
      const shift = follow.root.position[axis] + 1.09 - target[axis]
      target[axis] += shift
      position[axis] += shift
    }
    return { target, position }
  }
  function highlight(i) {
    active = i
    siteLanguage.set($('district'), i ? places[i][0] : 'Mina Abdullah')
    all('#locations button').forEach((el, j) =>
      el.classList.toggle('selected', garden === 'hq-parking' ? el === hqLink : i === j),
    )
  }
  window.addEventListener('hashchange', () => {
    let key = location.hash.slice(1)
    openView(key)
    if (Object.hasOwn(views3, key)) go(views3[key][0], key)
  })
  function go(i, preset = '', instant = false) {
    if (i === 9 && !preset) return visit(gateIndex, -1)
    if (i === 8 && !preset) return visit(opsIndex, 0)
    if ((i === 5 || i === 6) && !preset) return visit(i, 0)
    if (i === 7 && !preset) return visit(4, 0)
    if (i === 10 && !preset) return visit(3, 2)
    if (i === 1 && !preset) return visit(2, 1)
    if (i === 2 || i === 4) return visit(i === 4 ? 1 : 0)
    change('fly')
    highlight(i)
    lens = preset || (i === 1 ? 'batching-overview' : i === 3 ? 'yard' : '')
    if (lens) {
      const yard = views3[lens][0] === 3
      if (yard) controls.minDistance = 3.5
      $('yardTrip').hidden = lens !== 'yard'
      $('compare').hidden = !views3[lens][8]
      $('inspection').hidden = false
      $('inspection')
        .querySelectorAll<HTMLElement>('[data-shop]')
        .forEach((b) => {
          b.hidden =
            yard ||
            (lens.startsWith('batching-')
              ? b.dataset.shop !== '3'
              : (lens === 'maintenance-exterior') !== (b.dataset.shop === '4'))
        })
      $('tip').hidden = true
      siteLanguage.set($('district'), views3[lens][1])
      all('#inspection button').forEach((b) => {
        if (b.dataset.lens) b.hidden = yard && views3[b.dataset.lens][0] !== 3
        b.classList.toggle('selected', b.dataset.lens === lens)
      })
      requestAnimationFrame(() =>
        $('inspection').querySelector('.selected')?.scrollIntoView({ block: 'nearest', inline: 'center' }),
      )
      const entry = views3[lens]
      if (entry[8]) {
        $('actual').src = assetURL('ref' + entry[8] + '.jpg')
        siteLanguage.set($('originalName'), entry[9])
      }
    }
    if (instant) {
      let dest = destination(i)
      camera.position.copy(dest.position)
      controls.target.copy(dest.target)
      controls.update()
      stamp(active)
      return
    }
    anim = {
      from: camera.position.clone(),
      at: controls.target.clone(),
      ...destination(i),
      start: performance.now(),
    }
  }
  function flyTo(a, p) {
    let q = p * p * (3 - 2 * p)
    camera.position.lerpVectors(a.from, a.position, q)
    controls.target.lerpVectors(a.at, a.target, q)
    camera.position.y += Math.sin(q * Math.PI) * a.from.distanceTo(a.position) * 0.21
    camera.lookAt(controls.target)
    draw()
  }
  for (let key in views3) {
    let b = document.createElement('button')
    b.textContent = views3[key][1]
    b.dataset.lens = key
    b.onclick = () => {
      go(views3[key][0], key)
      b.scrollIntoView({ block: 'nearest', inline: 'center' })
    }
    $('inspection').append(b)
  }
  $('compare').onclick = () => {
    $('reelLink').hidden = true
    siteLanguage.set($('refNote'), 'This factory photo is for comparison. The workshop layout is an example.')
    siteLanguage.set($('photoCredit'), 'RECAFCO · 2025 company profile · Company photo')
    $('refNote').hidden = lens !== 'maintenance-exterior'
    $('source').showModal()
  }
  $('motion').onclick = () => {
    running = !running
    siteLanguage.action(
      $('motion'),
      icon(running ? 'pause' : 'play'),
      running ? 'Pause machines' : 'Start machines',
    )
    siteLanguage.set($('motion'), running ? 'Pause machines' : 'Start machines', 'title')
    operationFrame = performance.now()
  }
  const route = [0, 9, 6, 1, 10, 7, 2, 3, 8, 4, 5]
  let tourMove
  function stopAt(i) {
    tourIndex = (i + route.length) % route.length
    elapsed = 0
    let loc = route[tourIndex]
    highlight(loc)
    siteLanguage.set($('count'), 'Stop ' + (tourIndex + 1) + ' of ' + route.length)
    siteLanguage.set($('stopName'), places[loc][0])
    tourMove = { from: camera.position.clone(), at: controls.target.clone(), ...destination(loc) }
  }
  function setPause(value) {
    paused = value
    $('pause').innerHTML = icon(value ? 'play' : 'pause')
    siteLanguage.set($('pause'), value ? 'Resume tour' : 'Pause tour', 'title')
  }
  $('previous').onclick = () => {
    stopAt(tourIndex - 1)
    setPause(false)
  }
  $('next').onclick = () => {
    stopAt(tourIndex + 1)
    setPause(false)
  }
  $('pause').onclick = () => setPause(!paused)
  function tour(dt: number) {
    elapsed += dt
    if (elapsed < 3.2) flyTo(tourMove, elapsed / 3.2)
    else {
      stamp(active)
      let t = (elapsed - 3.2) / 5
      controls.target.copy(tourMove.target)
      camera.position
        .copy(tourMove.position)
        .sub(controls.target)
        .applyAxisAngle(new V(0, 1, 0), 0.21 * t)
        .multiplyScalar(1 - 0.14 * t)
        .add(controls.target)
      camera.lookAt(controls.target)
      draw()
      if (t >= 1) stopAt(tourIndex + 1)
    }
  }
  all('[data-mode]').forEach(
    (b) =>
      (b.onclick = () => {
        const next = b.dataset.mode
        if (
          next === 'walk' &&
          lens.startsWith('batching-') &&
          !['batching-yard', 'batching-road', 'batching-load', 'batching-stock'].includes(lens)
        )
          return visit(3, -1)
        if (streetView && next === 'walk' && inside < 0) {
          streetView = false
          pitch = -0.094
          walkCamera()
          draw()
          return
        }
        if (next === 'fly') go(0)
        else {
          change(next)
          if (next === 'tour') {
            stopAt(0)
            setPause(false)
          }
        }
      }),
  )
  $('home').onclick = () => {
    change('intro')
    worker.position.set(194.5, 0.21, 529.65)
    yaw = 0
    pitch = -0.094
  }
  all('.map').forEach(
    (b) =>
      (b.onclick = () => {
        clearKeys()
        openPlan()
      }),
  )
  all('.help').forEach(
    (b) =>
      (b.onclick = () => {
        clearKeys()
        $('manual').showModal()
      }),
  )
  all('.close').forEach((b) => (b.onclick = () => b.closest('dialog').close()))
  document.addEventListener('fullscreenchange', () => {
    all('.expand').forEach((b) =>
      siteLanguage.set(b, document.fullscreenElement ? 'Exit full screen' : 'Full screen', 'title'),
    )
  })
  all('.expand').forEach(
    (b) =>
      (b.onclick = () =>
        document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()),
  )
  $('photo').onclick = () => {
    render()
    let a = document.createElement('a')
    a.href = canvas.toDataURL('image/jpeg', 0.95)
    a.download = 'RECAFCO-' + mode + '.jpg'
    a.click()
  }
  controls.addEventListener('change', draw)
  controls.addEventListener('start', () => (anim = null))
  function zoom(n) {
    anim = null
    camera.position.sub(controls.target).multiplyScalar(n).add(controls.target)
    controls.update()
  }
  $('plus').onclick = () => zoom(0.78)
  $('minus').onclick = () => zoom(1.28)
  canvas.addEventListener('pointerdown', (e) => {
    if (!$('panel').hidden) {
      ;(document.activeElement as HTMLElement)?.blur()
      if (innerWidth < 800) setPanel(false)
    }
    if (mode === 'walk') {
      canvas.setPointerCapture(e.pointerId)
      drag = [e.clientX, e.clientY, e.pointerId]
    }
  })
  canvas.onpointermove = (e) => {
    if (!drag || e.pointerId !== drag[2]) return
    yaw -= (e.clientX - drag[0]) * 0.006
    pitch = clamp(
      pitch + (e.clientY - drag[1]) * 0.005,
      inside >= 0 || streetView ? -1.28 : -0.22,
      inside >= 0 || streetView ? 1.27 : 0.85,
    )
    drag = [e.clientX, e.clientY, e.pointerId]
    walkCamera()
    draw()
  }
  canvas.onlostpointercapture = () => (drag = null)
  const stick = $('stick')
  function stickMove(e) {
    if (!stick.hasPointerCapture(e.pointerId)) return
    let b = stick.getBoundingClientRect(),
      x = e.clientX - b.left - b.width * 0.5,
      y = e.clientY - b.top - b.height * 0.5,
      f = Math.max(30, Math.hypot(x, y))
    joy = [x / f, -y / f]
    ;(stick.firstElementChild as HTMLElement).style.transform =
      'translate(' + 30 * joy[0] + 'px,' + -30 * joy[1] + 'px)'
  }
  stick.onpointerdown = (e) => {
    stick.setPointerCapture(e.pointerId)
    stickMove(e)
  }
  stick.onpointermove = stickMove
  stick.onlostpointercapture = () => {
    joy = [0, 0]
    ;(stick.firstElementChild as HTMLElement).style.transform = 'none'
  }
  window.onblur = clearKeys
  window.onkeydown = (e) => {
    if (document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return
    if (e.code === 'Escape' && mode !== 'intro') {
      setPanel($('panel').hidden)
      return
    }
    if (e.target.tagName === 'INPUT') return
    if (inside >= 0 && /^Digit[0-4]$/.test(e.code)) {
      visit(inside, +e.code.at(-1) - 1)
      return
    }
    if (e.code === 'KeyP' && mode !== 'intro') {
      $('pass').click()
      return
    }
    if (e.code === 'KeyM') {
      openPlan()
      clearKeys()
      return
    }
    if (mode === 'dispatch' && e.code === 'Space' && e.target.tagName !== 'BUTTON') {
      e.preventDefault()
      $('tripPause').click()
      return
    }
    if (mode === 'tour' && e.code === 'Space') {
      e.preventDefault()
      setPause(!paused)
      return
    }
    if (mode === 'intro') return
    if (e.code.startsWith('Arrow')) e.preventDefault()
    keys.add(e.code)
  }
  window.onkeyup = (e) => keys.delete(e.code)
  function move(dt: number) {
    let x =
      joy[0] +
      Number(keys.has('KeyD') || keys.has('ArrowRight')) -
      Number(keys.has('KeyA') || keys.has('ArrowLeft'))
    let z =
      joy[1] + Number(keys.has('KeyW') || keys.has('ArrowUp')) - Number(keys.has('KeyS') || keys.has('ArrowDown'))
    if (!x && !z) {
      if (mode === 'walk' && stride !== 0) {
        stride = 0
        visitor.pose(true)
        draw()
      }
      return
    }
    clearTeam()
    if (inspect) {
      setInspection(false)
      let pose = inspectionPose(station, false)
      yaw = pose.yaw
      pitch = pose.pitch
    }
    let speed =
      (dt *
        (mode === 'walk' ? (inside >= 5 ? 4.3 : 6) : 85) *
        (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 2.4 : 1)) /
      Math.max(1, Math.hypot(x, z))
    if (mode === 'walk') {
      let p = worker.position,
        dx = (x * Math.cos(yaw) + z * Math.sin(yaw)) * speed,
        dz = (x * Math.sin(yaw) - z * Math.cos(yaw)) * speed
      let steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.34))
      dx /= steps
      dz /= steps
      for (let j = 0; j < steps; j++) {
        if (!blocked(p.x + dx, p.z)) p.x = clamp(p.x + dx, 64, 704)
        if (!blocked(p.x, p.z + dz)) p.z = clamp(p.z + dz, 39, 534)
      }
      worker.rotation.y = Math.atan2(-dx, -dz)
      stride += speed * 2.5
      visitor.pose(true, Math.sin(stride))
      walkCamera()
    } else {
      anim = null
      let forward = camera.getWorldDirection(new V())
      forward.y = 0
      forward.normalize()
      let v = new V(-forward.z, 0, forward.x).multiplyScalar(x).addScaledVector(forward, z).multiplyScalar(speed)
      camera.position.add(v)
      controls.target.add(v)
      controls.update()
    }
    draw()
  }
  // Follow the same clock and transforms as the walkable scene. No duplicated animation.
  let tripSpeed = 2,
    tripAerial = false,
    tripEnded = false
  function tripSeek(time) {
    if (tripEnded && time < 122) {
      tripEnded = false
      if (!running) $('motion').click()
    }
    gateClock = time
    gatePrevious = simulation
    operationFrame = performance.now()
    operate(simulation)
    tripCamera()
    draw()
  }
  function followTruck(time = 0, id = tripId) {
    if (gatePaused) {
      visit(gateIndex, 1)
      gateSheet(gateReview.lane === 1)
      return
    }
    change('dispatch')
    tripId = id
    tripEnded = false
    tripAerial = false
    if (!running && !new URLSearchParams(location.search).has('still')) $('motion').click()
    siteLanguage.set($('district'), tripName(id))
    tripSeek(time)
  }
  function tripCamera() {
    const { p } = gateTruck,
      u = p[5],
      x = p[0],
      z = p[1],
      bay = tripId % 2 ? 68 : 0
    const mobile = camera.aspect < 0.86
    const mx = x - 4.85 * Math.sin(p[18]),
      mz = z - 4.85 * Math.cos(p[18])
    let pos: T.Vector3Tuple,
      target: T.Vector3Tuple,
      fov = 54
    if (tripAerial) {
      pos = [mx + 3, 52, mz + 6]
      target = [mx, 0, mz + 6]
    } else if (u < 9.3) {
      pos = [180, 32, 555]
      target = mobile ? [198, 0, 518] : [193, 0, 519]
      fov = mobile ? 41 : 44
    } else if (u < 12.5) {
      pos = [194.36, 6.74, 479]
      target = [203.5, 1, 502]
      fov = 48
    } else if (u < 27 && z >= 444) {
      // From the outside of the bend the cab and inside wheel track stay in view.
      pos = [mx - 10, mobile ? 32 : 19, mz - 7]
      target = mobile ? [mx - 1.3, -1.85, mz - 0.91] : [mx, -0.63, mz]
      fov = mobile ? 52 : 57
    } else if (u < 65) {
      const lift = p[12]
      pos = mobile ? [249 + bay, 12.6, 454] : [232.75 + bay, 11.36, 448.75]
      target = mobile ? [251 + bay, 1.4, 431] : [250 + bay, Math.max(0.62, lift * 0.255), 431.7]
      fov = 53
    } else if (u < 82 && z < 441) {
      pos = [mx - 11, mobile ? 31 : 18, mz - 17]
      target = [mx, -2, mz]
      fov = 53
    } else if (u < 101) {
      pos = [mx + 6, mobile ? 34 : 27, mz - 8]
      target = [mx, -0.8, mz]
      fov = 52
    } else if (u < 114) {
      pos = [189.53, 3.61, 518.54]
      target = [185.5, 1.12, 505.5]
      fov = 59
    } else {
      pos = [mx - 18, 15, mz + 16]
      target = [mx, -1.6, mz]
      fov = 54
    }
    camera.position.set(...pos)
    controls.target.set(...target)
    camera.fov = mobile ? Math.min(95, fov + 27) : fov
    camera.updateProjectionMatrix()
    camera.lookAt(controls.target)
    const bayNumber = bay ? '02' : '01',
      n = p[14] + 1
    const phase =
      u < 2
        ? 'Checking the driver’s pass'
        : u < 4
          ? 'Checking the pickup booking'
          : u < 6
            ? 'Entry barrier opening'
            : u < 13
              ? 'Entering the factory'
              : u < 27
                ? Math.abs(p[4]) > 0.1
                  ? 'Turning toward bay ' + bayNumber
                  : 'Driving to bay ' + bayNumber
                : u < 30
                  ? 'Parking under the crane'
                  : u < 60
                    ? [
                        'Lowering the lifting frame',
                        'Gripping slab ' + n,
                        'Lifting slab ' + n,
                        'Moving slab ' + n + ' over the truck',
                        'Lowering slab ' + n,
                        'Releasing slab ' + n,
                        'Raising the lifting frame',
                        'Returning for slab 2',
                      ][[2, 3, 5, 8, 10, 11, 13, 17].findIndex((v) => (u - 30) % 17 < v)]
                    : u < 65
                      ? 'Securing the load'
                      : u < 101
                        ? 'Returning to the main gate'
                        : u < 105
                          ? 'Stopping at security'
                          : u < 107
                            ? 'Checking the driver’s pass'
                            : u < 109
                              ? 'Checking the load and exit slip'
                              : u < 111
                                ? 'Exit barrier opening'
                                : u < 118
                                  ? 'Leaving through security'
                                  : 'Truck has left the factory'
    if (u >= 122 && !tripEnded) {
      tripEnded = true
      if (running) $('motion').click()
    }
    siteLanguage.set($('tripID'), tripName(tripId) + '  /  Bay ' + bayNumber)
    siteLanguage.set($('tripPhase'), phase)
    $('tripTime').value = u
    siteLanguage.set($('tripTime'), phase, 'aria-valuetext')
    siteLanguage.set($('loadCount'), p[8] + ' of 2 slabs' + (p[9] >= 1 ? ' · Secured' : ''))
    siteLanguage.set($('tripPause'), tripEnded ? 'Replay' : running ? 'Pause' : 'Play')
    siteLanguage.set($('tripView'), tripAerial ? 'Follow truck' : 'From above')
    siteLanguage.set($('tripSpeed'), tripSpeed + '×')
    siteLanguage.set($('tripSpeed'), 'Change speed. Now ' + tripSpeed + '×', 'aria-label')
    all('#tripStops button').forEach((b, i) =>
      b.classList.toggle('active', i === (u < 13 ? 0 : u < 30 ? 1 : u < 65 ? 2 : u < 105 ? 3 : 4)),
    )
  }
  $('tripPause').onclick = () => {
    if (tripEnded) {
      tripSeek(0)
      return
    }
    $('motion').click()
    tripCamera()
  }
  $('tripSpeed').onclick = () => {
    tripSpeed = tripSpeed === 4 ? 1 : tripSpeed * 2
    tripCamera()
  }
  $('tripView').onclick = () => {
    tripAerial = !tripAerial
    tripCamera()
    draw()
  }
  $('tripSwap').onclick = () => {
    tripId = (tripId + 1) % 4
    siteLanguage.set($('district'), tripName(tripId))
    tripSeek(0)
  }
  $('tripClose').onclick = () => visit(gateIndex, -1)
  $('tripTime').oninput = () => tripSeek(+$('tripTime').value)
  all('#tripStops button').forEach((b) => (b.onclick = () => tripSeek(+b.dataset.sec)))
  $('tripPhoto').onclick = () => {
    const slab = gateTruck.p[8] === 2,
      file = slab ? 'ref021.jpg' : 'ref107.jpg'
    $('actual').src = assetURL(file)
    siteLanguage.set($('originalName'), slab ? 'Hollowcore storage' : 'Three-axle trailer carrying a GRC panel')
    siteLanguage.set($('photoCredit'), 'RECAFCO · 2025 company profile')
    $('refNote').hidden = false
    siteLanguage.set(
      $('refNote'),
      slab
        ? 'The truck route and loading steps are examples.'
        : 'This RECAFCO photo shows how GRC panels travel by truck. The model uses estimated sizes.',
    )
    $('reelLink').hidden = false
    $('reelLink').href = 'https://www.instagram.com/recafco.kw/reel/DbX6U2vB-zo/'
    $('reelThumb').src = assetURL('ref301.jpg')
    siteLanguage.set($('reelLabel'), 'Watch the Hollowcore video ↗')
    $('source').showModal()
  }
  $('gateTrip').onclick = $('menuTrip').onclick = () => followTruck()
  $('yardTrip').onclick = () => followTruck(31)

  function resize() {
    r.setPixelRatio(
      Math.min(devicePixelRatio, 1.5, Math.sqrt((software ? 1150000 : 2800000) / (innerWidth * innerHeight))),
    )
    r.setSize(innerWidth, innerHeight)
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    if (mode === 'intro') startPose()
    if (mode === 'dispatch') tripCamera()
    if (mode === 'walk') walkCamera()
    if (garden) landscapeView(garden)
    if (mode === 'fly' && lens) {
      let pose = destination(active)
      anim = null
      camera.position.copy(pose.position)
      controls.target.copy(pose.target)
      controls.update()
    }
    if (mode === 'fly' && !$('aerialControls').hidden)
      return aerialView(
        $('flipSite').getAttribute('aria-pressed') === 'true',
        yardFocus,
        factoryFocus,
        tilted,
        eastFocus,
        frontFocus,
        plantFocus,
        boundaryFocus,
        detailKey,
      )
    if (mode === 'fly' && active === 0) {
      anim = null
      let a = destination(0)
      camera.position.copy(a.position)
      controls.target.copy(a.target)
      controls.update()
    }
    draw()
  }
  window.onresize = resize
  let lastShadow = 0,
    last = performance.now()
  function tick(now: number) {
    if (fence) {
      if (gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED) {
        requestAnimationFrame(tick)
        return
      }
      gl.deleteSync(fence)
      fence = null
    }
    let prev = last,
      dt = Math.min((now - last) / 1000, 0.35)
    last = now
    if (!document.querySelector('dialog[open]')) {
      if (mode === 'tour' && !paused) tour(Math.min(1, (now - prev) / 1000))
      if (mode === 'walk' && sliding.walk(worker.position.x, worker.position.z, dt, now * 0.001)) draw()
      if (mode === 'walk' || mode === 'fly') move(dt)
      if (anim) {
        let p = clamp((now - anim.start) / 1450, 0, 1)
        flyTo(anim, p)
        if (p >= 1) {
          anim = null
          stamp(active)
          controls.update()
        }
      }
    }
    if (running && (opsPanel.open || !document.querySelector('dialog[open]')) && now - operationFrame > 31) {
      let freeze = false
      if (mode === 'walk') {
        for (const { root, axis } of forklifts) {
          const side = axis === 'x' ? 'z' : 'x'
          const along = worker.position[axis] - root.position[axis]
          if (Math.abs(worker.position[side] - root.position[side]) < 1.68 && along > -3.6 && along < 5.53)
            freeze = true
        }
        const p = gateTruck.truck.worldToLocal(worker.position.clone())
        if (Math.abs(p.x) < 2.79 && p.z > 5.9 && p.z < 9.1) freeze = true
      }
      if (!freeze) {
        const delta = Math.min(0.5, (now - operationFrame) / 1000)
        simulation += delta
        if (mode === 'dispatch') gateClock += delta * (tripSpeed - 1)
      }
      operationFrame = now
      const follow = teamViews[teamIndex]?.[0] === 'crew-forklift' ? forklifts[1] : focusedLift()
      const axis = follow?.axis ?? 'z'
      const before = follow?.root.position[axis] ?? 0
      operate(simulation)
      if (follow) {
        const dz = follow.root.position[axis] - before
        if (teamIndex >= 0) worker.position[axis] += dz
        if (anim) {
          anim.position[axis] += dz
          anim.target[axis] += dz
        } else {
          camera.position[axis] += dz
          controls.target[axis] += dz
        }
      }
      if (mode === 'dispatch') tripCamera()
      draw()
      if (!software && (camera.position.y < 150 || now - lastShadow > 450)) {
        r.shadowMap.needsUpdate = true
        lastShadow = now
      }
    }
    if (rain.visible && !document.hidden) draw()
    if (dirty) render()
    requestAnimationFrame(tick)
  }
  siteLanguage.refresh()
  document.addEventListener('recafco-language', () => {
    // Repaint boards without re-entering a room or resetting the simulation clock.
    if (!$('panel').hidden) $('search').dispatchEvent(new Event('input'))
    for (const paint of signPainters) paint()
    gateLast = ''
    operate(simulation)
    if (opsMotion) updateBoards(simulation, opsMotion, true)
    if (lens) $('inspection').querySelector('.selected')?.scrollIntoView({ block: 'nearest', inline: 'center' })
    if (cache) cache.key = ''
    draw()
  })
  await checkpoint('Applying Kuwait time and lighting…')
  lightingReady = true
  lighting()
  change('intro')
  resize()
  if (Object.hasOwn(views3, location.hash.slice(1))) {
    let key = location.hash.slice(1)
    go(views3[key][0], key, true)
    requestAnimationFrame(() =>
      $('inspection').querySelector('.selected')?.scrollIntoView({ block: 'nearest', inline: 'center' }),
    )
  }
  openView(location.hash.slice(1))
  if (!running) {
    siteLanguage.action($('motion'), icon('play'), 'Start machines')
    siteLanguage.set($('motion'), 'Start machines', 'title')
  }
  render()
  revealTour()
  requestAnimationFrame(tick)
}
