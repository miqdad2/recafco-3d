from playwright.sync_api import sync_playwright
from shutil import which
from hooks import URL, inject
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 t=b.new_page(viewport={'width':520,'height':324})
 t.on('pageerror',lambda e:print(e))
 checks="""
 window.verify=()=>{
  const overlaps=(x,z,w,d)=>stock.some(b=>Math.abs(x-b.x)<(w+b.w)/2 && Math.abs(z-b.z)<(d+b.d)/2)
  if(stock.length<230)throw Error('Missing storage rows')
  for (const x of railCenters)if(overlaps(x,382,3,145))throw Error('Blocked crane runway '+x)
  for(const [k,{body}] of gantries.entries())if(Math.abs(body.position.z-[357,360][k])>0.05)throw Error('Gantry start '+k)
  aerialView(true,true)
  if(!yardFocus||camera.position.z>controls.target.z)throw Error('Yard photo orientation')
  $('flipSite').click()
  if(!yardFocus||camera.position.z<controls.target.z)throw Error('Yard rotation')
  $('yardFocus').click()
  if(yardFocus||camera.position.y<600)throw Error('Full site framing')
  const countMesh=key=>{
   if(!lib[key])throw Error('Missing '+key)
   let count=0
   scene.traverse(o=>{if(o.geometry===lib[key])count++})
   return count
  }
  if(countMesh('Gantry')!==2 || countMesh('RoadCarrier')!==3 ||
     countMesh('ForkTruck0')!==1 || countMesh('ForkTruck1')!==1)throw Error('Yard fleet count')
  for(const key of ['red-crane','yellow-crane','forklift-1','forklift-2']){
    go(3,key,true)
    if(lens!==key || !camera.position.toArray().every(Number.isFinite))throw Error('Camera '+key)
    change('walk')
    if(!streetView||blocked(worker.position.x,worker.position.z))throw Error('Walk spawn '+key)
  }
  go(3,'yard',true)
  if(railCenters.join()!=='230,286,298,354'||gantries.some(({body},k)=>body.position.x!==258+68*k))throw Error('Gantry tracks')
  if(mobileLifts.some(({crane})=>crane.pivot.position.x>=175))throw Error('Mobile crane in loading yard')
  const ranges=forklifts.map(()=>[Infinity,-Infinity])
  for(let i=0;i<=360;i++){
    operate(i/10)
    for(const {crane:{boom,lift},slab} of mobileLifts){
      if(overlaps(slab.position.x,slab.position.z,3,7.5))throw Error('Mobile lift corridor '+i)
      if(slab.position.y>.961 && lift.position.distanceTo(slab.position.clone().add(new V(0,1.8,0)))>.001)throw Error('Mobile hook '+i)
      const tip=boom.localToWorld(new V(0,0,33))
      if(Math.hypot(tip.x-lift.position.x,tip.z-lift.position.z)>.001||tip.y<=lift.position.y)throw Error('Cable '+i)
    }
    forklifts.forEach(({root,carriage,pallet,axis},k)=>{
      if(k===1 && (root.position.z!==306 || root.position.x<224 || pallet.position.x>232 || pallet.position.z!==306 || root.rotation.y!==Math.PI/2))throw Error('Trailer approach '+i)
      if(overlaps(root.position.x,root.position.z,k?5:3,k?3:5)||overlaps(pallet.position.x,pallet.position.z,3,3))throw Error('Forklift clearance '+i)
      const height=pallet.position.y-root.position.y
      if(height>.001 && (Math.abs(height+.1815-carriage.position.y)>.001||
            Math.abs(pallet.position[axis]-root.position[axis]-2.94)>.001))throw Error('Pallet drift '+i)
      ranges[k][0]=Math.min(ranges[k][0],root.position[axis])
      ranges[k][1]=Math.max(ranges[k][1],root.position[axis])
    })
  }
  if(ranges.some(([a,b],k)=>b-a<(k?4.37:15)))throw Error('Forklift travel')
  gatePrevious=0
  const targets=obstacles.filter(([a,b,c,d])=>b>=175&&a<=345&&d>397&&c<535)
  let conflicts=new Map(),phaseChecks=0
  for(let j=0;j<2;j++)for(let n=0;n<=2440;n++){
    const p=new Float32Array(motion.memory.buffer,motion.gate(n/20,j),23)
    for(let [kind,yaw,offset,D,W] of [['cab',p[2],1.8,4.12,2.4],['bed',p[18],-8.9,6.6,2.04],['neck',p[18],-1.1,1.8,1.24]]){
     const a=Math.sin(yaw),b=Math.cos(yaw),x=p[0]+offset*a,z=p[1]+offset*b
     for(const rect of targets){
      let [l,r,f,h]=rect
      const w=(r-l)*.5-.45,d=(h-f)*.5-.45,dx=x-(l+r)/2,dz=z-(f+h)/2
      if(Math.abs(dx)>w+D*Math.abs(a)+W*Math.abs(b)||Math.abs(dz)>d+D*Math.abs(b)+W*Math.abs(a))continue
      if(Math.abs(dx*a+dz*b)>D+w*Math.abs(a)+d*Math.abs(b)||Math.abs(dx*b-dz*a)>W+w*Math.abs(b)+d*Math.abs(a))continue
      conflicts.set(kind+rect.map(m=>m.toFixed(1)).join(','),[j,n/20])
     }
    }
  }
  for(let j=0;j<4;j++){
   let bodies=0,cabs=0
   scene.traverse(o=>{if(o.geometry===lib.GateFlatbed)bodies++;if(o.geometry===lib.Tractor)cabs++})
   // One active dispatch truck, plus the red casting-yard cab with recoloured geometry.
   const parked=scene.getObjectByName('Precast parked flatbed')
   if(!parked || !parked.children.some(o=>o.geometry===lib.GateFlatbed) || bodies!==2||cabs!==1)throw Error('Truck count '+bodies+' '+cabs)
   let bend=0
   for(let n=0;n<144;n+=.25){
    tripId=j;gateClock=n;operate(0)
    let {truck,trailer,cargo,p}=gateTruck,hoist=gantries[j%2]
    if(hoist.body.position.x!==258+68*(j%2))throw Error('Wrong bay '+j)
    if(gantries.some(({body})=>body.position.z<317||body.position.z>447))throw Error('Off rail')
    if(truck.getWorldPosition(new V()).distanceTo(trailer.getWorldPosition(new V()))>.001)throw Error('disconnected')
    if(Math.abs(Math.cos(p[18])-Math.cos(trailer.rotation.y))>.0001)throw Error('heading')
    if(n>=13&&n<=24)bend=Math.max(bend,Math.abs(p[18]-p[2]))
    const [entry,exit]=lanes
    if(entry.id!==(n<15?j+1:0)||exit.id!==(n>=105&&n<120?j+1:0))throw Error('Lane ID '+n)
    if(!gateTruck.plates[j].every(o=>o.visible)||gateTruck.plates.flat().filter(o=>o.visible).length!==2)throw Error('plate '+n)
    if(p[15]){
     const pos=hoist.lift.getWorldPosition(new V())
     pos.y-=1.8
     if(pos.distanceTo(cargo[p[14]].position)>.001)throw Error('hook '+n)
    }
    for(let k=0;k<p[8];k++){
     let v=trailer.worldToLocal(cargo[k].position.clone())
     if(v.distanceTo(new V(0,p[22]+.345+.54*k,-p[21]))>.001)throw Error('deck '+n)
    }
    if(n===40||n===57){
     const pin=hoist.lift.getWorldPosition(new V())
     pin.y-=1.8
     if(pin.distanceTo(cargo[p[8]-1].position)>.001)throw Error('handoff '+n)
    }
    phaseChecks++
   }
   if(bend<.6||bend>1.05)throw Error("Unexpected bend "+bend)
  }
  return [phaseChecks,conflicts.size,[...conflicts].slice(0,30)]
 }
 """
 inject(t,checks)
 t.goto(URL + '?still',timeout=105000)
 t.wait_for_function('!!window.verify',timeout=90000)
 checks,count,collisions=t.evaluate('verify()')
 assert count==0,collisions
 assert checks==2304
 print('Verified both paths and',checks,'poses across four selectable runs.')
