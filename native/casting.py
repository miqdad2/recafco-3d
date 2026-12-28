# Shop assemblies. Local +Z faces the stock yard. Moving parts have separate origins.
def casting_parts():
    reset()
    iron='414344'; edge='777876'; birch='a78560'; zinc='c0bfb6'
    # Box girders with two travel bogies, rail lips and pendant power loops.
    for j,(color,trim) in enumerate([('508854','396a43'),('94b766','6b8e4f'),('e9a52d','ae6d18')]):
        for s in [-1,1]:
            z=s*.71
            box(0,.7,z,26,1.08,.48,color,.046)
            for h in [.16,1.24]:box(0,h,z,26.12,.078,.62,trim)
            box(0,1.31,z,26.1,.057,.105,zinc)
            for i in range(-12,13,2):box(i,.71,z-.27*s,.07,1.05,.073,trim)
            x=12.94*s
            box(x,.4,0,.64,.64,3.21,trim,.08)
            for t in [-1,1]:
                box(x,.39,t*1.67,.39,.32,.18,iron)
                beam((x-.4,.29,t*1.26),(x+.4,.29,t*1.26),.46,iron,12)
                beam((x-.42,.29,t*1.26),(x+.42,.29,t*1.26),.25,edge,10)
                box(x-s*.72,.71,1.0,.09,1.05,.065,zinc)
        for i in range(15):
            def cord(k):return (-12+i*1.6+k*.2,.8-.95*sin(k*pi/8),-1.06)
            for k in range(8):beam(cord(k),cord(k+1),.034,iron)
        finish('PCBridge'+str(j),[(248,10.3,269),(248,10.3,286),(272.5,10.3,251)][j])
    box(0,0,0,2.51,.22,2.04,iron,.08)
    for s in [-1,1]:
        box(1*s,.26,0,.38,.49,1.76,'738674',.07)
        beam((-1,.45,s*.39),(1,.45,s*.39),.53,'536959',16)
        for k in range(-4,5):beam((k*.19,.45,s*.39),(k*.19+.035,.45,s*.39),.55,'9a9d8d',12)
        beam((s*1.18,.41,.39),(s*1.54,.41,.39),.43,edge,12)
    finish('PCWinch',(248,11.78,269))
    # Suspended precast beam. Origin on its bearing face.
    box(0,.29,0,2.86,.58,6.4,'dedad1',.05)
    for side in [-1,1]:
        for q in [-1,1]:
            beam((q*.55,1.91,side*1.88),(q*1.12,.56,side*2.28),.062,iron,8)
            tube(q*1.12,.61,side*2.28,.16,.16,edge,8)
        beam((side*.49,1.82,0),(side*.49,2.26,0),.36,iron,10)
    box(0,1.97,0,1.42,.22,4.38,'ce8125',.07)
    box(0,2.27,0,1.74,.46,.88,'e8a134',.06)
    for i in range(-3,4):box(i*.23,2.27,.45,.109,.46,.033,iron)
    finish('PCPick',(248,3,269))
    # Casting bed, with flanged stops and toggle clamps.
    box(0,.29,0,4.28,.4,8.94,'524335',.05)
    box(0,.53,0,4.23,.09,8.96,'685d50')
    for s in [-1,1]:
        box(s*2.09,.83,0,.12,.58,9.1,'76462c')
        box(0,.82,s*4.43,4.3,.57,.14,'745239')
        box(0,1.12,s*4.43,4.53,.076,.28,edge)
        box(s*2.09,1.13,0,.28,.065,9.1,'998571')
        for i in range(-5,6):
            z=.83*i
            box(s*2.18,.65,z,.18,.95,.096,'533e31')
            beam((s*2.19,.96,z),(s*2.48,.15,z),.087,'806048')
            box(s*2.3,.138,z,.5,.144,.24,iron)
            beam((s*2.05,.88,z),(s*2.38,.88,z),.1,zinc,6)
        for x in [-1.72,-.8,0,.8,1.72]:box(x,.74,s*4.56,.11,.79,.13,edge)
    finish('PCBed',(240,.16,286))
    for i in range(17):box((i-8)*.224,.754,0,.039,.039,8.46,'704939')
    for i in range(35):box(0,.793,(i-17)*.246,3.85,.038,.038,'7d5640')
    for i in range(16):
        for s in [-1,1]:
            z=(i-7.5)*.51
            beam((s*1.65,.79,z),(s*1.64,1.33,z),.04,'714328')
    finish('PCMesh',(240,.16,286))
    box(0,.08,0,4.73,.16,.49,edge)
    box(0,.34,0,4.82,.34,.25,'cf8422')
    for s in [-1,1]:
        box(s*2.28,.375,0,.43,.62,.79,'e3a337',.035)
        for z in [-.23,.23]:beam((s*2.15,.08,z),(s*2.54,.08,z),.25,iron,10)
        beam((s*.26,.66,0),(s*.89,.66,0),.37,'546764',12)
    finish('PCScreed',(256,1.29,251))
    # Shop crew, with independent shoulder, elbow, hip and knee pivots.
    for k,suit in enumerate(['284a7b','b99770']):
        oval(0,.24,0,.47,.66,.32,suit)
        box(0,.04,0,.425,.178,.33,suit,.068)
        box(0,.061,0,.435,.05,.34,iron,.069)
        for s in [-1,1]:
            oval(s*.198,.498,0,.17,.164,.235,suit)
            box(s*.103,.34,.15,.118,.106,.026,suit)
        tube(0,.58,0,.14,.16,'93583a',10)
        oval(0,.747,.031,.272,.331,.286,'955e43')
        oval(0,.80,-.023,.28,.25,.276,'362823')
        oval(0,.758,.129,.264,.083,.105,'273039')
        oval(0,.89,.022,.33,.246,.34,['f0a830','ce3e26'][k])
        tube(0,.872,.059,.378,.031,['eda920','d24823'][k],16)
        X=244+k*8
        finish('PCBody'+str(k),(X,1.09,290))
        for name,y,r,offset in [('Thigh',.45,.193,.109),('Shin',.403,.155,.109),('Arm',.305,.147,.235),('Sleeve',.255,.122,.235)]:
            beam((0,0,0),(0,-y,0),r,suit,10,r*.85)
            oval(0,0,0,r,r,r,suit)
            if name=='Shin':
                box(0,-.418,.048,.158,.137,.277,'28262a',.046)
                beam((0,-.245,0),(0,-.204,0),.145,zinc,10)
            if name=='Sleeve':oval(0,-.277,.01,.12,.175,.138,'534739')
            finish('PC'+name+str(k),(X+offset,{'Shin':.64,'Thigh':1.09,'Arm':1.58,'Sleeve':1.275}[name],290))
casting_parts()

# Casting shop, west aisle. Local floor is y=0. The open side of each form
# faces up. The two rows use the same modular bed with different end stops.
def inside_casting():
    reset()
    bare='948979'; rust='815133'; rim='afa691'; steel='413e39'
    box(0,.14,0,3.55,.26,9.62,'393732',.04)
    box(0,.29,0,3.32,.046,9.44,'504c44')
    for s in [-1,1]:
        x=1.71*s
        box(x,.79,0,.113,1.05,9.63,'694835')
        box(x*.953,.795,0,.061,1.015,9.51,'514b43')
        for y in [.29,.65,1.275]:
            box(1.82*s,y,0,.37,.085,9.72,rim if y>1 else steel)
            box(1.984*s,y-.04,0,.034,.13,9.72,bare)
        for i in range(13):
            z=.782*(i-6)
            tint=[steel,'77482d',bare,'554131','645040'][i%5]
            box(1.86*s,.765,z,.22,1.08,.082,tint)
            beam((1.91*s,1.16,z),(2.28*s,.13,z),.105,tint)
            box(2.06*s,.1,z,.65,.18,.29,steel)
            for y in [.48,1.034]:
                beam((1.96*s,y,z),(2.087*s,y,z),.091,'baa88f',6)
            if i%2==1:beam((s*1.975,1.34,z),(s*1.68,1.34,z),.084,'51443c',8)
            for k in range(3):
                h=.15+.1*cos(i*s+k)
                box(1.77*s,1.216-h/2,z+.135+k*.074,.009,h,.038,['986547','a37656','613b29'][k])
        z=4.76*s
        box(0,.774,z,3.47,1.05,.13,'724733')
        for i in range(7):box((i-3)*.54,.75,s*4.86,.085,1.13,.17,steel)
        for h in [.23,.67,1.27]:box(0,h,4.84*s,3.99,.087,.29,bare)
    finish('HallForm',(248,.16,223.25))
    # Paired sheaves, swivel, forged curved hook and its safety latch.
    for s in [-1,1]:
        beam((0,0,.05*s),(0,0,.19*s),.69,'363632',20)
        beam((0,0,.19*s),(0,0,.217*s),.5,'545247',16)
        beam((0,0,.21*s),(0,0,.24*s),.204,bare,8)
    tube(0,-.4,0,.17,.32,steel)
    tube(0,-.5,0,.25,.12,bare)
    def arc(i):
        a=pi+i*4.37/14
        return (.176+.176*cos(a),-.65+.184*sin(a),0)
    beam((0,-.49,0),arc(0),.118,bare,10)
    for k in range(14):beam(arc(k),arc(k+1),.13-.005*k,bare,10)
    beam((.02,-.55,0),arc(14),.03,'cfa65a',6)
    finish('HallHook',(251,6.7,182))
    # Welded cage module, bent stirrups and binding wire.
    for x in [-.42,0,.42]:
        for y in [0,.44]:beam((x,y,-2.4),(x,y,2.4),.044,'484744',7)
    for i in range(21):
        z=(i-10)*.228
        pts=[(-.47,.039),(-.414,-.023),(.414,-.023),(.47,.039),(.47,.4),(.414,.46),(-.414,.46),(-.47,.4),(-.47,.039)]
        for (x,y),(u,v) in zip(pts,pts[1:]):beam((x,y,z),(u,v,z),.03,'696159' if i%3 else '665143',6)
    finish('HallCage',(240,1,208))
    # High bay reflector
    tube(0,-.05,0,.225,.3,'594f40',10)
    tube(0,-.33,0,.72,.31,'928066',18,.224)
    tube(0,-.493,0,.747,.045,'c6b995',18)
    tube(0,-.53,0,.647,.044,'fff4b2',18)
    finish('HallLamp',(243,13.3,221))
inside_casting()

exec(compile(open('crew.py').read(),'crew.py','exec'))
