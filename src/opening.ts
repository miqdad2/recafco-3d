import { moveFlatbed } from './flatbed'
import { siteLanguage } from './language'

// Progress counts completed setup stages, not bytes or estimated seconds.
const stages = [
  'Starting the 3D engine…',
  'Building the factories…',
  'Loading equipment…',
  'Preparing machinery…',
  'Setting up the cranes…',
  'Preparing production lines…',
  'Building the offices…',
  'Preparing the main gate…',
  'Positioning workers and vehicles…',
  'Applying Kuwait time and lighting…',
  'Ready to explore',
] as const
const opening = document.getElementById('startup')!
const track = opening.querySelector<HTMLElement>('.track')!
const amount = opening.querySelector<HTMLElement>('.amount')!
const message = document.getElementById('msg')!

function display(stage: (typeof stages)[number]) {
  const progress = Math.round((100 * stages.indexOf(stage)) / (stages.length - 1))
  amount.textContent = progress + '%'
  moveFlatbed(progress / 100)
  track.setAttribute('aria-valuenow', String(progress))
  window.startupStatus = stage
  message.textContent = siteLanguage.text(stage)
}

export async function checkpoint(stage: (typeof stages)[number]) {
  display(stage)
  // Let the browser paint between synchronous batches of geometry.
  if (!document.hidden) await new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)))
}

export function revealTour() {
  display('Ready to explore')
  document.documentElement.classList.remove('starting')
  const hide = () => {
    opening.hidden = true
    message.textContent = ''
  }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden) return hide()
  opening.classList.add('leaving')
  const fallback = setTimeout(hide, 700)
  opening.ontransitionend = (event) => {
    if (event.target !== opening || event.propertyName !== 'opacity') return
    clearTimeout(fallback)
    opening.ontransitionend = null
    hide()
  }
}
