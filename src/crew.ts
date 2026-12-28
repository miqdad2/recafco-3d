import * as T from 'three'
type Fit = (key: string, parent: T.Object3D, x?: number, y?: number, z?: number) => T.Mesh
type Block = (x: number, z: number, w: number, d: number) => void
type Job = {
  x: number
  z: number
  dir: number
  suit: number
  scale: number
  task: 'tie' | 'clamp' | 'walk'
  point?: number[]
}

// Print the same artwork directly onto the curved back and breast pocket.
function printedCotton(showPrint = true) {
  const canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = 240
  const c = canvas.getContext('2d')!
  c.fillStyle = '#ce302b'
  c.font = '900 147px Arial, sans-serif'
  c.textAlign = 'center'
  c.fillText('RECAFCO', 384, 136, 753)
  c.fillStyle = '#2b3236'
  c.fillRect(12, 156, 744, 27)
  c.fillStyle = '#ce302b'
  c.fillRect(12, 193, 744, 24)
  const print = new T.CanvasTexture(canvas)
  print.colorSpace = T.SRGBColorSpace
  print.anisotropy = 8
  const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.89 })
  material.customProgramCacheKey = () => (showPrint ? 'uniform' : 'sleeves')
  material.onBeforeCompile = (shader) => {
    shader.uniforms.badge = { value: print }
    shader.vertexShader =
      'varying vec3 panelPos;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n panelPos=position;')
    shader.fragmentShader =
      'uniform sampler2D badge; varying vec3 panelPos;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
      bool backPrint=panelPos.z<-.056;
      vec2 label=backPrint ? vec2(-panelPos.x/.333,(panelPos.y-.365)/.109)+.5 :
             vec2((panelPos.x-.093)/.116,(panelPos.y-.342)/.042)+.5;
      if (${showPrint} && (backPrint||panelPos.z>.12)&&min(label.x,label.y)>0. && max(label.x,label.y)<1.){
        vec4 ink=texture2D(badge,label);
        if(!backPrint || diffuseColor.b>diffuseColor.r+.04)diffuseColor.rgb=vec3(.83,.785,.714);
        diffuseColor.rgb=mix(diffuseColor.rgb,ink.rgb,ink.a);
      }
      float weave=sin(1400.*panelPos.y)*sin(970.*panelPos.x);
      vec3 pos=floor(panelPos*330.);
      float fleck=fract(sin(dot(pos,vec3(1.3,57.12,23.4)))*345.375);
      float fade=sin(53.*panelPos.x+31.*panelPos.z+sin(87.*panelPos.y))*sin(51.*panelPos.y);
      diffuseColor.rgb*=.936+.04*weave+.085*(fleck-.5)+.042*fade;
   `,
      )
  }
  return material
}
const down = new T.Vector3(0, -1, 0)
function workerGroup(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  g.position.set(x, y, z)
  parent.add(g)
  return g
}

// Tool locations correspond to stirrup corners and flange pins in casting.py.
// Rebar workers alternate between two adjacent crossings, .228 m apart.
const jobs: Job[] = [
  { x: 242.15, z: 226.53, dir: -1, suit: 2, scale: 1.29, task: 'tie', point: [241.18, 1.339, 227.18 - 4 * 0.228] },
  { x: 242.14, z: 214.49, dir: -1, suit: 1, scale: 1.335, task: 'tie', point: [241.18, 1.339, 214.58 - 0.456] },
  {
    x: 237.56,
    z: 213.62,
    dir: 1,
    suit: 0,
    scale: 1.267,
    task: 'tie',
    point: [238.454, 0.829, 212.2 - 4.855 + 27 * 0.234],
  },
  { x: 242.1, z: 209.73, dir: -1, suit: 2, scale: 1.258, task: 'tie', point: [241.18, 1.339, 209.82 - 0.456] },
  {
    x: 245.92,
    z: 209.54,
    dir: 1,
    suit: 2,
    scale: 1.32,
    task: 'clamp',
    point: [246.916, 1.584, 213.65 - 5 * 0.782],
  },
  {
    x: 245.99,
    z: 198.99,
    dir: 1,
    suit: 0,
    scale: 1.244,
    task: 'clamp',
    point: [246.916, 1.584, 202.32 - 4 * 0.782],
  },
  {
    x: 242.17,
    z: 198.79,
    dir: -1,
    suit: 1,
    scale: 1.302,
    task: 'tie',
    point: [241.18, 1.339, 198.8 - 2.38 + 9 * 0.228],
  },
  { x: 252.72, z: 188.82, dir: 1, suit: 1, scale: 1.3, task: 'clamp', point: [253.746, 1.584, 189] },
  {
    x: 242.16,
    z: 177.15,
    dir: -1,
    suit: 1,
    scale: 1.273,
    task: 'tie',
    point: [241.18, 1.339, 172.35 + 2.38 + 9 * 0.228],
  },
  { x: 245.92, z: 224.8, dir: 1, suit: 1, scale: 1.27, task: 'clamp', point: [246.916, 1.584, 225] },
  { x: 244.88, z: 215.7, dir: 0, suit: 1, scale: 1.29, task: 'walk' },
  { x: 252.09, z: 169.7, dir: 0, suit: 2, scale: 1.257, task: 'walk' },
]

// All operators use the same Blender meshes, printed fabric and arm solver.
// Targets are in the operator frame before root scaling.
export function crewFactory(fit: Fit) {
  const cotton = printedCotton()
  const cloth = printedCotton(false)
  const shadowCanvas = document.createElement('canvas')
  shadowCanvas.width = shadowCanvas.height = 64
  const ctx = shadowCanvas.getContext('2d')!
  const ramp = ctx.createRadialGradient(32, 32, 2, 32, 32, 32)
  ramp.addColorStop(0, 'rgba(15,11,8,.88)')
  ramp.addColorStop(1, 'rgba(15,11,8,0)')
  ctx.fillStyle = ramp
  ctx.fillRect(0, 0, 64, 64)
  const contact = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(shadowCanvas),
    transparent: true,
    depthWrite: false,
  })
  const plane = new T.PlaneGeometry(1.05, 0.68)
  function dress(key: string, parent: T.Object3D, x = 0, y = 0, z = 0) {
    const mesh = fit(key, parent, x, y, z)
    mesh.material = key.startsWith('WestTorso') ? cotton : cloth
    return mesh
  }
  return (bay: T.Object3D, suit: number, scale: number, i: number, seated = false) => {
    const root = workerGroup(bay)
    root.scale.setScalar(scale)
    const ground = new T.Mesh(plane, contact)
    root.add(ground)
    ground.rotation.x = -Math.PI / 2
    ground.position.y = 0.017
    const hips = workerGroup(root, 0, 0.95, 0)
    const body = dress('WestTorso' + suit, hips)
    const head = dress('WestHead' + suit, body, 0, 0.568, 0.006)
    const limbs = [-1, 1].map((s) => {
      const thigh = dress('WestThigh' + suit, hips, 0.094 * s, 0, 0)
      const shin = dress('WestShin' + suit, thigh, 0, -0.45, 0)
      const shoe = dress('WestShoe', root)
      const arm = dress('WestArm' + suit, body, 0.201 * s, 0.465, 0)
      const sleeve = dress('WestSleeve' + suit, arm, 0, -0.305, 0)
      const glove = dress('WestGlove', root)
      glove.name = s < 0 ? 'Tool hand' : 'Support hand'
      glove.scale.set(-s * 0.87, 0.9, 0.87)
      thigh.scale.x = s
      return { s, thigh, shin, shoe, arm, sleeve, glove }
    })
    const hand = new T.Vector3(),
      hold = new T.Vector3(),
      local = new T.Vector3()
    const v = new T.Vector3(),
      bend = new T.Vector3(),
      elbow = new T.Vector3(),
      q = new T.Quaternion()
    // Two-link solve in the chest frame. The elbow bends down and out while
    // the hand remains at the tool handle regardless of shoulder rotation.
    function reach(arm: T.Mesh, sleeve: T.Mesh, side: number, glove: T.Mesh) {
      v.copy(local).sub(arm.position)
      const length = Math.max(0.01, v.length())
      v.divideScalar(length)
      bend.set(side * 0.51, -1, -0.49)
      bend.addScaledVector(v, -bend.dot(v)).normalize()
      const half = Math.min(length * 0.5, 0.308)
      elbow
        .copy(v)
        .multiplyScalar(half)
        .addScaledVector(bend, Math.sqrt(0.31 ** 2 - half ** 2))
      const upper = elbow.length()
      arm.quaternion.setFromUnitVectors(down, elbow.normalize())
      arm.scale.y = upper / 0.305
      v.multiplyScalar(length).addScaledVector(elbow, -upper)
      glove.quaternion.setFromUnitVectors(down, local.copy(v).normalize().applyQuaternion(body.quaternion))
      glove.rotateY(side < 0 ? -0.25 : 0.22)
      q.copy(arm.quaternion).invert()
      v.applyQuaternion(q)
      v.y /= arm.scale.y
      sleeve.scale.y = v.length() / 0.302
      sleeve.quaternion.setFromUnitVectors(down, v.normalize())
    }

    ground.visible = !seated
    function pose(walk = false, swing = 0, low = false) {
      for (const { s, thigh, shin, shoe, arm, sleeve, glove } of limbs) {
        if (seated) {
          thigh.rotation.x = -1.47
          shin.rotation.x = 1.13
          shoe.position.set(0.137 * s, -0.537, 0.565)
          shoe.scale.y = 1.06
          shin.scale.y = 1.15
        } else {
          const stance = walk ? 0 : s * (0.128 + 0.045 * Math.sin(i * 1.5))
          thigh.rotation.set(walk ? s * 0.46 * swing : -0.254 + s * 0.157 - (low ? 0.138 : 0), 0, stance, 'ZXY')
          shin.rotation.x = walk ? 0.59 * Math.max(0, -s * swing) : low ? 0.756 : 0.48
          const footAngle = thigh.rotation.x + shin.rotation.x
          const lift = walk ? 0.093 * Math.max(0, -s * swing) : 0
          // Pin soles to the deck while the knees flex and the hips shift.
          const length =
            ((hips.position.y - 0.103 - lift) / Math.cos(stance) - 0.45 * Math.cos(thigh.rotation.x)) /
            Math.cos(footAngle)
          shin.scale.y = length / 0.407
          shoe.position
            .set(0, -length, 0)
            .applyQuaternion(shin.quaternion)
            .add(shin.position)
            .applyQuaternion(thigh.quaternion)
            .add(thigh.position)
            .add(hips.position)
          shoe.rotation.y = walk ? 0 : stance * 0.93
        }
        if (walk) {
          arm.rotation.x = -s * 0.399 * swing
          sleeve.rotation.x = -0.268
          glove.position
            .set(0, -0.29, 0)
            .applyQuaternion(sleeve.quaternion)
            .add(sleeve.position)
            .applyQuaternion(arm.quaternion)
            .add(arm.position)
            .applyQuaternion(body.quaternion)
            .add(hips.position)
          glove.rotation.x = arm.rotation.x - 0.21
        } else {
          glove.position.copy(s < 0 ? hand : hold)
          local.copy(glove.position).sub(hips.position).applyQuaternion(q.copy(body.quaternion).invert())
          reach(arm, sleeve, s, glove)
        }
      }
    }
    return { root, body, hips, head, hand, hold, pose }
  }
}

export function shopCrew(bay: T.Group, fit: Fit, block: Block, shade: Block) {
  const create = crewFactory(fit)
  const chrome = new T.MeshStandardMaterial({ color: 0xb5af9d, metalness: 0.18, roughness: 0.39 })
  const wire = new T.MeshStandardMaterial({ color: 0x97532e, roughness: 0.66 })
  const rubber = new T.MeshStandardMaterial({ color: 0x9d2316, roughness: 0.67 })
  const ticks = jobs.map(({ x, z, dir, suit, scale, task, point }, i) => {
    const walk = task === 'walk',
      tying = task === 'tie'
    const { root, hips, body, head, hand, hold, pose } = create(bay, suit, scale, i)
    root.position.set(x, 0.17, z)
    root.name = 'Hall crew ' + (i + 1)
    root.rotation.y = (dir * Math.PI) / 2
    const q = new T.Quaternion()
    const origin = new T.Vector3(...(point ?? [0, 0, 0]))
    const tool = workerGroup(bay)
    tool.name = walk ? 'Walking route' : tying ? 'Wire tying pliers' : 'Socket wrench'
    const handles: T.Group[] = [],
      ties: T.Mesh[] = []
    if (!walk) {
      shade(x, z, 1.08, 1.28)
      block(x, z, 0.54, 0.58)
      fit(tying ? 'TieNippers' : 'MouldRatchet', tool)
      if (tying) {
        for (const s of [-1, 1]) {
          const h = workerGroup(tool, 0, 0.072, 0)
          const rod = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.236, 9), chrome)
          h.add(rod)
          rod.position.y = 0.118
          const grip = new T.Mesh(new T.CylinderGeometry(0.021, 0.016, 0.145, 10), rubber)
          grip.position.y = 0.169
          h.add(grip)
          handles.push(h)
          const tie = new T.Mesh(new T.TorusGeometry(0.049, 0.007, 5, 18), wire)
          tie.position.copy(origin)
          tie.position.y -= 0.035
          if (s > 0) tie.position.z += i === 2 ? 0.234 : 0.228
          tie.rotation.y = Math.PI / 4
          bay.add(tie)
          const twistWire = new T.Mesh(
            new T.TubeGeometry(
              new T.CatmullRomCurve3(
                Array.from(
                  { length: 15 },
                  (_, k) => new T.Vector3(0.009 * Math.cos(k), 0.04 + 0.003 * k, 0.009 * Math.sin(k)),
                ),
              ),
              20,
              0.004,
              5,
              false,
            ),
            wire,
          )
          tie.add(twistWire)
          ties.push(tie)
        }
      } else {
        const bolt = new T.Mesh(new T.CylinderGeometry(0.059, 0.059, 0.116, 6), chrome)
        bolt.position.copy(origin)
        bolt.position.y -= 0.048
        bay.add(bolt)
        const plate = new T.Mesh(new T.BoxGeometry(0.34, 0.053, 0.22), chrome)
        plate.position.copy(origin)
        plate.position.y -= 0.08
        bay.add(plate)
        const bracket = new T.Mesh(new T.BoxGeometry(0.064, 0.362, 0.22), chrome)
        bracket.position.set(origin.x - 0.192, origin.y - 0.186, origin.z)
        bay.add(bracket)
      }
    }
    return (p: Float32Array, t: number) => {
      const j = walk ? 142 + (i % 8) * 4 : 180 + i * 4
      const move = p[j],
        touch = p[j + 1],
        close = p[j + 2],
        twist = p[j + 3]
      const swing = walk ? p[j + 2] : 0
      const lean = walk
        ? 0.068
        : (i === 2 ? 1.03 : tying ? 0.662 + 0.12 * Math.sin(i * 1.73) : 0.584 + 0.07 * Math.sin(i * 2)) +
          0.137 * touch +
          0.048 * Math.sin(t * 2.15 + i)
      if (walk) {
        root.position.z = z + move * (i === 10 ? 12.75 : 15.6)
        root.rotation.y = p[j + 1]
      }
      hips.position.y = walk ? 0.949 - 0.037 * swing * swing : 0.919 - 0.014 * touch - (i === 2 ? 0.052 : 0)
      body.rotation.set(
        lean,
        walk ? 0.085 * swing : (move - 0.5) * 0.16 - 0.077 * close,
        0.028 * Math.sin(t * 1.64 + i),
      )
      head.rotation.x = walk
        ? 0.03
        : 0.32 - 0.76 * lean + 0.083 * close + 0.05 * Math.sin(t * 2.3 + i) - (1 - touch) * 0.33
      head.rotation.y =
        (walk ? 0.16 : 0.18 + 0.25 * (1 - touch)) * Math.sin(t * 1.19 + i) + (walk ? 0 : (move - 0.6) * 0.24)
      if (!walk) {
        tool.position.copy(origin)
        tool.position.y += (1 - touch) * 0.124
        if (tying) {
          const pitch = i === 2 ? 0.234 : 0.228
          tool.position.z += pitch * move
          tool.rotation.set(0, twist * Math.PI * 1.82, 0.31 * dir, 'ZXY')
          handles[0].rotation.z = 0.275 - 0.142 * close
          handles[1].rotation.z = -handles[0].rotation.z
          // The two nipper handles close over a binding wire at a real mesh intersection.
          hand.set(0, 0.205, 0).applyQuaternion(tool.quaternion).add(tool.position)
          hold.copy(origin)
          hold.z -= dir * (i === 2 ? 0.468 : 0.456)
          hold.y += 0.038
          ties.forEach((loop, n) => {
            loop.children[0].rotation.y = n === (move > 0.5 ? 1 : 0) ? twist * Math.PI * 1.82 : 0
          })
        } else {
          tool.rotation.y = -0.63 - 0.88 * twist
          hand.set(0, 0.088, 0.298).applyQuaternion(tool.quaternion).add(tool.position)
          hold.copy(origin)
          hold.z -= 0.492
          hold.y -= 0.068
          hold.x += 0.031
        }
        hand.sub(root.position).applyQuaternion(q.copy(root.quaternion).invert()).divideScalar(scale)
        hold.sub(root.position).applyQuaternion(q).divideScalar(scale)
      }
      pose(walk, swing, i === 2)
    }
  })
  return (p: Float32Array, t: number) => {
    for (const tick of ticks) tick(p, t)
  }
}
