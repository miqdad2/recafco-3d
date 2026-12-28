"""Render the loading screen tractor, concrete load and rotating hub plate.
Run blender -b -t 4 --factory-startup --python-exit-code 1 -P native/flatbed.py
"""
from pathlib import Path
import bpy as b, os, math, json
from math import sin, cos, pi
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
root=Path(__file__).resolve().parent.parent
out=root/'artwork'
gen=root/'native/generated'
gen.mkdir(exist_ok=True)
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=int(os.getenv('SAMPLES','32'))
s.cycles.use_denoising=False
s.cycles.max_bounces=5
s.render.film_transparent=True
s.render.image_settings.file_format='PNG'
s.render.image_settings.color_mode='RGBA'
s.render.resolution_percentage=100
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.world=b.data.worlds.new('Outdoor fill')
s.world.use_nodes=True
s.world.node_tree.nodes['Background'].inputs['Color'].default_value=(.49,.57,.68,1)
s.world.node_tree.nodes['Background'].inputs['Strength'].default_value=.72
def mat(name,c,metal=0,rough=.34,glow=0):
 m=b.data.materials.new(name);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF')
 rgba=tuple((int(c[j:j+2],16)/255)**2.2 for j in [0,2,4])+(1,)
 m.diffuse_color=rgba
 for k,v in [('Base Color',rgba),('Metallic',metal),('Roughness',rough),('Emission Color',rgba),('Emission Strength',glow)]:p.inputs[k].default_value=v
 return m
red=mat('Signal red lacquer','e51012',.32,.23)
red.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value=.45
black=mat('Powder coat','141a22',.18)
rubber=mat('Rubber','1c1b20',0,.7)
iron=mat('Iron','384153',.52)
chrome=mat('Brushed alloy','c7d1d5',.74,.24)
alloy=mat('Polished rims','eef1ef',.78,.22)
glass=mat('Smoked glass','1d374f',.53,.14)
glint=mat('Reflection','567483',.63,.18)
strap=mat('Ratchet straps','ed5511',0,.54)
amber=mat('Amber lens','ff830a',.05,.25,2)
lamp=mat('Projector','fff2cd',0,.2,3)
white=mat('Reflective tape','faf8ec',.12,.27)
pine=mat('Timber bearers','b07e4a',0,.6)
yellow=mat('Side guard','f5ad18',.16)
bed=mat('Deck','654b46',.24,.6)
concrete=mat('Cast panels','cfcbbe',0,.8)
nt=concrete.node_tree
noise=nt.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=7;noise.inputs['Detail'].default_value=6
nt.links.new(nt.nodes.new('ShaderNodeTexCoord').outputs['Object'],noise.inputs['Vector'])
ramp=nt.nodes.new('ShaderNodeValToRGB')
for i,c in enumerate([(.25,.24,.22,1),(.86,.84,.81,1)]):ramp.color_ramp.elements[i].color=c
nt.links.new(noise.outputs[0],ramp.inputs[0]);nt.links.new(ramp.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color'])
def finish(o,m,bev=0):
 o.name=m.name;o.data.materials.append(m)
 if bev:
  mod=o.modifiers.new('Pressed edges','BEVEL');mod.width=bev;mod.segments=4;mod.harden_normals=True
  o.modifiers.new('Normals','WEIGHTED_NORMAL')
 return o
def box(x,y,z,a,d,h,m,bev=0,rot=0):
 b.ops.mesh.primitive_cube_add(size=1,location=(x,y,z))
 o=b.context.object;o.dimensions=(a,d,h);b.ops.object.transform_apply(location=False,rotation=False,scale=True)
 o.rotation_euler[1]=rot
 return finish(o,m,bev)
def cyl(x,y,z,r,w,m,axis=1,bev=0):
 b.ops.mesh.primitive_cylinder_add(vertices=64,radius=r,depth=w,location=(x,y,z),rotation=[(0,pi/2,0),(pi/2,0,0),(0,0,0)][axis])
 o=b.context.object
 for f in o.data.polygons:f.use_smooth=len(f.vertices)==4
 return finish(o,m,bev)
def pipe(coords,r,m):
 data=b.data.curves.new('Formed rail','CURVE');data.dimensions='3D';data.bevel_depth=r;data.bevel_resolution=3
 spline=data.splines.new('POLY');spline.points.add(len(coords)-1)
 for a,v in zip(spline.points,coords):a.co=(*v,1)
 o=b.data.objects.new('Rail',data);s.collection.objects.link(o);return finish(o,m)
def profile(points,y,depth,m,bev):
 n=len(points);mesh=b.data.meshes.new('Stamped profile')
 mesh.from_pydata([(x,j,z) for j in (y-depth/2,y+depth/2) for x,z in points],[],[list(range(n)),list(reversed(range(n,2*n)))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)])
 mesh.update();o=b.data.objects.new('Profile',mesh);s.collection.objects.link(o);return finish(o,m,bev)
def light(pos,power,size,tint):
 b.ops.object.light_add(type='AREA',location=pos);l=b.context.object;l.data.energy=power;l.data.color=tint
 l.data.shape='RECTANGLE';l.data.size=size;l.data.size_y=size*.56;l.rotation_euler=(-Vector(pos)).to_track_quat('-Z','Y').to_euler()
light((4,-8,11),2150,11,(1,.95,.88));light((-3,4,7),2300,12,(1,.84,.63))
light((12,-1,4),780,6,(1,1,.98));light((-5,-6,3),420,7,(.72,.86,1))
# Suspension, brake cylinders and side guards
wheels=[-6.64,-5.39,-4.14,2.58,3.84,6.61]
box(4.65,0,.89,6.05,1.08,.36,black,.05)
box(-2,0,1.12,11.6,1.24,.21,iron,.03)
for x in wheels:
 cyl(x,0,.55,.16,2.25,black)
 for side in [-1,1]:
  y=side*1.02
  cyl(x,y,.55,.55,.4,rubber,1,.055)
  for r,t in [(.45,.012),(.38,.016),(.51,.007)]:
   b.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=t,location=(x,side*1.219,.55),rotation=(pi/2,0,0))
   finish(b.context.object,rubber)
  cyl(x,side*1.225,.55,.356,.032,iron,1,.008)
  for j in range(2):
   box(x+(.44 if j else -.44),side*.77,.86,.15,.25,.34,black,.04)
for side in (-1,1):
 y=side*1.14
 for x in [-7.28,-3.47,1.92,4.51,5.95]:
  box(x,y*.89,.58,.055,.49,.89,black,.015)
 box(-7.65,0,.9,.22,2.4,.51,iron,.025)
 box(-7.72,y,.75,.13,.21,.19,red,.01)
 for z in (.48,.73):box(-1.28,y,z,3.85,.085,.12,chrome,.018)
 for x in (-2.82,-.9,.34,.96):
  box(x,y*.84,.78,.13,.12,.84,iron,.01)
 box(-1.1,y*.64,.83,1.9,.62,.68,black,.07)
 box(.95,y*.78,.46,.27,.25,.09,iron,.02)
 box(5.19,y*.76,.75,1.17,.59,.84,chrome,.13)
 for x in (4.83,5.57):box(x,y*.76,.75,.087,.618,.86,iron,.06)
 for x in (2.58,3.84,6.61):
  path=[(x+.596*cos(i*pi/20),side*1.195,.54+.596*sin(i*pi/20)) for i in range(21)]
  pipe(path,.044,iron if x<6 else red)
# Flatbed, reflectors, timber and chamfered sheets
box(-2.02,0,1.33,11.74,2.51,.22,bed,.028)
for side in [-1,1]:
 y=1.26*side
 box(-2.02,y,1.325,11.75,.06,.235,iron,.012)
 box(-2.02,y,1.445,11.8,.067,.038,chrome)
 for i in range(28):
  x=-7.69+.42*i
  box(x,y*1.028,1.34,.396,.018,.092,red if i%2 else white)
  if i%4==0:box(x,y*1.038,1.233,.125,.024,.055,amber,.01)
for j in range(4):
 z=1.44+.335*j
 for x in [-6.44,-2.03,2.4]:box(x,0,z+.044,.16,2.22,.088,pine,.008)
 box(-2.02+(j%2)*.035,0,z+.21,10.46,2.27,.246,concrete,.024)
 for x in (-6.91,-5.3,.92,2.87):cyl(x,-1.135,z+.21,.022,.006,iron)
for x in [-6.1,-2.04,2.06]:
 for k in [-1,1]:
  box(x,k*1.152,2.08,.104,.025,1.4,strap,.005)
  box(x,k*1.175,1.62,.133,.07,.244,iron,.016)
  box(x,k*1.217,1.61,.075,.014,.132,chrome,.005)
  box(x,k*1.099,2.77,.18,.112,.064,black,.009)
 box(x,0,2.798,.104,2.315,.025,strap,.008)
box(3.71,0,2.11,.126,2.44,1.36,bed,.025)
for y in [-1.17,-.36,.36,1.17]:box(3.803,y,2.1,.102,.08,1.48,iron)
for z in [1.61,2.11,2.74]:box(3.811,0,z,.075,2.44,.08,chrome)
# Red cab-over tractor, inset glazing, mirrors, steps and running lights
box(6.585,0,1.85,2.61,2.436,1.36,red,.134)
profile([(5.29,2.23),(7.89,2.23),(7.64,3.48),(7.51,3.63),(5.53,3.63),(5.29,3.41)],0,2.43,red,.086)
box(6.43,0,3.58,2.27,2.39,.241,red,.098)
box(6.31,0,3.696,1.58,1.76,.062,red,.023)
box(7.792,0,2.96,.108,2.28,1.038,glass,.041,-.19)
box(7.73,0,3.43,.37,2.51,.087,black,.035,-.11)
for y in (-.57,.57):
 pipe([(7.932,y-.3,2.49),(7.873,y+.28,2.59)],.02,black)
 box(7.887,y,2.57,.045,.89,.033,black)
box(7.89,0,1.785,.15,1.931,.975,black,.067)
for j in range(6):box(7.979,0,1.426+j*.137,.04,1.834,.045,chrome,.009)
box(7.99,0,2.196,.048,1.91,.079,alloy,.02)
box(7.649,0,.811,.776,2.47,.707,red,.075)
box(8.008,0,.825,.086,1.517,.36,black,.026)
box(8.06,0,.79,.018,.58,.165,yellow,.01)
box(7.767,0,.451,.658,2.44,.134,black,.042)
for k in [-1,1]:
 y=k*1.219
 box(5.53,y*.81,.924,.594,.484,.611,black,.079)
 for i in range(2):box(5.596,y,.665+i*.235,.62,.129,.081,alloy,.021)
 box(7.533,y,.91,.588,.156,.498,black,.04)
 for i in range(2):box(7.535,y*1.045,.721+i*.239,.49,.13,.061,chrome,.014)
 box(8.009,k*.967,.928,.091,.449,.312,iron,.035)
 box(8.062,k*.953,.969,.046,.394,.15,lamp,.013)
 box(8.065,k*1.109,.828,.047,.123,.096,amber,.009)
 box(7.91,y,.931,.143,.044,.126,amber,.018)
 box(6.638,y,1.288,2.407,.039,.101,white,.012)
 box(6.642,y,1.38,2.418,.042,.038,iron,.01)
 box(5.583,y,2.906,.37,.042,.817,glass,.019)
 profile([(5.981,2.39),(7.62,2.185),(7.436,3.411),(5.981,3.411)],y,.057,black,.022)
 profile([(6.037,2.46),(7.565,2.263),(7.391,3.36),(6.037,3.36)],y*1.022,.032,glass,.014)
 profile([(6.067,2.507),(6.274,2.48),(7.23,3.328),(6.906,3.328)],y*1.037,.004,glint,0)
 box(6.39,y*1.045,2.915,.05,.039,.92,black,.009)
 pipe([(5.9,y*1.008,3.436),(5.9,y*1.008,1.455),(7.675,y*1.008,1.455),(7.675,y*1.008,2.212)],.011,iron)
 box(6.119,y*1.03,2.204,.265,.054,.086,black,.014)
 pipe([(7.576,y,3.337),(7.616,1.534*k,3.337),(7.616,1.534*k,2.38),(7.653,y,2.38)],.029,black)
 box(7.616,1.552*k,2.931,.207,.21,.647,black,.067)
 box(7.616,1.552*k,2.501,.196,.203,.157,black,.038)
 box(7.703,1.552*k,2.93,.037,.197,.5,iron,.015)
 box(7.449,k*1.028,3.664,.117,.173,.066,amber,.024)
 cyl(5.91,k*.883,3.727,.118,.076,black,2)
 cyl(5.91,k*.883,3.828,.091,.145,amber,2,.017)
 cyl(5.09,k*.92,2.171,.118,2.42,chrome,2)
 cyl(5.09,k*.92,3.383,.096,.014,black,2)
 for j in range(2):cyl(5.09,k*.92,1.93+j*.71,.134,.075,iron,2)
box(4.841,0,1.94,.328,1.461,1.418,iron,.045)
for y in [-.52,-.29,0,.27,.53]:
 pipe([(4.94,y,2.626),(4.46,y,2.146),(4.23,y,1.585),(3.87,y,1.51)],.043,black if y else strap)
# Render a separate hub face. The browser rotates this plate about each axle.
hubparts=[]
start=set(s.objects)
def hub(r,z,m,bev=.009):return cyl(0,-z,0,r,.04,m,1,bev)
hub(.349,.025,alloy);hub(.319,.061,iron);hub(.283,.08,chrome);hub(.17,.112,iron);hub(.126,.151,chrome);hub(.081,.19,iron)
for j in range(10):
 a=j*pi/5
 cyl(.231*cos(a),-.104,.231*sin(a),.039,.02,black,1,.005)
 cyl(.149*cos(a),-.149,.149*sin(a),.018,.036,alloy,1,.004)
hubparts=list(set(s.objects)-start)
for o in hubparts:o.hide_render=True
def camera(target,angle,tilt,width,w,h):
 direction=Vector((sin(angle)*cos(tilt),-cos(angle)*cos(tilt),sin(tilt)))
 b.ops.object.camera_add(location=Vector(target)+50*direction)
 cam=b.context.object
 cam.rotation_euler=(-direction).to_track_quat('-Z','Y').to_euler()
 cam.data.type='ORTHO';cam.data.ortho_scale=width
 s.camera=cam;s.render.resolution_x=w;s.render.resolution_y=h
 b.context.view_layer.update()
def render(name):
 s.render.filepath=str(gen/(name+'.png'));b.ops.render.render(write_still=True)
angle=math.radians(17)
camera((.1,0,1.93),angle,math.radians(1.35),16.42,1642,440)
def screen(x,y,z):
 v=world_to_camera_view(s,s.camera,Vector((x,y,z)))
 return [round(100*v.x,4),round(100*(1-v.y),4)]
data={'wheels':[screen(x,-1.25,.55) for x in wheels],'logo':screen(6.818,-1.258,1.854),'lamp':screen(8.09,-.98,.98),'beacon':screen(5.91,-.883,3.85)}
print('PROJECTION',data)
(gen/'flatbed.json').write_text(json.dumps(data))
render('flatbed')
for o in s.objects:
 if o.type in {'MESH','CURVE'}:o.hide_render=True
for o in hubparts:o.hide_render=False
camera((0,0,0),0,0,.72,160,160)
render('rim')
# Save a complete editable model, including a readable label for inspection in Blender.
for o in s.objects:o.hide_render=False
for x in wheels:
 for orig in hubparts:
  o=orig.copy();s.collection.objects.link(o);o.location+=Vector((x,-1.232,.55))
for orig in hubparts:b.data.objects.remove(orig,do_unlink=True)
b.ops.object.text_add(location=(6.818,-1.258,1.854),rotation=(pi/2,0,0))
text=b.context.object;text.data.body='RECAFCO';text.data.align_x='CENTER';text.data.align_y='CENTER';text.data.size=.314;text.data.extrude=.002;text.data.materials.append(white)
camera((.1,0,1.93),angle,math.radians(1.35),16.42,1642,440)
s.render.filepath='//RECAFCO-flatbed.png'
s.cycles.samples=32
b.ops.wm.save_as_mainfile(filepath=str(gen/'RECAFCO-flatbed.blend'),compress=True)
