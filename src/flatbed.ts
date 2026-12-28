import driveUrl from '../assets/flatbed.wasm?url&inline'

interface Drive extends WebAssembly.Exports {
  travel(t: number, entry: number): number
  speed(t: number, entry: number): number
  roll(pixels: number, width: number): number
  suspension(t: number, width: number): number
}

// Inline the tiny C++ module so the loader never waits on the main controller.
function motor(): Drive | undefined {
  try {
    const bytes = Uint8Array.from(atob(driveUrl.split(',')[1]), (c) => c.charCodeAt(0))
    return new WebAssembly.Instance(new WebAssembly.Module(bytes)).exports as Drive
  } catch {
    // If Wasm is blocked, keep browser progress and the tour's retry UI usable.
    return undefined
  }
}
const drive = motor()
const track = document.querySelector<HTMLElement>('#startup .track')!
const vehicle = track.querySelector<HTMLElement>('.vehicle')!
const body = vehicle.querySelector<HTMLElement>('.rig')!
const rims = Array.from(vehicle.querySelectorAll<HTMLElement>('.wheel i'))
const fill = track.querySelector<HTMLElement>('.loadFill')!
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let target = 0
let segment: { anim: Animation; start: number; entry: number; duration: number } | undefined
let animations: Animation[] = []

function place(goal: number, instant = false) {
  const width = vehicle.getBoundingClientRect().width
  const distance = Math.max(0, track.getBoundingClientRect().width - width)
  if (!width) return
  let start = target,
    speed = 0
  // Several stages can finish within one frame. Retarget from the actual
  // animated position, preserving velocity rather than jumping a stage.
  if (segment && drive) {
    const t = Math.min(1, Number(segment.anim.currentTime ?? 0) / segment.duration)
    const delta = target - segment.start
    start = segment.start + delta * drive.travel(t, segment.entry)
    speed = (delta * drive.speed(t, segment.entry)) / segment.duration
  }
  for (const a of animations) a.cancel()
  animations = []
  segment = undefined
  target = goal
  const run = (p: number) => 'translateX(' + p * distance + 'px)'
  const bar = (p: number) => 'scaleX(' + p + ')'
  const spin = (p: number) => 'rotate(' + (drive?.roll(p * distance, width) ?? 0) + 'rad)'
  vehicle.style.transform = run(goal)
  fill.style.transform = bar(goal)
  for (const rim of rims) rim.style.transform = spin(goal)
  if (instant || !drive || !vehicle.animate || reduced.matches || document.hidden || goal <= start) return
  const duration = goal === 1 ? 260 : 460
  const entry = Math.min(2.7, (speed * duration) / (goal - start))
  const count = 24
  const frames = Array.from(
    { length: count + 1 },
    (_, i) => start + (goal - start) * drive.travel(i / count, entry),
  )
  const play = (el: HTMLElement, transforms: string[]) => {
    const anim = el.animate({ transform: transforms }, { duration, fill: 'backwards' })
    animations.push(anim)
    return anim
  }
  segment = { anim: play(vehicle, frames.map(run)), start, entry, duration }
  play(fill, frames.map(bar))
  play(
    body,
    frames.map((_, i) => 'translateY(' + drive.suspension(i / count, width) + 'px)'),
  )
  const rotations = frames.map(spin)
  for (const rim of rims) play(rim, rotations)
}
const resize = () => place(target, true)
window.addEventListener('resize', resize)
export function moveFlatbed(fraction: number) {
  place(fraction)
  if (fraction === 1) window.removeEventListener('resize', resize)
}
