# Detailed hall crew. Metres in each joint's local frame, Y up, +Z forward.
# Shared ring vertices give fabric and faces smooth normals in both exports.
def build_crew():
    reset()
    smooth=[]
    def save(name,loc):
        finish(name,loc)
        m=models[name].data
        for lo,hi in smooth:
            for j in range(lo,hi):m.polygons[j].use_smooth=True
        smooth.clear()
        m.update()
    def rings(rows,c,n=18,crease=0,shape=None):
        start=len(faces)
        base=len(verts)
        for j,row in enumerate(rows):
            y,w,d,*rest=row
            x0,z0=rest if rest else (0,0)
            for i in range(n):
                a=2*pi*i/n
                f=1+crease*(.56*sin(a*5+j*.41)+.39*cos(8*a-j*.2)+.33*sin(j*2+a*2))
                x=x0+w*sin(a)*f; z=z0+d*cos(a)*f
                Y=y+crease*.14*sin(a*2.0+j*.75)
                if shape:x,Y,z=shape(x,Y,z,a,j)
                verts.append((x,-z,Y))
                if j:
                    h=base+(j-1)*n+i; k=base+(j-1)*n+(i+1)%n
                    faces.append((h,k,k+n,h+n));colors.append(c)
        smooth.append((start,len(faces)))
        for j in [0,len(rows)-1]:
            cap=list(range(base+j*n,base+j*n+n))
            faces.append(tuple(cap if j else cap[::-1]));colors.append(c)
    def egg(x,y,z,rx,ry,rz,c,n=12):
        rings([(y+ry*sin(t*.51),rx*cos(t*.51),rz*cos(t*.51),x,z) for t in range(-3,4)],c,n)
    def cord(points,d,c):
        for a,b in zip(points,points[1:]):beam(a,b,d,c,6)
    for k,(suit,stitch,hat,skin,hair) in enumerate([
        ('394f78','2b3955','f8b527','aa6b4b','241f1a'),
        ('d2c2a7','a08e72','ececde','985538','201913'),
        ('ccbfba','ad9fa1','2875af','b87048','30231d')]):
        X=240+2*k
        # Loose cotton coveralls with elastic back, folded collar and chest pockets.
        rows=[(-.094,.139,.093),(-.054,.175,.113),(-.007,.18,.120),(.056,.177,.122),(.074,.161,.109),(.087,.158,.108),(.105,.168,.119),(.13,.176,.13),(.164,.165,.116),(.19,.177,.127),(.257,.183,.119),(.342,.192,.132),(.41,.212,.133),(.472,.213,.119),(.502,.196,.101),(.524,.147,.088),(.542,.081,.07)]
        rings(rows,suit,28,.041)
        rings([(.068,.175,.117),(.072,.174,.116),(.091,.167,.114),(.095,.166,.113)],stitch,30,.067)
        for s in (-1,1):
            x=s*.094
            box(x,.338,.116,.127,.123,.029,suit,.012)
            box(x,.37,.135,.121,.009,.008,stitch)
            box(x,.394,.131,.136,.039,.011,suit,.005)
            egg(x,.384,.139,.006,.006,.004,stitch,7)
            cord([(s*.014,.438,.123),(s*.095,.469,.11),(s*.081,.538,.039)],.022,stitch)
            poly([(s*.013,.429,.134),(s*.109,.466,.111),(s*.085,.538,.032),(s*.046,.506,.119)][::s],suit)
            egg(.18*s,.459,.003,.076,.063,.083,suit)
        for i in range(8):
            y=.136+i*.04
            box(0,y,.121,.018,.04,.012,suit)
            if not i%2:egg(0,y,.131,.005,.005,.004,stitch,7)
        rings([(.475,.075,.075),(.581,.061,.065,0,.01),(.626,.055,.051,0,.024)],skin)
        rings([(.506,.099,.088),(.532,.093,.081),(.557,.079,.074),(.56,.072,.071)],suit,22,.023)
        # Contrast shoulder seams and two pressed pleats below the yoke.
        for s in [-1,1]:
            cord([(0,.444,-.128),(s*.088,.443,-.117),(s*.16,.449,-.08),(s*.208,.454,-.048)],.004,stitch)
            cord([(s*.129,.295,-.095),(s*.112,.199,-.098),(s*.101,.121,-.106)],.004,stitch)
        save('WestTorso'+str(k),(X,1.11,214))
        # Face contour from chin to crown. Flatten the temples, project the brow
        # and cheekbones, and recess both eye sockets under the brow.
        def face(x,y,z,a,j):
            if cos(a)>0:
                z+=.014*(1-cos(a))*cos(a)
                z+=.012*math.exp(-((abs(x)-.046)**2+(y-.104)**2)/.00058)
                z-=.011*math.exp(-((abs(x)-.039)**2+(y-.137)**2)/.00034)
            return x*(.97+.025*k),y,z
        rings([(.013,.029,.038,0,.047),(.025,.054,.062,0,.036),(.047,.069,.081,0,.02),(.067,.078,.093,0,.012),(.081,.081,.096,0,.011),(.101,.087,.098,0,.008),(.119,.09,.102,0,.004),(.138,.088,.099,0,.003),(.156,.09,.106),(.184,.091,.106),(.219,.079,.093),(.242,.058,.068),(.254,.022,.036)],skin,30,0,face)
        for s in [-1,1]:
            egg(s*.09,.105,0,.016,.033,.02,skin)
            egg(s*.101,.106,.005,.005,.021,.011,'81442c')
            eye=s*.039
            egg(eye,.132,.079,.018,.0067,.014,'c6a88a')
            egg(eye,.131,.092,.006,.006,.002,'372721')
            egg(eye,.13,.093,.0035,.004,.0017,'181512',8)
            egg(eye+.002,.134,.095,.001,.001,.001,'fbedd4',6)
            cord([(s*.022,.133,.098),(eye,.137,.092),(s*.055,.133,.079)],.004,'543327')
            cord([(s*.014,.149,.104),(s*.04,.154,.098),(s*.067,.147,.074)],.007,hair)
            egg(s*.013,.097,.114,.011,.009,.011,skin)
            egg(s*.013,.092,.12,.006,.0036,.005,'572f25')
        rings([(.09,.009,.01,0,.119),(.101,.016,.019,0,.117),(.124,.011,.015,0,.105),(.155,.008,.008,0,.102)],skin,12)
        egg(0,.066,.106,.031,.008,.005,'8b4737')
        egg(0,.067,.111,.028,.002,.002,'46281d')
        for s in (-1,1):
            cord([(s*.005,.081,.112),(s*.024,.078,.11),(s*.033,.069,.103)],.012,hair)
            cord([(s*.084,.128,.009),(s*.083,.097,.018),(s*.079,.077,.038)],.012,hair)
            if k!=1:
                cord([(s*.079,.073,.04),(s*.064,.045,.058),(s*.042,.032,.077),(0,.028,.089)],.025,hair)
        if k!=1:egg(0,.033,.086,.043,.02,.016,hair)
        egg(0,.155,-.033,.095,.088,.089,hair)
        for s in [-1,1]:
            egg(.078*s,.155,-.008,.018,.041,.059,hair)
            egg(.084*s,.122,.036,.009,.027,.013,hair)
        if k==1:
            cord([(-.021,.036,.093),(0,.034,.098),(.021,.036,.093)],.008,hair)
        # Hard hats with a projecting visor, crown ribs and suspension band.
        rings([(.166,.102,.119),(.184,.108,.126)],'292624',24)
        rings([(.179,.115,.135),(.185,.117,.135),(.204,.115,.131),(.234,.104,.121),(.258,.085,.101),(.28,.052,.065),(.286,.016,.035)],hat,30)
        rings([(.17,.126,.165,0,.028),(.177,.126,.168,0,.028),(.185,.114,.142,0,.012)],hat,32)
        for s in [-1,0,1]:
            cord([(s*.044,.204,.114),(s*.04,.254,.083),(s*.035,.283-.01*abs(s),.035),(s*.035,.281-.008*abs(s),-.046),(s*.041,.237,-.094)],.012,hat)
        for s in [-1,1]:box(s*.116,.186,-.026,.014,.019,.049,stitch,.004)
        save('WestHead'+str(k),(X,1.685,214))
        # Each sleeve ends above the separate leather glove. Alternating radii
        # make compression folds that follow the elbow and knee.
        for label,profile in [
          ('Arm',[(-.351,.042),(-.317,.067),(-.286,.066),(-.263,.079),(-.246,.073),(-.219,.081),(-.165,.082),(-.119,.079),(-.06,.093),(0,.081),(.042,.069),(.073,.025)]),
          ('Sleeve',[(-.278,.047),(-.236,.057),(-.218,.061),(-.208,.054),(-.191,.07),(-.176,.058),(-.15,.071),(-.083,.077),(-.052,.068),(-.034,.08),(0,.076),(.04,.051)]),
          ('Thigh',[(-.499,.035),(-.472,.079),(-.441,.091),(-.42,.082),(-.401,.089),(-.37,.083),(-.272,.092),(-.205,.096),(-.131,.102),(-.079,.097),(-.018,.094),(.045,.084),(.071,.04)]),
          ('Shin',[(-.367,.072),(-.354,.079),(-.336,.075),(-.331,.086),(-.319,.075),(-.286,.078),(-.221,.071),(-.16,.084),(-.096,.084),(-.061,.078),(-.039,.089),(-.023,.074),(.017,.081),(.05,.052)])]:
            leg=label in ('Thigh','Shin')
            rings([(y,r*.95,r*(1.13 if leg else 1.01)) for y,r in profile],suit,18,.073)
            if label=='Sleeve':rings([(-.25,.063,.065),(-.23,.066,.067),(-.205,.067,.064)],stitch,14,.043)
            if label=='Thigh':
                box(.089,-.214,.006,.025,.134,.136,suit,.009)
                box(.099,-.165,.006,.015,.041,.139,stitch,.003)
            if leg:
                seam=[(.95*r,y,.002) for y,r in profile[2:-2] if label=='Shin' or y<-.25]
                cord(seam,.004,stitch)
            if label=='Shin':rings([(-.304,.079,.091),(-.294,.08,.091)],stitch,16,.057)
            save('West'+label+str(k),(X+.182,1.11,214))
    # Work boots with heels, toecaps and laces.
    for h,r,c in [(-.082,.021,'211e1d'),(-.046,.036,'37302c')]:
        egg(0,h,.05,.079,r,.146,c,16)
    egg(0,-.012,.066,.077,.056,.116,'3b342f',16)
    rings([(-.061,.074,.077),(.054,.056,.061),(.105,.052,.053)],'332922',16)
    for j in range(4):beam((-.046,.035+j*.01,.098-j*.012),(.046,.035+j*.01,.098-j*.012),.009,'89705a')
    save('WestShoe',(240,.272,214))
    # Leather palm, knuckles, four curled fingertips and opposing thumb.
    glove='dea02e'
    rings([(-.009,.058,.05),(.081,.063,.056),(.102,.07,.062)],glove,14)
    rings([(.081,.067,.061),(.1,.071,.065)],'e7bb53',14)
    egg(0,-.024,-.002,.055,.068,.047,glove)
    for i in range(4):
        x=(i-1.5)*.025
        egg(x,-.055,.024,.014,.042-.003*abs(i-1.5),.02,'e8b348',8)
        egg(x,-.081,.01,.014,.013,.026,'87592b',8)
    egg(.043,-.026,.038,.021,.043,.019,'bc7b26',10)
    save('WestGlove',(240,1.25,214))
    # Jaws pivot above the wire crossing. Handles are driven separately.
    for s in [-1,1]:
        beam((s*.011,0,0),(s*.034,.035,0),.018,'8d8776',8)
        beam((s*.034,.035,0),(0,.075,0),.023,'59544e',8)
    beam((0,.076,-.021),(0,.076,.021),.052,'938d7f',12)
    save('TieNippers',(240,1.36,214))
    beam((0,0,0),(0,.091,0),.096,'676868',12)
    beam((0,.088,0),(0,.088,.338),.041,'b1b3b1',10)
    beam((0,.088,.219),(0,.088,.382),.063,'bd4327',12)
    beam((0,.088,.36),(0,.088,.385),.068,'302f2b',12)
    save('MouldRatchet',(247,1.49,219))
build_crew()
