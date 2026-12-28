# Headless Blender build. Design in browser axes (X, height, Z) then rotate to Z up.
import bpy, math, os, random, csv, struct, gzip
from mathutils import Vector as V
from math import pi,cos,sin
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(12)
red='b63d2d';rust='7c3027';dark='26282c';black='191a1b';tire='282727';yellow='f3ad22';grey='838383';silver='b3b4af';white='f2efdf';glass='284353';steel='626569';orange='ea581c';cream='e5e3dc';blue='234267'
models={};materials={}
def material(c):
 if c not in materials:
  a=bpy.data.materials.new(c)
  a.diffuse_color=tuple((int(c[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
  materials[c]=a
 return materials[c]
def reset():
 global verts,faces,colors
 verts=[];faces=[];colors=[]
def poly(points,c):
 idx=len(verts);verts.extend((p[0],-p[2],p[1]) for p in points);faces.append(tuple(range(idx,len(verts))));colors.append(c)
def quad(a,b,c,d,col):poly([a,b,c,d],col)
def finish(name,loc=(0,0,0)):
 m=bpy.data.meshes.new(name);m.from_pydata(verts,[],faces);m.update()
 cs=list(dict.fromkeys(colors))
 for c in cs:m.materials.append(material(c))
 m.polygons.foreach_set('material_index',[cs.index(c) for c in colors])
 obj=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(obj)
 obj.location=(loc[0],-loc[2],loc[1]);models[name]=obj
 reset()
reset()
def loft(a,b,c):
 poly(a[::-1],c);poly(b,c)
 for i in range(len(a)):quad(a[i-1],a[i],b[i],b[i-1],c)
def box(x,y,z,w,h,d,c,r=0):
 a=w*.5;b=d*.5
 vs=[(-a,-b),(-a,b),(a,b),(a,-b)] if not r else [(-a,-b+r),(-a,b-r),(-a+r,b),(a-r,b),(a,b-r),(a,-b+r),(a-r,-b),(-a+r,-b)]
 loft(*[[(x+i,y+t*h/2,z+j) for i,j in vs] for t in [-1,1]],c)
def beam(a,b,d,c,n=4,end=None):
 a=V(a);b=V(b);v=(b-a).normalized();u=v.cross(V((0,1,0)) if abs(v.y)<.99 else V((1,0,0))).normalized();w=v.cross(u)
 def ring(p,r):return [p+r*(u*cos(2*pi*i/n+pi/4)+w*sin(2*pi*i/n+pi/4)) for i in range(n)]
 r=d*(.7071 if n==4 else .5);loft(ring(a,r),ring(b,r if end is None else end/2),c)
def tube(x,y,z,d,h,c,n=24,end=None):beam((x,y-h/2,z),(x,y+h/2,z),d,c,n,end)
def rail(a,b,h,col):
 x,y,z=a;X,Y,Z=b;n=max(1,int((V(b)-V(a)).length/1.9))
 for t in [.52,1]:beam((x,y+t*h,z),(X,Y+t*h,Z),.063,col)
 for i in range(n+1):
  p=V(a).lerp(V(b),i/n);beam(p,p+V((0,h,0)),.062,col)
# 6 hollow longitudinal cores. Separate recessed chamfers produce shadow in each bore.
pts=[tuple(map(float,row)) for row in csv.reader(open('generated/hollowcore.csv'))]
for j in range(6):
 for i in range(16):
  a,b=[pts[j*16+k%16] for k in (i,i+1)]
  for s in [-1,1]:
   def pt(p,inner,z):return (p[inner*2],p[inner*2+1],s*z)
   q=[pt(a,0,7),pt(b,0,7),pt(b,1,7),pt(a,1,7)]
   poly(q if s==1 else q[::-1],'d1cfc9')
   q=[pt(a,1,7),pt(b,1,7),pt(b,1,6.73),pt(a,1,6.73)]
   poly(q if s==1 else q[::-1],'777573')
  quad((a[2],a[3],6.73),(b[2],b[3],6.73),(b[2],b[3],-6.73),(a[2],a[3],-6.73),'2d3033')
for s in [-1,1]:
 x=1.26*s
 quad((x,-.21,-7*s),(x,.21,-7*s),(x,.21,7*s),(x,-.21,7*s),'c3c2bd')
 y=.21*s
 quad((-1.26,y,7*s),(1.26,y,7*s),(1.26,y,-7*s),(-1.26,y,-7*s),'dfded9')
finish('Hollowcore',(142,.6,165))
# Batching silo with lap seams, discharge cone, valves, bracing, ladder cages and guardrails
tube(0,21,0,6,21,'f8f8f5',64)
tube(0,8.55,0,1.16,3.9,'bdbcb4',32,6)
for k in range(7):
 y=10.5+k*3.5
 tube(0,y,0,6.1,.12,'989690',40);tube(0,y+.08,0,6.14,.07,white,40)
for k in range(24):
 a,b=[2*pi*i/24 for i in [k,k+1]]
 for y in [31.5,32.15,32.72]:beam((2.94*cos(a),y,2.94*sin(a)),(2.94*cos(b),y,2.94*sin(b)),.063,steel)
 if k%2==0:box(2.94*cos(a),32.1,2.94*sin(a),.08,1.25,.08,steel)
for s in [-1,1]:
 for t in [-1,1]:
  box(2*s,5.4,2*t,.33,10.3,.33,silver)
  box(2*s,.46,2*t,.91,.6,.91,'aeaaa3')
  box(2*s,.85,2*t,.69,.18,.69,steel)
  for y in [1,5.65]:
   beam((2*s,y,2*t),(-2*s,y+4.6,2*t),.16,silver)
   beam((2*s,y,2*t),(2*s,y+4.6,-2*t),.14,silver)
  box(0,5.65,2*s,4.3,.27,.28,steel);box(2*s,5.65,0,.28,.27,4.3,steel)
 box(s*.394,17,3.19,.087,31,.082,steel)
for i in range(68):box(0,1.56+i*.455,3.19,.81,.055,.06,steel)
for i in range(16):
 y=4+i*1.83
 for k in range(6):beam(*[(.59*cos(a*pi/6),y,3.16+.65*sin(a*pi/6)) for a in (k,k+1)],.049,steel)
for a in [1,3,5]:box(.59*cos(a*pi/6),17.75,3.16+.65*sin(a*pi/6),.04,27.5,.04,steel)
tube(0,32.46,0,1.35,1.86,silver);tube(0,33.44,0,1.52,.13,steel)
tube(0,6.45,0,1.2,.46,orange)
tube(2.86,16.2,1.48,.22,31,steel,10);beam((2.86,31.7,1.48),(0,32,.2),.22,steel,10)
# Shallow cap, vent filter, flanged access hatch and air lines.
tube(0,31.67,0,6,.34,'dfddd5',48,.92)
for y in (31.96,32.51,33.29):tube(0,y,0,1.43,.075,'828787',24)
for k in range(16):
 a=k*pi/8
 box(.672*cos(a),32.89,.672*sin(a),.072,.71,.075,'d6d6ce')
tube(0,33.64,0,.79,.33,'b6bbb8')
tube(0,33.85,0,.96,.12,'f4f3ed')
tube(-1.68,31.88,.48,1.07,.33,steel)
tube(-1.68,32.09,.48,1.2,.11,'eeeae0')
for i in range(10):
 a=i*pi/5
 tube(-1.68+.49*cos(a),32.16,.48+.49*sin(a),.068,.065,steel,6)
tube(1.27,32.05,-1.38,.47,.68,silver,12)
tube(1.27,32.43,-1.38,.76,.09,steel,12)
for s in (-1,1):
 for t in (-1,1):
  for y in (1.03,5.65,10.18):
   box(2*s,y,2*t,.43,.55,.44,'8a9190')
   for dx in (-.135,.135):
    for dy in (-.17,.17):
     beam((2*s+dx,y+dy,2.21*t),(2*s+dx,y+dy,2.26*t),.072,'505458',6)
  box(2*s,10.39,2*t,.84,.17,.82,steel)
 for y in (3.3,7.95):
  box(2*s,y,0,.21,.49,.46,'969995')
  box(0,y,2*s,.46,.49,.21,'969995')
 tube(s*.31,16.15,-3.12,.145,30.4,'b9bdbd',10)
 beam((s*.31,31.35,-3.12),(s*.31,31.92,-2.6),.155,steel,10)
 for i in range(7):
  y=10.5+i*3.5
  box(s*.31,y,-3.09,.24,.125,.31,steel)
  tube(2.86,y,1.48,.3,.137,'a5a8a8',10)
for k in range(8):
 a=k*pi/4
 beam((2.98*cos(a),10.5,2.98*sin(a)),(.59*cos(a),6.67,.59*sin(a)),.074,'999993')
finish('Silo',(217,0,143))
exec(compile(open('batching.py').read(),'batching.py','exec'))
# Red truss portal, twin end carriages, ladder, cabin and maintenance platforms
for s in [-1,1]:
 x=s*28
 for k in [-1,1]:
  box(x,1.08,k*4.92,1.25,.87,4.55,rust)
  for i in [-1,1]:
   z=k*4.92+i*1.5
   beam((x-.5,.77,z),(x+.5,.77,z),1.12,dark,12)
   beam((x-.7,.77,z),(x+.7,.77,z),.57,steel,12)
  beam((x,1.44,k*6),(x,17.95,k*1.52),.51,red)
  beam((x-.78*s,1.44,k*6),(x-.78*s,17.95,k*1.52),.28,rust)
  for j in range(8):
   y=1.4+j*2.05;z=k*(6-j*.56)
   beam((x,y,z),(x-.78*s,y+2.05,z-.56*k),.13,red)
   beam((x,y,z),(x-.78*s,y,z),.17,red)
   if j>3:beam((x,y,z),(x,y+2.05,-z+.56*k),.155,red)
  box(0,18,k*1.55,66,.44,.41,rust)
  box(0,21.86,k*1.55,66,.27,.27,red)
  box(0,22.1,k*1.55,66,.16,.145,steel)
 box(x,17.52,0,1.8,.67,4.4,rust)
 box(x,1.8,0,.43,.45,12,red)
 for i in range(22):
  a=i*3-33
  beam((a,18,s*1.55),(a+1.5,21.86,s*1.55),.198,red)
  beam((a+1.5,21.86,s*1.55),(a+3,18,s*1.55),.198,red)
  beam((a,18,s*1.55),(a+3,18,-s*1.55),.132,rust)
  box(a,18,0,.21,.2,3.1,red)
 box(0,18.17,s*2.1,66,.13,1.08,steel)
 rail((-32.98,18.25,s*2.56),(32.98,18.25,s*2.56),1.21,red)
 for k in [-.4,.4]:beam((x+k,2,6.52),(x+k,18.3,2.35),.086,grey)
 for i in range(38):box(x,2+i*.433,6.52-i*.111,.83,.055,.066,silver)
box(-24,16.46,1.46,2.6,3.15,2.85,'d2c2a8',.18)
box(-24,16.55,1.46,2.66,1.8,2.91,glass,.16)
for i in [-1,0,1]:box(-24+i*1.23,16.55,1.46,.09,1.81,2.98,cream)
box(-24,17.86,1.46,2.98,.18,3.28,red)
box(-24,14.8,1.46,3,.19,3.21,steel)
finish('Gantry',(258,0,329))
box(0,22.56,0,4.8,.56,4.25,red)
box(0,23.28,-.6,4.25,1.03,2.7,yellow)
for s in [-1,1]:
 beam((-1.58,22.1,s*.79),(1.58,22.1,s*.79),.8,dark,16)
 rail((-2.36,22.8,2*s),(2.36,22.8,2*s),1,red)
finish('Trolley',(258,0,329))
box(0,0,0,2.28,.93,1.12,yellow,.15)
for i in range(6):box(-.88+i*.35,0,0,.13,.88,1.15,dark)
for s in [-1,1]:
 beam((s*.56,-.22,0),(s*4.47,-1.85,0),.095,steel,8)
 box(4.47*s,-2.37,0,.17,1.21,2.87,yellow)
 box(4.47*s,-2.98,0,.33,.13,2.79,dark)
box(0,-1.85,0,10.7,.32,.46,yellow)
box(0,-1.68,0,10.78,.08,.64,rust)
finish('LiftingBeam',(258,12,329))
# Articulated flatbed tractor, cab and drive wheels. Fifth wheel at the origin.
box(0,1.16,1.7,2.6,.68,8,dark,.12)
box(0,2.74,3.66,3.52,3.97,3.72,white,.22)
box(0,4.8,3.48,3.45,.55,3.45,cream,.45)
box(0,5.13,3.43,3.05,.29,2.77,white,.45)
box(0,3.7,4.24,3.56,1.39,2.69,glass,.24)
box(0,4.43,5.25,3.58,.155,1.08,dark,.11)
box(0,2.03,5.52,2.86,1.8,.28,dark,.12)
for j in range(6):box(0,1.51+j*.23,5.68,2.69,.072,.11,steel)
box(0,1,5.41,3.64,.6,.69,white,.15)
box(0,1,5.79,1.8,.33,.1,black)
box(0,1,5.85,.72,.21,.06,yellow)
for s in [-1,1]:
 x=s*1.69
 box(s*1.43,1.25,5.73,.65,.41,.16,'e4e9d8',.06)
 box(s*1.65,1.3,5.82,.15,.3,.05,orange)
 box(s*1.59,3.56,5.42,.18,1.7,.24,white)
 box(s*1.78,3.68,3.16,.12,1.42,.22,white)
 box(s*1.78,2.76,3.3,.08,.12,.44,dark)
 box(s*1.79,2.29,3.66,.08,.26,3.33,red)
 for z in [-1.19,.98]:
  box(x*.87,1.68,z,1.04,.26,1.92,steel,.12)
 box(x,1.55,2.67,.49,1.63,1.3,steel)
 for j in range(3):box(x,1+j*.41,2.65,.61,.12,1.19,silver)
 for y in [3.17,4.18]:beam((x,y,5.12),(s*2.15,y,5.21),.1,dark)
 box(s*2.15,3.67,5.21,.42,1.21,.32,dark,.12)
 box(s*2.15,3.67,5.03,.34,1.06,.08,silver)
 tube(x*.8,3.3,1.45,.3,3.4,silver,10)
 box(s*.7,3.15,5.61,1.29,.06,.06,dark)
 for j in range(4):box(x,2.9+.32*j,2.4,.22,.09,.58,steel)
box(0,2.74,1.74,1.91,.82,.16,glass)
# Fifth wheel turntable, rear cab service panel, coiled lines and roof markers
tube(0,1.657,0,1.372,.335,steel)
tube(0,1.851,0,1.724,.108,black)
for i in range(3):
 x=(i-1)*.299
 for j in range(36):
  def coil(t):return (x+.087*cos(t*pi/3),3.21-.854*t/36+.087*sin(t*pi/3),1.731-.948*t/36)
  beam(coil(j),coil(j+1),.043,[red,black,yellow][i],6)
for k in [-1,1]:
 for i in range(3):box(k*(.63+.24*i),4.974,5.204,.164,.084,.086,orange)
 for i in range(6):box(k*.483,2.911+.18*i,1.607,.172,.034,.086,steel)
 box(k*1.777,3.632,2.443,.102,1.15,.874,'223648',.035)
 box(k*1.523,2.698,5.633,.321,.42,.063,white)
finish('Tractor',(187,.15,305))
for s in [-1,1]:
 def axle(d,w,x,c,n=20):beam((s*(x-w/2),0,0),(s*(x+w/2),0,0),d,c,n)
 axle(1.46,.63,1.49,tire);axle(1.34,.68,1.49,black);axle(.94,.7,1.5,silver)
 axle(.68,.72,1.51,steel);axle(.46,.74,1.53,'9a9994')
 for j in range(8):
  a=j*pi/4
  beam((s*1.87,.286*sin(a),.286*cos(a)),(s*1.92,.286*sin(a),.286*cos(a)),.077,dark,6)
finish('Axle',(187,.88,309))
# Green extrusion machine
box(0,1,0,4.65,1.68,6.8,'488429',.18)
box(0,1.4,2.6,4.59,1.93,2.83,'c1bfb0',.12)
for i in range(7):
 x=(i-3)*.58
 box(x,1.1,4.08,.31,.85,.26,grey)
 beam((x,1.37,4.13),(x,1.37,4.38),.25,steel,8)
for s in [-1,1]:
 box(2.25*s,2.8,-1.55,.18,3.44,.18,'66a234')
 beam((s*2.25,2,.86),(s*2.25,4.5,-.33),.21,'559935')
 for i in range(7):box(s*2.34,1.2,-2.63+i*.24,.095,.8,.11,steel)
box(0,4.53,-1.69,4.8,.23,3.4,'589328')
tube(1.79,4.89,-.6,.26,.54,orange)
finish('Extruder',(142,0,187))
# Casting shop assemblies. The casting surface is +1.20 from the floor.
iron='495960'; oxide='97543a'; teal='176d74'; oak='c99962'
for wood in [False,True]:
 for x in [-4.6,-2.3,0,2.3,4.6]:
  for s in [-1,1]:
   box(x,.51,s*1.82,.29,1,.3,iron)
   box(x,.06,s*1.82,.55,.12,.56,steel)
   beam((x,.16,s*1.82),(x,.95,s*.4),.12,grey)
  box(x,.92,0,.32,.24,4.6,steel)
 for s in [-1,1]:
  box(0,.78,s*1.96,10,.24,.12,teal)
  box(0,1.33,s*2.15,10,.35,.13,oak if wood else oxide)
  box(0,1.5,s*2.15,10,.05,.15,'efd2a1' if wood else silver)
  box(s*4.93,1.33,0,.14,.36,4.26,oak if wood else oxide)
  for i in range(-6,7):
   box(i*.78,1.26,s*2.26,.105,.49,.12,iron)
   box(i*.78,1.54,s*2.17,.115,.064,.34,grey)
   tube(i*.78,1.61,s*2.29,.087,.13,yellow,8)
 box(0,1.12,0,10,.16,4.36,'dfc697' if wood else steel)
 finish('TimberForm' if wood else 'SteelForm',(280 if not wood else 427,.14,201 if not wood else 278))
# Reinforced mesh, stirrups and cast-in lifting eyes
for j in range(-5,6):beam((-4.8,1.29,j*.38),(4.8,1.29,j*.38),.09,'6d4434',8)
for i in range(-13,14):
 x=i*.359
 beam((x,1.38,-2),(x,1.38,2),.081,'845038',8)
 for s in [-1,1]:
  beam((x,1.36,s*1.86),(x,1.85,s*1.86),.06,oxide,6)
  beam((x,1.85,s*1.86),(x,1.85,s*1.64),.06,iron,6)
for s in [-1,1]:beam((-4.75,1.77,s*1.8),(4.75,1.77,s*1.8),.095,'754937',8)
finish('Reinforcement',(280,.14,201))
# Cross-slide with gear motor and control pendant
for s in [-1,1]:
 box(0,1.18,s*2.75,.42,2.36,.4,teal,.05)
 box(0,.42,s*2.75,1.29,.38,.52,yellow,.08)
 for k in [-1,1]:beam((k*.4,.24,s*2.45),(k*.4,.24,s*3.04),.38,iron,16)
 beam((0,2.36,s*2.75),(0,2.76,s*2),.13,iron)
box(0,2.78,0,.61,.47,6.1,yellow,.07)
box(0,2.52,0,.49,.09,5.9,steel)
box(0,2.98,2.51,.67,.53,.86,teal,.11)
box(0,1.86,2.99,.77,.88,.27,cream,.04)
box(0,1.99,3.13,.57,.31,.04,glass)
for i,c in enumerate(['4da94f',dark,red]):beam((i*.22-.22,1.63,3.12),(i*.22-.22,1.63,3.22),.125,c,12)
finish('Slide',(280,.14,201))
box(0,2.74,0,.78,.77,.68,iron,.12);tube(0,2.14,0,.43,.63,orange,16)
tube(0,1.78,0,.25,.18,silver,12,.41)
for i in range(4):tube(0,2.14+i*.085,0,.46,.038,dark,16)
finish('Tool',(280,.14,201))
# panel spreader and hopper
tube(0,3.95,0,.72,2.06,'d28818',24,2.92)
tube(0,5.58,0,2.92,1.2,'eeb534',24)
for y in [4.99,6.2]:tube(0,y,0,3.07,.11,iron,24)
tube(0,6.25,0,2.84,.02,steel,24);tube(0,2.77,0,.8,.45,iron)
for s in [-1,1]:
 beam((s*1.3,6.23,0),(s*.4,7.34,0),.13,iron)
 box(s*1.2,5.5,0,.4,.77,.74,teal)
 box(0,5.58,s*1.47,1.55,.49,.07,cream)
box(0,7.34,0,1.3,.27,.45,yellow)
finish('Hopper',(280,.14,180))
# Open pan mixer, shaft, blades and motor
for i in range(32):
 a=2*pi*i/32;b=a+pi/16
 def wall(t,r,y):return (r*sin(t),y,r*cos(t))
 for r,y,R,Y,col in [(2.37,.62,2.37,1.8,teal),(2.37,1.8,2.21,1.8,silver),(2.21,1.8,2.21,.62,steel)]:
  quad(wall(a,r,y),wall(b,r,y),wall(b,R,Y),wall(a,R,Y),col)
 if i%4==0:
  box(sin(a)*2,.36,cos(a)*2,.34,.72,.34,iron)
  tube(2.29*sin(a),1.84,2.29*cos(a),.1,.11,steel,8)
tube(0,.66,0,4.76,.18,dark);tube(0,1.35,0,4.42,.25,'bdb5a6',40)
box(0,2.6,0,.48,.27,5.5,yellow)
for s in [-1,1]:box(0,1.27,s*2.59,.49,2.55,.35,iron)
tube(0,2.81,0,1,.32,iron);tube(0,3.46,0,.91,1,teal)
for j in range(7):tube(0,3.14+j*.1,0,1.04,.042,'28858d')
tube(0,4.02,0,.88,.16,steel)
finish('Pan',(427,.14,293))
tube(0,1.96,0,.47,1.18,silver)
for k in range(3):
 a=k*pi*2/3;x=1.87*cos(a);z=1.87*sin(a)
 beam((0,2.05,0),(x,2.05,z),.19,yellow)
 beam((x,2.05,z),(x,1.45,z),.14,steel)
 beam((x*.65,1.56,z*.65),(x,1.56,z),.25,iron)
finish('Agitator',(427,.14,293))
# Eight-point star openwork framed in a rectangular GRC panel
ivory='fff9e9'
def rib(a,b,w=.072):
 beam((a[0],a[1],0),(b[0],b[1],0),w,ivory)
for j in range(3):
 for i in range(7):
  x=(i-3)*1.32;y=(j+.5)*1.32
  def star(k):
   a=k*pi/8;r=.66 if k%2==0 else .39
   return (x+r*cos(a),y+r*sin(a))
  for k in range(16):rib(star(k),star(k+1),.087)
  for a in [-1,1]:
   for b in [-1,1]:rib((x+a*.4667,y+b*.4667),(x+a*.66,y+b*.66))
for s in [-1,1]:
 box(s*4.67,1.98,0,.15,4.22,.19,ivory)
 box(0,1.98+s*2.04,0,9.29,.14,.19,ivory)
finish('Mashrabiya',(427,.7,248))
# Cast architectural trim with stepped archivolts
for r,w,d in [(1.91,.44,.28),(2.15,.12,.39),(1.68,.11,.4),(2.28,.13,.47),(1.55,.14,.48)]:
 for s in [-1,1]:box(s*r,1.42,0,w,2.84,d,cream)
 for i in range(28):
  a=pi*i/28;b=a+pi/28
  def ar(t,v,z):return ((r+v)*cos(t),2.84+(r+v)*sin(t),z)
  loft(*[[ar(t,v,z) for t,v in [(a,-w/2),(a,w/2),(b,w/2),(b,-w/2)]] for z in [-d/2,d/2]],ivory)
finish('Arch',(436,.17,248))

# Shop operator in coveralls, goggles, helmet, gloves and reflective vest.
def oval(x,y,z,w,h,d,col,lean=0):
 def ring(v):
  return [(x+w*.5*cos(v)*cos(i*pi/7),y+h*.5*sin(v),z+d*.5*cos(v)*sin(i*pi/7)+sin(v)*lean) for i in range(14)]
 for i in range(-3,3):
  a=ring(i*.514);b=ring((i+1)*.514)
  for j in range(14):quad(a[j],b[j],b[j-1],a[j-1],col)
suit='434854';skin='995d41';reflect='e8f0be'
for s in [-1,1]:
 x=s*.176;z=s*.14
 box(x,.1,z+.07,.254,.2,.444,'272627',.06)
 beam((x,.19,z),(x,.67,z*.8),.244,suit,10,.28)
 beam((x,.52,z*.8),(s*.14,1.06,0),.28,suit,10,.326)
 beam((x,.32,z),(x,.39,z),.257,reflect,10)
oval(0,1.18,0,.62,.77,.43,suit)
box(0,1.35,0,.63,.61,.45,orange,.13)
for y in [1.18,1.31]:box(0,y,0,.64,.059,.46,reflect,.13)
for s in [-1,1]:
 box(.166*s,1.5,0,.073,.34,.47,reflect)
 oval(s*.35,1.54,0,.265,.27,.288,suit)
 a=(.408*s,1.23,.16)
 beam((.356*s,1.58,0),a,.26,suit,10,.193)
 beam(a,(.25*s,1.4,.49),.212,suit,10,.16)
 oval(.24*s,1.4,.482,.18,.168,.23,black)
box(0,1.38,.52,.51,.29,.043,'393737',.02)
tube(0,1.76,0,.2,.24,skin)
oval(0,1.93,.045,.402,.49,.42,skin,.06)
oval(0,1.981,.156,.421,.155,.269,'253346')
oval(0,1.866,.233,.278,.208,.108,'cad2ce')
oval(0,2.108,.04,.493,.363,.534,'1d67bb')
tube(0,2.079,.093,.564,.049,'2d83d6')
box(0,2.224,.05,.099,.151,.35,'226cc2',.025)
finish('Operator',(286,.16,201))
# Restrained material drums, handles and ribs
for k in [-1,1]:
 for l in [-1,1]:
  x=.497*k;z=.497*l
  tube(x,.87,z,.916,1.34,teal)
  for y in [.23,.62,1.12,1.53]:tube(x,y,z,.947,.05,iron)
  tube(x,.87,z,.922,.35,cream);tube(x+.3,1.574,z,.105,.06,grey,8)
for i in range(7):box(i*.291-.87,.145,0,.25,.104,2.06,oak)
for s in [-1,0,1]:box(0,.05,s*.91,2,.1,.2,oak)
finish('Drums',(439,.16,247))

# Hollowcore line in the coordinate frame of the rails. Forward travel is +Z.
green='57a63b';vine='347226';pine='29492d';enamel='e0dacb';iron='414345'
def hose(points,d=.06,c=black):
 for a,b in zip(points,points[1:]):beam(a,b,d,c,8)
def stud(x,y,z,d=.08):
 beam((x,y,z+.01),(x,y,z-.06),d,steel,6)
# Die carrier, sloped access hood, six drive ports. The side frames are open.
box(0,.84,.24,3.28,.77,4.35,vine,.1)
box(0,.79,-2.03,3.28,.67,1.53,enamel,.06)
box(0,.51,-2.80,2.74,.09,.19,iron)
for s in [-1,1]:
 x=1.69*s
 box(x,.56,0,.23,.41,5.64,green,.04)
 box(x,.4,0,.27,.07,5.62,pine)
 box(x,1.37,.79,.16,1.29,2.98,green)
 box(x+s*.1,1.38,.52,.04,.81,1.75,pine)
 for j in range(14):box(x+s*.14,1.39,-.3+j*.126,.044,.77,.041,green)
 for j in range(7):box(x+s*.17,1.08+j*.103,.51,.024,.024,1.78,green)
 for z in [.11,2.57]:
  box(x,2.4,z,.14,3.53,.136,green)
 beam((x,1.4,-1.72),(x,4.16,-.37),.13,green)
 beam((x,4.16,-.43),(x,4.16,2.66),.15,green)
 box(x,1.37,-2,.09,.42,1.29,enamel)
 box(x,2.2,.61,.33,.39,.57,cream,.04)
 for z in [-2.13,2.13]:box(x,.49,z,.36,.28,.93,green)
 for z in [2.31,2.61]:box(x+s*.12,2.35,z,.064,3.49,.061,silver)
 for j in range(9):box(x+s*.13,.69+j*.37,2.46,.065,.05,.37,steel)
 beam((x,1.8,1.6),(x,2.51,1.6),.17,iron,10)
 for z in [-.3,2.6]:box(0,4.16,z,3.48,.136,.135,green)
 for z in [-1.05,-1.45]:box(x,1.48,z,.14,.08,.15,grey)
box(0,4.195,1.13,3.59,.095,3.16,green)
tube(-1.44,4.34,-.14,.15,.27,orange)
for i in range(6):
 x=(i-2.5)*.45
 box(x,.82,-2.811,.364,.31,.08,silver,.02)
 for dx in [-.13,.13]:
  for y in [.722,.93]:stud(x+dx,y,-2.856,.056)
 beam((x,.82,-2.83),(x,.82,-2.97),.192,iron,12)
 beam((x,.82,-2.975),(x,.82,-2.99),.106,black,12)
 box(x,.48,-2.88,.14,.19,.18,grey)
for i in range(3):
 x=(i-1)*1.089
 beam((x,1.09,-2.79),(x,1.98,-.71),.12,enamel)
 # Individual hatch panels
 a=[(x-.536,1.09,-2.82),(x+.536,1.09,-2.82),(x+.536,1.98,-.69),(x-.536,1.98,-.69)]
 loft(a,[(u,v+.093,w) for u,v,w in a],enamel)
 hose([(x-.18,1.56,-1.91),(x-.18,1.71,-1.91),(x+.18,1.71,-1.91),(x+.18,1.56,-1.91)],.042)
 for dx in [-.34,.34]:box(x+dx,1.994,-.83,.18,.077,.12,grey)
for s in [-1,1]:
 x=s*1.637
 a=[(x,1.09,-2.82),(x,1.09,-.69),(x,2.05,-.69)]
 loft(a[::s],[(u+s*.068,v,w) for u,v,w in a[::s]],enamel)
for i in range(3):
 x=(i-1)*.81
 box(x,1.96,.41,.7,.23,1.92,silver)
 tube(x,2.55,.48,.56,1,iron)
 for k in range(8):tube(x,2.27+.078*k,.48,.6,.036,steel)
 hose([(x,3,.48),(x,3.32,.45),(x+.16,3.47,.14),(x+.31,3.3,-.14),(x+.31,2,-.35)],.085)
box(0,2.5,1.93,2.7,1.17,1.02,green,.12)
box(0,3.096,1.93,2.41,.06,.78,'655e52')
box(-1.82,2.15,1.24,.25,.92,.72,enamel)
box(-1.956,2.29,1.24,.04,.398,.51,glass)
for i,c in enumerate([green,black,red]):beam((-1.94,1.91,1.06+i*.18),(-2.046,1.91,1.06+i*.18),.116,c,12)
finish('HCExtruder',(135,.46,225))
# Flanged rail roller with asymmetric hub bolts.
for r,d,c in [(.514,.198,iron),(.391,.22,silver),(.287,.234,steel),(.15,.25,dark)]:
 beam((-d/2,0,0),(d/2,0,0),r,c,24)
for k in range(5):
 y=.112*sin(2*pi*k/5);z=.112*cos(2*pi*k/5)
 beam((-.129,y,z),(.129,y,z),.048,cream,6)
finish('RailRoller',(133.3,.715,223))
# Saw portal with two guide rods and rack, sliding and plunging head.
for s in [-1,1]:
 x=1.69*s
 box(x,.44,0,.36,.42,3.09,orange,.055)
 box(x,1.55,.51,.326,2.27,.58,orange)
 box(x,1.13,-.57,.21,1.12,.33,iron)
 beam((x,.53,-1.26),(x,2.44,.56),.185,orange)
 for z in [-1.08,1.08]:box(x,.52,z,.44,.14,.7,steel)
 for y in [2.03,2.41]:stud(x,y,.214)
 box(x,.91,-1.12,.23,.44,.22,cream)
box(0,2.71,.55,4.42,.55,.65,orange,.056)
for y in [2.21,2.55]:beam((-2.14,y,.103),(2.14,y,.103),.115,silver,12)
box(0,3.046,.55,4.55,.16,.71,iron)
for i in range(23):box((i-11)*.19,2.059,.425,.087,.14,.103,silver)
box(-1.972,1.71,.69,.331,1.06,.92,cream,.06)
box(-2.147,1.88,.69,.034,.447,.681,glass)
for i,c in enumerate([red,green,steel]):beam((-2.1,1.41,.46+i*.235),(-2.22,1.41,.46+i*.235),.15,c,12)
tube(-1.93,3.25,.56,.16,.38,yellow)
finish('SawPortal',(135,.46,250))
# Half-round upper guard and water manifolds
for i in range(26):
 a=i*pi/26;b=a+pi/26
 loft(*[[(r*cos(q),r*sin(q),z) for q,r in [(a,.73),(a,.924),(b,.924),(b,.73)]] for z in [-.159,.155]],orange)
for s in [-1,1]:
 box(s*.79,.084,-.021,.18,.25,.36,yellow)
 beam((s*.746,.02,0),(s*.51,-.23,0),.064,blue,8)
 beam((s*.31,.4,.214),(s*.31,1.33,.214),.127,silver,12)
 box(s*.5,.37,.26,.17,.65,.17,steel)
beam((0,0,.18),(0,0,.98),.605,teal,24)
for j in range(8):beam((0,0,.41+j*.062),(0,0,.44+j*.062),.655,iron,24)
box(0,.73,.26,1.21,.24,.48,iron)
box(0,.29,-.138,.58,.59,.165,orange,.06)
for x in [-.21,.21]:stud(x,.372,-.216)
finish('SawGuard',(135,1.28,250))
beam((0,0,-.043),(0,0,.043),1.57,'91999c',72)
for i in range(40):
 a=i*pi/20
 beam((.811*cos(a),.811*sin(a),0),(.811*cos(a+.134),.811*sin(a+.134),0),.085,'585c60')
 if i%4==0:beam((.626*cos(a),.626*sin(a),-.047),(.626*cos(a),.626*sin(a),-.069),.068,iron,10)
for d,c,z in [(.69,grey,-.084),(.45,iron,-.12),(.274,silver,-.17)]:
 beam((0,0,0),(0,0,z),d,c,16)
for j in range(6):stud(.169*cos(j*pi/3),.169*sin(j*pi/3),-.124,.064)
finish('DiamondBlade',(135,1.28,250))
# Bridge and end trucks, yellow girders, guard rails, conductor line
for s in [-1,1]:
 z=1.04*s
 box(0,.81,z,24.89,1.242,.628,'f3b61e')
 for y in [.21,1.415]:box(0,y,z,25,.112,.773,'ca8517')
 for j in range(-9,10):box(j*1.27,.776,z,.083,1.106,.731,yellow)
 box(0,1.48,z,24.76,.11,.147,iron)
 box(12*s,.212,0,.66,.515,3.91,iron)
 for k in [-1,1]:beam((11.64*s,.165,k*1.59),(12.37*s,.165,k*1.59),.475,grey,18)
box(0,1.38,1.935,24.8,.139,.966,iron)
rail((-12.3,1.44,2.36),(12.3,1.44,2.36),1.09,yellow)
for i in range(12):
 x=i*2-12
 hose([(x,1.35,1.62),(x+.38,.65,1.62),(x+1,.51,1.62),(x+1.62,.65,1.62),(x+2,1.35,1.62)],.048)
finish('HCBridge',(129,10.36,271))
box(0,1.71,0,3.1,.36,2.67,iron)
beam((-1.34,2.28,0),(.74,2.28,0),.84,yellow,24)
beam((.74,2.28,0),(1.37,2.28,0),.682,teal,16)
for i in range(18):
 x=-1.26+.1*i;beam((x,2.28,0),(x+.036,2.28,0),.859,steel,16)
for s in [-1,1]:
 box(1.17*s,1.035,0,.26,1.25,1.25,orange)
 beam((s*1.36,.59,0),(s*.96,.59,0),.57,iron,16)
finish('HCWinch',(135,10.36,271))
box(0,1.46,0,.47,.57,10.45,yellow)
for y in [1.18,1.75]:box(0,y,0,.66,.074,10.58,'cf8b14')
for s in [-1,1]:
 z=s*4.51
 box(0,1.04,z,2.99,.276,.67,iron)
 box(0,1.32,z,.84,.83,.866,'e1a426')
 for k in [-1,1]:
  beam((.33*k,1.35,z),(1.37*k,.56,z),.18,yellow)
  box(k*1.346,.35,z,.161,.86,.82,yellow)
  box(k*1.284,.055,z,.266,.15,.83,iron)
  stud(k*1.344,.44,z-.416,.131)
 beam((0,1.75,s*3.86),(0,3.28,.25*s),.067,iron,8)
box(0,3.48,0,.924,.62,.72,yellow,.09)
for s in [-1,1]:
 beam((s*.46,3.52,-.382),(s*.46,3.52,.382),.48,iron,20)
finish('HCClamps',(135,.7,271))

# Batching plant. One module is instanced twice. Coordinates relative to mixer center.
paint='dd461c';lip='fd6223'; oxide='a5351a';slate='37444b';railgold='f3b02c'
def chute(y,Y,w,d,W,D,x=0,z=0,c=paint):
 def ring(y,w,d):return [(x-w/2,y,z-d/2),(x-w/2,y,z+d/2),(x+w/2,y,z+d/2),(x+w/2,y,z-d/2)]
 a=ring(y,w,d);b=ring(Y,W,D)
 for k in range(4):
  quad(a[k-1],a[k],b[k],b[k-1],c)
  quad(a[k],a[k-1],b[k-1],b[k],oxide)
def rim(y,w,d,h,c,x=0,z=0):
 for k in [-1,1]:
  box(x,y,z+k*d/2,w+.12,h,.12,c)
  box(x+k*w/2,y,z,.12,h,d,c)
def motor(x,y,z,s=1):
 for l,r,c in [(0,.74,slate),(.14,.67,teal),(.94,.62,teal),(1.12,.55,iron)]:
  beam((x+s*l,y,z),(x+s*(l+(.16 if l!=.14 else .81)),y,z),r,c,20)
 for n in range(12):
  a=n*pi/6
  beam((x+.22*s,y+.344*cos(a),z+.344*sin(a)),(x+.91*s,y+.344*cos(a),z+.344*sin(a)),.056,'287a84')
 box(x+s*.6,y+.312,z,.39,.24,.33,teal,.034)
for s in [-1,1]:
 for k in [-1,1]:
  x=2.84*s;z=2.22*k
  box(x,6.02,z,.18,11.96,.39,steel)
  for l in [-1,1]:box(x+l*.114,6.1,z,.074,11.93,.469,grey)
  box(x,.323,z,.88,.626,.9,'aca296')
  box(x,.71,z,.74,.144,.73,slate)
  for j in range(6):box(x,1.01+j*.29,z,.34,.29,.49,railgold if j%2==0 else black)
  beam((x,3.46,z),(s*1.54,5.18,z),.174,silver)
  beam((x,9.66,z),(s*1.09,11.75,z),.17,silver)
 box(0,5.17,s*2.22,5.86,.39,.241,slate)
 box(0,11.88,s*2.22,5.97,.26,.26,iron)
 box(s*2.84,5.17,0,.25,.39,4.74,slate)
 box(s*2.84,11.78,0,.32,.24,5.84,grey)
 for k in range(7):box(s*2.84,5.705+k*.45,0,.355,.13,4.26,grey)
# Discharge cone with steel ribs
chute(3.37,5.39,1.22,1.17,4.76,3.56)
rim(3.35,1.26,1.2,.17,iron)
for s in [-1,1]:
 for u in [-1,1]:beam((s*.64,3.39,u*.61),(s*2.36,5.38,u*1.79),.102,lip)
box(0,5.4,0,4.91,.26,3.64,oxide,.08)
for s in [-1,1]:
 box(2.38*s,6.59,0,.21,2.38,3.61,paint)
 for k in [-1,1]:
  beam((s*2.45,6.51,k*.762),(s*2.65,6.51,k*.762),.99,slate,20)
  beam((s*2.66,6.51,k*.762),(s*2.78,6.51,k*.762),.66,silver,20)
 for j in range(11):
  z=(j-5)*.306
  beam((2.46*s,7.51,z),(2.544*s,7.51,z),.081,cream,6)
box(0,6.54,-1.76,4.78,2.24,.17,oxide)
rim(5.63,4.91,3.63,.14,lip);rim(7.66,4.93,3.65,.23,lip)
for s in [-1,1]:
 motor(2.53,6.51,s*.762)
 box(s*1.83,7.958,-1.28,.21,.53,.21,grey)
# Orange aggregate weigh hopper, smaller cement scale and spray bar
chute(8.19,9.74,1,.85,3.99,2.73)
rim(8.19,1.05,.94,.112,iron)
chute(9.74,10.45,3.99,2.73,3.99,2.73)
for y in [9.75,10.44]:rim(y,4.01,2.75,.134,lip)
for s in [-1,1]:
 for k in [-1,1]:
  beam((s*.5,8.19,k*.44),(s*2,9.76,k*1.38),.112,lip)
  box(s*2.07,9.71,k*1.28,.4,.3,.4,iron)
  beam((s*2.14,9.58,k*1.28),(s*2.14,7.79,k*1.28),.134,grey)
beam((-2.33,7.876,1.22),(2.34,7.876,1.22),.179,'326e97',16)
for j in range(8):tube((j-3.5)*.515,7.76,1.22,.121,.197,silver,10)
box(0,12.22,0,6.25,.29,5.84,cream)
for i in range(25):box(i*.25-3,12.394,0,.104,.119,5.93,silver)
finish('BatchTower',(137,0,295))
# Counter-rotating mixing shafts, replaceable tips and collars
beam((-2.34,0,0),(2.34,0,0),.345,steel,24)
for k in range(8):
 x=(k-3.5)*.557;a=k*pi*.51
 beam((x-.091,0,0),(x+.091,0,0),.481,iron,12)
 for s in [0,pi]:
  v=a+s;b=cos(v);d=sin(v)
  beam((x,0,0),(x+.088,b*.724,d*.724),.108,yellow)
  beam((x-.132,b*.705,d*.705),(x+.278,b*.805,d*.805),.195,'f4b648')
  beam((x-.132,b*.82,d*.82),(x+.278,b*.92,d*.92),.052,iron)
finish('BatchRotor',(137,6.51,295.762))
# Removable inspection panel
box(0,6.62,1.797,4.89,1.945,.138,paint)
for x in [-2.1,-1.4,-.7,0,.7,1.4,2.1]:
 box(x,6.65,1.927,.105,1.82,.14,lip)
 for y in [5.86,7.44]:beam((x,y,1.94),(x,y,2.046),.085,grey,6)
finish('BatchCover',(137,0,295))
# Aggregate bins on load cells with steel plate skirts
for s in [-1,1]:
 for k in [-1,1]:
  x=2.62*s;z=1.62*k
  box(x,2.17,z,.241,4.09,.239,grey)
  box(x,.27,z,.674,.47,.674,'999487')
  box(x,3.484,z,.419,.42,.449,slate)
  box(x,3.808,z,.325,.193,.365,yellow)
  beam((x,.737,z),(x,3.23,-z),.114,steel)
 box(0,3.98,1.62*s,5.55,.3,.22,grey)
chute(2.22,4.2,1.11,1.08,5.99,4.18,c='918f85')
chute(4.2,5.61,5.99,4.18,5.99,4.18,c='bab6a8')
for y in [4.22,5.63]:rim(y,6,4.2,.135,grey)
for s in [-1,1]:
 for i in range(7):box(i*.96-2.88,4.93,2.138*s,.113,1.31,.119,grey)
rim(2.16,1.19,1.15,.22,orange)
finish('AggregateBin',(160,0,310))
# Helical flighting along the local X axis, visible in teaching cutaway
beam((0,0,0),(1,0,0),.152,slate,12)
for i in range(216):
 a=i*pi/12;b=a+pi/12
 def helical(t,r):return (t/(18*pi),r*cos(t),r*sin(t))
 vs=[helical(t,r) for t,r in [(a,.063),(a,.313),(b,.313),(b,.063)]]
 loft(vs,[(x+.004,y,z) for x,y,z in vs],yellow)
finish('Auger',(131,6.3,295))
# Concrete transfer bucket and trolley
box(0,.413,0,3.5,.32,2.8,iron,.12)
for s in [-1,1]:
 box(0,.482,1.38*s,3.53,.269,.12,yellow)
 for k in [-1,1]:
  x=s*1.26;z=k*.92
  beam((x-.145,.332,z),(x+.145,.332,z),.55,black,16)
  beam((x-.159,.332,z),(x+.159,.332,z),.312,grey,16)
chute(.53,1.71,2.66,1.91,3.68,2.85,c='bb5627')
box(0,.552,0,2.72,.122,1.95,steel)
rim(1.72,3.76,2.9,.123,orange)
for i in range(7):
 x=(i-3)*.49
 for s in [-1,1]:beam((x*.74,.608,s*.943),(x,1.709,s*1.456),.082,orange)
finish('BatchSkip',(137,.17,295))

# Workshop tools. Local X along the machine bed, Z towards the viewing aisle.
petrol='206a71'; enamel='327f82'; graphite='293137'; zinc='bac1bb'; ink='14262b'
ochre='ffb222'; envred='ac3026'; timber='b3895e'; rubber='242528'
def axial(x,y,z,d,l,c,n=24):
 beam((x-l/2,y,z),(x+l/2,y,z),d,c,n)
def front(x,y,z,d,l,c,n=24):
 beam((x,y,z-l/2),(x,y,z+l/2),d,c,n)
def circle(x,y,z,r,d,c,axis='z',N=28):
 def xyz(a):
  p=r*cos(a);q=r*sin(a)
  return (x+p,y+q,z) if axis=='z' else (x,y+p,z+q) if axis=='x' else (x+p,y,z+q)
 for j in range(N):beam(xyz(2*pi*j/N),xyz(2*pi*(j+1)/N),d,c,6)
def spokes(x,y,z,r,count,col,axis='z'):
 circle(x,y,z,r,.048,col,axis)
 for j in range(count):
  a=pi*2*j/count
  beam((x,y,z),(x+r*cos(a),y+r*sin(a),z) if axis=='z' else (x,y+r*cos(a),z+r*sin(a)),.039,col,6)
def foot(x,z,h,c):
 box(x,h/2,z,.174,h,.178,c,.018);box(x,.069,z,.331,.138,.32,graphite,.03)
def caps(x,y,z,c=iron):
 for i in range(4):
  front(x+(i-1.5)*.22,y,z,.129,.07,[red,black,'59b378',c][i],12)
def drawers(x,y,z,w,h,d,k,c):
 box(x,y+h*.5,z,w,h,d,graphite,.04)
 for j in range(k):
  a=y+(j+.5)*h/k
  box(x,a,z+d/2,w-.074,h/k-.025,.064,c,.014)
  box(x,a+.021,z+d/2+.052,w*.686,.035,.076,silver)
def worktop(x,z,w,d,h):
 for s in [-1,1]:
  for k in [-1,1]:foot(x+s*(w/2-.21),z+k*(d/2-.21),h,petrol)
  box(x,h-.24,z+s*(d/2-.206),w-.27,.172,.135,petrol)
 box(x,h-.085,z,w,.16,d,timber,.04)
 box(x,h+.006,z,w+.013,.031,d+.012,steel)
def wrench(x,y,z,l,s,c):
 beam((x,y-l*.5,z),(x,y+l*.5,z),.073*s,c,8)
 circle(x,y-l*.5,z,.078*s,.047*s,c,'z',12)
 a=y+l*.5
 for k in [-1,1]:
  beam((x,a-.043*s,z),(x+k*.083*s,a+.008*s,z),.062*s,c,6)
  beam((x+k*.083*s,a+.008*s,z),(x+k*.083*s,a+.124*s,z),.064*s,c,6)
def vise(x,h,z):
 tube(x,h+.077,z,.562,.13,graphite)
 box(x,h+.248,z,.83,.211,.376,petrol,.039)
 for s in [-1,1]:
  box(x+s*.232,h+.364,z,.211,.326,.435,petrol,.021)
  box(x+s*.216,h+.534,z,.176,.061,.452,zinc)
 axial(x-.462,h+.242,z,.113,.32,silver)
 beam((x-.562,h+.026,z-.04),(x-.562,h+.45,z+.04),.036,silver,8)
# Shadow board, ring spanners, mallet, sockets, pliers, task light and bench vise
worktop(0,0,5.16,1.39,1.26)
drawers(1.48,.17,0,1.518,.891,1.09,5,envred)
box(0,2.439,-.602,5.06,2.4,.124,graphite)
box(0,2.46,-.53,4.88,2.2,.067,'35484d')
for s in [-1,1]:box(s*2.412,1.811,-.59,.094,3.617,.163,teal)
for k in range(8):wrench(-2.09+k*.296,2.74,-.395,1.09-k*.071,1.1-k*.063,zinc)
for k in range(6):
 x=.387+k*.214
 tube(x,3.004,-.391,.096,.415,red if k%2 else orange,12)
 tube(x,2.54,-.391,.037,.51,silver,8)
box(.92,2.78,-.381,1.326,.057,.221,steel)
for i in range(2):
 x=1.79+i*.404
 box(x,2.626,-.376,.089,.806,.104,timber)
 box(x,3.062,-.374,.375,.189,.194,grey if i else black,.029)
for i in range(11):
 tube(-.76+i*.23,1.505,-.198,.117+i*.006,.225+i*.016,silver,10)
 tube(-.76+i*.23,1.63+i*.008,-.198,.072+i*.004,.015,dark,8)
box(.36,1.36,-.198,2.53,.094,.346,blue,.03)
for k in range(3):
 x=-1.882+.565*k
 box(x,.325,0,.472,.343,.81,blue,.026)
 box(x,.48,0,.38,.071,.751,black)
box(0,3.728,-.399,5.18,.192,.57,teal)
box(0,3.611,-.281,4.68,.054,.359,'fffde4')
vise(-1.65,1.26,.29)
finish('ToolBench',(185,.16,70))
# Rolling service chest
drawers(0,.234,0,1.82,1.255,.918,6,'c73622')
box(0,1.516,0,1.911,.114,.996,iron,.053)
box(0,1.582,0,1.774,.043,.863,rubber,.037)
for s in [-1,1]:
 for k in [-1,1]:front(s*.706,.152,k*.363,.29,.16,black,12)
 box(s*.959,1.318,0,.088,.327,.867,envred)
 beam((s*1.063,1.434,-.367),(s*1.063,1.434,.367),.081,silver,8)
for j in range(3):
 beam((-.74+j*.358,1.66,-.159),(-.521+j*.358,1.66,.153),.081,zinc,8)
 tube(-.521+j*.358,1.66,.153,.155,.055,steel,8)
finish('ToolCart',(187,.16,71))
# Motor, coupling, reducer, lifting lugs
def gearbox():
 box(0,.157,0,4.34,.286,1.828,graphite,.064)
 for s in [-1,1]:
  for x in [-1.77,-.476,.52,1.559]:
   box(x,.423,s*.544,.271,.289,.342,petrol)
   tube(x,.533,s*.676,.127,.154,zinc,6)
 axial(-1.11,1.11,0,1.338,1.985,petrol,36)
 for k in range(26):
  a=k*pi/13
  axial(-1.157,1.11+.678*cos(a),.678*sin(a),.077,1.506,'529597',6)
 for x in [-2.071,-.219]:axial(x,1.11,0,1.439,.118,petrol)
 axial(-2.192,1.11,0,1.259,.189,iron)
 for k in range(14):
  a=k*pi/7
  axial(-2.301,1.11+.448*cos(a),.448*sin(a),.113,.07,dark,8)
 box(-1.09,1.747,.26,.866,.448,.751,petrol,.086)
 box(-1.09,1.974,.26,.937,.066,.81,teal,.018)
 axial(.207,1.11,0,.65,.733,steel)
 axial(.163,1.11,0,.984,.456,ochre)
 box(1.258,1.022,0,1.548,1.564,1.524,'466c75',.133)
 box(1.262,1.47,0,1.606,.147,1.61,graphite,.13)
 front(1.265,.987,.807,1.157,.191,iron,32)
 front(1.265,.987,.921,.95,.119,silver,32)
 front(1.265,.987,1.129,.366,.417,steel,28)
 for j in range(8):
  a=j*pi/4;front(1.265+.392*cos(a),.987+.392*sin(a),1.008,.084,.117,graphite,6)
 for x in [-1.52,1.52]:
  for s in [-1,1]:circle(x,.299,.83*s,.118,.067,orange,'z',14)
gearbox()
finish('DriveUnit',(192,1.05,76))
# Chain block, reeving drum and lifting slings
box(0,3.321,0,3.711,.316,.486,ochre)
for s in [-1,1]:
 box(0,3.32,s*.239,3.755,.34,.061,'ed9a1b')
 for k in [-1,1]:
  beam((s*1.52,.369,k*.833),(s*1.713,3.21,k*.181),.056,iron,8)
  beam((s*1.52,.369,k*.833),(s*1.556,.803,k*.733),.103,yellow,8)
 beam((s*1.686,3.41,0),(s*.289,4.33,0),.091,steel,8)
box(0,4.535,0,.94,.665,.529,ochre,.075)
for x in [-.257,.257]:
 front(x,4.53,.281,.333,.151,iron)
 front(x,4.53,.372,.131,.068,silver,8)
finish('LiftingRig',(192,1.05,76))
# Lathe, left headstock, tailstock and linear ways
for x in [-2.53,2.39]:
 box(x,.712,0,1.35,1.387,1.679,petrol,.088)
 box(x,.137,0,1.446,.204,1.744,iron)
 box(x,.803,.849,1.081,.91,.052,'164f55',.018)
 for j in range(5):box(x,1.05-j*.096,.892,.718,.037,.05,iron)
box(0,1.392,0,6.906,.274,1.912,'29474c',.074)
box(0,1.668,0,6.585,.357,1.258,enamel)
for z in [-.52,.52]:box(0,1.881,z,6.459,.121,.202,zinc)
for y in [1.488,1.68]:axial(.024,y,.752,.11,6.302,silver,16)
box(-2.569,2.347,0,1.465,1.792,1.663,petrol,.085)
box(-2.569,3.259,0,1.526,.152,1.674,graphite,.074)
box(-2.584,2.579,.86,1.228,.915,.112,cream,.052)
box(-2.56,2.746,.927,.914,.291,.06,glass)
for j in range(3):front(-2.967+.369*j,2.389,.971,.191,.145,iron)
caps(-2.57,1.885,.914,green)
box(2.488,2.05,0,1.159,.18,1.216,teal,.041)
box(2.488,2.324,0,.887,.62,.732,petrol,.052)
axial(2.488,2.608,0,.773,1.119,enamel)
axial(1.747,2.608,0,.373,.51,zinc)
beam((1.381,2.608,0),(1.575,2.608,0),.058,silver,18,.366)
axial(3.22,2.608,0,.167,.46,steel)
spokes(3.412,2.608,0,.349,4,graphite,'x')
box(0,2.465,-.931,6.559,2.02,.112,'587779')
box(0,3.578,-.87,6.709,.125,.351,petrol)
box(-.146,3.493,-.822,4.29,.054,.214,white)
finish('Lathe',(209,.16,76))
axial(-1.552,0,0,1.268,.539,steel,40)
axial(-1.249,0,0,1.181,.074,zinc,40)
for j in range(3):
 a=j*2*pi/3
 beam((-1.157,.159*cos(a),.159*sin(a)),(-1.157,.577*cos(a),.577*sin(a)),.163,iron)
 axial(-1.069,.448*cos(a),.448*sin(a),.092,.08,grey,8)
axial(.11,0,0,.488,2.566,zinc,32)
for x in [-.949,-.705,1.239]:axial(x,0,0,.604,.129,grey,32)
for k in range(16):axial(-.692+k*.114,0,0,.493,.012,silver,32)
box(.261,.24,0,1.638,.025,.07,iron)
finish('TurningShaft',(209,2.768,76))
box(0,2.036,.265,.899,.203,1.581,iron,.054)
box(0,1.781,1.025,1.072,.69,.489,enamel,.057)
box(0,2.222,.678,.592,.232,.799,steel)
box(0,2.458,.638,.405,.294,.454,graphite)
box(0,2.588,.394,.147,.109,.316,ochre)
for x in [-.123,.123]:
 for z in [.549,.737]:tube(x,2.643,z,.096,.099,silver,6)
front(-.239,1.79,1.274,.159,.24,steel)
spokes(-.239,1.79,1.464,.294,3,black)
front(.265,1.766,1.417,.228,.342,grey)
finish('LatheFeed',(209,.16,76))
# Welding fixture and extracted booth
worktop(0,0,4.35,1.68,1.15)
box(0,1.188,0,4.382,.134,1.696,graphite)
for j in range(15):
 for z in [-.68,.677]:tube(.264*(j-7),1.262,z,.077,.018,black,10)
box(0,1.321,0,2.755,.145,.97,steel)
box(0,1.47,-.237,2.443,.159,.106,grey)
for s in [-1,1]:
 box(1.404*s,1.463,.067,.152,.355,.678,teal)
 box(1.274*s,1.627,.056,.416,.125,.204,teal)
 tube(1.246*s,1.716,.063,.081,.241,zinc,10)
 axial(1.241*s,1.834,.063,.401,.044,iron)
 foot(1.863*s,.605,1.13,iron)
for x in [-1.6,1.602]:
 box(x,.524,.477,.93,.614,.522,envred,.042);box(x,.661,.768,.762,.288,.113,graphite)
 caps(x,.662,.829)
finish('WeldingJig',(226,.16,76))
# Welder facing +Z, offset back from bench. Arms fitted to moving torch in the viewer.
khaki='ad8763'
for s in [-1,1]:
 x=.209*s
 box(x,.115,s*.182,.292,.23,.498,dark,.053)
 beam((x,.209,s*.184),(x,.744,s*.13),.272,khaki,10,.309)
 beam((x,.678,s*.13),(s*.155,1.187,0),.302,khaki,10,.376)
oval(0,1.409,.186,.804,1.032,.528,khaki,.189)
box(0,1.36,.123,.698,.105,.499,'4b382d',.065)
for s in [-1,1]:oval(s*.348,1.752,.308,.298,.32,.336,khaki)
oval(0,2.046,.49,.555,.679,.622,graphite,.149)
box(0,1.969,.791,.539,.612,.193,'263c44',.075)
box(0,2.083,.894,.417,.213,.045,black)
box(0,2.078,.921,.339,.135,.023,'25535a')
for s in [-1,1]:axial(s*.278,2.061,.541,.163,.112,orange,12)
oval(0,2.308,.502,.613,.257,.652,'25578d')
finish('Welder',(226,.16,74.79))
# Bench test stand with pillow blocks, gear motor, gauges, controls
box(0,.522,0,5.84,.951,1.842,teal,.091)
box(0,1.049,0,5.948,.168,1.977,graphite)
for x in [-2.12,0,2.12]:
 box(x,.544,.93,1.439,.678,.069,petrol,.02);box(x+.51,.579,.99,.062,.246,.067,iron)
for x in [-1.496,1.496]:
 box(x,1.316,0,.414,.325,1.287,silver)
 box(x,1.675,0,.319,.633,.838,teal)
 axial(x,1.959,0,.856,.397,petrol)
 axial(x,1.959,0,.57,.459,graphite)
for x in [-2.354,2.354]:
 box(x,1.439,0,.667,.564,.806,petrol)
 axial(x,1.96,0,.931,1.023,teal)
 for j in range(14):
  a=j*pi/7
  axial(x,1.96+.479*cos(a),.479*sin(a),.073,.762,enamel,6)
 box(x,2.48,0,.536,.172,.63,iron,.069)
box(0,1.312,.858,2.541,.45,.214,ochre)
box(0,1.318,.985,2.212,.314,.065,graphite)
caps(-.489,1.322,1.038)
box(.542,1.322,1.021,.761,.17,.03,'519a91')
for x in [-.582,.582]:
 box(x,2.257,-.859,.112,2.251,.112,steel)
 front(x,3.286,-.779,.827,.16,iron,32)
 front(x,3.286,-.682,.731,.058,cream,32)
 for j in range(17):
  a=(j-8)*.299
  beam((x+.296*sin(a),3.286+.296*cos(a),-.641),(x+.346*sin(a),3.286+.346*cos(a),-.641),.015,dark)
finish('RollerBench',(243,.16,76))
axial(0,0,0,.369,4.12,zinc)
axial(0,0,0,1.077,2.546,steel,36)
for x in [-1.212,1.211]:
 axial(x,0,0,1.094,.095,orange,36)
for j in range(8):
 a=j*pi/4
 axial(0,.536*cos(a),.536*sin(a),.041,2.315,'a7aaa6' if j%2 else '52565a',6)
for s in [-1,1]:
 axial(1.796*s,0,0,.622,.189,yellow)
 for j in range(6):
  a=j*pi/3
  axial(1.796*s,.32*cos(a),.32*sin(a),.048,.158,black,6)
finish('TestRoller',(243,2.12,76))

# Office furnishings in the same model scale as the visitors.
walnut='955f3d';leather='423f3d';alloy='aeafb0';porcelain='f4efe5';ink='27282c'
# swivel chair, lumbar cushion, arm rests and castors, faces forward (+Z)
for i in range(5):
 a=i*pi*2/5;x=.49*cos(a);z=.49*sin(a)
 beam((0,.25,0),(x,.149,z),.071,alloy,8)
 beam((x,.07,z-.052),(x,.07,z+.052),.139,black,12)
tube(0,.393,0,.127,.45,steel)
tube(0,.53,0,.094,.31,alloy)
box(0,.694,0,.806,.152,.758,leather,.093)
box(0,.786,.017,.826,.098,.75,'545251',.083)
for a in [-1,1]:
 x=a*.429
 beam((x*.7,.59,0),(x,1.026,.02),.054,alloy,8)
 box(x,1.073,.012,.115,.06,.481,leather,.038)
 beam((a*.264,.67,-.334),(a*.259,1.709,-.479),.047,alloy)
for i in range(7):box(0,.88+i*.128,-.333-i*.018,.779,.121,.133,leather,.052)
finish('TaskChair',(590,.18,279))
# Three cushion settee with saddle leather piping and oak legs
for s in [-1,1]:
 for j in [-1,1]:beam((1.6*s,.03,j*.567),(1.51*s,.427,j*.474),.121,walnut)
box(0,.42,0,3.66,.35,1.478,'9e6b47',.112)
for s in [-1,1]:
 box(s*1.688,.79,0,.31,.946,1.49,'bc8763',.095)
 box(s*1.688,1.278,0,.317,.077,1.498,'d4a47f',.067)
box(0,.955,-.61,3.28,1.214,.284,'966342',.075)
for i in [-1,0,1]:
 x=i*1.013
 box(x,.679,.119,.991,.278,1.249,'c99167',.087)
 box(x,.734,.119,.996,.018,1.258,'e3b38e',.093)
 for j in range(5):box(x, .904+j*.154,-.302-j*.022,.998,.16,.312,'cc966e',.082)
finish('Settee',(599,.18,292))
# Monitor station, keyboard, mouse, desk phone and pen cup
box(0,.025,-.22,.517,.045,.375,steel,.04)
box(0,.243,-.241,.127,.412,.103,steel)
box(0,.746,-.222,1.455,.887,.099,ink,.042)
box(0,.752,-.168,1.389,.797,.017,'32455a')
box(.595,.336,-.168,.045,.012,.012,'82ceba')
box(0,.039,.31,.904,.064,.31,'292c2f',.032)
for j in range(4):
 for k in range(13):box((k-6)*.065,.081,.205+j*.063,.053,.021,.048,'575857',.006)
oval(.672,.062,.324,.161,.104,.244,ink)
tube(-1.09,.149,-.284,.184,.29,ink,12)
for i in range(4):beam((-1.09,.064,-.284),(-1.19+i*.056,.437+i*.022,-.313+i*.026),.027,[red,steel,walnut,blue][i],8)
box(-1.017,.054,.214,.352,.098,.46,ink,.04)
box(-1.105,.149,.211,.12,.103,.491,'414345',.038)
for j in range(4):
 for i in range(3):box(-.996+i*.048,.113,.169+j*.054,.033,.019,.04,grey)
finish('Desktop',(591,1.3,277))
# Indoor ornamental palm
tube(0,.454,0,.631,.878,'b2aca2',32,.898)
tube(0,.902,0,.933,.094,'e4ddcf',32)
tube(0,.951,0,.822,.016,'463627',32)
for j in range(23):
 a=j*2.4;reach=.35+.565*(j%5)/4;h=2.95-reach*.92+.22*cos(j)
 def frond(t,offset=0):
  return (cos(a)*reach*t+sin(a)*offset,.925+(h-.925)*(1.9*t-.9*t*t)-.212*t**5,sin(a)*reach*t-cos(a)*offset)
 beam(frond(0),frond(.3),.029,'57713d',6)
 for k in range(1,6):
  t=k/6;v=(k+1)/6
  for s in [-1,1]:
   def edge(t):return frond(t,s*.113*sin((t-.16667)*pi*1.2))
   pts=[frond(t),frond(v),edge(v),edge(t)]
   for side in [pts,pts[::-1]]:poly(side,['315b33','426536','607e38','7a943d'][(j+s)%4])
finish('OfficePalm',(582,.18,290))
# Freestanding copier
box(0,.72,0,1.34,1.36,1.15,'deddda',.084)
for i in range(3):
 box(0,.248+i*.327,.588,1.246,.314,.048,'ecece9',.025)
 box(0,.318+i*.327,.617,.43,.06,.036,steel,.012)
box(.111,1.212,.577,.947,.321,.106,ink)
box(0,1.52,0,1.365,.218,1.16,steel,.058)
box(0,1.719,0,1.35,.178,1.125,white,.064)
box(.39,1.55,.635,.578,.329,.103,ink)
box(.39,1.55,.69,.498,.263,.015,'588fae')
box(-.21,1.84,0,.842,.114,.762,grey,.039)
box(-.21,1.927,0,.625,.08,.709,white)
finish('Copier',(190,.18,419))

# Operations desks, radio dock and sample kit. Front of the desk faces +Z.
charcoal='34383c';aluminium='bac2c3';oak='ad774b';rubber='24282e'
for s in [-1,1]:
 x=s*2.86
 box(x,.128,-.06,.331,.14,1.606,charcoal,.054)
 box(x,.645,-.23,.261,1.064,.475,aluminium,.047)
 box(x,1.067,-.23,.171,.341,.313,steel,.03)
 box(x,.355,.593,.29,.045,.062,'ce2927')
box(0,.796,-.645,5.824,.586,.143,'44474a')
for j in range(10):
 box(0,.582+j*.047,-.566,5.621,.011,.026,rubber)
box(0,1.083,-.051,6.745,.099,1.706,charcoal,.084)
box(0,1.172,-.051,6.837,.113,1.839,oak,.093)
box(0,1.237,-.051,6.762,.032,1.765,'494849',.089)
for s in [-1,1]:
 box(s*2.358,1.268,-.63,1.015,.028,.181,'191c1e',.013)
 box(s*2.358,1.292,-.63,.915,.018,.063,alloy)
finish('ControlDesk',(411.3,.18,202.6))
# Two thin-bezel monitors, each active area 1.254 x .704.
box(0,.03,-.28,.458,.057,.396,ink,.049)
box(0,.342,-.358,.099,.66,.094,steel)
box(0,.528,-.338,1.799,.101,.059,aluminium)
for s in [-1,1]:
 box(s*.666,.594,-.263,1.306,.78,.099,rubber,.025)
 box(s*.666,.606,-.21,1.254,.704,.012,'263245')
 box(s*.666+.557,.228,-.209,.036,.012,.013,'56c7a9')
box(0,.039,.34,1.078,.067,.36,rubber,.037)
for j in range(5):
 for k in range(16):box((k-7.5)*.063,.087,.215+j*.062,.054,.022,.047,'56585b',.006)
oval(.759,.061,.377,.18,.111,.265,rubber)
finish('MonitorPair',(411.3,1.43,202.6))
# Radio transmitter on a charging cradle and desk microphone
box(0,.076,0,.293,.152,.297,ink,.048)
box(0,.348,0,.237,.508,.178,charcoal,.031)
box(0,.489,.095,.191,.118,.016,'6c9a95')
for j in range(6):box(0,.204+j*.029,.091,.175,.016,.019,black)
tube(.061,.816,0,.033,.478,black,10,.025)
tube(-.061,.636,0,.076,.09,steel,12)
box(0,.101,.153,.039,.018,.013,'68d45d')
beam((.24,.027,0),(.54,.027,0),.098,ink,10)
beam((.398,.061,0),(.434,.38,-.063),.032,steel,10)
beam((.434,.38,-.063),(.407,.483,.152),.035,steel,10)
beam((.407,.483,.152),(.389,.523,.254),.079,ink,10)
finish('DispatchRadio',(438.3,1.43,202.5))
# Concrete samples, a clipboard, pen and measuring rule
for i,c in enumerate(['b7b3a9','a49786','cecac3']):
 x=-.948+i*.492
 box(x,.233,-.214,.433,.463,.427,c,.015)
 box(x,.255,.006,.302,.129,.015,porcelain)
 box(x,.255,.018,.174,.018,.012,ink)
tube(.643,.35,-.286,.391,.697,'c3bfb6',24)
tube(1.087,.35,-.286,.391,.697,'9f9c90',24)
box(.58,.026,.403,.851,.047,.791,'3c4849',.039)
box(.58,.057,.409,.754,.016,.681,porcelain)
box(.58,.086,.107,.338,.049,.083,alloy)
for i in range(7):box(.54,.067,.226+i*.07,.541,.006,.009,'6a6868')
beam((1.105,.034,.1),(1.228,.034,.757),.042,'783532',8)
box(-.68,.016,.349,1.041,.032,.152,yellow)
for i in range(30):box(-1.176+i*.034,.035,.388,.009,.008,.046 if i%5 else .099,ink)
finish('SampleKit',(424.7,1.43,202.4))

# Gatehouse equipment, in browser axes.
paint='e63230'
box(0,.145,0,.85,.29,.81,'333538',.065)
box(0,.984,0,.715,1.644,.688,yellow,.085)
for s in [-1,1]:
 box(0,.979,s*.347,.548,1.285,.026,'e89d19',.01)
 box(.15,1.31,s*.369,.105,.19,.028,steel,.012)
 for j in range(5):box(0,.503+.058*j,s*.366,.306,.026,.025,dark)
 for k in [-1,1]:tube(k*.323,.301,s*.31,.078,.062,silver,6)
box(0,1.84,0,.773,.232,.769,dark,.082)
beam((0,1.701,-.495),(0,1.701,.495),.452,silver,24)
finish('BarrierDrive',(190,.2,509))
for i in range(9):
 box(.25+.5*i,0,0,.502,.236,.17,white if i%2 else paint,.014)
 box(.25+.5*i,-.139,0,.5,.047,.176,dark)
for s in [-1,1]:
 beam((0,0,0),(0,0,s*.16),.39,dark,24)
 beam((0,0,s*.16),(0,0,s*.18),.255,silver,16)
beam((4.5,0,-.162),(4.5,0,.166),.342,dark,20)
finish('BarrierArm',(190,1.9,509.54))
for i in range(7):
 box(.25+.5*i,0,0,.502,.236,.17,paint if i%2 else white,.014)
 box(.25+.5*i,-.139,0,.5,.047,.176,dark)
beam((0,0,-.179),(0,0,.179),.21,silver,16)
box(3.5,0,0,.081,.245,.177,black)
finish('BarrierTip',(194.5,1.9,509.54))
tube(0,.17,0,.484,.34,black)
tube(0,1.715,0,.175,3.141,steel)
box(0,3.234,0,.67,1.44,.456,'25252a',.072)
for y in [2.909,3.554]:
 beam((0,y,.216),(0,y,.302),.548,black,24)
 box(0,y+.25,.42,.573,.053,.396,black,.023)
for j in range(3):box(0,.4+j*.35,0,.182,.161,.182,yellow,.061)
finish('GateSignal',(181,.21,509))
# GRC transport photograph g-007. Raised swan neck, sand paint and a shallow
# open steel deck. Origin coincides with the fifth wheel on Tractor.
sand='d5b584';pale='eed6aa';edge='ac8157';rusty='87482f';rubber='2b2827'
tube(0,1.905,0,.31,.59,dark,18)
box(0,2.014,-.246,1.69,.196,1.64,steel,.23)
for side in [-1,1]:
 x=.703*side
 # Haunched side girders with a curved transition into the bed.
 profile=[(.44,2.095),(.44,2.395),(-1.98,2.395),(-2.51,2.336),(-2.89,2.215),(-3.41,1.91),(-3.99,1.444),(-3.99,.968),(-3.51,.968),(-3.16,1.478),(-2.77,1.872),(-2.4,2.03),(-1.97,2.095)]
 loft(*[[(x+i,y,z) for z,y in profile] for i in [.067,-.067]],sand)
 for (z,y),(Z,Y) in zip(profile[1:7],profile[2:8]):beam((x,y,z),(x,Y,Z),.205,pale)
 for z,h in [(-.31,.29),(-1.69,.29),(-2.43,.295),(-2.86,.388),(-3.28,.653)]:
  top=2.394 if z>-2 else 2.35 if z>-2.5 else 2.217 if z>-3 else 1.99
  box(x,top-h/2,z,.238,h,.066,edge)
 box(x,1.129,-7.083,.143,.473,7.03,edge)
 box(x,.898,-7.02,.284,.066,7.17,sand)
 box(x,1.026,-12.64,.187,.364,5.12,steel)
for z in [-.16,-1.83,-2.56]:box(0,2.192,z,1.442,.16,.22,edge)
for j in range(21):
 z=-3.52-j*.581
 box(0,1.285,z,3.567,.173,.113,steel)
# Worn timber boards, rub rails and tie-down pockets.
grain=random.Random(711)
for j in range(12):
 x=(j-5.5)*.277
 box(x,1.4345,-9.394,.269,.142,11.864,grain.choice(['876a50','91735a','997759','82654e','a18465']))
 for k in range(5):
  box(x+grain.uniform(-.108,.108),1.507,-grain.uniform(4.3,14.42),.014,.004,grain.uniform(.2,1.53),grain.choice(['795d49','aa9075']))
for side in [-1,1]:
 x=side*1.783
 box(x,1.257,-9.389,.196,.413,11.94,sand)
 for y in [1.056,1.466]:box(x,y,-9.389,.252,.072,11.98,pale)
 for i in range(15):
  z=-3.749-i*.802
  box(side*1.888,1.29,z,.062,.304,.065,edge)
  if i%2==0:
   box(side*1.901,1.393,z,.144,.161,.264,rusty)
   box(side*1.922,1.483,z,.098,.03,.179,dark)
   box(side*1.912,1.182,z-.167,.037,.092,.239,'f2cb51')
  if i%3==0:
   box(side*1.888,1.279,z-.38,.034,.113,.461,'aa3425')
   box(side*1.891,1.279,z-.636,.037,.113,.131,cream)
  for j in range(3):
   box(side*1.884,grain.uniform(1.09,1.419),z-grain.uniform(.08,.48),.012,grain.uniform(.014,.048),grain.uniform(.019,.181),grain.choice([edge,rusty]))
 for z in [-4.04,-6.44,-8.87,-12.88,-14.52]:
  box(x,1.01,z,.27,.135,.292,black,.036)
  box(side*1.932,1.01,z,.045,.091,.183,orange)
 # Retracted landing legs, hydraulic support, storage and mudguards.
 box(side*1.182,.914,-4.28,.267,.806,.255,dark)
 box(side*1.182,.526,-4.28,.419,.122,.538,edge)
 beam((side*1.182,.615,-4.28),(side*1.19,1.29,-5.51),.087,sand)
 box(side*1.24,.809,-7.385,.864,.664,1.932,'47484a',.073)
 box(side*1.683,.812,-7.385,.039,.531,1.826,steel)
 box(side*1.715,.902,-7.385,.058,.121,.372,dark)
 for z in [-9.55,-13.49]:
  box(side*1.4,.65,z,.937,.942,.086,rubber)
  box(side*1.4,.267,z,.936,.058,.107,edge)
 for z in [-10.10,-11.50,-12.90]:
  beam((0,.56,z),(side*1.31,.56,z),.223,dark,12)
  box(side*.756,.814,z,.36,.509,.336,steel)
# Beavertail, light clusters and underride protection.
box(0,1.237,-15.31,3.776,.499,.222,sand)
box(0,1.477,-15.362,3.867,.082,.167,edge)
for side in [-1,1]:
 box(side*1.258,.864,-15.339,1.129,.316,.212,black,.06)
 box(side*.817,.778,-15.048,.14,.867,.16,steel)
 for i,c in enumerate(['bc2323','b63225','e69024']):
  box(side*(.924+.326*i),.869,-15.45,.289,.21,.048,c,.018)
 box(side*1.33,1.253,-15.433,.865,.147,.026,'b33229')
 box(side*1.33,1.253,-15.452,.284,.147,.02,white)
box(0,.447,-15.172,3.597,.182,.202,pale)
box(0,.809,-15.336,.817,.249,.096,yellow)
finish('GateFlatbed',(187,.15,305))
# One side of an axle. Local +X faces outwards.
def wheel(d,dual):
 def disk(x,w,r,col,n=28):beam((x-w/2,0,0),(x+w/2,0,0),r*d,col,n)
 for x in ([0,-.417] if dual else [0]):
  for j in range(4):disk(x+(j-1.5)*.097,.088,1,rubber)
  disk(x,.397,.955,tire)
  disk(x,.412,.841,black)
 disk(0,.428,.637,'a7a49a')
 disk(.211,.027,.55,'595552')
 disk(.235,.041,.434,steel)
 disk(.278,.068,.26,edge)
 disk(.313,.047,.193,'494443')
 for j in range(10):
  a=j*pi/5
  beam((.25,d*.178*sin(a),d*.178*cos(a)),(.298,d*.178*sin(a),d*.178*cos(a)),.047,silver,6)
  beam((.22,d*.245*sin(a),d*.245*cos(a)),(.245,d*.245*sin(a),d*.245*cos(a)),.063,dark,8)
wheel(1.12,True)
finish('LowbedWheel',(188.5,.71,293.5))
wheel(1.46,False)
finish('SteeringWheel',(188.5,.88,309.52))
for k in [-1,1]:
 for i in range(4):
  beam((k*1.34,2.096,-5.411+i*1.84),(k*1.579,3.96,-5.411+i*1.84),.156,'da7e19')
 box(k*1.466,3.035,-2.495,.115,1.833,7.935,'dd9025')
 for i in range(7):box(k*1.58,3.045,.88-i*1.12,.195,1.972,.131,yellow)
 box(k*1.487,3.989,-2.496,.377,.174,8.112,yellow)
 box(0,3.033,-2.496+k*3.905,2.951,1.973,.132,'d0901d')
 for j in range(3):box(0,2.422+j*.607,-2.496+k*4.006,3.158,.163,.122,yellow)
box(0,3.871,-2.5,2.87,.091,7.83,'998470')
for i in range(180):
 x=random.uniform(-1.27,1.27);z=random.uniform(-6.1,1.12)
 box(x,3.918+.176*(1-abs(x)/1.3),z,.299,random.uniform(.09,.33),.309,random.choice(['a9977d','998b77','b29a82','908574']),.09)
finish('AggregateBody',(204,.18,518))
# Desk intercom and pass scanner
box(0,.073,0,.458,.146,.54,black,.051)
box(0,.155,0,.409,.046,.476,'44474c',.045)
box(0,.185,-.095,.324,.015,.183,'58bcb5')
for i in range(3):
 for j in range(2):box((i-1)*.114,.19,.082+j*.086,.098,.025,.061,silver if i<2 else '41a778')
finish('PassReader',(195,1.46,505))
# Uniformed visitor guide, designed at the same scale as the tour avatar.
navy='263449';skin='a86d50';hi='d4e13c';reflect='d9e1dc'
for s in [-1,1]:
 x=s*.163
 beam((x,.105,0),(x,1.032,0),.26,navy,8,.291)
 box(x,.091,.077,.276,.169,.474,black,.056)
box(0,1.37,0,.624,.797,.391,navy,.103)
box(0,1.043,0,.648,.138,.416,black,.077)
box(0,1.048,.207,.133,.107,.033,silver)
for k in [-1,1]:
 box(k*.172,1.445,0,.27,.673,.419,hi,.038)
 for j in range(2):box(k*.172,1.21+j*.126,.001,.271,.069,.432,reflect,.034)
 box(k*.206,1.579,.211,.071,.405,.012,reflect)
 beam((k*.32,1.659,0),(k*.427,1.266,.052),.227,navy,12,.19)
 beam((k*.427,1.266,.052),(k*.253,1.342,.364),.19,navy,12,.151)
 beam((k*.253,1.342,.364),(k*.186,1.39,.411),.153,skin,12,.13)
box(-.118,1.559,.223,.151,.123,.031,white)
box(-.118,1.6,.24,.15,.033,.014,paint)
box(0,1.464,.401,.355,.297,.042,black,.019)
tube(0,1.819,0,.218,.282,skin,16)
tube(0,2.009,0,.415,.392,skin,16,.444)
tube(0,1.808,.038,.264,.096,skin,16,.401)
tube(0,2.188,0,.467,.164,navy,24,.398)
box(0,2.119,.148,.444,.035,.375,navy,.082)
box(0,2.179,.223,.123,.089,.015,white)
box(0,2.031,.193,.394,.076,.048,black,.02)
for j in [-1,1]:
 box(j*.105,2.023,.209,.16,.104,.044,glass,.02)
 tube(j*.218,1.992,0,.074,.129,skin,10)
tube(0,1.968,.218,.075,.117,skin,8,.03)
tube(0,1.86,0,.402,.093,'44342e',16,.42)
box(0,1.902,.202,.131,.018,.029,'442c23')
finish('GateOfficer',(194.5,.25,504))

# Short Hollowcore spreader with two pairs of independently posed grip pads.
orangeY='f6b31b'
for s in [-1,1]:
 beam((0,-.1,s*.26),(0,-1.09,s*2.42),.096,'53545a',12)
 box(0,-1.128,s*2.42,3.55,.236,.33,orangeY,.045)
 for k in [-1,1]:
  box(k*1.274,-1.134,s*2.42,.46,.268,.379,'43392d',.033)
box(0,-1.039,0,.46,.338,5.63,orangeY,.043)
box(0,-.838,0,.579,.071,5.616,'c57721')
box(0,0,0,1.49,.772,1.259,orangeY,.156)
for j in range(5):box((j-2)*.254,0,0,.123,.705,1.279,'25262a')
finish('YardSpreader',(258,9.55,435))
for s in [-1,1]:
 box(0,-1.515,s*2.42,.153,.797,.391,orangeY,.024)
 box(-.082,-1.80,s*2.42,.093,.245,.719,'29313a',.017)
 beam((-.12,-1.244,s*2.42),(.109,-1.244,s*2.42),.17,'909294',12)
finish('YardGrip',(259.55,9.55,435))
# Solid timbers and steel tie-down drums on a short flatbed.
for k in [-1,1]:
 box(0,.0675,k*2.058,2.803,.135,.275,'985e30',.022)
 for s in [-1,1]:
  beam((s*1.797,-.343,2.06*k),(s*1.942,-.343,2.06*k),.248,'464640',14)
  beam((s*1.913,-.343,2.06*k),(s*1.964,-.343,2.06*k),.124,'cc701e',8)
finish('LoadBolsters',(245,2.2865,429.05))

exec(compile(open('yard.py').read(),'yard.py','exec'))
exec(compile(open('parking.py').read(),'parking.py','exec'))
exec(compile(open('planting.py').read(),'planting.py','exec'))
exec(compile(open('casting.py').read(),'casting.py','exec'))
exec(compile(open('loading.py').read(),'loading.py','exec'))
# Export evaluated Blender triangles. Float positions, packed normals and RGB.
with gzip.open('generated/equipment.bin.gz','wb',compresslevel=6) as out:
 for name,obj in models.items():
  m=obj.data;m.calc_loop_triangles()
  out.write(struct.pack('<32sI',name.encode(),len(m.loop_triangles)*3))
  colors=[bytes.fromhex(c.name[:6]) for c in m.materials]
  for t in m.loop_triangles:
   n=t.normal
   packed=struct.pack('<3bB',round(n.x*127),round(n.z*127),round(-n.y*127),0)+colors[t.material_index]+bytes([255])
   for i in t.vertices:
    if m.polygons[t.polygon_index].use_smooth:
     n=m.vertices[i].normal
     packed=struct.pack('<3bB',round(n.x*127),round(n.z*127),round(-n.y*127),0)+colors[t.material_index]+bytes([255])
    v=m.vertices[i].co;out.write(struct.pack('<3f',v.x,v.z,-v.y)+packed)
# Arrange editable linked parts in the Blender file.
reset()
def link(name,x,y,z):
 o=models[name].copy();bpy.context.collection.objects.link(o);o.location=(x,-z,y);return o
for i in range(2):
 for key in ["Thigh","Shin","Arm","Sleeve"]:
  name="PC"+key+str(i);x,y,z=models[name].location;link(name,2*(244+i*8)-x,z,-y)
link('RoadCarrier',126,.15,439)
# Separate west and east runways with one bridge and clamp each.
for name in ['Gantry','Trolley']:
 models[name].location=(258,-357,0)
 link(name,326,0,360)
models['LiftingBeam'].location=(155,-170,10)
for i,(X,Z) in enumerate([(258,357),(326,360)]):
 for key in ['YardSpreader','YardGrip']:
  x=X+(1.741 if key=='YardGrip' else 0)
  if i:link(key,x,10,Z)
  else:models[key].location=(x,-Z,10)
 link('YardGrip',X-1.741,10,Z).rotation_euler.z=pi
 for dx in (-.72,.72):
  for dz in (-.42,.42):tube(X+dx,16,Z+dz,.078,12,black,8)
 for dx in (-28,28):box(X+dx,.23,382,.72,.24,145,steel)
 box(X,.035,382,65,.14,145,'bcb7ae')
box(147,.075,335,17,.15,35.8,'bcb7ae')
box(118,.075,430,34,.15,38,'bcb7ae')
for name in ['Gold','Rose']:
 dx,dz=(-20,-16) if name=='Gold' else (0,-11)
 for part in ['House','Boom']:models[name+part].rotation_euler.z=math.atan2(dx,dz)
 models[name+'Boom'].rotation_euler.x=-math.acos(math.hypot(dx,dz)/33)
for x,z in [(156,389),(351,404)]:
 for side in [-1,1]:
  for axle in [-1.125,.98]:
   if x==156 and side==-1 and axle==.98:continue
   link('LiftTyre',x+side*.82,.602,z+axle)
link('ForkSlide',351,.56,404)
link('BlockPallet',351,.394,406.93)
# Linked bank of three. The centre silo feeds both lines.
models['Silo'].scale=(.8,.8,1)
for x in (223,229):link('Silo',x,0,143)
for key in ['BatchTower','BatchCover','BatchSkip','BatchRotor']:
 obj=models[key]
 obj.location.x+=81
 obj.location.y+=145
 link(key,228,obj.location.z,-obj.location.y)
models['Auger'].location=(217,-143,5.75)
models['AggregateBin'].location=(213.8,-165,0)
models['AggregateBin'].scale.x=.5
for x in [217,220.2,225.8,229,232.2]:link('AggregateBin',x,0,165)
models['Axle'].location=(187,-303.98,.88)
link('Axle',187,.88,306.02)
for side in (-1,1):
 if side<0:link('SteeringWheel',185.5,.88,309.52).rotation_euler.z=pi
 for z in [-10.10,-11.50,-12.90]:
  if side<0 or z!=-11.50:link('LowbedWheel',187+side*1.5,.71,305+z).rotation_euler.z=pi if side<0 else 0
models['LoadBolsters'].location=(187,-296.3,1.6555)
for i in range(2):link('Hollowcore',187,2.0005+.54*i,296.3).scale.y=.49
for j in range(9):
 for i in range(6):link('Hollowcore',121+4*j,.41+i*.5,179)
for j in [124,130,136,142,148,154,160]:beam((j,.25,198),(j,15,198),.55,red)
box(142,0,220,52,.25,138,'bcb7ae')
finish('Display pads')
bpy.context.scene.render.engine='BLENDER_EEVEE_NEXT'
for a in bpy.context.screen.areas:
 if a.type=='VIEW_3D':
  a.spaces.active.region_3d.view_location=(196,-251,10);a.spaces.active.region_3d.view_distance=208
  a.spaces.active.shading.color_type='MATERIAL'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('generated/RECAFCO-Equipment.blend'),compress=True)
