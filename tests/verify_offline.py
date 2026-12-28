from shutil import which
from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 t=b.new_page(viewport={'width':1280,'height':820},offline=True)
 errors=[]
 t.on('pageerror',lambda e:(print(e.stack[:400]),errors.append(e)))
 t.on('console',lambda m:(print(m.text[:300]),errors.append(m.text)) if m.type=='error' else None)
 t.route('http://localhost:3000/test*',lambda r:r.fulfill(body=Path('offline/index.html').read_bytes(),content_type='text/html'))
 t.goto('http://localhost:3000/test?still&lang=ar#menu')
 t.wait_for_selector('#panel',timeout=65000)
 assert t.locator('html').get_attribute('dir')=='rtl'
 assert t.locator('#panel h3').inner_text()=='استكشف ريكافكو'
 assert t.locator('#live').get_attribute('aria-pressed')=='true'
 assert t.locator('#skyText').inner_text()=='بيانات الطقس غير متاحة'
 assert t.locator('#retryWeather').is_visible()
 assert t.locator('#weather .selected').count()==0
 t.locator('#search').fill('هولوكور')
 t.locator('#search').press('Enter')
 assert t.locator('#stepName').inner_text()=='تشكيل البلاطة'
 t.wait_for_timeout(400)
 t.locator('#hud .language').click()
 assert t.locator('#stepName').inner_text()=='Shaping the slab'
 assert t.locator('html').get_attribute('dir')=='ltr'
 t.locator('#menu').click()
 assert t.locator('#panel h3').inner_text()=='Explore RECAFCO'
 assert t.locator('#skyText').inner_text()=='Weather unavailable'
 assert t.locator('#observed').inner_text()==''
 print('Offline OK',errors)
 assert not errors
