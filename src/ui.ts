// Resolve controls by their HTML id while preserving the native element API.
interface Controls {
  progress: HTMLProgressElement
  play: HTMLButtonElement
  prevCar: HTMLButtonElement
  nextCar: HTMLButtonElement
  mini: HTMLButtonElement
  radar: HTMLCanvasElement
  pass: HTMLButtonElement
  menu: HTMLButtonElement
  search: HTMLInputElement
  menuTrip: HTMLButtonElement
  lotButton: HTMLButtonElement
  greenery: HTMLButtonElement
  local: HTMLButtonElement
  live: HTMLButtonElement
  time: HTMLInputElement
  retryWeather: HTMLButtonElement
  names: HTMLButtonElement
  photo: HTMLButtonElement
  home: HTMLButtonElement
  yardView: HTMLButtonElement
  motion: HTMLButtonElement
  yardTrip: HTMLButtonElement
  compare: HTMLButtonElement
  workLink: HTMLButtonElement
  refPhoto: HTMLButtonElement
  otherShop: HTMLButtonElement
  replayBatch: HTMLButtonElement
  benchView: HTMLButtonElement
  cutaway: HTMLButtonElement
  inspectPlant: HTMLButtonElement
  runCheck: HTMLButtonElement
  gateTrip: HTMLButtonElement
  openBoard: HTMLButtonElement
  prevStep: HTMLButtonElement
  nextStep: HTMLButtonElement
  previous: HTMLButtonElement
  pause: HTMLButtonElement
  next: HTMLButtonElement
  tripClose: HTMLButtonElement
  tripTime: HTMLInputElement
  tripPause: HTMLButtonElement
  tripSpeed: HTMLButtonElement
  tripView: HTMLButtonElement
  tripSwap: HTMLButtonElement
  tripPhoto: HTMLButtonElement
  minus: HTMLButtonElement
  plus: HTMLButtonElement
  gateDialog: HTMLDialogElement
  reviewHold: HTMLButtonElement
  releaseTruck: HTMLButtonElement
  orderPanel: HTMLDialogElement
  boardCanvas: HTMLCanvasElement
  qualityHold: HTMLButtonElement
  advanceOrder: HTMLButtonElement
  source: HTMLDialogElement
  actual: HTMLImageElement
  reelLink: HTMLAnchorElement
  reelThumb: HTMLImageElement
  passport: HTMLDialogElement
  plan: HTMLDialogElement
  mapExplore: HTMLButtonElement
  mapOriginal: HTMLButtonElement
  siteCanvas: HTMLCanvasElement
  mapPhoto: HTMLImageElement
  manual: HTMLDialogElement
  retry: HTMLButtonElement
}
export function $<K extends string>(id: K): K extends keyof Controls ? Controls[K] : HTMLElement
export function $(id: string): HTMLElement {
  const el = document.getElementById(id)
  if (!el) throw new Error('Missing control ' + id)
  return el
}
export const all = <E extends HTMLElement = HTMLElement>(selector: string) => document.querySelectorAll<E>(selector)
