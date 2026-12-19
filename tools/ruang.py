# Membangun lima ruang galeri di Blender lalu memanggang cahayanya ke tekstur.
#   blender -b --factory-startup -P tools/ruang.py -- preview <folder>
#   blender -b --factory-startup -P tools/ruang.py -- bake <folder> [ukuran] [sampel]
# Tambahkan kata 'rakit' di akhir untuk dua ruang halaman Build yours (hasilnya rakit.glb, ruang5, ruang6).
# Kamera berjalan ke arah +Y (di three.js: -Z). 1 satuan = 100 satuan web.
import bpy, bmesh, math, sys, os, random
import numpy as np

argv = sys.argv[sys.argv.index('--') + 1:]
RAKIT = argv[-1] == 'rakit'
if RAKIT: argv.pop()
MODE, OUT = argv[0], os.path.abspath(argv[1])
SIZE = int(argv[2]) if len(argv) > 2 else 2048
SPP = int(argv[3]) if len(argv) > 3 else 512
os.makedirs(OUT, exist_ok=True)

L, HW, FLOOR, CEIL = 12.0, 4.2, -1.7, 2.9
T = 0.4  # tebal dinding

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.engine = 'CYCLES'
try:
    pr = bpy.context.preferences.addons['cycles'].preferences
    pr.compute_device_type = 'OPTIX'
    pr.get_devices()
    for d in pr.devices: d.use = d.type == 'OPTIX'
    S.cycles.device = 'GPU'
except Exception as e:
    print('GPU tidak terpakai:', e)
S.view_settings.view_transform = 'Standard'
S.cycles.max_bounces = 8
S.cycles.diffuse_bounces = 6
world = bpy.data.worlds.new('w'); S.world = world; world.use_nodes = True
BG = next(n for n in world.node_tree.nodes if n.type == 'BACKGROUND')

def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple((v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in c) + (1,)

mats = {}
DARK = {'#2b2e34', '#383c43', '#33363c', '#202328', '#30343b', '#3d4f5a', '#4a5f6b', '#33434d', '#5a7280', '#5b4434', '#6b513e', '#4a372b', '#7a5d46', '#3b2c23'}
EXPO = [1.5, 1.4, 1.45, 1.45, 1.5, 1.8, 1.5]
SAT = [.66, .9, .74, .82, 1, .74, .9]  # pantulan berulang membuat warna terlalu jenuh
def mat(h, emit=0):
    if not emit and h not in DARK:  # pantulan antardinding memekatkan warna, jadi dasarnya dibuat lebih pucat
        h = '#' + ''.join(f'{round(v + (250 - v) * .26):02x}' for v in (int(h[i:i + 2], 16) for i in (1, 3, 5)))
    k = (h, emit)
    if k in mats: return mats[k]
    m = bpy.data.materials.new(h + str(emit)); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial')
    if emit:
        b = nt.nodes.new('ShaderNodeEmission'); b.inputs['Strength'].default_value = emit
    else:
        b = nt.nodes.new('ShaderNodeBsdfDiffuse')
    b.inputs['Color'].default_value = lin(h)
    nt.links.new(b.outputs[0], o.inputs['Surface'])
    mats[k] = m
    return m

class Room:
    def __init__(s, i):
        s.i, s.y0, s.static, s.moving, s.lights = i, i * L, [], [], []
    def add(s, ob, m, moving=None, smooth=False):
        ob.data.materials.clear(); ob.data.materials.append(m)
        if smooth:
            for p in ob.data.polygons: p.use_smooth = True
        if moving:
            ob.name = f'r{s.i}_{moving}'; s.moving.append(ob)
        else: s.static.append(ob)
        return ob
    def mesh(s, verts, faces, m, **k):
        me = bpy.data.meshes.new('m'); me.from_pydata(verts, [], faces); me.update()
        ob = bpy.data.objects.new('o', me); S.collection.objects.link(ob)
        return s.add(ob, m, **k)
    def quad(s, pts, m): return s.mesh([(x, y + s.y0, z) for x, y, z in pts], [(0, 1, 2, 3)], m)
    def box(s, x, y, z, sx, sy, sz, m, bevel=.03, rot=0, **k):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y + s.y0, z), rotation=(0, 0, rot))
        ob = bpy.context.object; ob.scale = (sx, sy, sz)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        if bevel:
            md = ob.modifiers.new('b', 'BEVEL'); md.width = bevel; md.segments = 3
            bpy.ops.object.modifier_apply(modifier='b')
        return s.add(ob, m, **k)
    def cyl(s, x, y, z0, z1, r, m, seg=40):
        bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=z1 - z0, vertices=seg, location=(x, y + s.y0, (z0 + z1) / 2))
        return s.add(bpy.context.object, m, smooth=True)
    def ball(s, x, y, z, r, m, sc=(1, 1, 1)):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=48 if r > .3 else 20, ring_count=28 if r > .3 else 12, location=(x, y + s.y0, z))
        ob = bpy.context.object; ob.scale = sc
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        return s.add(ob, m, smooth=True)
    def slab(s, outer, holes, y, th, m, **k):
        """Lempeng tegak (bidang XZ) setebal th dengan lubang, sisi depannya di y."""
        cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = th / 2
        for pts in [outer] + holes:
            sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1); sp.use_cyclic_u = True
            for p, (x, z) in zip(sp.points, pts): p.co = (x, z, 0, 1)
        ob = bpy.data.objects.new('o', cu); S.collection.objects.link(ob)
        ob.rotation_euler = (math.pi / 2, 0, 0); ob.location = (0, y + th / 2 + s.y0, 0)
        bpy.context.view_layer.update()
        me = bpy.data.meshes.new_from_object(ob); me.transform(ob.matrix_world)
        bpy.data.objects.remove(ob)
        bm = bmesh.new(); bm.from_mesh(me)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        # sisi belakang tidak pernah terlihat
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.normal.y > .9], context='FACES')
        bm.to_mesh(me); bm.free()
        o2 = bpy.data.objects.new('o', me); S.collection.objects.link(o2)
        return s.add(o2, m, **k)
    def ring(s, x, y, z, R, r, m, tilt=0):
        bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=96, minor_segments=12, location=(x, y + s.y0, z), rotation=(math.pi / 2, 0, tilt))
        return s.add(bpy.context.object, m, smooth=True)
    def wave(s, y, base, amp, freq, phase, m, th=.16, hw=HW):
        pts = [(-hw, FLOOR - .05)]
        n = 90
        for k in range(n + 1):
            x = -hw + 2 * hw * k / n
            # rendah di tengah supaya jamnya tidak tertutup
            dip = 1 - .55 * math.exp(-(x / 1.3) ** 2)
            pts.append((x, FLOOR + (base + amp * math.sin(x * freq + phase)) * dip))
        pts.append((hw, FLOOR - .05))
        return s.slab(pts[::-1], [], y, th, m)
    def area(s, x, y, z, sx, sy, power, col='#fff1dc', rot=(0, 0, 0)):
        la = bpy.data.lights.new('l', 'AREA'); la.shape = 'RECTANGLE'; la.size, la.size_y = sx, sy
        la.energy = power; la.color = lin(col)[:3]
        ob = bpy.data.objects.new('l', la); ob.location = (x, y + s.y0, z); ob.rotation_euler = rot
        S.collection.objects.link(ob); s.lights.append(ob)
    def shell(s, wall, floor, ceil, hole, back=None):
        a, b, f, c = -HW, HW, FLOOR, CEIL
        s.quad([(a, 0, f), (b, 0, f), (b, L - T, f), (a, L - T, f)], floor)
        s.quad([(a, 0, c), (a, L - T, c), (b, L - T, c), (b, 0, c)], ceil)
        s.quad([(a, 0, f), (a, L - T, f), (a, L - T, c), (a, 0, c)], wall)
        s.quad([(b, 0, f), (b, 0, c), (b, L - T, c), (b, L - T, f)], wall)
        return s.slab([(a, f - .05), (b, f - .05), (b, c), (a, c)], [hole], L - T, T, back or wall)
    def doors(s, hole, m, grow=1.06):
        """Dua daun pintu seukuran lubang, terbelah di tengah; digeser ke samping oleh web."""
        cz = (min(z for _, z in hole) + max(z for _, z in hole)) / 2
        pts = [(x * grow, cz + (z - cz) * grow) for x, z in hole]
        for sx, n in ((-1, 'doorL'), (1, 'doorR')):
            half = []
            for k, a in enumerate(pts):
                b = pts[(k + 1) % len(pts)]
                if a[0] * sx >= 0: half.append(a)
                if (a[0] * sx > 0) != (b[0] * sx > 0) and a[0] != b[0]:
                    t = a[0] / (a[0] - b[0]); half.append((0, a[1] + (b[1] - a[1]) * t))
            half = [p for k, p in enumerate(half) if math.dist(p, half[k - 1]) > 1e-4]
            s.slab(half, [], L - T - .085, .07, m, moving=n)

def arch(cx, w, z0, ztop, n=28):
    r = w / 2; zc = ztop - r
    return [(cx - r, z0), (cx + r, z0)] + [(cx + r * math.cos(t), zc + r * math.sin(t)) for t in np.linspace(0, math.pi, n)]
def circle(cx, cz, r, n=72): return [(cx + r * math.cos(t), cz + r * math.sin(t)) for t in np.linspace(0, 2 * math.pi, n, endpoint=False)]
def rrect(cx, cz, w, h, r, n=10):
    out = []
    for qx, qz, a in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for t in np.linspace(a, a + 90, n):
            out.append((cx + qx * (w / 2 - r) + r * math.cos(math.radians(t)), cz + qz * (h / 2 - r) + r * math.sin(math.radians(t))))
    return out

rooms = []
random.seed(7)

# 0 · Galeri: lorong berlengkung warna ivory
r = Room(0); rooms.append(r)
iv, iv2, gold = mat('#e6dbc7'), mat('#d9ccb4'), mat('#b8955a')
hole = arch(0, 1.9, FLOOR - .02, 1.35)
r.shell(iv, mat('#d3c5ab'), iv, hole)
for k, y in enumerate((2.6, 5.4, 8.2)):
    w = 5.4
    r.slab([(-HW, FLOOR - .05), (HW, FLOOR - .05), (HW, CEIL), (-HW, CEIL)], [arch(0, w, FLOOR - .02, 2.45)], y, .55, iv if k % 2 else iv2)
for sx in (-1, 1):
    r.slab(arch(sx * 2.15, 1.15, FLOOR, .95), [arch(sx * 2.15, .95, FLOOR - .02, .85)], L - T - .1, .1, iv2)
    r.ball(sx * 2.15, L - 1.15, FLOOR + .34, .34, mat('#cdb78f'))
r.doors(hole, mat('#cfbd9c'), 1.03)
r.area(0, 4, 2.75, 4, 7, 130); r.area(0, 10, 2.7, 5, 2, 70, '#ffe2b8'); r.area(0, -1.5, 1, 7, 4, 120, rot=(math.radians(80), 0, 0))
r.world = ('#fff0d8', .25)

# 1 · Sagara: gelombang laut dari lempeng plester
r = Room(1); rooms.append(r)
sk = mat('#b3c4cf')
r.shell(sk, mat('#d8ccb4'), mat('#c5d3dc'), circle(0, .05, 1.15), mat('#bdccd6'))
for y, b, a, f, p, c in ((4.4, .42, .16, 1.5, .4, '#dccfb7'), (6.0, .62, .2, 1.25, 2.1, '#98b0bc'), (8.9, .78, .24, 1.05, .9, '#7895a5'), (10.1, .98, .26, .95, 3.2, '#5a7a8d')):
    r.wave(y, b, a, f, p, mat(c))
for R in (1.45, 1.75, 2.1): r.ring(0, L - T - .06, .05, R, .022, gold)
for x, y, rr in ((-2.9, 2.6, .42), (-2.2, 3.2, .22), (2.9, 3.0, .34), (3.3, 5.1, .5)): r.ball(x, y, FLOOR + rr * .55, rr, mat('#cfc4b0'), (1, 1, .6))
r.doors(circle(0, .05, 1.15), mat('#a9bdca'))
r.area(0, 6, 2.8, 6, 8, 170, '#f7f8ff'); r.area(-3.9, 8, .6, 3, 6, 60, '#ffe0b5', rot=(0, math.radians(-90), 0)); r.area(0, -1, 1, 7, 4, 80, rot=(math.radians(80), 0, 0))
r.world = ('#e7f0ee', .3)

# 2 · Embun: bukit hijau dan butiran embun
r = Room(2); rooms.append(r)
gr = mat('#b7bfa3')
r.shell(gr, mat('#a3ad8d'), mat('#c5ccb3'), rrect(0, -.05, 1.7, 2.9, .84), mat('#bcc4a8'))
for x, y, R, c, h in ((-3.4, 4.2, 1.7, '#8d9a77', .62), (3.5, 5.6, 1.9, '#95a180', .6), (-2.9, 8.6, 2.0, '#7c8a68', .75), (3.0, 9.6, 1.9, '#86946f', .7), (.2, 10.8, 1.3, '#9aa686', .3)):
    r.ball(x, y, FLOOR, R, mat(c), (1, .8, h))
for k in range(26):
    sx = random.choice((-1, 1)); x = sx * random.uniform(1.05, 3.5); y = random.uniform(2.5, 10.6); z = random.uniform(-.5, 2.4); q = random.uniform(.05, .17)
    r.ball(x, y, z, q, mat('#e3e6d4' if k % 4 else '#c9ad74'), (1, 1, 1.12))
r.slab(rrect(0, -.05, 2.15, 3.3, 1.06), [rrect(0, -.05, 1.98, 3.15, .98)], L - T - .06, .06, gold)
r.doors(rrect(0, -.05, 1.7, 2.9, .84), mat('#a9b394'))
r.area(0, 6, 2.8, 6, 8, 170, '#fbf7e4'); r.area(3.9, 5, 1, 3, 6, 70, '#fff0c8', rot=(0, math.radians(90), 0)); r.area(0, -1, 1, 7, 4, 80, rot=(math.radians(80), 0, 0))
r.world = ('#eef2df', .3)

# 3 · Fajar: gerbang bertingkat terakota dengan matahari
r = Room(3); rooms.append(r)
tc = mat('#c98f66')
r.shell(tc, mat('#b87a52'), mat('#d8a67c'), rrect(0, -.2, 1.6, 2.5, .05), mat('#e0b088'))
for k, (y, w, h, c) in enumerate(((3.0, 6.4, 2.6, '#b9794f'), (5.0, 5.4, 2.35, '#c78a60'), (9.0, 4.4, 2.1, '#d49c70'), (10.4, 3.5, 1.85, '#dfac80'))):
    r.slab([(-HW, FLOOR - .05), (HW, FLOOR - .05), (HW, CEIL), (-HW, CEIL)], [arch(0, w, FLOOR - .02, h)], y, .35, mat(c))
for k in range(5):
    for sx in (-1, 1): r.box(sx * (2.55 + k * .32), 7.2, FLOOR + .11 + k * .11, .32, 1.7, .22 + k * .22, mat('#cf9468'), bevel=.015)
r.ball(-2.75, 4.3, FLOOR + .38, .38, mat('#ecc58f')); r.ball(2.5, 4.2, FLOOR + .22, .22, mat('#a5633e'))
r.ring(0, L - T - .04, .1, 1.62, .02, mat('#f2d7a4'))
r.doors(rrect(0, -.2, 1.6, 2.5, .05), mat('#d3a077'))
r.area(0, 7, 2.75, 5, 7, 150, '#ffd9a6'); r.area(0, 10.9, 2.2, 3, .6, 60, '#ffc98a', rot=(math.radians(-20), 0, 0)); r.area(0, -1, 1, 7, 4, 90, '#ffe6c6', rot=(math.radians(80), 0, 0))
r.world = ('#ffe0ba', .25)

# 4 · Malam: monolit grafit, garis cahaya, bulan sebagai pintu keluar
r = Room(4); rooms.append(r)
g1, g2 = mat('#2b2e34'), mat('#383c43')
moon = circle(0, .25, 1.25)
r.shell(g1, mat('#33363c'), mat('#202328'), moon, mat('#30343b'))
r.slab(circle(0, .25, 1.3), [], L - .05, .04, mat('#e8e0d1', 1), moving='moon')
for x, y, w, h in ((-3.3, 3.2, .7, 3.6), (3.2, 3.9, .8, 2.9), (-2.7, 6.0, .55, 2.5), (2.6, 6.8, .6, 3.4), (-2.9, 9.2, .7, 3.8), (2.5, 9.9, .55, 2.3)):
    r.box(x, y, FLOOR + h / 2, w, w, h, g2, bevel=.02, rot=.25 if x < 0 else -.25)
    r.box(x - math.copysign(w * .5 + .1, x), y - w * .45, FLOOR + h / 2, .022, .022, h, mat('#e2bb77', 5), bevel=0)
for q in (1.5, 2.2, 3.0):
    bpy.ops.mesh.primitive_torus_add(major_radius=q, minor_radius=.014, major_segments=110, minor_segments=8, location=(0, 8 + r.y0, FLOOR + .005))
    r.add(bpy.context.object, mat('#e2bb77', 2), smooth=True)
r.area(0, 11.3, .25, 2.2, 2.2, 130, '#ffe9c4', rot=(math.radians(-90), 0, 0)); r.area(0, 5, 2.8, 5, 7, 60, '#b9c7e6'); r.area(0, -1, 1, 7, 4, 40, '#ffe6c6', rot=(math.radians(80), 0, 0))
r.world = ('#9fb0d0', .12)

def gear(cx, cz, r, teeth, depth):
    pts = []
    for k in range(teeth):
        for q, rr in ((-.30, r), (-.17, r + depth), (.17, r + depth), (.30, r)):
            a = (k + q) / teeth * 2 * math.pi; pts.append((cx + rr * math.cos(a), cz + rr * math.sin(a)))
    return pts
def spokes(cx, cz, r0, r1, n, gap=.16):
    out = []
    for k in range(n):
        a, b = 2 * math.pi * k / n + gap, 2 * math.pi * (k + 1) / n - gap; g0 = gap * .9 * r1 / r0
        out.append([(cx + r1 * math.cos(t), cz + r1 * math.sin(t)) for t in np.linspace(a, b, 14)] +
                   [(cx + r0 * math.cos(t), cz + r0 * math.sin(t)) for t in np.linspace(b - g0 + gap, a + g0 - gap, 8)])
    return out

# 5 · Rakit analog: bengkel jam warna kenari, ceruk lengkung bercahaya dan roda gigi besar
r = Room(5); rooms.append(r)
w1, w2, w3, w4, brass = mat('#5b4434'), mat('#6b513e'), mat('#4a372b'), mat('#7a5d46'), mat('#b8955a')
niche = arch(0, 3.1, FLOOR - .02, 1.95)
r.shell(w1, w3, w3, niche, w2)
r.quad([(-2.4, L + .55, FLOOR - .1), (2.4, L + .55, FLOOR - .1), (2.4, L + .55, CEIL), (-2.4, L + .55, CEIL)], mat('#d8bd94'))
r.quad([(-2.4, L - T, FLOOR), (2.4, L - T, FLOOR), (2.4, L + .55, FLOOR), (-2.4, L + .55, FLOOR)], w4)
r.slab(arch(0, 3.42, FLOOR, 2.11), [arch(0, 3.1, FLOOR - .02, 1.95)], L - T - .07, .07, brass)
for cx, cz, R, n, sp in ((-2.75, .95, .78, 40, 5), (-3.5, -.28, .52, 26, 4), (2.72, 1.3, .6, 32, 5), (3.35, .28, .62, 30, 5), (2.5, -.62, .36, 20, 4)):
    r.slab(gear(cx, cz, R, n, R * .1), spokes(cx, cz, R * .24, R * .78, sp), L - T - .2, .1, brass)
    r.slab(circle(cx, cz, R * .12, 24), [], L - T - .28, .1, w3)
for sx in (-1, 1):
    for k, z in enumerate((-.35, .75)):
        r.box(sx * 3.75, 7.6, z, .9, 4.2, .07, w4, bevel=.02)
        r.box(sx * 4.12, 7.6, z - .1, .03, 4.0, .03, mat('#ffcf8e', 7), bevel=0)
        for j, y in enumerate((6.1, 7.2, 8.4, 9.3)):
            if (j + k) % 3 == 0: r.cyl(sx * 3.7, y, z + .04, z + .34, .2, brass)
            elif (j + k) % 3 == 1: r.box(sx * 3.7, y, z + .2, .42, .42, .32, mat('#d8bd94'), bevel=.03)
            else: r.ball(sx * 3.7, y, z + .24, .2, mat('#c98f66'))
    r.box(sx * 3.8, 7.6, FLOOR + .42, .8, 4.2, .84, w2, bevel=.03)
    # lampu gantung
    r.cyl(sx * 1.95, 8.6, 1.75, CEIL, .012, brass, 8); r.ball(sx * 1.95, 8.6, 1.62, .15, mat('#ffdca6', 4))
for R0, z0, z1, m in ((1.75, 0, .14, w4), (1.35, .14, .3, mat('#d8bd94')), (1.0, .3, .42, brass)): r.cyl(0, 8.2, FLOOR + z0, FLOOR + z1, R0, m, 96)
r.area(0, 11.75, 2.4, 2.4, .5, 60, '#ffd9a0', rot=(math.radians(20), 0, 0)); r.area(0, 11.75, FLOOR + .1, 2.6, .3, 40, '#ffc98a', rot=(math.radians(180), 0, 0))
r.area(0, 5.5, 2.8, 5, 7, 120, '#ffe3bd'); r.area(0, -1, 1, 7, 4, 60, '#ffe6c6', rot=(math.radians(80), 0, 0))
r.world = ('#ffe0ba', .14)

# 6 · Rakit pintar: studio gelap kebiruan, bingkai membulat bertingkat dengan garis cahaya
r = Room(6); rooms.append(r)
b1, b2, b3, b4 = mat('#3d4f5a'), mat('#4a5f6b'), mat('#33434d'), mat('#5a7280')
gate = rrect(0, .1, 3.0, 3.3, .8)
r.shell(b1, b3, b3, gate, b2)
r.quad([(-2.4, L + .5, FLOOR - .1), (2.4, L + .5, FLOOR - .1), (2.4, L + .5, CEIL), (-2.4, L + .5, CEIL)], b4)
for k, (w, h, y) in enumerate(((3.9, 4.0, 11.2), (5.0, 4.35, 9.9))):
    r.slab([(-HW, FLOOR - .05), (HW, FLOOR - .05), (HW, CEIL), (-HW, CEIL)], [rrect(0, .1 + k * .06, w, h - .55, .95 + k * .2)], y, .22, b2 if k else b1)
for w, h, rd, y, q, c, e in ((3.0, 3.3, .8, L - T - .04, .05, '#ffcf8e', 6), (3.96, 3.51, .98, 11.16, .03, '#ffe3bd', 1.6), (5.06, 3.86, 1.18, 9.86, .03, '#cfe4ee', 1.0)):
    cz = .1 + (.06 if w > 5 else 0)
    r.slab(rrect(0, cz, w + q * 2, h + q * 2, rd + q), [rrect(0, cz, w, h, rd)], y, .03, mat(c, e))
for sx in (-1, 1):
    for i in range(4):
        for j in range(3): r.box(sx * 4.16, 4.4 + i * 1.35, -.95 + j * 1.25, .12 + .1 * ((i * 2 + j) % 3), 1.12, 1.02, b2 if (i + j) % 2 else b4, bevel=.09)
    r.box(sx * 3.55, 6, FLOOR + .012, .035, 10, .02, mat('#ffcf8e', 4), bevel=0)
for R0, z0, z1, m in ((1.7, 0, .12, b4), (1.3, .12, .28, b2)): r.cyl(0, 8.1, FLOOR + z0, FLOOR + z1, R0, m, 96)
r.ring(0, 8.1, FLOOR + .125, 1.5, .016, mat('#ffcf8e', 5)); r.static[-1].rotation_euler = (0, 0, 0)
r.area(0, 11.85, .1, 2.2, 2.6, 45, '#ffdcae', rot=(math.radians(90), 0, 0)); r.area(0, 5.5, 2.8, 5, 7, 260, '#dcebf2'); r.area(0, -1, 1, 7, 4, 60, '#ffe6c6', rot=(math.radians(80), 0, 0))
r.world = ('#a9c4d4', .18)

for q in rooms:
    if (q.i >= 5) != RAKIT:
        for o in q.static + q.moving + q.lights: bpy.data.objects.remove(o)
rooms = [q for q in rooms if (q.i >= 5) == RAKIT]

def cull(ob, room):
    """Buang sisi yang tidak pernah menghadap kamera sepanjang jalurnya: hemat tekstur dan poligon."""
    eyes = [(x, room.y0 + y, z) for y in np.arange(-12, 12, .5) for x in (-.25, .25) for z in (-.15, .35)]
    bm = bmesh.new(); bm.from_mesh(ob.data); n0 = len(bm.faces)
    E = np.array(eyes, np.float64); dead = []
    for f in bm.faces:
        c = np.array(f.calc_center_median()); d = E - c
        if not ((d @ np.array(f.normal) > -1e-3) & (d[:, 1] < 0)).any() or max(v.co.z for v in f.verts) < FLOOR - .001: dead.append(f)
    bmesh.ops.delete(bm, geom=dead, context='FACES')
    bm.to_mesh(ob.data); bm.free(); print('CULL', ob.name, n0, '->', len(ob.data.polygons))

def only(room):
    for q in rooms:
        for o in q.static + q.moving + q.lights: o.hide_render = q is not room
    BG.inputs[0].default_value = lin(room.world[0]); BG.inputs[1].default_value = room.world[1]
    S.view_settings.exposure = math.log2(EXPO[room.i])

if MODE == 'preview':
    cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); S.collection.objects.link(co); S.camera = co
    cam.sensor_fit = 'VERTICAL'; cam.angle = math.radians(40)
    S.render.resolution_x, S.render.resolution_y = 800, 450
    S.cycles.samples = 48; S.cycles.use_denoising = True
    for q in rooms:
        only(q); co.location = (0, q.y0 - .6, 0); co.rotation_euler = (math.pi / 2, 0, 0)
        S.render.filepath = os.path.join(OUT, f'prev_{q.i}.png'); bpy.ops.render.render(write_still=True)
    print('PREVIEW SELESAI')
else:
    S.cycles.samples = SPP
    S.render.bake.margin = 4
    S.render.bake.use_pass_glossy = False; S.render.bake.use_pass_transmission = False
    vl = bpy.context.view_layer
    for q in rooms:
        only(q)
        bpy.ops.object.select_all(action='DESELECT')
        for o in q.static: o.select_set(True)
        vl.objects.active = q.static[0]; bpy.ops.object.join()
        st = vl.objects.active; st.name = f'r{q.i}_static'; q.static = [st]
        for o in [st] + q.moving: cull(o, q)
        # pintu ikut dipanggang tetapi tidak menghalangi cahaya dinding di belakangnya
        for o in q.moving:
            o.visible_shadow = False; o.visible_diffuse = False
        obs = [st] + q.moving
        bpy.ops.object.select_all(action='DESELECT')
        for o in obs:
            while o.data.uv_layers: o.data.uv_layers.remove(o.data.uv_layers[0])
            o.data.uv_layers.new(name='UVMap'); o.select_set(True)
        vl.objects.active = st
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
        bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=.0015, area_weight=0)
        bpy.ops.uv.average_islands_scale()
        # celah antarpotongan harus lebih lebar dari dua kali margin panggang, kalau tidak warnanya merembes
        bpy.ops.uv.pack_islands(margin=10 / SIZE, margin_method='FRACTION', rotate=True)
        bpy.ops.object.mode_set(mode='OBJECT')
        img = bpy.data.images.new(f'r{q.i}', SIZE, SIZE, float_buffer=True); img.colorspace_settings.name = 'Linear Rec.709'
        for m in {m for o in obs for m in o.data.materials}:
            nt = m.node_tree; n = nt.nodes.new('ShaderNodeTexImage'); n.image = img; nt.nodes.active = n; n.select = True
        bpy.ops.object.bake(type='COMBINED', pass_filter={'DIRECT', 'INDIRECT', 'DIFFUSE', 'EMIT'}, margin=4, use_clear=True)
        a = np.empty(SIZE * SIZE * 4, np.float32); img.pixels.foreach_get(a); a = a.reshape(SIZE, SIZE, 4)
        c = np.clip(a[..., :3], 0, None) * EXPO[q.i]
        lum = (c @ np.array([.2126, .7152, .0722], np.float32))[..., None]; c = np.clip(lum + (c - lum) * SAT[q.i], 0, None)
        print('ROOM', q.i, 'rata', c.mean((0, 1)).round(3), 'p99', np.percentile(c, 99).round(3))
        # lutut lembut di atas 0.8 supaya sorotan tidak gosong
        k = .8; c = np.where(c > k, k + (1 - k) * (1 - np.exp(-(c - k) / (1 - k))), c)
        s = np.where(c <= .0031308, c * 12.92, 1.055 * np.power(np.maximum(c, 1e-8), 1 / 2.4) - .055)
        o8 = bpy.data.images.new('o8', SIZE, SIZE); o8.colorspace_settings.name = 'Non-Color'
        a[..., :3] = s; a[..., 3] = 1; o8.pixels.foreach_set(a.ravel()); o8.file_format = 'PNG'
        o8.filepath_raw = os.path.join(OUT, f'ruang{q.i}.png'); o8.save()
        for m in {m for o in obs for m in o.data.materials}:
            nt = m.node_tree; [nt.nodes.remove(n) for n in list(nt.nodes) if n.type == 'TEX_IMAGE']
    bpy.ops.object.select_all(action='DESELECT')
    for q in rooms:
        for o in q.static + q.moving: o.hide_render = False; o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'rakit.glb' if RAKIT else 'ruang.glb'), export_format='GLB', use_selection=True, export_materials='NONE', export_normals=False, export_apply=True, export_yup=True)
    print('BAKE SELESAI')
