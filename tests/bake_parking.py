from shutil import which
"""Rebake the local parking reflection probe with the Vite development server on port 5124."""
from pathlib import Path
import sys
hq='--hq' in sys.argv
from playwright.sync_api import sync_playwright
from base64 import b64decode
from hooks import URL, inject
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    tab=b.new_page(viewport={'width':480,'height':480})
    inject(tab,'''
    window.bakeProbe=position=>{
      const c=document.createElement('canvas'),g=c.getContext('2d')
      c.width=3*256;c.height=2*256
      r.setPixelRatio(1);r.setSize(256,256)
      camera.position.set(...position)
      sky.position.copy(camera.position)
      camera.aspect=1;camera.fov=90;camera.updateProjectionMatrix()
      const dirs=[[1,0,0],[0,1,0],[0,0,1],[-1,0,0],[0,-1,0],[0,0,-1]]
      dirs.forEach(([x,y,z],i)=>{
        camera.up.set(0,1-Math.abs(y),-y)
        camera.lookAt(camera.position.clone().add(new V(x,y,z)))
        r.render(scene,camera)
        g.drawImage(r.domElement,i%3*256,i<3?0:256)
      })
      return c.toDataURL('image/jpeg',.94)
    }
    ''')
    tab.goto(URL + '?still#'+('hq-parking' if hq else 'parking'))
    tab.wait_for_selector('#plantViews',timeout=70000)
    tab.wait_for_timeout(1000)
    data=tab.evaluate('bakeProbe',[191,1.81,445.42] if hq else [241,1.91,483.25])
    Path('assets','hq-atlas.jpg' if hq else 'parking-atlas.jpg').write_bytes(b64decode(data.split(',')[1]))
