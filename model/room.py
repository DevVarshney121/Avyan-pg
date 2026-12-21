"""Run from project root using blender -b -t 4 -P model/room.py"""
import bpy as b, math, os, random
random.seed(9)
b.ops.wm.read_factory_settings(use_empty=True)
materials={}
def part(location,size,color,rounding=.015,kind='box',angle=0):
    if kind=='box': b.ops.mesh.primitive_cube_add(size=1, location=location)
    elif kind=='pot': b.ops.mesh.primitive_cylinder_add(vertices=24, radius=.5,depth=1,location=location)
    else: b.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=8,radius=.5,location=location)
    o=b.context.object
    o.scale=size
    b.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if rounding and kind!='leaf':
        bevel=o.modifiers.new("Soft edges","BEVEL")
        bevel.width=rounding
        bevel.segments=4
    if color not in materials:
        m=b.data.materials.new(color)
        m.diffuse_color=tuple((int(color[j:j+2],16)/255)**2.2 for j in [0,2,4])+(1,)
        materials[color]=m
    o.data.materials.append(materials[color])
    o.rotation_euler.y=angle
    return o
oak='AE754B'
dark='553C2D'
cream='FFFAEC'
green='386353'
part((0,0,-.12),(4.7,4.3,.23),dark,.05)
for i in range(22): part((0,-2.04+i*.194,.005),(4.64,.19,.032),random.choice(['DCA975','E1B683','E5BF91']))
part((0,2.06,1.4),(4.7,.15,2.8),'F7E6CA')
part((-2.26,0,1.4),(.16,4.25,2.8),'D2D6B9')
part((0,1.96,.11),(4.5,.06,.18),oak)
part((0,-.49,.034),(1.38,2.6,.025),'B45733')
for i in range(16): part((0,-1.70+i*.16,.051),(1.32,.022,.008),'F6C783')
for x in [-1.46,1.46]:
    part((x,.79,.27),(1.28,2.26,.41),oak,.055)
    part((x,1.85,.73),(1.32,.12,1.23),dark,.04)
    for i in range(9):part((x-.56+i*.14,1.77,.91),(.12,.06,.8),oak)
    part((x,.68,.57),(1.26,2.1,.28),cream,.13)
    part((x,.27,.68),(1.31,1.42,.22),'F3EBDB',.105)
    part((x,-.13,.74),(1.33,.58,.18),green,.078)
    for j in [-.2,.19]:part((x,-.13+j,.833),(1.18,.025,.01),'D9B980')
    part((x,1.36,.8),(.97,.51,.25),cream,.12)
    part((x,1.13,.91),(.52,.27,.34),'DF8E41',.12)
    part((x,1.95,2.03),(.76,.06,.94),dark)
    part((x,1.91,2.03),(.67,.035,.85),cream)
    part((x,1.88,2.1),(.44,.025,.44),'CB6030' if x<0 else green,0,'leaf')
    for dx in [-.49,.49]:part((x+dx,-1.52,.41),(.07,.54,.81),dark)
    part((x,-1.52,.84),(1.17,.65,.085),oak)
    for j in range(3):part((x+.3,-1.53,.91+j*.06),(.32,.38,.055),[green,cream,'DA7945'][j])
    part((x,-1,.26),(.47,.47,.47),green,.07,'pot')
    part((x,-1,.515),(.5,.5,.09),'E4AF72',.04,'pot')
part((0,1.92,1.81),(1.42,.08,1.65),dark)
part((0,1.86,1.81),(1.31,.04,1.53),'B6DEF1')
part((0,1.81,1.81),(.05,.045,1.57),cream)
part((0,1.81,1.81),(1.34,.045,.05),cream)
part((0,1.76,1),(1.55,.34,.085),oak)
part((0,1.42,.4),(.76,.66,.75),dark)
for i in range(2):
    part((0,1.07,.24+.34*i),(.72,.07,.31),oak)
    part((0,1.01,.24+.34*i),(.19,.05,.038),dark)
part((0,1.4,.91),(.28,.28,.29),'C7704C',.03,'pot')
for i in range(15):
    a=i*2.4
    part((.16*math.cos(a),1.4+.16*math.sin(a),1.17+random.random()*.15),(.11,.12,.51),random.choice([green,'799646']),0,'leaf',.85).rotation_euler.z=a
b.ops.export_scene.gltf(filepath=os.path.abspath('public/media/room.glb'),export_apply=True)
