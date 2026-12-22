# Outdoor plants, using the mesh builders from assets.py. Units and Y-up axes
# match the site. Keep the branch skeleton stable across viewing distances.
def plant_library():
 up=V((0,1,0))
 def radial(a):return V((cos(a),0,sin(a)))
 def stem(a,b,r0,r1,c,n):
  axis=(b-a).normalized()
  u=axis.cross(up if abs(axis.y)<.91 else V((1,0,0))).normalized()
  v=axis.cross(u)
  def ring(p,r):return [p+(u*cos(2*pi*i/n)+v*sin(2*pi*i/n))*r for i in range(n)]
  lo,hi=ring(a,r0),ring(b,r1)
  for i in range(n):quad(lo[i-1],lo[i],hi[i],hi[i-1],c)
 def placement(x,level):
  return (x+13*level,.14,324)
 def broadleaf(level):
  rng=random.Random(2026);U=rng.uniform
  bark=['73543c','75604b','62503e','65503b','86674f','78593e']
  # Root buttresses and a slightly fluted, tapering trunk.
  axis=[V(v) for v in [(0,-.19,0),(0,.26,.02),(.04,1.11,.024),(.125,2.22,-.01),(.065,3.22,-.064),(.15,4.11,.02),(.11,5.41,.14),(-.07,6.85,.25)]]
  n=[22,10,6][level]
  prev=None
  for k,(p,r) in enumerate(zip(axis,[.56,.397,.314,.282,.248,.201,.127,.04])):
   cur=[p+radial((i+.06*k)*2*pi/n)*r*(1+.086*sin(i*3.7+k*.5)+.05*sin(i*1.4)) for i in range(n)]
   if prev:
    for i in range(n):quad(prev[i],prev[i-1],cur[i-1],cur[i],bark[(i*13+i%5)%6])
   prev=cur
  if level==0:
   for i in range(8):
    u=radial(i*2.4)
    stem(axis[2]*.6,u*.66-up*.04,.129,.086,bark[i%6],6)
  clusters=[]
  for i in range(12):
   a=2.4*i+U(-.23,.23)
   h=i/11
   start=axis[3+i//4].lerp(axis[4+i//4],.22+(i%4)*.176)
   tip=radial(a)*U(1.42,2.09)*(1-.58*h**4)+up*(4.46+h*3.6+U(-.34,.32))
   elbow=start.lerp(tip,.53)+radial(a+U(-.84,.84))*.205-up*.219
   stem(start,elbow,.128,.089,bark[i%6],8 if level==0 else 5)
   stem(elbow,tip,.095,.048,bark[(i+1)%6],7 if level==0 else 4)
   for j in range(4):
    base=elbow.lerp(tip,.25*j+.24)
    theta=a+[-1.23,1.2,-.32,.54][j]+U(-.33,.33)
    end=base+radial(theta)*U(.43,1.02)+up*U(.47,1.45)
    knuckle=base.lerp(end,.52)+radial(theta+.58)*.17-up*.187
    if level<2:
     stem(base,knuckle,.048,.037,bark[(i+j)%6],5)
     stem(knuckle,end,.037,.016,bark[(i+j+1)%6],5)
    else:stem(base,end,.052,.018,bark[i%6],3)
    for k in range(6):
     anchor=knuckle.lerp(end,.18+.164*k)
     heading=theta+2.4*k+U(-.45,.45)
     center=anchor+radial(heading)*U(.35,.87)+up*U(-.08,.73)
     if level<2:stem(anchor,center,.023,.008,'67563b',4 if level==0 else 3)
     clusters.append((anchor,center,heading))
  finish('ShadeWood'+str(level),placement(391,level))
  # Slightly folded blades, with lighter new leaves on the outer shoots.
  palettes=[['30442a','364b28','405527','44582a','536533'],['476229','526927','617a32','516d31','738038'],['64832e','758c38','799442','899943','9da94c']]
  for idx,(root,p,a) in enumerate(clusters):
   rng.seed(203174+idx*37)
   exposure=((p.x*p.x+p.z*p.z)**.5-1.32)*.34+(p.y-5)*.145+U(-.26,.26)
   for j in range([7,5,3][level]):
    d=a+j*2.399+U(-.37,.37)
    u=radial(d)
    shoot=p+u*U(.21,.593)+up*U(-.36,.58)
    if level==0:stem(p,shoot,.009,.002,'736339',3)
    for k in range([8,4,1][level]):
     ratio=(k+.66)/[8,4,1][level]
     angle=d+(-1 if k%2 else 1)*U(.42,1.58)
     direction=radial(angle)
     start=p.lerp(shoot,ratio) if level<2 else p
     length=U(.207,.353)*[1,1.73,2.86][level]
     last=start+(direction+up*U(-.82,.79))*length
     mid=start.lerp(last,.48)+up*length*.115
     flank=(radial(angle+pi/2)+up*U(-.75,.75))*length*U(.18,.313)
     bright=exposure+U(-.41,.27)+ratio*.21
     col=rng.choice(palettes[0 if bright<.35 else 1 if bright<.89 else 2])
     if level==0:
      crease=mid-up*(length*.067)
      for sign in [-1,1]:
       wing=mid+flank*sign
       poly((start,wing,crease),col)
       poly((crease,wing,last),col)
     else:quad(start,mid+flank,last,mid-flank,col)
  finish('ShadeLeaves'+str(level),placement(391,level))
 def palm_model(level):
  rng=random.Random(415);U=rng.uniform
  def axis(t):return V((.242*t*t+.116*sin(3*t),9.18*t,.18*t-.21*sin(t*pi)))
  def radius(t):return .338+.14*math.exp(-t*19)+.086*t**7+.021*sin(16*t)
  # Ridges left by removed fronds. Rows spiral around the stem, staggering the
  # projecting cut faces so the silhouette breaks up even at the base.
  count=[28,16,9][level]
  rings=[47,26,9][level]
  for k in range(rings):
   t=k/rings;v=(k+1)/rings
   stem(axis(t)-up*.03,axis(v),radius(t),radius(v),'70503a' if k%2 else '614736',count)
  if level<2:
   num=10 if level==0 else 7
   for k in range(rings):
    t=(k+.25)/rings
    h=9.18/rings
    for j in range(num):
     a=(j+.53*k+U(-.076,.076))*2*pi/num
     u=radial(a);w=radial(a+pi/2)
     r=radius(t);center=axis(t)+u*r+up*U(-.018,.018)
     proj=U(.049,.119)+.131*t**8
     tip=center+u*proj+up*h*.45
     l=w*r*pi/num
     col=rng.choice(['947053','a5805b','876449','9a7857','876249','a07958'])
     for s in [-1,1]:
      outer=center+l*s-u*.034
      wing=tip+l*(s*.71)-up*h*.163-u*.023
      quad(center-up*h*.57-u*.03,outer,wing,tip,col)
      poly((outer,center+up*h*.875-u*.049,wing),'523d29')
      poly((tip,wing,center+up*h*.65-u*.026),rng.choice(['c09a6b','b99162','c7a377','af845c']))
     if level==0:
      for q in [-1,0,1]:
       start=center+l*(q*.23)-up*h*.33
       end=tip+l*(q*.29)-up*.008
       poly((start,end+l*.078,end-l*.057),rng.choice(['815b41','764d35','b38e6d']))
  crown=axis(1)
  for j in range([41,26,14][level]):
   a=j*2.399
   u=radial(a);v=radial(a+pi/2)
   p=crown+u*.24-up*(.83-j*.019)
   tip=p+u*U(.35,.62)+up*U(.27,.79)
   stem(p,tip,.209,.119,rng.choice(['8e6946','a17642','735734','927044']),5)
   poly((tip-v*.127,tip+up*.118,tip+v*.117,tip+u*.075-up*.055),'c49b5e')
  if level==0:
   # A few hanging fruit clusters under the crown.
   for i in range(4):
    a=i*2*pi/4+.48
    start=crown+up*.22
    outer=crown+radial(a)*1.1+up*.29
    stem(start,outer,.052,.032,'c89039',6)
    for j in range(8):
     end=outer+radial(2.4*j)*.169-up*U(.49,.94)
     stem(outer,end,.017,.009,'b67230',4)
     for k in range(6):
      f=outer.lerp(end,.36+k*.113)
      stem(f,f-up*.103,.053,.033,rng.choice(['b05c25','c6882e','a95719','dc9829']),5)
  finish('DateWood'+str(level),(391+13*level,.14,340))
  # Each frond has a bowed rachis and two rows of pinnae.
  for j in range(48):
   if level==2 and j%3==2:continue
   rng.seed(714+j*89)
   t=(j+.3)/48
   a=j*2.39996+U(-.19,.19)
   u=radial(a);v=radial(a+pi/2)
   reach=U(3.96,5.34)*(1-.76*t**3)*(.69 if j<6 else 1)
   top=U(3.44,4.65)
   low=U(3.29,4.42)
   drift=U(-.67,.67)
   def point(f):
    return crown+u*f*reach+v*drift*f*f+up*((t-.44)*.73+f*(1.28+top*t)-f*f*low*(1.09-t))
   palette=(['8b753e','8c793e','847345','a78e54'] if j<5 else
            ['435526','526326','606e2e','596b30'] if j<19 else
            ['546a34','637b39','6f853c','718137','526831'] if j<39 else
            ['758934','92a44a','7a933d','99a748'])
   rib='a38c47' if j<10 else '818945'
   steps=[13,8,5][level]
   for k in range(steps):
    stem(point(k/steps),point((k+1)/steps),.079-.073*k/steps,.079-.073*(k+1)/steps,rib,5 if not level else 3)
   N=[46,25,10][level]
   for side in (-1,1):
    for k in range(N):
     f=.143+.84*(k+U(.1,.83))/N
     p=point(f)
     tangent=(point(f+.01)-point(f-.01)).normalized()
     size=(.16+.63*sin(pi*f)**.64)*U(.81,1.18)
     blade=tangent*(.47+f*.41)+side*v*U(.52,.91)
     elbow=p+size*(blade*.54+up*U(.035,.26))
     end=p+size*(blade+up*U(-.48,.017))
     width=tangent*(U(.021,.039)*[1,2.19,5.3][level])
     col=rng.choice(palette)
     if level==0:
      quad(p-width*.34,p+width*.34,elbow+width,elbow-width,col)
      poly((elbow-width,elbow+width,end),col)
     else:poly((p-width,p+width,end),col)
  finish('DateLeaves'+str(level),(391+13*level,.14,340))
 for level in range(3):
  broadleaf(level)
  palm_model(level)
plant_library()
