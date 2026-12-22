# Original generic GCC vehicle silhouettes. X is across the body, +Z is forward.
# Painted bodywork, glass and mechanical trim have separate browser materials.
def build_car(i):
 name=['Dune','Saloon','Crossover','CrewCab','GT','Van'][i]
 suv,sed,cross,pickup,coupe,van=[i==j for j in range(6)]
 pearl='f9f9f7';rubber='16181a';chrome='d6d8d9';lens='e9f3fa';stop='bc151e'
 # Half width, half length, wheel radius, axle setback, shoulder, roof,
 # rear sill, rear roof edge, leading roof edge, base of windscreen.
 W,L,R,ax,B,H,back,rear,front,screen=[
  (1.183,2.84,.489,1.807,1.457,2.265,-2.701,-2.402,.797,1.573),
  (1.094,2.736,.392,1.713,1.212,1.756,-2.131,-1.002,.566,1.694),
  (1.106,2.543,.436,1.601,1.321,1.967,-2.396,-1.872,.644,1.578),
  (1.19,2.985,.512,1.909,1.442,2.188,-1.038,-.941,.759,1.586),
  (1.108,2.508,.428,1.627,1.121,1.589,-2.071,-.799,.274,1.62),
  (1.166,2.977,.438,1.976,1.44,2.599,-2.86,-2.674,1.525,2.467)][i]
 loc=(391+i*5.1,.105,357)
 def ring(y,w,b,f,rx,rz):
  out=[]
  for sx,sz,start in [(-1,-1,pi),(-1,1,pi/2),(1,1,0),(1,-1,-pi/2)]:
   for j in range(4):
    a=start+pi/2-j*pi/6
    out.append((sx*(w-rx)+rx*cos(a),y,(f-rz if sz>0 else b+rz)+rz*sin(a)))
  return out
 def shell(rows,col,cap=True):
  for a,b in zip(rows,rows[1:]):
   for j in range(len(a)):quad(a[j-1],a[j],b[j],b[j-1],col)
  if cap:poly(rows[-1],col)
 def skin(y,w,b,f,corner):return ring(y,w,b,f,corner*.78,corner)
 def line(points,r,c):
  for a,b in zip(points,points[1:]):beam(a,b,r,c)
 # Belt crease and contoured bonnet over flared wheel openings.
 Y=R*2+.072
 shell([skin(Y,W,-L+.025,L-.038,.31),skin(B-.084,W*1.005,-L+.061,L-.098,.35),skin(B,W*.953,-L+.117,L-.354,.414),skin(B+.041,W*.779,-L+.208,L-.461,.355)],pearl)
 for s in [-1,1]:
  # Wheel openings in the sheet metal, with shallow sills.
  edge=[(-L+.20,.398)]
  for z in [-ax,ax]:
   for j in range(13):
    a=j*pi/12
    edge.append((z-(R+.052)*cos(a),R+(R+.052)*sin(a)))
  edge.append((L-.20,.398))
  for (a,h),(b,k) in zip(edge,edge[1:]):
   quad((s*W*.974,h,a),(s*W*.974,k,b),(s*W,Y,b),(s*W,Y,a),pearl)
  box(s*W*.963,.426,0,.117,.118,2*(ax-R-.058),pearl,.037)
  for d in [-1,1]:
   box(s*.946*W,.681,d*(L-.254),.102,.494,.296,pearl,.039)
  beam((s*W*.907,B-.008,screen),(s*W*.802,H-.006,front),.112,pearl)
  beam((s*W*.906,B-.015,back+.092),(s*W*.798,H-.011,rear+.092),.18 if not coupe else .227,pearl)
  box(s*(W+.139),B+.099,screen-.281,.314,.148,.249,pearl,.071)
  for door in ([.22] if coupe else [.72] if van else [-.828,.288]):
   box(s*(W+.008),B-.162,door,.052,.052,.282,pearl,.019)
  if not van:
   line([(s*W*.55,B+.045,screen),(s*W*.652,B+.047,L-.6),(s*W*.56,B+.045,L-.469)],.029,pearl)
 # Rounded front and rear valances.
 for side in [-1,1]:
  # Connect the wheel well, bumper skin and brow behind the headlamps.
  box(0,(Y+.34)*.5,side*(L-.238),W*1.965,Y-.34,.486,pearl,.126)
  box(0,(Y+B-.146)*.5,side*(L-.216),W*1.928,B-.046-Y,.417,pearl,.111)
  box(0,.397,side*(L-.132),W*1.87,.11,.302,'292b2d',.071)
  box(0,.423,side*(L-.147),W*1.979,.149,.322,pearl,.08)
 shell([skin(H-.015,W*.849,rear-.047,front+.051,.184),skin(H+.051,W*.793,rear+.039,front-.015,.232),skin(H+.074,W*.685,rear+.17,front-.111,.204)],pearl)
 if pickup:
  for s in [-1,1]:box(s*W*.889,B+.075,-1.942,.183,.087,1.829,pearl,.036)
  box(0,B+.052,-L+.145,2*W*.918,.104,.185,pearl,.031)
 if cross or suv or coupe:box(0,H-.029,rear-.092,W*1.679,.09,.357,pearl,.043)
 finish(name+'Body',loc)
 # Wraparound glazing with raked windscreens.
 shell([skin(B+.019,W*.945,back,screen,.188),skin(H-.086,W*.843,rear-.036,front+.063,.189),skin(H,W*.828,rear,front,.151)],'324857')
 if not (pickup or van):box(0,H+.076,(rear+front)*.5,W*1.228,.024,(front-rear)*.599,'273744',.113)
 finish(name+'Glass',loc)
 box(0,.451,0,W*1.741,.183,2*L-.23,rubber,.108)
 if pickup:
  for s in [-1,1]:
   line([(s*.957,B+.114,-1.841),(s*.957,B+.699,-1.289),(s*.821,B+.786,-1.25),(0,B+.786,-1.25)],.09,chrome)
   beam((s*.964,B+.108,-1.239),(s*.964,B+.643,-1.288),.084,steel,8)
  box(0,B+.064,-1.931,1.683,.048,1.575,rubber)
  for j in range(11):box((j-5)*.143,B+.096,-1.929,.037,.031,1.45,'37393c')
  box(0,B+.131,-L+.161,W*1.82,.052,.214,dark)
  for side in [-1,1]:box(side*W*.89,B+.136,-1.879,.19,.049,1.681,black)
 if van:
  box(0,1.611,-L+.082,.032,1.842,.065,dark)
  box(.269,1.209,-L+.033,.214,.086,.119,dark)
 for s in [-1,1]:
  beam((s*(W-.035),B+.019,screen-.22),(s*(W+.141),B+.044,screen-.278),.086,rubber)
  box(s*(W+.14),B+.105,screen-.411,.255,.108,.025,'778998',.01)
  box(s*(W+.162),B+.072,screen-.152,.208,.041,.025,lens,.01)
  pillars=[-.076] if sed else ([-.824] if coupe else [1.007,-.95] if van else [-.049] if pickup else [-.052,-1.344])
  for z in pillars:
   beam((s*W*.95,B+.029,z),(s*W*.85,H,z-.096),.108,rubber)
   line([(s*W*.978,.495,z),(s*(W+.003),Y,z),(s*(W+.006),B-.10,z)],.014,'535454')
  line([(s*(W-.15),.323,-ax+R),(s*(W-.15),.323,ax-R)],.107,black)
  line([(s*W*.948,B+.052,back+.165),(s*W*.948,B+.052,screen-.173)],.038,chrome if not van else black)
  if not van:
   line([(s*W*.752,B+.07,screen-.034),(s*W*.243,B+.081,screen-.086)],.034,black)
  if suv or cross:
   box(s*.743,H+.116,(rear+front)*.5,.068,.074,(front-rear)*.866,steel)
   for z in [rear+.249,front-.245]:box(s*.743,H+.078,z,.082,.107,.176,black)
  if suv or pickup:
   box(s*W,.342,0,.308,.085,2*ax-2*R-.16,rubber,.037)
   box(s*(W+.146),.346,0,.041,.049,2*ax-2*R-.252,silver)
  for z in [-ax,ax]:
   def disk(x,w,ratio,c,n=20):beam((s*(W+x-w/2),R,z),(s*(W+x+w/2),R,z),R*2*ratio,c,n)
   disk(-.141,.294,1,'1b1c1f',24)
   disk(-.118,.285,.922,'242528')
   ratio=.635 if suv or pickup or van else .739
   disk(.019,.043,ratio,chrome)
   disk(.032,.046,ratio-.066,'282b30')
   disk(.054,.055,.201,'b7b8b8',12)
   for k in range(6 if suv or pickup else 5):
    a=k*pi*2/(6 if suv or pickup else 5)
    for j in [-1,1]:
     th=a+.123*j
     beam((s*(W+.071),R+cos(a)*R*.137,z+sin(a)*R*.137),(s*(W+.059),R+cos(th)*R*(ratio-.051),z+sin(th)*R*(ratio-.051)),.042 if not van else .064,chrome)
   pts=[(s*(W+.009),R+(R+.05)*sin(k*pi/13),z+(R+.05)*cos(k*pi/13)) for k in range(14)]
   line(pts,.092 if suv or cross or pickup else .045,'2f3032')
 # Distinct radiator patterns, lamps, plate recesses and lower air intakes.
 gw=[1.314,1.086,.975,1.414,.835,1.251][i]
 top=B-.099
 bottom=.65 if suv or pickup else .706
 if sed or cross or coupe:
  # Swept grille surround with a wider chin on the low coupe.
  lo=.471 if coupe else .589 if sed else .66
  profile=[(.47*gw,top),(.598*gw,top-.058),(.724*gw if coupe else .442*gw,lo+.065),(.57*gw if coupe else .364*gw,lo)]
  loop=profile+[(-x,y) for x,y in profile[::-1]]
  poly([(x,y,L+.028) for x,y in loop],'10151a')
  line([(x,y,L+.046) for x,y in loop+[loop[0]]],.035 if coupe else .047,black if coupe else chrome)
  for j in range(1,9):
   t=j/9
   box(0,lo+t*(top-lo),L+.053,gw*((1.24-.16*t) if coupe else (.751+.323*t)),.013,.013,'4c4e52' if sed else '323337')
  if cross:
   for side in [-1,1]:
    for j in range(4):box(side*(.062+j*.099),.5*(top+lo),L+.069,.032,top-lo-.064,.016,'a6a8a7')
  box(0,.445,L+.021,1.973,.086,.071,black,.033)
  box(0,.421,L+.064,1.745,.028,.023,steel)
 else:
  if van:bottom=1.043
  box(0,(top+bottom)/2,L+.013,gw+.119,top-bottom+.079,.079,chrome,.036)
  box(0,(top+bottom)/2,L+.042,gw,top-bottom,.054,'121416',.021)
  for j in range(5):
   box(0,bottom+.048+j*(top-bottom-.094)/4,L+.08,gw-.055,.041 if suv or pickup else .019,.032,silver if not van else steel)
  box(0,.511,L+.022,1.734,.188,.053,black,.02)
  box(0,.525,L+.061,1.681,.035,.04,steel)
 if pickup:
  box(0,1.175,-L-.039,.417,.127,.093,black,.027)
  box(0,1.174,-L-.089,.266,.057,.027,chrome)
  box(0,.378,-L-.045,2.24,.136,.151,silver,.069)
  for s in [-1,1]:box(s*.779,.458,-L-.041,.624,.054,.153,rubber,.012)
 if van:
  for s in [-1,1]:
   box(s*W,.572,0,.065,.151,2.86,dark,.032)
   box(s*W,1.135,-1.61,.054,.053,1.724,steel)
   box(s*W,1.25,.43,.082,.076,.29,rubber,.031)
 box(0,top-.103,L+.085,.203,.098,.041,'777c80',.02)
 box(0,top-.103,L+.109,.126,.041,.022,chrome)
 box(0,.522,-L-.014,1.903,.135,.061,dark,.025)
 box(0,top-.09,-L-.008,1.824,.048,.048,chrome)
 for s in [-1,1]:
  # Projectors, eyebrow, side marker and fog-light recess.
  edge=W*.94
  start=.5*gw+.051
  mid=(edge+start)*.5
  ht=.24 if suv or pickup or van else .151
  if sed or coupe or cross:
   a=start+.038
   rise=.069 if coupe else .046
   outline=[(a,top-.016),(edge,top+rise),(edge-.032,top-.082),(a+.067,top-.149)]
   poly([(x*s,y,L+.045) for x,y in outline],'141b21')
   line([(a*s,top-.017,L+.066),(s*(edge-.034),top+rise,L+.066),(s*edge,top+rise,-.149+L)],.024,lens)
   for j in range(3):
    box(s*(a+.123+j*.089),top-.074+.017*j,L+.057,.061,.048,.037,'bed4df',.016)
   line([(s*(edge-.051),top-.07,L+.062),(s*(edge-.04),top+.029,L+.061)],.027,'ffab38')
   if cross:
    box(s*.869,.699,L+.041,.249,.347,.067,'242426',.031)
    for j in range(3):box(s*.874,.619+j*.078,L+.081,.151,.039,.023,chrome)
   if coupe:
    box(s*.726,.434,0,.781,.165,2.231,black,.05)
    box(s*.924,.648,L+.061,.064,.234,.042,'202226',.018)
  else:
   box(s*mid,top-ht*.45,L-.034,edge-start+.036,ht,.165,'22262c',.034)
   for j in [.26,.62]:
    x=s*(start+j*(edge-start))
    beam((x,top-.46*ht,L+.038),(x,top-.46*ht,L+.064),.61*ht,'8a9398',12)
    beam((x,top-.46*ht,L+.062),(x,top-.46*ht,L+.071),.38*ht,'eaf2ff',12)
   box(s*mid,top+.011,L+.071,edge-start+.015,.031,.018,lens)
   box(s*edge,top-.39*ht,L+.061,.033,ht*.89,.019,lens)
   box(s*edge,top-.77*ht,L+.073,.033,.033,.01,'ffc15a')
  if suv or pickup:
   box(s*.941,.604,L+.022,.253,.226,.046,rubber,.022)
   box(s*.948,.61,L+.065,.181,.079,.031,chrome,.014)
   box(s*1.079,.621,L+.053,.033,.211,.024,chrome)
  elif coupe or sed:
   box(s*.81,.59,L+.058,.328,.123,.04,rubber,.018)
  box(s*.876,.564,L+.033,.226,.046,.033,white)
  box(s*.79,top-.091,-L-.024,.565,.18,.094,'7b1119',.044)
  box(s*.79,top-.058,-L-.079,.549,.069,.02,'fc3026')
  box(s*.914,top-.141,-L-.077,.228,.04,.024,cream)
  box(s*1.088,top-.072,-L+.157,.082,.144,.336,stop,.03)
  if suv or van or pickup:box(s*1.028,top-.242,-L-.069,.114,.368,.062,stop,.023)
  box(s*.871,.546,-L-.055,.251,.044,.027,stop)
  if not van:beam((s*.746,.331,-L+.12),(s*.746,.331,-L-.012),.113,steel,10)
 for side in [-1,1]:
  box(0,.764,side*(L+.105),.646,.207,.028,'181a1d')
 finish(name+'Trim',loc)
for index in range(6):build_car(index)

# Three-bay steel cantilever, open to the aisle on +Z. Curved tension membrane
# with stitched gores, perimeter piping, mast cap, trusses and padded feet.
def canopy():
 ivory='ebe6d9';beamcol='e6e2d6';rim='b3a795';base='756e64'
 anchor=(397,.25,370)
 def surface(u,v):
  r=(u*u+v*v+.017)**.5
  return V((5.957*u,4.624+2.346*(1-r*.744)**2+.197*(u*u-v*v)-.211*u*u*v*v,3.758*v))
 for i in range(-24,24):
  for j in range(-16,16):
   x=i/24;z=j/16
   quad(surface(x,z),surface(x,z+1/16),surface(x+1/24,z+1/16),surface(x+1/24,z),['e1cda6','e8d4ae','e2cfaa','e9d8b5'][(i//6)%4])
 for side in [-1,1]:
  for i in range(-24,24):
   a,b=surface(i/24,side),surface((i+1)/24,side)
   quad(a,b,b-V((0,.164,0)),a-V((0,.164,0)),'c6ad80')
   beam(a,b,.054,'fcf1d3',6)
  for i in range(-16,16):
   a,b=surface(side,i/16),surface(side,(i+1)/16)
   quad(a,b,b-V((0,.163,0)),a-V((0,.163,0)),'c6ad80')
   beam(a,b,.054,'fcf1d3',6)
 for j in range(-3,4):
  for i in range(-16,16):
   beam(surface(j/4,i/16),surface(j/4,(i+1)/16),.022,'b9a580')
 for j in range(12):
  a=j*pi/6
  for i in range(10):
   s=max(abs(cos(a)),abs(sin(a)))*10
   beam(surface(i*cos(a)/s,i*sin(a)/s),surface((i+1)*cos(a)/s,(i+1)*sin(a)/s),.027,'bfa983')
 tube(0,6.518,0,.576,.175,ivory,18,.25)
 tube(0,6.637,0,.131,.178,steel,12)
 finish('TensileRoof',anchor)
 for side in [-1,1]:
  x=side*5.806
  z=-3.46
  box(x,.099,z,.582,.198,.544,base,.061)
  box(x,.219,z,.496,.063,.527,steel)
  for i in [-1,1]:
   for j in [-1,1]:tube(x+i*.187,.291,z+j*.173,.066,.086,steel,6)
  tube(x,2.24,z,.231,4.19,ivory,12)
  tube(x,.817,z,.303,1.10,dark,12)
  for i in range(3):tube(x,.537+i*.307,z,.311,.149,'eeb62e',12)
  for h in [1.411,3.28,4.304]:tube(x,h,z,.292,.082,rim,12)
  box(x,4.234,.02,.181,.25,7.416,beamcol,.023)
  beam((x,2.68,z),(x,4.22,-.75),.167,beamcol,8)
  beam((x,3.365,z),(x,4.195,3.58),.106,beamcol,8)
  beam((x,3.071,z),(x-side*1.55,4.172,z),.146,ivory,8)
  for j in range(6):
   a=-3.36+j*1.159
   b=a+1.159
   beam((x,a*.119+3.791,a),(x,4.166,a+.58),.054,rim,6)
   beam((x,4.166,a+.58),(x,b*.119+3.791,b),.054,rim,6)
  for t in [-3.657,3.657]:
   box(x,4.24,t,.245,.32,.214,rim,.035)
   tube(x,4.31,t,.086,.15,ivory,8)
  box(0,4.229,side*3.649,11.97,.239,.154,beamcol)
  box(0,4.391,side*3.649,11.924,.049,.187,rim)
  for j in range(12):
   p=surface(side*j/12,0);q=surface(side*(j+1)/12,0)
   beam(p-V((0,.067,0)),q-V((0,.067,0)),.109,ivory,8)
 box(0,4.375,0,11.924,.171,.171,ivory)
 tube(0,5.31,0,.166,2.245,ivory)
 for d in [-1,1]:
  beam((0,6.221,0),(d*5.707,4.381,0),.047,rim,8)
  beam((0,6.221,0),(0,4.34,d*3.622),.067,ivory,8)
 for x in [-4,0,4]:
  box(x,4.241,.82,1.489,.087,.268,steel)
  box(x,4.196,.82,1.35,.036,.183,'fff3cf')
  box(x,4.324,.82,.112,.163,1.54,ivory)
 finish('ShadeFrame',anchor)
 box(0,.085,0,1.982,.17,.248,dark,.054)
 box(0,.182,0,1.912,.052,.163,'414247',.032)
 for d in [-1,1]:
  box(d*.622,.133,0,.476,.173,.254,yellow,.025)
  tube(d*.821,.208,0,.089,.031,steel,8)
 finish('BayStop',(397,.25,367))
canopy()
