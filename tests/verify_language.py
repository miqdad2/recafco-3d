"""Bilingual UI regression check. Run with the Vite development server on port 5124."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from shutil import which

from hooks import URL, inject
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    t=browser.new_page(viewport={'width':950,'height':615})
    errors=[]
    t.on('pageerror',lambda e:errors.append(e.stack[:400]))
    t.on('console',lambda m:errors.append(m.text[:300]) if m.type=='error' else None)
    # Test hooks run only in this ephemeral copy.
    checks="""
    window.verifyTranslations=()=>{
      const button=document.querySelector('#hud .language'), missing=new Set()
      const check=(v)=>{if(/[a-z]{2}/i.test(v)&&siteLanguage.translate(v)===v)missing.add(v)}
      const assert=(ok,label)=>{if(!ok)throw new Error(label)}
      assert(!siteLanguage.ar,'English default')
      for(const [shop,place,name] of [[2,1,'Hollowcore factory'],[0,2,'Precast factory'],[1,4,'GRC factory']]){
        assert(shops[shop].name===name && places[place][0]===name,'Factory name '+name)
        assert(pinsList[place-1][0].textContent.trim()===name,'Pin '+name)
        assert(document.querySelector('#begin [data-shop="'+shop+'"]').textContent.trim()===name,'Menu '+name)
      }
      button.click()
      assert(siteLanguage.ar&&document.documentElement.dir==='rtl','Arabic layout')
      assert(localStorage.getItem('recafco-v24-language')==='ar' && localStorage.getItem('recafco-language')===null,'Saved preference')
      for(const b of document.querySelectorAll('button,input,[title],img,dialog [aria-label]')){
        if(b.closest('.language'))continue
        for(const attr of ['title','aria-label','alt','placeholder'])check(b.getAttribute(attr)||'')
      }
      for(let i=0;i<shops.length;i++){
        for(let j=-1;j<4;j++){
          visit(i,j)
          assert(inside===i&&station===j,'Unexpected room '+i+' '+j+' '+inside+' '+station)
          for(const id of ['stepName','explain','stepLabel','officeNote','otherShop','originalName','district','yardView'])check($(id).textContent)
          if(j>=0){
            const [title,detail,file,caption]=shops[i].stations[j]
            for(const v of [title,detail,caption])check(v)
            assert($('explain').textContent===siteLanguage.translate(detail),'Description '+i+' '+j)
          }
        }
      }
      visit(2,1)
      const pose=camera.position.toArray(), step=station, count=visited.size
      button.click()
      assert($('stepName').textContent==='Shaping the slab','English restored')
      button.click()
      assert($('stepName').textContent==='تشكيل البلاطة','Arabic restored')
      assert(visited.size===count&&station===step&&pose.every((v,i)=>v===camera.position.toArray()[i]),'Progress or camera changed')
      for(const [query,name] of [['هولوكور','مصنع هولوكور'],['الاداره','الإدارة'],['gate','البوابة الرئيسية'],['cars','السيارات']]){
        $('search').value=query;$('search').dispatchEvent(new Event('input'))
        assert(searchable.some(b=>!b.hidden&&b.textContent===name),'Search '+query)
      }
      setPanel(false)
      for(const code of [0,1,2,3,45,51,61,71,80,95])check(describe({weather_code:code}))
      for(const v of [...opsDetails,...opsActions,...orderStates])check(v)
      return [shops.length*4,Array.from(missing)]
    }"""
    inject(t,checks)
    t.goto(URL + '?still')
    t.wait_for_function("typeof window.verifyTranslations==='function'",timeout=80000)
    result=t.evaluate("verifyTranslations()")
    print('Stops checked and untranslated strings',result,errors)
    assert result==[36,[]] and not errors
