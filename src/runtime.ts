import * as T from 'three'
import controller from '../assets/factory.wasm?url'
import equipment from '../generated/equipment.r3d?url'
import trees from '../generated/trees.r3d?url'

/** The freestanding C++ API in native/factory.cpp returns byte offsets in WASM memory. */
export interface FactoryMotion extends WebAssembly.Exports {
  memory: WebAssembly.Memory
  parkingCount(): number
  parkingPlan(): number
  update(seconds: number, plantOffset: number): number
  gate(seconds: number, truck: number): number
  wind(seconds: number, speed: number, heading: number): number
}

const pictures = import.meta.glob<string>('../assets/*.{jpg,svg}', {
  eager: true,
  query: '?url',
  import: 'default',
})
export function assetURL(name: string): string {
  const url = pictures['../assets/' + name]
  if (!url) throw new Error('Missing factory image ' + name)
  return url
}

async function request(url: string): Promise<Response> {
  const response = await fetch(url)
  if (!response.ok) throw new Error('Asset HTTP ' + response.status)
  return response
}

export async function loadController(): Promise<FactoryMotion> {
  const response = await request(controller)
  const imports = { env: { sin: Math.sin, cos: Math.cos, atan2: Math.atan2 } }
  const { instance } =
    response.headers.get('Content-Type') === 'application/wasm'
      ? await WebAssembly.instantiateStreaming(response, imports)
      : await WebAssembly.instantiate(await response.arrayBuffer(), imports)
  const api = instance.exports
  if (
    !(api.memory instanceof WebAssembly.Memory) ||
    ['parkingCount', 'parkingPlan', 'gate', 'wind', 'update'].some((key) => typeof api[key] !== 'function')
  )
    throw new Error('Incompatible factory controller')
  return api as FactoryMotion
}

const meshes = { equipment, trees }
export async function inflate(group: keyof typeof meshes): Promise<ArrayBuffer> {
  const response = await request(meshes[group])
  if (!response.body) throw new Error('Missing ' + group)
  return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}

export type GeometryLibrary = Record<string, T.BufferGeometry>
const decoder = new TextDecoder()
const linear8 = Uint8Array.from({ length: 256 }, (_, i) => Math.round(255 * Math.pow(i / 255, 2.2)))
export function loadMeshes(lib: GeometryLibrary, buffer: ArrayBuffer): void {
  for (let offset = 0; offset < buffer.byteLength; ) {
    let key = decoder.decode(new Uint8Array(buffer, offset, 32)).split('\0')[0]
    let n = new DataView(buffer).getUint32(offset + 32, true)
    offset += 36
    let xyz = new Float32Array(n * 3),
      normal = new Int8Array(n * 3),
      color = new Uint8Array(n * 3),
      uv = new Float32Array(n * 2)
    let v = new DataView(buffer, offset, n * 20)
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < 3; j++) {
        xyz[i * 3 + j] = v.getFloat32(i * 20 + 4 * j, true)
        normal[i * 3 + j] = v.getInt8(i * 20 + 12 + j)
        color[i * 3 + j] = linear8[v.getUint8(i * 20 + 16 + j)]
      }
      let a = xyz[i * 3],
        b = xyz[i * 3 + 1],
        c = xyz[i * 3 + 2]
      uv[i * 2] = (a + 0.68 * c) / 7
      uv[i * 2 + 1] = (b + 0.45 * c) / 7
    }
    let g = new T.BufferGeometry()
    g.setAttribute('position', new T.BufferAttribute(xyz, 3))
    g.setAttribute('normal', new T.BufferAttribute(normal, 3, true))
    g.setAttribute('color', new T.BufferAttribute(color, 3, true))
    g.setAttribute('uv', new T.BufferAttribute(uv, 2))
    lib[key] = g
    offset += 20 * n
  }
}
