from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
import sys,time
from shutil import which
class Serve(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=ThreadingHTTPServer(('127.0.0.1',0),partial(Serve,directory='dist'))
Thread(target=s.serve_forever,daemon=True).start()
url='http://127.0.0.1:%s/?still&lang=ar'%s.server_port
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 t=b.new_page(viewport={'width':960,'height':660},timezone_id='America/New_York')
 failures=[]; got=[]
 t.on('pageerror',lambda e:failures.append(e.stack[:300]))
 t.on('response',lambda r:got.append(r.url) if r.ok else failures.append([r.url,r.status]))
 t.on('console',lambda m:failures.append(m.text[:300]) if m.type=='error' else None)
 t.route('https://api.open-meteo.com/**',lambda r:r.fulfill(json={'current':{
     'time':int(time.time()),'temperature_2m':34,'wind_speed_10m':11,
     'wind_direction_10m':330,'weather_code':0,'cloud_cover':0,
     'visibility':10000,'precipitation':0}}))
 t.goto(url)
 t.wait_for_function("document.querySelector('#startup').hidden",timeout=60000)
 assert not any('trees-' in x or 'ref0' in x or 'map-' in x for x in got)
 t.wait_for_function("document.querySelector('#clock.synced') && document.querySelector('#skyText').textContent.includes('34°')")
 assert t.locator('#live').get_attribute('aria-pressed')=='true'
 assert t.locator('#weather .selected').count()==0
 assert t.evaluate("Math.abs(+document.querySelector('#time').value - (Math.floor(Date.now()/60000)+180)%1440)<=1")
 print('Startup OK',failures)
 def route(key):t.evaluate('k=>location.hash=k',key);t.wait_for_timeout(220)
 def click(sel):t.locator(sel).first.evaluate('b=>b.click()')
 def loaded(file):t.wait_for_function("file=>performance.getEntriesByType('resource').some(x=>x.name.includes(file))",arg=file,timeout=30000)
 route('palms');loaded('trees-')
 route('operations-1');loaded('ref009-');loaded('ref203-');t.wait_for_timeout(500)

 click('#hud .language')
 assert t.locator('html').get_attribute('dir')=='ltr'
 route('live')
 t.wait_for_function("document.getElementById('weatherSummary').textContent.includes('34°')")
 click('#live')
 assert t.locator('#conditions').is_hidden()
 route('map');click('#mapOriginal');loaded('map-')
 t.wait_for_function("document.querySelector('#mapPhoto').naturalWidth>0")
 print('Trees, operations photos, English and map',failures)
 assert not failures
 t.close()
 t=b.new_page(viewport={'width':390,'height':844})
 t.route('**/equipment-*.r3d',lambda r:r.abort())
 t.goto(url)
 t.wait_for_selector('#retry',timeout=35000)
 assert 'تعذر' in t.inner_text('#msg')
 t.unroute('**/equipment-*.r3d')
 t.click('#retry')
 t.wait_for_function("document.querySelector('#startup').hidden",timeout=60000)
 print('Retry worked')
