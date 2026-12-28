"""Check aerial alignment, language controls, office paths and batching plant geometry."""
from shutil import which
from playwright.sync_api import sync_playwright
from hooks import URL, inject

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=which("chromium"),
        args=["--no-sandbox","--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width":864, "height":525})
    errors = []
    page.on("pageerror",lambda e:errors.append(e.stack[:500]))
    inject(page, """
      window.verifyMap=async()=>{
        const problems=[]
        const check=(ok,name)=>{if(!ok)problems.push(name)}
        openPlan()
        $('mapAerial').click()
        check(!$('plan').open&&!$('aerialControls').hidden,'aerial button')
        const orientation=()=>{
          camera.updateMatrixWorld()
          return markers.map(([x,z])=>new V(x,0,z).project(camera))
        }
        $('factoryFocus').click()
        check(factoryFocus&&!tilted,'factory focus')
        $('tiltFactory').click()
        check(tilted&&factoryFocus,'3D factory view')
        $('flipSite').click()
        resize()
        check(factoryFocus&&tilted&&camera.position.z<controls.target.z,'opposite factory view after resize')
        $('factoryFocus').click()
        $('flipSite').click()
        check(!factoryFocus&&!tilted,'whole site')
        $('eastFocus').click()
        check(eastFocus && !tilted && !$('tiltFactory').hidden,'east view')
        $('flipSite').click()
        $('tiltFactory').click()
        resize()
        check(eastFocus && tilted && camera.position.z<controls.target.z,'east view rotation and resize')
        $('eastFocus').click()
        $('flipSite').click()
        check(!eastFocus && !tilted,'east to whole site')
        $('frontFocus').click()
        check(frontFocus&&!tilted&&Math.abs(controls.target.x-199)<.001&&Math.abs(controls.target.z-439)<.001,'headquarters and gate view '+controls.target.toArray().join(','))
        $('tiltFactory').click()
        $('flipSite').click()
        resize()
        check(frontFocus&&tilted&&camera.position.z<controls.target.z,'entrance direction')
        $('frontFocus').click()
        $('flipSite').click()
        check(!frontFocus&&!tilted,'back to whole site')
        check(lot.length===52&&lot.filter(b=>b.hq).length===10&&parkRows.length===5,'front parking')
        check(vehicleViews.every(([name,id],kind)=>lot.some(b=>b.id===id&&b.kind===kind)),'vehicle cameras')
        $('plantFocus').click()
        check(plantFocus&&!tilted&&!$('tiltFactory').hidden,'plant button')
        $('flipSite').click()
        $('tiltFactory').click()
        resize()
        check(plantFocus&&tilted&&camera.position.z<controls.target.z,'plant view after resize')
        $('plantFocus').click()
        $('flipSite').click()
        for(let x=168;x<187;x+=.5)check(!blocked(x,84),'workshop west '+x)
        for(let z=85;z<114;z+=.5)check(!blocked(185.65,z),'workshop entry '+z)
        $('boundaryFocus').click()
        check(boundaryFocus&&!tilted,'fence view')
        check(fenceRuns.length===5 && fenceRuns[0].length===11 && fenceRuns[1].length===4 && fenceRuns[2].length===2 && fenceRuns[3].length===2,'open traces')
        for(const run of fenceRuns){
          for(let i=1;i<run.length;i++){
            const [x,z]=run[i-1],[u,v]=run[i]
            for(let n=0;n<=128;n++){
              if(!blocked(x+(u-x)*n/128,z+(v-z)*n/128)){
                problems.push(['missing fence',x,z,u,v,n]);break
              }
            }
          }
        }
        const lane=(u,v)=>[534.5+(-7*u+7.5*v)/Math.hypot(7,7.5),193.75+(-7.5*u-7*v)/Math.hypot(7,7.5)]
        check(sliding.fraction===0 && blocked(...lane(0,-.95)),'gate closed by default')
        check(blocked(...drivePoint(3.35,1.64))&&!blocked(...drivePoint(16.1,2.34)),'cabin beside receiving pillar')
        for(const side of [1,-1]){
          for(let i=0;i<45;i++)sliding.walk(...lane(-1,side*6),.1,i*.1)
          check(sliding.fraction===1,'walk-in sensor '+side)
          for(let v=-4;v<=4;v+=.25){
            sliding.walk(...lane(-1,v),.1,5)
            check(sliding.fraction===1,'sensor holds gate')
            for(let u=-3.8;u<.15;u+=.2)check(!blocked(...lane(u,v)),'shared entrance '+u+','+v)
          }
          for(let i=0;i<45;i++)sliding.walk(...lane(-1,side*16),.1,9+i*.1)
          check(sliding.fraction===0,'closes after crossing '+side)
        }
        sliding.set(1,0)
        for(let u=-4;u<4;u+=.25)check(!blocked(...lane(u,-.95)),'clear track '+u)
        // Sweep a 6.2 by 3.04 model-unit pickup from the public lane, past
        // the cabin and through the opening. Sample its corners as it turns.
        const {curbs}=await import('/src/drive.ts')
        check(curbs.length===2,'two curb lines')
        const edges=[]
        for(const row of curbs){
          const [x,z]=row[row.length-1]
          check(Math.abs(((x-529)*303-z*206)/Math.hypot(206,303)+8)<.01,'curb joins public road')
          for(let i=1;i<row.length;i++){
            const [a,b]=row[i-1],[u,v]=row[i]
            edges.push(new T.Line3(new V(a,0,b),new V(u,0,v)))
          }
        }
        const closeToCurb=(x,z)=>{
          const point=new V(x,0,z),foot=new V()
          return edges.some(line=>line.closestPointToPoint(point,true,foot).distanceTo(point)<.29)
        }
        const route=entryPath
        for(let step=0;step<=640;step++){
          const p=route.getPointAt(step/640),v=route.getTangentAt(step/640)
          for(const dx of [-1.52,-.76,0,.76,1.52]){
            for(const dz of [-3.1,-1.55,0,1.55,3.1]){
              const x=p.x+v.x*dz+v.z*dx,z=p.z+v.z*dz-v.x*dx
              if(blocked(x,z)||closeToCurb(x,z)){
                problems.push(['drive clearance',step,x,z]);step=641;break
              }
            }
          }
        }
        openView('driveway')
        check(pickup.visible&&pickup.children.length===4,'pickup preview')
        driveIn(driveStart+19)
        const waiting=pickup.position.clone()
        check(waiting.distanceTo(new V(540,.148,193))<6&&sliding.fraction===0,'security check')
        driveIn(driveStart+23)
        check(Math.abs(sliding.fraction-.5)<.001 && pickup.position.equals(waiting),'stationary while opening')
        check(!blocked(...lane(2,-.95)) && blocked(...lane(-2,-.95)),'collision follows panel')
        for(let tick=190;tick<=365;tick++){
          driveIn(driveStart+tick/10)
          if(tick<=255)check(pickup.position.equals(waiting),'pickup must wait '+tick)
          for(const dx of [-1.52,0,1.52])for(const dz of [-3.1,0,3.1]){
            const p=new V(dx,0,dz).applyQuaternion(pickup.quaternion).add(pickup.position)
            check(!blocked(p.x,p.z),'vehicle clearance during motion '+tick)
          }
          if(tick>=250&&tick<=313)check(sliding.fraction===1,'fully open '+tick)
        }
        check(sliding.fraction===0 && pickup.position.x<531 && blocked(...lane(0,-.95)),'closing after vehicle')
        $('gateReplay').click()
        check(pickup.position.x>599&&sliding.fraction===0,'replay')
        openView('operations-gate')
        check(pickup.visible&&sliding.fraction===0&&pickup.position.x<549,'gate close up')
        openView('fence')
        check(!pickup.visible,'no duplicate vehicle in regular views')
        const path=[[534,199.4],[529,197.4],[522,191.5],[457.2,191.5],[457.2,215.1],[418,215.1],[418,207.6]]
        for(let i=1;i<path.length;i++){
          const [x,z]=path[i-1],[u,v]=path[i]
          for(let j=0;j<=100;j++)check(!blocked(x+(u-x)*j/100,z+(v-z)*j/100),'Operations path '+i+' '+j)
        }
        check(!eastRoutes.some(([,points])=>points.some(([x,z])=>x<630 && z>306)), 'no road by south wall')
        for(let x=379;x<=634;x+=.5)check(blocked(x,314),'continuous lower fence '+x)
        for(let t=-20;t<=32.3;t+=.2){
          const p=toSite(0,t)
          check(!blocked(p.x,p.z),'administration aisle '+t)
          const q=toRoom(p.x,p.z)
          check(Math.abs(q.x)<1e-5&&Math.abs(q.t-t)<1e-5,'registration '+t)
        }
        visit(6,-1)
        keys.add('KeyW')
        for(let i=0;i<84;i++)move(.1)
        keys.clear()
        const arrival=toRoom(worker.position.x,worker.position.z)
        check(inside===6 && station===3 && Math.abs(arrival.x)<.1,'walk through all four rooms '+JSON.stringify(arrival))
        for(let t=0;t<43;t+=.25)for(let x=-11.5;x<=11.5;x+=.25){const p=toSite(x,t);check(!inService(p.x,p.z),"service wing overlaps room "+x+","+t)}
        for(let z=309;z<=314;z+=.05) check(blocked(620.25,z),"gap behind Administration "+z)
        const panels=doors.filter(d=>d.x===adminX)
        moveDoors(AX,AZ)
        check(panels.length===2 && panels.every(({wing})=>Math.abs(wing.position.x-adminX)>3),'opens at parking entrance')
        moveDoors(390,195)
        check(panels.every(({wing})=>Math.abs(wing.position.x-adminX)<1.1),'closes after leaving')

        check(blocked(379,250)&&blocked(566.5,232.25),'west and diagonal fences')
        check(!blocked(621,289),'outside office wall')
        for (const {x,z,angle,filled} of eastBays){
          if (!filled) continue
          for (let k=-3;k<=3;k+=.5){
            const a=x+k*Math.sin(angle), b=z+k*Math.cos(angle)
            check(!stock.some(q=>Math.abs(q.x-a)<q.w/2+1.45 && Math.abs(q.z-b)<q.d/2+1.45),'parking and stock '+x+','+z)
          }
        }
        // These spans must not have phantom walls at the gate or open loading apron.
        for(let i=2;i<eastLot.length-2;i++){
          const [x,z]=eastLot[i],[u,v]=eastLot[i+1]
          for(let n=1;n<12;n++){
            const a=x+(u-x)*n/12, b=z+(v-z)*n/12
            check(!blocked(a,b),'outer lot '+a+','+b)
          }
        }
        for(const x of [185.5,203.5]){
          check(!obstacles.some(([a,b,c,d])=>x>a&&x<b&&508>c&&508<d),'gate lane '+x)
        }
        $('tiltFactory').click()
        resize()
        check(boundaryFocus && tilted && camera.position.y<8,'fence close-up')
        $('boundaryFocus').click()
        check(!boundaryFocus && !tilted,'back from fence')
        const first=orientation()
        check(first[0].x<first[1].x && first[4].x<first[5].x && first[6].y>first[8].y,'map anchors')
        $('flipSite').click()
        const second=orientation()
        check(first.every((p,i)=>Math.abs(second[i].x+p.x)<.004 && Math.abs(second[i].y+p.y)<.035),'rotation')
        resize()
        check(orientation()[0].x>0,'orientation after resize')
        $('aerialNames').click()
        check(!show,'hide names')
        $('aerialNames').click()
        check(show,'show names')
        document.querySelector('#hud .language').click()
        for(const id of ['mapAerial','factoryFocus','eastFocus','frontFocus','boundaryFocus','tiltFactory','flipSite','archiveNote','mapNote','aerialNames']){
          check(/[\u0600-\u06ff]/.test($(id).textContent),'translation '+id)
        }
        document.querySelector('#hud .language').click()
        check(lot.filter(b=>b.hq).every(b=>Math.abs(b.x-182)<25&&b.z>438&&b.z<446),'visitor parking')
        for(const [x,start,end] of [[437,313.2,300],[182,451,425],[194.5,524,507],[418,218.9,207.6]]){
          for(let z=start;z>end;z-=.2)if(blocked(x,z)){
            problems.push(['walk',x,z,obstacles.filter(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d).slice(0,2)]);break
          }
        }
        for(const i of [0,1,2,3,5,6,7]){
          for(let j=-1;j<4;j++){
            visit(i,j)
            const {x,z}=worker.position
            check(!blocked(x,z),'walk stop '+i+'/'+j+' '+x+','+z)
            check(inside===i&&station===j,'station '+i+'/'+j)
          }
        }
        sliding.set(1,0)
        // Test the actual curves used for the roads, including the bend in front of Precast.
        for(const [index,[width,points]] of [...factoryRoutes,...eastRoutes,...frontRoutes,...plantRoutes].entries()){
          const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new V(x,0,z)))
          for(const p of curve.getSpacedPoints(Math.ceil(curve.getLength()*2))){
            if(blocked(p.x,p.z)){
              problems.push(['road',index,p.x,p.z,obstacles.filter(([a,b,c,d])=>p.x>a&&p.x<b&&p.z>c&&p.z<d).slice(0,2)])
              break
            }
          }
        }
        sliding.set(0,0)
        const silos=scene.children.filter(o=>o.geometry===lib.Silo)
        check(silos.length===3 && silos.every((o,i)=>o.position.z===143 && o.position.x===217+i*6),'silos')
        check(scene.children.filter(o=>o.geometry===lib.BatchHouse).length===1,'control room and gallery')
        check(!blocked(202,151)&&!blocked(201,182),'cleared former batching site')
        for(const [x,z] of [[217,180],[197,185],[195,195],[210,196],[183,186],[200,222]])check(blocked(x,z),'additional stock '+x+','+z)
        for(const [x,z] of [[204.65,181.4],[219.2,197.5],[198,173],[201,182]])check(!blocked(x,z),'loading yard access '+x+','+z)
        const loadingSite=scene.children.filter(o=>o.geometry===lib.ServiceCarrier)
        check(loadingSite.length===1 && loadingSite[0].position.x===197,'blue loading crane')
        check(blocked(197,190)&&blocked(218,189)&&!blocked(198,173),'vehicle clearances')
        for(const [t,x,y,z] of [[28,209,.23,181.5],[33,209,6.5,181.5],[.5,209.705,6.5,186.07],[9,210.41,1.7365,190.64]]){
          operate(t)
          const tip=serviceCrane.boom.localToWorld(new V(0,0,20.25))
          const q=serviceCrane.load.position
          check(q.distanceTo(new V(x,y,z))<.002 && Math.hypot(tip.x-q.x,tip.z-q.z)<.002 && tip.y>q.y+4.22,'hook path '+t)
        }
        for(const key of ['batching-yard','batching-load','batching-road','batching-stock']){
          go(10,key,true)
          check(lens===key && siteLanguage.translate(views3[key][1])!==views3[key][1],'loading view '+key)
        }
        document.querySelector('#dock [data-mode="walk"]').click()
        check(streetView && inside<0 && worker.position.x===198 && !blocked(worker.position.x, worker.position.z),'loading walk')
        check(batchingMotion.position.equals(plantShift),'batch animation')
        go(10,'batching-overview',true)
        document.querySelector('#inspection [data-shop="3"]').click()
        check(inside===3 && station===2,'mixer from batching preview')
        go(10,'batching-side',true)
        document.querySelector('#dock [data-mode="walk"]').click()
        check(inside===3 && station===-1,'batching walk from cabin')
        for(const stop of [-1,0,1,2,3]){
          visit(3,stop)
          check(inside===3 && station===stop,'batching step '+stop)
          $('inspectPlant').click()
          check(inspect && camera.position.x>180 && camera.position.z<170,'batching step closeup '+stop)
          $('inspectPlant').click()
        }
        check(blocked(447.2,204),'service terrace now occupies old corner')
        check(blocked(429,196.33) && !blocked(429,193.04),'blue car and adjacent lane')
        for (const p of [[441.72,211.92],[407.6,228.42],[406.85,212.03]])check(blocked(...p),'car '+p)
        openView('pc-view')
        for(const key of ['pc-view','pc-wide','pc-forklift','pc-cranes','pc-beds','pc-yellow']){
          check(detailKey===key && tilted && factoryFocus && !$('castingView').hidden,'casting camera '+key)
          resize()
          check(detailKey===key,'casting resize '+key)
          $('castingView').click()
        }
        const castingGroup=scene.getObjectByName('Precast • outdoor lines')
        const bridges=castingGroup.children.filter(o=>o.name.startsWith('Casting bridge'))
        const people=castingGroup.children.filter(o=>o.name.startsWith('Precast crew'))
        const bars=castingGroup.children.filter(o=>o.geometry===lib.PCScreed)
        check(bridges.length===5&&people.length===8&&bars.length===4,'precast equipment')
        operate(0)
        const start=bridges.map(o=>o.position.z),crew=people.map(o=>o.position.x),bar=bars[0].position.z
        for(const t of [4,9,14,19,23,27,33,38,43]){
          operate(t)
          check(bridges[1].position.z-bridges[0].position.z>10,'bridge clearance')
        }
        operate(18)
        check(crew[0]!==people[0].position.x&&bar!==bars[0].position.z&&start[0]!==bridges[0].position.z,'casting motion')
        change('walk')
        check(worker.position.x===244 && !blocked(244,300),'casting walk')
        for(let z=300;z>146;z-=.35)if(blocked(244,z)){problems.push(['casting aisle',z]);break}
        openView('precast-entry')
        for (const key of ['precast-entry','precast-rebar','precast-forms','precast-ties','precast-clamps','precast-crane','precast-out']){
          check(inside===0 && station===-1 && hallViews[hallIndex][0]===key,'west hall view '+key)
          check(!$('yardView').hidden && !blocked(worker.position.x,worker.position.z),'west hall clearance '+key)
          $('yardView').click()
        }
        const hall=scene.getObjectByName('Precast • west casting hall')
        const crewWest=hall.children.filter(o=>o.name.startsWith('Hall crew'))
        const spans=[...hall.children.filter(o=>o.name.startsWith('Hall bridge')),...bridges.slice(0,2)]
        check(crewWest.length===12 && spans.length===4,'west bay equipment')
        operate(0)
        const shoulder=crewWest[0].getObjectByProperty('geometry',lib.WestTorso2), initial=shoulder.rotation.x
        const atStart=spans.map(o=>o.position.z)
        for(const t of [6,14,20,30,42,55,70,95,120]){
          operate(t)
          check(spans.every((o,i)=>!i||o.position.z-spans[i-1].position.z>16),'green runway separation '+t)
        }
        check(shoulder.rotation.x!==initial,'crew motion')
        const tools=hall.children.filter(o=>o.name==='Wire tying pliers'||o.name==='Socket wrench')
        check(tools.length===10,'worker tools')
        const grips=crewWest.slice(0,10).map(o=>o.getObjectByName('Tool hand'))
        for(let n=0;n<28;n++){
          operate(n*.41)
          tools.forEach((tool,i)=>{
            const tip=tool.localToWorld(tool.name==='Wire tying pliers'?new V(0,.205,0):new V(0,.088,.298))
            check(tip.distanceTo(grips[i].getWorldPosition(new V()))<.002,'tool hand '+i)
          })
        }
        operate(14)
        check(spans.every((o,i)=>o.position.z!==atStart[i]),'four bridges moving')
        for(let i=0;i<4;i++){
          openView('precast-'+(i+1))
          check(inside===0&&station===i,'original precast step '+i)
        }
        openView('ops-steps')
        check(blocked(379,190.8)&&blocked(379,193.38),'door posts')
        change('walk')
        keys.add('KeyW')
        for(let j=0;j<10;j++)move(.1)
        check(worker.position.y>.79 && Math.abs(worker.position.x-379)<.4 && camera.position.y>2.4 && camera.position.y<2.7,'steps landing')
        for(let j=0;j<8;j++)move(.1)
        check(worker.position.x<375 && worker.position.y<.21,'cross side door')
        keys.clear()
        keys.add('KeyS')
        for(let j=0;j<18;j++)move(.1)
        keys.clear()
        check(worker.position.x>385 && worker.position.y<.21,'return down steps')
        openView('ops-view')
        for(const k of ['ops-view','ops-parking','ops-roof','ops-road','ops-steps']){
          check(detailKey===k && !$('opsView').hidden && tilted && eastFocus,'courtyard '+k)
          resize()
          check(detailKey===k,'courtyard after resize')
          $('opsView').click()
        }
        change('walk')
        check(inside===opsIndex && station===-1 && worker.position.x===418,'walk at office door')
        keys.add('KeyW')
        for(let j=0;j<27;j++)move(.1)
        keys.clear()
        check(inside===opsIndex && station>=0 && worker.position.z<209.4,'enter Operations '+worker.position.z)
        for(const key of ['grc-view','grc-bays','grc-yard','grc-wide']){
          openView(key)
          check(tilted && detailKey===key && eastFocus && !$('grcView').hidden,'GRC camera '+key)
          $('grcView').click()
          check(detailKey!==key,'GRC next view '+key)
        }
        for(const x of [415,450]){
          for(let z=221;z<241;z+=.25)check(!blocked(x,z),'GRC bay '+x+','+z)
        }
        change('walk')
        check(streetView && !blocked(worker.position.x,worker.position.z) && worker.position.x===450,'court walk')
        keys.add('KeyW')
        for(let j=0;j<31;j++)move(.1)
        keys.clear()
        check(inside===1 && worker.position.z>234,'walk through loading bay '+worker.position.z)
        check(scene.children.filter(o=>o.geometry===lib.GRCWaterTank).length===3,'three GRC tanks')
        check(scene.children.filter(o=>o.geometry===lib.GRCWheelLoader).length===1,'loader')
        openView('grc-view')
        openView('operations-entry')
        check(inside===opsIndex && station===-1,'Operations entrance from the GRC view')
        openView('ops-road')
        openView('operations-1')
        check(inside===opsIndex && station===0,'Operations shift plan from the road')
        check(staff.people.length===46,'site crew '+staff.people.length)
        const tasks=staff.people.filter(s=>s.userData.duty!=='walk')
        const contacts=tasks.map(s=>['Handle','Rest','Tool hand','Support hand'].map(k=>s.getObjectByName(k)))
        for(let n=0;n<32;n++){
          operate(n*.351)
          contacts.forEach(([a,b,l,r],i)=>{
            const delta=(s,h)=>s.getWorldPosition(new V()).distanceTo(h.getWorldPosition(new V()))
            check(delta(a,l)<.002 && delta(b,r)<.002,'crew contact '+tasks[i].name)
          })
        }
        openView('crew-grc')
        for(const [i,v] of teamViews.entries()){
          check(teamIndex===i && !$('teamNav').hidden,'crew view '+v[0])
          check(siteLanguage.translate(v[1])!==v[1],'crew translation '+v[0])
          const q=worker.position
          check(!blocked(q.x,q.z),'walk clearance '+v[0])
          $('teamNext').click()
        }
        $('teamExit').click()
        check(teamIndex<0&&$('teamNav').hidden,'exit crew views')
        return problems
      }
    """)
    page.goto(URL+'?still',timeout=100000)
    page.wait_for_function('!!window.verifyMap', timeout=120000)
    problems=page.evaluate('verifyMap()')
    print("Site checks",problems,errors)
    assert not problems and not errors
