"""金海大酒店 | 工艺美术部
Use: blender --background --factory-startup -t 6 --python tools/blender/kitchen.py
The procedural master edits a clean file only; units in the modelling DSL are
right-handed X, Y (up), Z (towards the viewer). Blender receives X, -Z, Y.
"""
import bpy, bmesh, math, base64, struct, json, sys
from math import sin, cos, pi, sqrt
from pathlib import Path
from mathutils import Vector as V, Matrix, Euler
from mathutils.bvhtree import BVHTree

base=Path(__file__).resolve().parents[2]
cache=base/'.cache'
cache.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
scene=bpy.context.scene
tau=pi*2
pale=0xfff2d0
milk=0xfff8df
red=0xd52119
coral=0xff4733
rose=0xff7772
wine=0x751628
gold=0xffad28
brass=0xbf601d
lemon=0xffea79
jade=0x10877b
mint=0x85eed2
ink=0x101c2a
sea=0x0b3744
navy=0x102637
white=0xfffefa
fur=0xffdea0
blue=0x0c7188
BLACK=0x160e21

def linear(a):
    c=a/255
    return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
def col(c):
    return tuple(linear((c>>s)&255) for s in (16,8,0))+(1.0,)
def xyz(p): return (p[0],-p[2],p[1])
def game(p): return (p[0],p[2],-p[1])
def rang(n): return (i*tau/n for i in range(n))
def rads(a,b,n): return (a+(b-a)*i/n for i in range(n+1))
def mul(k,v): return tuple(k*i for i in v)
def bias(v,x): return tuple(a+b for a,b in zip(v,x))
def orient(a,b,c): return Euler((a,b,c),'YXZ').to_matrix()
def bez(points,n):
    def key(t):
        q=[V(a) for a in points]
        while len(q)>1:q=[x.lerp(y,t) for x,y in zip(q,q[1:])]
        return q[0]
    return [key(a) for a in rads(0,1,n)]

models={}
materials={}
def material(c):
    if c not in materials:
        m=bpy.data.materials.new('#%06X'%c)
        m.diffuse_color=col(c)
        m.roughness=.32 if c in (gold,brass,lemon,sea,jade) else .56
        m.metallic=.32 if c in (gold,brass,lemon) else 0
        m.use_nodes=True
        shader=m.node_tree.nodes.get('Principled BSDF')
        shader.inputs['Base Color'].default_value=col(c)
        shader.inputs['Roughness'].default_value=m.roughness
        shader.inputs['Metallic'].default_value=m.metallic
        materials[c]=m
    return materials[c]

class Part:
    def __init__(self,key,display,pos,scale=1,ry=0,origin=(0,0,0)):
        print('Modelling',key)
        self.key=key
        self.name=display
        self.index=len(models)
        self.v=[]
        self.faces=[]
        self.col=[]
        self.pos=pos
        self.scale=scale
        self.ry=ry
        self.origin=origin
        models[key]=self
    def skin(self,strips,co,loop=False,cap=True):
        rings=[]
        for pts in strips:
            ids=[]
            for pt in pts:
                ids.append(len(self.v))
                self.v.append(xyz(pt))
            rings.append(ids)
        def face(f,c):
            self.faces.append(f)
            self.col.append(c)
        for k,(a,b) in enumerate(zip(rings,rings[1:]+(rings[:1] if loop else []))):
            for i in range(len(a)):
                j=(i+1)%len(a)
                face((a[i],a[j],b[j],b[i]),co(k,i) if callable(co) else co)
        if cap and not loop:
            face(tuple(reversed(rings[0])),co(0,0) if callable(co) else co)
            face(tuple(rings[-1]),co(len(rings)-2,0) if callable(co) else co)
    def lathe(self,c,profile,co,n=18,rot=(0,0,0),pulse=None):
        R=orient(*rot)
        def shift(i,h,w,d,x,z,a):
            sy=1 if pulse is None else pulse(i,a)
            return V(c)+R@V((x+w*sin(a)*sy,h,z+d*cos(a)*sy))
        rings=[]
        for i,level in enumerate(profile):
            y,w=level[:2]
            d,x,z=(level[2] if len(level)>2 else w,level[3] if len(level)>3 else 0,level[4] if len(level)>4 else 0)
            rings.append([shift(i,y,w,d,x,z,a) for a in rang(n)])
        self.skin(rings,co)
    def egg(self,c,r,co,n=12,rot=(0,0,0),h=None):
        w,b,d=r
        k=h or max(4,n//2)
        self.lathe(c,[(b*sin(a),w*cos(a),d*cos(a)) for a in rads(-1.535,1.535,k)],co,n,rot)
    def tube(self,p,r,co,n=8,loop=False,normal=None):
        q=[V(a) for a in p]
        rings=[]
        u=V(normal) if normal else None
        assert not isinstance(r,(list,tuple)) or len(r)==len(q)
        for i,c in enumerate(q):
            tangent=(q[(i+1)%len(q)]-q[i-1] if loop else q[min(len(q)-1,i+1)]-q[max(0,i-1)]).normalized()
            if u is None:u=tangent.orthogonal().normalized()
            v=tangent.cross(u).normalized()
            if v.length<.1:v=tangent.orthogonal().normalized()
            u=v.cross(tangent).normalized()
            w=r[i] if isinstance(r,(list,tuple)) else r
            rings.append([c+(cos(a)*u+sin(a)*v)*w for a in rang(n)])
        self.skin(rings,co,loop)
    def rim(self,c,rx,ry,r,co,n=20,rot=(0,0,0),m=6):
        R=orient(*rot)
        self.tube([V(c)+R@V((cos(a)*rx,sin(a)*ry,0)) for a in rang(n)],r,co,m,True,normal=R@V((0,0,1)))
    def bead(self,c,r,co,n=8): self.egg(c,(r,r,r),co,n)
    def dot(self,c,r,h,co,n=14):
        self.lathe(c,[(-h/2,.91*r),(-.27*h,r),(.26*h,r),(.5*h,.884*r)],co,n,(pi/2,0,0))
    def ribbon(self,pts,width,thick,co):
        # Raised inlay. The tangent runs in the XY plane.
        q=[V(p) for p in pts]
        rings=[]
        for i,c in enumerate(q):
            v=(q[min(i+1,len(q)-1)]-q[max(i-1,0)]).normalized()
            w=width[i] if isinstance(width,list) else width
            u=V((-v.y,v.x,0))*w
            z=V((0,0,thick))
            rings.append((c+u+z,c-u+z,c-u-z,c+u-z))
        self.skin(rings,co)
    def mesh(self):
        me=bpy.data.meshes.new(self.name)
        me.from_pydata(self.v,[],self.faces)
        me.update()
        cs=list(dict.fromkeys(self.col))
        for co in cs:me.materials.append(material(co))
        for p,c in zip(me.polygons,self.col):p.material_index=cs.index(c)
        bm=bmesh.new()
        bm.from_mesh(me)
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
        bm.to_mesh(me);bm.free()
        me.update()
        obj=bpy.data.objects.new(self.name,me)
        scene.collection.objects.link(obj)
        obj['GameKey']=self.key
        obj.location=xyz(self.pos)
        obj.scale=(self.scale,)*3
        obj.rotation_euler.z=self.ry
        me.calc_loop_triangles()
        tree=BVHTree.FromPolygons([v.co for v in me.vertices],[p.vertices[:] for p in me.polygons])
        # Local, short-range, vertex occlusion. Independent of the sun in game.
        shade=[]
        count=14
        for v in me.vertices:
            origin=v.co+v.normal*.003
            u=v.normal.orthogonal().normalized()
            w=v.normal.cross(u)
            s=0
            for i in range(count):
                a=i*2.399963
                r=sqrt((i+.5)/count)
                d=u*(cos(a)*r)+w*(sin(a)*r)+v.normal*sqrt(1-r*r)
                hit=tree.ray_cast(origin,d,.229)
                if hit[0] is not None:s+=1-.768*hit[3]/.229
            shade.append(round(255*max(.32,1-s*.26/count)))
        ao=me.attributes.new('Cavity','FLOAT','POINT')
        ao.data.foreach_set('value',[s/255 for s in shade])
        assert len(me.vertices)<65536 and len(cs)<256
        chunks=[struct.pack('<HHB',len(me.vertices),len(me.loop_triangles),len(cs))]
        for c in cs:chunks.append(struct.pack('>I',c)[1:])
        for v,a in zip(me.vertices,shade):
            chunks.append(struct.pack('<hhhB',*(int(round(s*7600)) for s in game(v.co)),a))
        for tri in me.loop_triangles:
            chunks.append(struct.pack('<HHHB',*tri.vertices,tri.material_index))
        print(self.key,len(me.vertices),'vertices',len(me.loop_triangles),'triangles')
        return base64.b64encode(b''.join(chunks)).decode('ascii')


# 大轮廓与局部色。每种表情只给一两个可动关节，角色的方向由姿态和颜色表达。
# A small set of untextured forms. All joint centres stay in model space.
melon=0xffa48b
sunset=0xf16c5e
rosewood=0x863f39
silk=0xe73421
leaf=0x206458
tangerine=0xff9639
toes=0xe37b32
paper=0xfff6db
coal=0x21222b
peel=0xf24f2b
pinch=0xe23820
honey=0xffa23f
def pig():
    origin=(2.44,.019,0)
    angle=-.68
    def part(key,title,v=(0,0,0)):
        x,y,z=orient(0,angle,0)@V(v)
        return Part(key,title,bias(origin,mul(1.82,(x,y,z))),1.82,angle)
    p=part('pig','猪仔 · 身体')
    # Broad back, tucked chin. Same arc from the ears to the rump.
    p.lathe((0,0,0),[(.083,.166,.202,0,-.041),(.105,.274,.28,0,-.041),(.197,.39,.407,0,-.036),
          (.362,.497,.488),(.546,.522,.51,0,.019),(.742,.471,.437,0,.041),
          (.898,.344,.344,0,.051),(.968,.176,.209,0,.038),(.987,.073,.101)],melon,16)
    for s in (-1,1):
        p.egg((s*.187,.083,.096),(.101,.089,.128),rosewood,8)
        p.egg((s*.415,.296,.21),(.087,.164,.102),sunset,10,(-.74,0,.539*s))
        p.egg((s*.471,.219,.312),(.077,.076,.079),rosewood,8)
    # One large oval and two vertical slots, drawn as geometry.
    p.lathe((0,.512,.509),[(-.014,.161,.114),(.065,.202,.139),(.119,.176,.121)],sunset,14,(pi/2,0,0))
    for s in (-1,1):p.egg((s*.069,.512,.629),(.026,.051,.011),rosewood,8)
    p.tube([(0,.201,-.356),(0,.197,-.496)]+[(.082*cos(a),.218+.076*sin(a),-.501-.021*a) for a in rads(-1.58,4.83,13)]+[(.083,.186,-.641)],
           [.024]*15+[.024,.013],sunset,6)
    # Ears are broad folded triangles. They hinge at their base when the cart lands.
    for s in (-1,1):
        ear=part('earL' if s<0 else 'earR','猪仔 · 耳朵',(.289*s,.819,.026))
        ear.lathe((0,0,0),[(-.039,.104,.079),(.086,.171,.113,.07*s,.033),(.243,.171,.064,.164*s,.076),
                  (.344,.085,.04,.231*s,.147),(.362,.018,.014,.261*s,.196)],
                  lambda k,i:sunset if i in (9,0,1) and k in (1,2) else melon,10)
        eye=part('pigEyeL' if s<0 else 'pigEyeR','猪仔 · 点睛',(.242*s,.638,.45))
        eye.egg((0,0,0),(.037,.049,.032),coal,10)
    # A single vermilion scarf, no buckles, seams or emblems.
    p.rim((0,.326,-.01),.487,.488,.058,silk,18,(pi/2,0,0))
    p.egg((-.113,.35,-.499),(.107,.087,.088),silk,9)
    q=part('silk','猪仔 · 红领巾',(-.112,.35,-.507))
    q.lathe((0,0,0),[(-.008,.046,.023),(.172,.111,.025,-.056,.018),(.409,.128,.026,-.109,.079),
              (.66,.091,.02,-.167,.117),(.803,.006,.012,-.299,.092)],silk,8,(-pi/2,0,0))
pig()

def hens():
    origin=(-2.471,.005,0)
    angle=-.867
    def part(key,title,v=(0,0,0)):
        x,y,z=orient(0,angle,0)@V(v)
        return Part(key,title,bias(origin,mul(1.554,(x,y,z))),1.554,angle)
    p=part('hen','小鸡 · 身体',(0,.551,0))
    p.lathe((0,0,0),[(-.407,.134,.142),(-.348,.341,.273),(-.215,.492,.382,-.024),(-.053,.571,.446,-.012),
        (.109,.509,.389,.013),(.223,.369,.341,.122),(.364,.253,.246,.211)],paper,14)
    # The dark fan points back, a block of red points up. The beak points right.
    for i in range(3):
        p.egg((-.456-.089*i,.182-.115*i,0),(.094,.309-i*.027,.104),leaf,9,(0,0,.493+i*.321))
    q=part('henHead','小鸡 · 头颈',(.259,.879,0))
    q.lathe((0,0,0),[(-.295,.259,.261,-.036),(-.133,.34,.324),(.038,.34,.327),(.197,.292,.28),
        (.288,.184,.186),(.315,.092,.084)],paper,14)
    for i in range(3):
        q.egg((.094-i*.143,.318,0),(.109,.104+.047*i,.078),silk,9,(0,0,.184+i*.113))
    q.egg((.269,-.164,0),(.074,.119,.078),silk,9)
    q.lathe((.336,-.036,0),[(-.054,.118,.089),(.031,.109,.072),(.193,.006,.011,0,-.029)],tangerine,7,(0,0,-pi/2))
    for s in (-1,1):
        eye=part('henEyeL' if s<0 else 'henEyeR','小鸡 · 点睛',(.4,.916,.292*s))
        eye.egg((0,0,0),(.045,.057,.022),coal,9,(0,-s*.376,0))
        w=part('wingL' if s<0 else 'wingR','小鸡 · 翅膀',(-.046,.628,s*.305))
        # One teardrop on each side. Local +Z is the outstretched wing.
        w.lathe((0,0,0),[(-.026,.127,.082),(.114,.259,.106,-.018),(.262,.289,.093,-.068),
              (.43,.222,.067,-.124),(.561,.138,.046,-.193),(.652,.021,.016,-.281)],
              0xffdea1,10,(pi/2*s,0,0))
        foot=part('footL' if s<0 else 'footR','小鸡 · 脚',(.041*s,.259,s*.12))
        foot.tube([(0,.039,0),(0,-.223,0)],[.038,.031],toes,7)
        for k in (-1,1):
            foot.tube([(-.046,-.219,0),(.072,-.227,.023*k),(.167,-.23,.063*k)],[.029,.033,.013],toes,6)
hens()


def market():
    origin=(0,.007,.071)
    angle=.15
    def part(key,title,v=(0,0,0)):
        x,y,z=orient(0,angle,0)@V(v)
        return Part(key,title,bias(origin,mul(1.642,(x,y,z))),1.642,angle)
    p=part('crab','螃蟹 · 甲壳',(0,.313,0))
    p.lathe((0,0,0),[(-.186,.294,.216),(-.128,.44,.345),(-.011,.49,.372),
              (.087,.461,.346),(.163,.373,.267),(.201,.198,.142)],lambda k,i:0xffac50 if k<2 else peel,14)
    p.tube([(-.091,.017,.358),(0,-.014,.379),(.091,.019,.359)],.014,rosewood,6)
    for s in (-1,1):
        p.tube([(.168*s,.112,.183),(.172*s,.313,.211)],[.048,.041],peel,8)
        eye=part('crabEyeL' if s<0 else 'crabEyeR','螃蟹 · 眼睛',(.172*s,.626,.211))
        eye.egg((0,0,0),(.091,.095,.089),paper,10)
        eye.egg((.013*s,.017,.064),(.071,.073,.053),coal,10)
        legs=part('stepL' if s<0 else 'stepR','螃蟹 · 步足',(.292*s,.242,0))
        for i in (-1,0,1):
            legs.tube([(0,0,.123*i),(.217*s,.029,.197*i),(.317*s,-.214,.281*i),(.32*s,-.233,.289*i)],
                [.05,.056,.031,.009],pinch,6)
        arm=part('pinchL' if s<0 else 'pinchR','螃蟹 · 钳子',(.32*s,.319,.081))
        arm.tube([(0,0,0),(.197*s,.018,.106),(.197*s,.089,.217)],[.054,.055,.07],pinch,7)
        arm.lathe((s*.196,.089,.216),[(-.078,.068,.074),(-.029,.146,.102),(.064,.171,.136),
            (.131,.159,.121),(.23,.086,.087,s*.058),(.313,.054,.053,s*.041),(.387,.009,.014,-s*.038)],peel,10)
        arm=part('tipL' if s<0 else 'tipR','螃蟹 · 活钳',(.446*s,.491,.300))
        arm.lathe((0,0,0),[(-.021,.076,.059),(.079,.073,.074,-s*.031),(.132,.047,.048,-s*.023),
            (.191,.015,.018,-s*.002)],peel,8)
market()

# One sleeping shop cat, tucked into the sheltered corner of the round window.
def kitten():
    m=Part('cat','窗台 · 一只午睡的店猫',(-1.221,0,-1.837),.986,-.249)
    m.egg((.111,.234,0),(.661,.321,.363),paper,14)
    m.egg((-.414,.279,.046),(.341,.293,.32),honey,12)
    for s in (-1,1):
        m.lathe((-.411+s*.191,.432,.036),[(-.031,.146,.097),(.071,.116,.063),(.266,.012,.014,.087*s)],honey,6)
        m.tube([(-.409+s*.059,.302,.359),(-.41+s*.114,.286,.346),(-.416+s*.164,.308,.329)],.011,coal,5)
        m.egg((-.342+s*.142,.091,.299),(.149,.099,.145),paper,10)
    m.egg((-.413,.24,.366),(.032,.018,.013),rosewood,7)
    m.tube(bez([(.448,.201,-.131),(1.1,.357,.32),(.656,.091,.472),(.171,.072,.427)],8),
           [.117,.127,.105,.1,.103,.097,.088,.082,.054],honey,8)
kitten()


# Export static mesh data, including orientation-correct face normals, BVH
# cavity and palette. Per-part pivots remain usable inside the renderer.
models_export={key:obj.mesh() for key,obj in models.items()}
out=base/'src/crafts.js'
out.write_text('// Generated by tools/blender/kitchen.py – Blender 5, AO baked, Y up.\nexport default '+json.dumps(models_export,indent=1)+'\n',encoding='utf-8')
def look(o,at):
    o.rotation_euler=(V(at)-o.location).to_track_quat('-Z','Y').to_euler()
def area(xyz_at,energy,size,tint):
    data=bpy.data.lights.new('灯 • Softbox','AREA')
    data.energy=energy;data.size=size;data.color=col(tint)[:3]
    obj=bpy.data.objects.new('灯 • Softbox',data)
    scene.collection.objects.link(obj)
    obj.location=xyz_at
    look(obj,(0,0,1))
def plinth(x,y,r,z,h,c):
    bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=r,depth=h,location=(x,y,z-h/2))
    m=bpy.context.object
    m.name='展台'
    m.data.materials.append(material(c))
    f=m.modifiers.new('Trim','BEVEL')
    f.width=.024;f.segments=2
def studio():
    scene.world=bpy.data.worlds.new('晚市')
    scene.world.color=(.012,.043,.058)
    plinth(0,0,180,-.015,.216,0x77b8ae)
    bpy.data.objects['窗台 · 一只午睡的店猫'].hide_render=True
    bpy.data.objects['窗台 · 一只午睡的店猫'].hide_set(True)
    # Rotate each wing into the folded position, around its shoulder.
    for obj in scene.objects:
        if obj.get('GameKey') in ('wingL','wingR'):
            obj.rotation_euler.x=1.045*(-1 if obj['GameKey']=='wingL' else 1)
    area((-3.5,-4.61,7),792,4.88,0xffedda)
    area((4.67,-2.71,5),457,3.89,0xc3efff)
    area((-.7,3.75,4.82),523,3.17,0xffab52)
    area((3.569,4.535,2.17),275,2.43,0x5bebe5)
    data=bpy.data.cameras.new('工艺样品陈列')
    cam=bpy.data.objects.new('工艺样品陈列',data)
    scene.collection.objects.link(cam)
    cam.location=(.015,-15.658,5.16)
    look(cam,(0,0,1.068))
    data.type='ORTHO';data.ortho_scale=7.786;scene.camera=cam
    scene.render.engine='CYCLES'
    scene.cycles.samples=32
    scene.cycles.use_denoising=True
    scene.cycles.max_bounces=5
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    scene.render.resolution_x=1920
    scene.render.resolution_y=876
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='PNG'
    scene.render.filepath='//atelier.png'
    bpy.ops.object.select_all(action='DESELECT')
    for scr in bpy.data.screens:
        for ar in scr.areas:
            if ar.type=='VIEW_3D':
                ar.spaces.active.region_3d.view_perspective='CAMERA'
                ar.spaces.active.shading.color_type='MATERIAL'
                ar.spaces.active.overlay.show_overlays=False
    bpy.ops.wm.save_as_mainfile(filepath=str(cache/'Hotel.blend'),compress=True)
    if '--preview' in sys.argv or '--studio' in sys.argv:
        try:
            p=bpy.context.preferences.addons['cycles'].preferences
            p.compute_device_type='OPTIX'
            p.get_devices()
            for d in p.devices:d.use=(d.type=='OPTIX')
            if any(d.use for d in p.devices):scene.cycles.device='GPU'
        except Exception as e:print(e)
        if '--preview' in sys.argv:
            scene.cycles.samples=5
            scene.render.resolution_percentage=55
            scene.render.filepath='//draft.png'
        bpy.ops.render.render(write_still=True)
studio()
