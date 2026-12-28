import { siteLanguage } from './language'
import { startScene } from './scene'

try {
  await startScene()
} catch (error) {
  console.error(error)
  document.getElementById('startup')!.classList.add('failed')
  document.querySelector<HTMLElement>('#startup .track')!.hidden = true
  window.startupStatus = 'Could not open the factory. Check your connection and use a browser with WebGL 2 enabled.'
  document.getElementById('msg')!.textContent = siteLanguage.text(window.startupStatus)
  document.getElementById('retry')!.hidden = false
}
