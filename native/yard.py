# Imported by assets.py. Origin of the carrier is its slew bearing at ground level.
# All sizes use the same model units as the trailer and slab library.
def yard_library():
    coal, frame, zinc, chrome, sky = '20252b','36404a','879097','d2d4cd','456279'
    gold, ochre, rose, berry, sea = 'ecac37','b77821','bf4659','852c46','26658d'
    def axle(x,y,z,r,w,cap):
        def ring(a,b,d,c,n=20):
            beam((x+a*w,y,z),(x+b*w,y,z),d*r,c,n)
        ring(-.48,.48,1.88,'282827')
        ring(-.37,.37,2,'343333')
        for s in (-1,1):
            ring(s*.47,s*.51,1.55,coal)
            ring(s*.5,s*.54,1.21,zinc)
            ring(s*.53,s*.55,1.04,frame)
            ring(s*.54,s*.61,.69,cap,12)
            ring(s*.60,s*.66,.39,zinc,12)
            for i in range(6):
                a=pi*i/3
                Y,Z=y+r*.42*cos(a),z+r*.42*sin(a)
                beam((x+s*w*.55,Y,Z),(x+s*w*.61,Y,Z),r*.085,chrome)
        for i in range(22):
            a=i*pi/11
            beam((x-w*.35,y+r*.977*cos(a),z+r*.977*sin(a)),(x+w*.35,y+r*.977*cos(a+.07),z+r*.977*sin(a+.07)),.069*r,coal)
    def beacon(x,y,z):
        tube(x,y,z,.18,.065,coal,10)
        tube(x,y+.103,z,.147,.145,'ff7509',12,.112)
        tube(x,y+.12,z,.151,.042,'ffcf43',12)
    def stripe(x,y,z,n):
        box(x,y,z,n*.275,.315,.04,white)
        for j in range(n):
            X=x+(j-(n-1)/2)*.275
            beam((X-.049,y-.12,z+.023),(X+.049,y+.12,z+.023),.113,red)
    # Four-axle carrier with low driving cab, grab rails, beam jacks and timbers.
    for s in (-1,1):
        for z in (-3.03,-1.36,1.54,3.21):
            axle(s*1.456,.774,z,.764,.63,zinc)
        for z in (-2.19,2.37):
            box(s*1.487,1.602,z,.816,.131,3.35,coal,.05)
            for k in [-1,1]:
                box(s*1.462,1.027,z+1.688*k,.732,1.156,.074,frame)
        for z in (-4.19,4.34):
            box(s*2.22,1.28,z,4.49,.64,.74,frame)
            box(s*4.11,1.261,z,1.81,.464,.53,zinc)
            stripe(s*4.14,1.26,z+.276,6)
            X=4.88*s
            box(X,.073,z,1.62,.146,1.44,'735137',.06)
            tube(X,.24,z,1.032,.2,coal,12)
            tube(X,.73,z,.286,.88,chrome,12)
            tube(X,1.53,z,.482,1.198,ochre,12)
            tube(X,2.125,z,.509,.135,coal,12)
            tube(X,1.805,z,.491,.215,gold,12)
        box(s*1.485,1.108,.11,.789,.96,1.17,steel,.08)
        for y in (.75,1,1.25):
            box(s*1.904,y,.11,.12,.096,.913,chrome)
        box(s*1.89,1.861,.05,.071,.263,9.83,zinc)
        for i in range(9):
            box(s*1.935,1.873,i*1.102-4.4,.026,.12,.47,red if i%2 else white)
    box(0,1.225,.25,2.56,.94,10.41,coal,.18)
    box(0,1.896,.19,3.76,.431,10.03,frame,.14)
    box(0,1.085,5.89,3.61,.69,2.05,gold,.21)
    box(0,.686,6.878,3.69,.44,.366,frame,.106)
    box(0,2.144,5.953,3.435,1.553,1.89,gold,.174)
    box(0,2.431,6.013,3.468,1.041,1.863,'213644',.147)
    box(0,2.668,6.026,3.48,.54,1.86,sky,.148)
    box(0,3.014,5.988,3.625,.192,2.066,gold,.091)
    box(0,2.413,6.961,.064,1.079,.062,frame)
    for i in range(5):
        box(0,1.019+.123*i,6.947,1.84,.087,.09,coal)
    for s in (-1,1):
        beacon(1.42*s,3.133,5.858)
        box(1.42*s,.748,7.063,.52,.204,.045,'fff1c6')
        box(1.706*s,.744,7.062,.076,.204,.043,orange)
        box(1.742*s,2.438,5.466,.043,1.07,.09,gold)
        beam((1.663*s,2.779,6.597),(2.042*s,2.721,6.866),.054,coal)
        box(2.042*s,2.456,6.846,.231,.554,.18,frame,.04)
        beam((1.342*s,1.864,7.002),(.431*s,2.233,7.002),.045,coal)
        stripe(1.422*s,1.221,6.942,2)
    tube(0,2.246,0,3.072,.345,coal,32)
    tube(0,2.451,0,2.956,.092,zinc,32)
    finish('RoadCarrier',(147,.15,342))
    for name,paint,shade,base in [('Rose',rose,berry,gold),('Gold',gold,ochre,sea)]:
        X=147 if name=='Rose' else 126
        Z=342 if name=='Rose' else 439
        box(0,.336,-.619,3.53,.666,5.681,base,.219)
        for j in range(4):
            box(0,.833+j*.348,-2.913,4.08,.328,1.528,base if j!=1 else frame,.275)
        box(1.232,1.19,-.737,1.168,1.113,2.714,base,.108)
        for j in range(10):
            box(1.826,1.382,-1.761+.18*j,.052,.56,.099,frame)
        # Upper operator cab with split glazing and protective window frame.
        box(-1.408,1.475,.825,1.365,1.863,2.47,coal,.18)
        box(-1.412,1.65,.855,1.392,1.339,2.472,sky,.161)
        box(-1.412,1.456,.857,1.4,.778,2.481,'293e51',.164)
        for dz in [-.15,.531,1.868]:
            box(-2.13,1.663,dz,.05,1.435,.079,coal)
        box(-1.4,2.414,.852,1.511,.149,2.583,frame,.099)
        box(-1.414,.79,.808,1.495,.575,2.56,base,.12)
        box(-2.185,.942,.689,.066,.07,.34,coal)
        beacon(-1.913,2.501,-.066)
        for s in (-1,1):
            box(.63*s,.843,0,.214,1.154,1.25,shade,.1)
            beam((0,1,0),(.832*s,1,0),.509,zinc,12)
            box(1.625*s,1.919,-3.679,.391,.143,.087,red)
        finish(name+'House',(X,2.63,Z))
        # Four nested boom sections. The sheave centre is exactly 33 from the pin.
        for j,(start,end,w) in enumerate([(-.41,11.6,1.099),(11.6,19.7,.914),(19.7,26.9,.745),(26.9,33,.586)]):
            c=paint if j==0 else ['313c49','3c4753','48515a'][j-1]
            box(0,0,(start+end)/2,w,w*1.12,end-start,c,.081)
            box(0,0,end-.179,w+.132,w*1.12+.14,.352,shade,.041)
            box(0,0,end-.051,w+.155,w*1.12+.163,.066,zinc)
            for s in [-1,1]:
                box(s*(w*.5+.009),w*.352,(start+end)/2,.024,.046,end-start-.4,chrome if not j else zinc)
        for s in [-1,1]:
            box(.381*s,0,32.682,.112,1.08,1.111,paint,.043)
            beam((0,0,33),(.532*s,0,33),.635,coal,16)
            beam((.439*s,0,33),(.554*s,0,33),.353,zinc,12)
            beam((.56*s,.598,.416),(.169*s,.34,33),.039,coal,6)
            box(.564*s,.052,8.965,.055,.344,2.217,white)
            for i in range(4):
                box(.604*s,.055,8.16+i*.533,.036,.32,.203,red)
        if name=='Rose':
            # Folded lattice extension alongside the pink boom in the supplied photograph.
            for y in [-.342,.342]:
                beam((-.934,y,1.46),(-.934,y,13.74),.093,rose)
                for z in (2.205,9.59):beam((-.51,y,z),(-.937,y,z),.093,berry)
            for j in range(18):
                h=(-1)**j*.34
                beam((-.936,h,1.46+j*.681),(-.936,-h,1.46+(j+1)*.681),.064,rose)
        finish(name+'Boom',(X,3.63,Z))
    # Forklift running gear, tread ribs, mast, chains, overhead guard and driver.
    axle(0,0,0,.452,.356,ochre)
    finish('LiftTyre',(155.18,.602,389.98))
    for j in range(2):
        paint=orange if j==0 else gold
        box(0,.53,-.12,1.582,.5,3.251,coal,.194)
        box(0,.967,-1.166,1.836,1.187,1.356,paint,.29)
        box(0,1.529,-1.135,1.881,.131,1.27,frame,.218)
        box(0,1.008,-1.852,1.23,.553,.044,coal)
        for i in range(5):box(0,.817+.097*i,-1.884,1.191,.034,.035,steel)
        box(0,1.109,-.239,1.529,.55,1.072,paint,.102)
        box(0,1.469,-.213,.906,.214,.776,coal,.094)
        box(0,1.761,-.593,.876,.68,.14,coal,.046)
        for s in (-1,1):
            box(s*.762,1.029,1,.485,.154,1.09,paint,.075)
            box(s*.763,.624,.071,.301,.085,.781,zinc)
            for z in (-.793,1.002):
                beam((s*.752,1,z),(s*.709,2.789,z*.922),.106,frame)
            box(.692*s,2.522,1.059,.275,.186,.133,'ffefcf')
            box(.682*s,1.379,-1.841,.201,.113,.052,red)
            box(.64*s,1.868,1.611,.146,3.322,.241,coal)
            box(.562*s,1.821,1.723,.063,3.229,.096,zinc)
            box(.446*s,1.822,1.576,.053,3.278,.063,frame)
            tube(s*.295,1.297,1.505,.141,2.054,frame,10)
            tube(s*.295,2.849,1.505,.079,1.062,chrome,10)
            beam((s*.75,.851,1.259),(s*.615,1.497,1.613),.114,zinc,8)
        box(0,3.456,1.589,1.419,.154,.247,frame)
        box(0,2.777,.083,1.641,.126,1.926,frame,.071)
        for k in range(6):box(-.582+k*.23,2.849,.076,.098,.057,1.762,steel)
        beacon(-.635,2.87,-.576)
        tube(.606,1.962,-1.01,.106,1.4,frame,10)
        tube(.606,1.813,-1.01,.175,.8,steel,10)
        beam((0,.773,.884),(0,1.827,.537),.137,coal,8)
        tube(0,1.822,.527,.51,.061,coal,16)
        # Seated articulated operator and hydraulic lever added by teams.ts.
        box(.493,1.334,.195,.168,.415,.4,coal,.044)
        # Dark seals around the lamps, wheel arches, controls and side access.
        for s in (-1,1):
            box(.69*s,2.524,.987,.348,.238,.179,coal,.034)
            box(.69*s,2.534,1.137,.222,.132,.044,'feeac2')
            box(.914*s,1.284,-1.179,.028,.154,.779,frame)
            for n in range(5):
                box(.933*s,1.287,-1.447+n*.133,.016,.12,.048,zinc)
            box(.915*s,1.069,-1.143,.032,.079,.735,white)
            box(.948*s,.626,.011,.112,.083,.602,frame)
            for a,b in [(0,.43),(.43,.88),(.88,1.34),(1.34,1.802),(1.802,2.26),(2.26,2.71),(2.71,pi)]:
                beam(*[(.975*s,.454+.541*sin(t),.98+.541*cos(t)) for t in (a,b)],.081,paint)
            beam((s*.751,1.189,.922),(s*.836,1.277,.784),.037,chrome,6)
            beam((s*.836,1.277,.784),(s*.836,1.774,.784),.037,chrome,6)
            beam((s*.836,1.774,.784),(s*.73,1.846,.942),.037,chrome,6)
            beam((.423*s,2.14,-.693),(.695*s,2.607,-.71),.054,coal)
        for i in range(3):
            beam((.53,1.042,.813),(.53,1.52,.52+i*.113),.025,zinc,6)
            tube(.53,1.52,.52+i*.113,.069,.1,coal,8)
        finish('ForkTruck'+str(j),(156 if j==0 else 351,.15,389 if j==0 else 404))
    for k in range(7):box(-.743+k*.248,.835,1.956,.045,1.562,.062,frame)
    for y in [.2,.6,1.568]:box(0,y,1.944,1.689,.114,.16,frame)
    for s in (-1,1):
        box(s*.45,.398,2.054,.163,.842,.119,coal)
        box(s*.45,0,2.914,.166,.085,1.846,zinc)
        box(s*.625,.489,1.805,.232,.949,.139,frame)
    finish('ForkSlide',(156,.56,389))
    for x in [-.767,0,.767]:box(x,.112,0,.142,.224,1.563,'956e48')
    for j in range(6):box(0,.246,-.675+j*.27,1.834,.075,.236,'bf9564')
    for j in range(3):
        for k in [-1,0,1]:box(.566*k,.397+.232*j,0,.553,.218,1.477,'bfbab1' if (k+j)%2 else 'd6d1c7',.038)
    for s in (-1,1):box(s*.502,.641,0,.052,.744,1.501,'315158')
    finish('BlockPallet',(156,.394,391.93))
    # Parked wheel loader beside the east corner of the GRC hall, bucket toward +Z.
    yellow='d89d34'
    box(0,1.27,-.1,2.67,.84,6.4,frame,.18)
    box(0,1.95,-2.53,2.96,1.67,2.82,yellow,.27)
    box(0,1.15,-3.68,3.22,.68,.97,ochre,.21)
    box(0,2.09,-3.956,2.07,1.04,.05,coal)
    for j in range(9):box(0,1.67+j*.1,-4,2.11,.038,.055,frame)
    tube(-.84,3.35,-1.96,.204,1.42,coal,12)
    tube(-.84,3.06,-1.96,.31,.89,frame,12)
    box(0,1.99,-.33,2.32,.93,2.32,yellow,.15)
    box(0,3.03,-.33,2.28,1.94,2.21,'243542',.17)
    box(0,3.42,-.33,2.306,1.1,2.23,sky,.17)
    box(0,4.066,-.33,2.52,.24,2.47,yellow,.12)
    beacon(.86,4.19,-1.08)
    for s in (-1,1):
        for z in (-2.32,2.24):
            axle(1.395*s,1.025,z,1.01,.862,ochre)
            box(1.39*s,2.14,z,1.018,.135,1.87,yellow,.05)
            for k in (-1,1):
                beam((1.39*s,2.14,z+k*.91),(1.39*s,1.77,z+k*1.23),.14,coal)
        for z in (-1.36,-.47,.72):
            box(s*1.086,3.07,z,.145,1.92,.137,coal)
        for i in range(5):box(1.36*s,.5+.307*i,-.15,.378,.088,1.24,steel)
        for z in (-.88,.56):
            beam((s*1.52,.49,z),(s*1.52,2.67,z),.062,chrome)
            beam((s*1.52,2.67,z),(s*1.11,2.67,z),.062,chrome)
        box(s*.87,3.98,.935,.36,.175,.094,white)
        box(s*1.24,2.44,-3.96,.337,.22,.084,red)
        beam((s*.72,2.36,.8),(s*.72,1.92,2.83),.38,yellow)
        beam((s*.72,1.92,2.83),(s*.72,.59,4.12),.34,yellow)
        beam((s*.54,1.36,1.72),(s*.54,1.29,3.51),.22,chrome,12)
        beam((s*.54,1.36,1.72),(s*.54,1.32,2.79),.29,coal,12)
        for z,y in [(1,2.28),(2.8,1.91),(4.14,.6)]:
            beam((s*.48,y,z),(s*1.006,y,z),.251,steel,12)
        face=[(s*1.85,.13,3.89),(s*1.85,.12,5.5),(s*1.85,1.47,4.35),(s*1.85,1.48,3.89)]
        loft(face if s<0 else face[::-1],[(x+s*.09,y,z) for x,y,z in (face if s<0 else face[::-1])],ochre)
    box(0,.131,4.72,3.88,.152,1.72,'796049')
    box(0,.868,3.98,3.88,1.49,.24,ochre)
    for j in range(8):box(j*.49-1.71,.086,5.63,.239,.116,.41,zinc)
    finish('GRCWheelLoader',(495,.094,235))
    # Ribbed utility tanks with shallow domed lids, hatch and pipe fittings.
    tone='e0c8a0'
    tube(0,2.19,0,4.37,4.36,tone,40)
    for y in (.12,.3,3.99,4.23):tube(0,y,0,4.45,.111,'cfb78f',40)
    tube(0,4.58,0,4.38,.43,tone,40,2.06)
    for i in range(12):
        a=pi*i/6
        beam((.57*cos(a),4.82,.57*sin(a)),(2.1*cos(a),4.43,2.1*sin(a)),.168,'ead6b3')
    tube(0,4.82,0,1.24,.18,'c3aa85')
    tube(0,4.94,0,1.14,.094,'a58e72')
    beam((1.97,.43,0),(2.5,.43,0),.151,steel,10)
    finish('GRCWaterTank',(493,.094,271))
yard_library()
