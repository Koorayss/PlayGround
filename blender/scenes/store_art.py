"""
Mağaza görselleri için sahne: fırlatıcıdan uzaya fırlayan hediye.
    .venv-blender/bin/python blender/scenes/store_art.py
-> blender/renders/store/icon_raw.png (1024x1024) ve thumb_raw.png (1920x1080)
Yazılar tools/store_text.py ile eklenir.
"""
import math
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(HERE / "lib"), str(HERE / "assets")]
import bpy  # noqa: E402
from mathutils import Vector  # noqa: E402

import roblox_kit as rk  # noqa: E402
import gift, launcher, snowman, lowpoly_tree  # noqa: E402,E401

OUT = HERE / "renders" / "store"
OUT.mkdir(parents=True, exist_ok=True)


def place(objs, loc, rot=(0, 0, 0), scale=1.0):
    for o in objs:
        o.location = loc
        o.rotation_euler = [math.radians(a) for a in rot]
        o.scale = (scale, scale, scale)
    return objs


def emissive(name, color, strength):
    return rk.mat(name, color, emission=strength)


def build_scene():
    rk.reset_scene()
    place(launcher.build(), (0, 0, 0))
    g = place(gift.build(), (1.2, -1.5, 14), rot=(18, -12, 25), scale=1.35)[0]
    place(snowman.build(), (-7.5, 2.0, 0), rot=(0, 0, -30), scale=1.1)
    for i, (x, y, s) in enumerate([(9, 6, 1.4), (-12, 9, 1.8), (13, 12, 2.0), (-4, 12, 1.6), (6, 16, 2.2)]):
        place(lowpoly_tree.build(), (x, y, 0), rot=(0, 0, i * 40), scale=s)

    # kar zemini
    rk.cylinder("Ground", 60, 1, (0, 0, -0.5), verts=48, mat=rk.mat("SnowGround", "#EEF5FF", roughness=0.95))

    # hediyenin arkasındaki parlak iz
    trail = rk.cone("Trail", r1=1.6, r2=0.1, depth=10, location=(0.45, -0.3, 8.0), rotation=(180 + 6, 0, 0),
                    verts=16, mat=emissive("TrailGlow", "#FFD166", 6))
    trail.rotation_euler.y = math.radians(-6)
    # yıldızlar ve parıltılar
    import random
    rnd = random.Random(7)
    star = emissive("Star", "#FFFFFF", 12)
    spark = emissive("Spark", "#FFE066", 10)
    for i in range(70):
        rk.sphere(f"Star{i}", rnd.uniform(0.05, 0.14), (rnd.uniform(-22, 22), rnd.uniform(15, 30), rnd.uniform(12, 40)),
                  subdiv=1, mat=star)
    for i in range(18):
        rk.sphere(f"Spark{i}", rnd.uniform(0.12, 0.3),
                  (rnd.uniform(-2.5, 3.5), rnd.uniform(-3, 1), rnd.uniform(5, 16)), subdiv=1, mat=spark)
    # gezegen ve ay
    rk.sphere("Planet", 5, (-15, 26, 24), subdiv=3, smooth=True, mat=rk.mat("Planet", "#E76F51", roughness=0.8))
    ring = rk.torus("Ring", 7.5, 0.45, (-15, 26, 24), rotation=(70, 0, 20), major_seg=48, minor_seg=6,
                    mat=rk.mat("RingMat", "#F4D35E", roughness=0.6))
    ring.scale = (1, 1, 0.25)
    rk.sphere("Moon", 2.2, (14, 24, 25), subdiv=3, smooth=True, mat=rk.mat("Moon", "#D9D9E3", roughness=0.9))

    # gökyüzü: alttan açık mavi, üstte uzay moru (kamera yönüne göre gradyan)
    scene = bpy.context.scene
    world = bpy.data.worlds.new("Sky")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    bg = next(n for n in nt.nodes if n.type == "BACKGROUND")
    tex = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    nt.links.new(tex.outputs["Generated"], sep.inputs[0])
    nt.links.new(sep.outputs["Z"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bg.inputs["Color"])
    # Generated Z = bakış yönünün dikey bileşeni: 0 ufuk, 1 tam tepe
    ramp.color_ramp.elements[0].position = 0.02
    ramp.color_ramp.elements[0].color = rk.hex_to_rgba("#9FD3FF")
    ramp.color_ramp.elements[1].position = 0.36
    ramp.color_ramp.elements[1].color = rk.hex_to_rgba("#140F3A")
    mid = ramp.color_ramp.elements.new(0.17)
    mid.color = rk.hex_to_rgba("#7B5CD6")
    bg.inputs["Strength"].default_value = 1.0

    sun_data = bpy.data.lights.new("Sun", "SUN")
    sun_data.energy = 4
    sun = bpy.data.objects.new("Sun", sun_data)
    scene.collection.objects.link(sun)
    sun.rotation_euler = (math.radians(40), math.radians(15), math.radians(30))

    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 48
    scene.cycles.use_denoising = True
    scene.view_settings.view_transform = "Standard"
    return g


def camera(name, loc, target, lens):
    data = bpy.data.cameras.new(name)
    data.lens = lens
    cam = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(cam)
    cam.location = loc
    cam.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return cam


def render(cam, w, h, filename):
    scene = bpy.context.scene
    scene.camera = cam
    scene.render.resolution_x, scene.render.resolution_y = w, h
    scene.render.filepath = str(OUT / filename)
    bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    build_scene()
    render(camera("IconCam", (9, -24, 6), (0, 2, 10), 30), 1024, 1024, "icon_raw.png")
    render(camera("ThumbCam", (6, -30, 5), (-9, 4, 11), 24), 1920, 1080, "thumb_raw.png")
    print("ok", OUT)
