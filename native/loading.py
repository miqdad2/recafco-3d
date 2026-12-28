# Truck loading area. Reuse the running gear, with a blue carrier and a
# shorter telescopic boom. Preserve the long booms on the main stockyard.
def loading_assets():
    def copy_mesh(source, name, x, y, z, paints):
        mesh=models[source].data.copy()
        for j,m in enumerate(mesh.materials):
            if m.name in paints:mesh.materials[j]=material(paints[m.name])
        obj=bpy.data.objects.new(name,mesh)
        bpy.context.collection.objects.link(obj)
        obj.location=(x,-z,y);models[name]=obj
        return obj
    carrier=copy_mesh('RoadCarrier','ServiceCarrier',197,.23,190,{'ecac37':'25669b','36404a':'2b5375','b77821':'245484'})
    carrier.rotation_euler.z=pi/2
    copy_mesh('GoldHouse','ServiceCab',197,2.73,190,{'26658d':'1f6196'}).rotation_euler.z=-2.19
    # 20.25 metre pin-to-sheave length. The full-width base stays yellow.
    for j,(start,end,w) in enumerate(((-.5,8.95,1.15),(8.95,15,.935),(15,20.25,.732))):
        color=['dda639','444b50','303a43'][j]
        box(0,0,(start+end)/2,w,w*1.08,end-start,color,.06)
        for s in (-1,1):
            box(s*w*.5,.28*w,(start+end)/2,.037,.045,end-start-.12,'c0bfb3')
        for off,t,col in ((.178,.32,'9f6e2c' if j==0 else '373835'),(.023,.071,'b7b6ae')):
            box(0,0,end-off,w+.12,w*1.08+.12,t,col,.047)
    for s in (-1,1):
        box(s*.416,0,19.984,.145,1.16,1.33,'a3432e',.082)
        beam((0,0,20.25),(s*.58,0,20.25),.71,'393c3e',18)
        beam((s*.49,0,20.25),(s*.61,0,20.25),.38,'c0c4bf',18)
        beam((s*.46,.637,.45),(s*.182,.385,20.25),.035,'343633',6)
        for j in range(6):box(s*.587,.02,4.18+j*.36,.048,.28,.285,'f0eedf' if j%2 else 'b1382b')
    finish('ServiceBoom',(197,3.73,190))
    models['ServiceBoom'].rotation_euler=(-.76,0,-2.19)
    # Kerbstones on timber bearers. Slots below each load accept a lifting cradle.
    for x in [-1.14,0,1.14]:box(x,.08,0,.143,.16,1.97,'896145')
    for j in range(8):box(0,.194,-.84+j*.24,2.93,.075,.19,'b4926b')
    for i in range(3):
        for j in range(8):
            box(0,.375+.298*i,(j-3.5)*.229,2.8,.283,.219,['a6a7a5','bbbbb7','c8c7c1','b3b1ab'][(i+j*3)%4],.025)
    for x in [-.97,.97]:
        for s in [-1,1]:box(x,.674,s*.919,.048,.94,.022,'3b4643')
        box(x,1.126,0,.048,.018,1.85,'344443')
    finish('KerbPack',(209,.23,181.5))
    # Sling eyes, steel slings and spreader bars terminate at the hook throat.
    for x in [-1.23,1.23]:
        box(x,.084,0,.126,.165,2.31,'c79539')
        for z in (-1.092,1.092):
            beam((x,.08,z),(x,1.34,z),.047,'3f3931',8)
            beam((x,1.34,z),(.09 if x>0 else -.09,3.45,0),.059,'484440',8)
            tube(x,1.333,z,.112,.25,'b6732c',8)
    finish('KerbSling',(209,.23,181.5))
loading_assets()
