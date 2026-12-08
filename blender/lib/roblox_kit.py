"""
roblox_kit — headless Blender (bpy) helpers for building Roblox-ready low-poly assets.

Conventions
-----------
* 1 Blender unit = 1 Roblox stud. In Roblox Studio's 3D Importer set
  "File Dimensions" to *Stud* (or check the preview size) when importing.
* +Z is up in Blender; the FBX/GLB exporters convert to Roblox's +Y up.
* Keep every mesh under Roblox's MeshPart limit (20 000 triangles); the kit
  checks this on export.
* Flat, vertex-free colours are done with simple Principled BSDF materials so
  they survive FBX/GLB export as SurfaceAppearance / MeshPart colour hints.

Usage
-----
    import roblox_kit as rk
    rk.reset_scene()
    body = rk.box("Body", size=(4, 2, 2), location=(0, 0, 1), mat=rk.mat("Wood", "#8B5A2B"))
    rk.export_asset("chest", [body])     # -> blender/exports/chest.fbx + .glb
    rk.render_preview("chest")           # -> blender/renders/chest.png
"""
from __future__ import annotations

import math
import os
from pathlib import Path

import bpy  # must come before bmesh/mathutils when bpy is a pip module
import bmesh
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
EXPORT_DIR = ROOT / "exports"
RENDER_DIR = ROOT / "renders"
ROBLOX_TRI_LIMIT = 20_000

_MATS: dict[str, bpy.types.Material] = {}


# --------------------------------------------------------------------------- scene
def reset_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _MATS.clear()
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.scale_length = 1.0


def hex_to_rgba(hex_color: str, alpha: float = 1.0) -> tuple[float, float, float, float]:
    h = hex_color.lstrip("#")
    r, g, b = (int(h[i : i + 2], 16) / 255.0 for i in (0, 2, 4))
    # sRGB -> linear, Blender colour sockets are linear
    lin = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (lin(r), lin(g), lin(b), alpha)


def mat(name: str, color: str, roughness: float = 0.7, metallic: float = 0.0,
        emission: float = 0.0) -> bpy.types.Material:
    """Create (or reuse) a flat-colour material."""
    if name in _MATS:
        return _MATS[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    rgba = hex_to_rgba(color)
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if emission > 0:
        bsdf.inputs["Emission Color"].default_value = rgba
        bsdf.inputs["Emission Strength"].default_value = emission
    m.diffuse_color = rgba
    _MATS[name] = m
    return m


def _finish(obj: bpy.types.Object, mat_: bpy.types.Material | None, smooth: bool = False,
            bevel: float = 0.0) -> bpy.types.Object:
    if mat_ is not None:
        obj.data.materials.clear()
        obj.data.materials.append(mat_)
    if bevel > 0:
        mod = obj.modifiers.new("Bevel", "BEVEL")
        mod.width = bevel
        mod.segments = 1
        mod.limit_method = "ANGLE"
    for p in obj.data.polygons:
        p.use_smooth = smooth
    return obj


# --------------------------------------------------------------------------- primitives
def box(name, size=(1, 1, 1), location=(0, 0, 0), rotation=(0, 0, 0), mat=None, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location,
                                    rotation=[math.radians(a) for a in rotation])
    o = bpy.context.active_object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    return _finish(o, mat, bevel=bevel)


def cylinder(name, radius=0.5, depth=1, location=(0, 0, 0), rotation=(0, 0, 0), verts=12,
             mat=None, smooth=False, bevel=0.0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth,
                                        location=location,
                                        rotation=[math.radians(a) for a in rotation])
    o = bpy.context.active_object
    o.name = name
    return _finish(o, mat, smooth, bevel)


def cone(name, r1=0.5, r2=0.0, depth=1, location=(0, 0, 0), rotation=(0, 0, 0), verts=8,
         mat=None, smooth=False):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=depth,
                                    location=location,
                                    rotation=[math.radians(a) for a in rotation])
    o = bpy.context.active_object
    o.name = name
    return _finish(o, mat, smooth)


def sphere(name, radius=0.5, location=(0, 0, 0), subdiv=1, mat=None, smooth=False,
           scale=(1, 1, 1)):
    """Low-poly ico sphere (subdiv 1 = 80 tris, 2 = 320 tris)."""
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=subdiv, radius=radius, location=location)
    o = bpy.context.active_object
    o.name = name
    o.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    return _finish(o, mat, smooth)


def torus(name, major=1.0, minor=0.25, location=(0, 0, 0), rotation=(0, 0, 0),
          major_seg=16, minor_seg=6, mat=None, smooth=False):
    bpy.ops.mesh.primitive_torus_add(major_radius=major, minor_radius=minor,
                                     major_segments=major_seg, minor_segments=minor_seg,
                                     location=location,
                                     rotation=[math.radians(a) for a in rotation])
    o = bpy.context.active_object
    o.name = name
    return _finish(o, mat, smooth)


def prism(name, points_2d, depth, location=(0, 0, 0), rotation=(0, 0, 0), mat=None, bevel=0.0):
    """Extrude a 2D outline (XZ plane, counter-clockwise) along Y by `depth`."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    front = [bm.verts.new((x, -depth / 2, z)) for x, z in points_2d]
    back = [bm.verts.new((x, depth / 2, z)) for x, z in points_2d]
    bm.faces.new(front)
    bm.faces.new(list(reversed(back)))
    n = len(points_2d)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((front[i], back[i], back[j], front[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    o.location = location
    o.rotation_euler = [math.radians(a) for a in rotation]
    return _finish(o, mat, bevel=bevel)


def jitter(obj, amount=0.08, seed=1):
    """Randomly displace vertices for a hand-made low-poly look."""
    import random
    rnd = random.Random(seed)
    for v in obj.data.vertices:
        v.co += Vector((rnd.uniform(-amount, amount),
                        rnd.uniform(-amount, amount),
                        rnd.uniform(-amount, amount)))
    return obj


# --------------------------------------------------------------------------- assembly
def join(name, objects):
    """Apply modifiers and join objects into a single mesh (one MeshPart)."""
    bpy.ops.object.select_all(action="DESELECT")
    for o in objects:
        o.select_set(True)
        bpy.context.view_layer.objects.active = o
        for m in list(o.modifiers):
            bpy.ops.object.modifier_apply(modifier=m.name)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.object.join()
    o = bpy.context.active_object
    o.name = name
    o.data.name = name
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    return o


def set_origin_bottom(obj):
    """Put the origin at the bottom-centre so the asset sits on the ground in Studio."""
    bpy.context.view_layer.update()
    ws = [obj.matrix_world @ Vector(c) for c in obj.bound_box]
    minz = min(v.z for v in ws)
    cx = (min(v.x for v in ws) + max(v.x for v in ws)) / 2
    cy = (min(v.y for v in ws) + max(v.y for v in ws)) / 2
    bpy.context.scene.cursor.location = (cx, cy, minz)
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.origin_set(type="ORIGIN_CURSOR")
    obj.location = (0, 0, 0)
    bpy.context.scene.cursor.location = (0, 0, 0)


def tri_count(obj) -> int:
    dg = bpy.context.evaluated_depsgraph_get()
    me = obj.evaluated_get(dg).to_mesh()
    n = sum(len(p.vertices) - 2 for p in me.polygons)
    obj.evaluated_get(dg).to_mesh_clear()
    return n


def dimensions(obj):
    return tuple(round(d, 2) for d in obj.dimensions)


# --------------------------------------------------------------------------- export
def export_asset(name: str, objects: list, formats=("fbx", "glb")) -> dict:
    """Validate and export the given objects. Returns a small report dict."""
    EXPORT_DIR.mkdir(parents=True, exist_ok=True)
    report = {"name": name, "meshes": []}
    for o in objects:
        t = tri_count(o)
        report["meshes"].append({"mesh": o.name, "tris": t, "size_studs": dimensions(o)})
        if t > ROBLOX_TRI_LIMIT:
            raise ValueError(f"{o.name}: {t} tris > Roblox limit {ROBLOX_TRI_LIMIT}")

    bpy.ops.object.select_all(action="DESELECT")
    for o in objects:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]

    if "fbx" in formats:
        bpy.ops.export_scene.fbx(
            filepath=str(EXPORT_DIR / f"{name}.fbx"),
            use_selection=True,
            apply_unit_scale=True,
            apply_scale_options="FBX_SCALE_UNITS",
            axis_forward="-Z",
            axis_up="Y",
            mesh_smooth_type="FACE",
            use_mesh_modifiers=True,
            add_leaf_bones=False,
            bake_anim=False,
        )
    if "glb" in formats:
        bpy.ops.export_scene.gltf(
            filepath=str(EXPORT_DIR / f"{name}.glb"),
            export_format="GLB",
            use_selection=True,
            export_apply=True,
            export_yup=True,
        )
    if "obj" in formats:
        bpy.ops.wm.obj_export(
            filepath=str(EXPORT_DIR / f"{name}.obj"),
            export_selected_objects=True,
            forward_axis="NEGATIVE_Z",
            up_axis="Y",
        )
    report["total_tris"] = sum(m["tris"] for m in report["meshes"])
    return report


# --------------------------------------------------------------------------- preview
def _look_at(obj, target):
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def render_preview(name: str, resolution=(900, 900), samples=24, bg="#BFE3FF",
                   ground="#7CC36B") -> Path:
    """Render a 3/4 studio preview with Cycles (CPU, works headless)."""
    RENDER_DIR.mkdir(parents=True, exist_ok=True)
    scene = bpy.context.scene
    meshes = [o for o in scene.objects if o.type == "MESH"]
    pts = [o.matrix_world @ Vector(c) for o in meshes for c in o.bound_box]
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    center = (lo + hi) / 2
    radius = max((hi - lo).length / 2, 0.5)

    # ground disc
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=radius * 3, depth=0.05,
                                        location=(center.x, center.y, lo.z - 0.03))
    g = bpy.context.active_object
    g.name = "_PreviewGround"
    g.data.materials.append(mat("_Ground", ground, roughness=0.95))

    # world
    world = bpy.data.worlds.new("_World")
    scene.world = world
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = hex_to_rgba(bg)
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.9

    # lights
    sun_data = bpy.data.lights.new("_Sun", "SUN")
    sun_data.energy = 3.5
    sun_data.angle = math.radians(8)
    sun = bpy.data.objects.new("_Sun", sun_data)
    scene.collection.objects.link(sun)
    sun.rotation_euler = (math.radians(50), math.radians(10), math.radians(35))

    # camera
    cam_data = bpy.data.cameras.new("_Cam")
    cam_data.lens = 50
    cam = bpy.data.objects.new("_Cam", cam_data)
    scene.collection.objects.link(cam)
    dist = radius / math.tan(cam_data.angle / 2) * 1.15
    d = Vector((1.0, -1.25, 0.8)).normalized()
    cam.location = center + d * dist
    _look_at(cam, center)
    scene.camera = cam

    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.render.resolution_x, scene.render.resolution_y = resolution
    scene.render.film_transparent = False
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "None"
    out = RENDER_DIR / f"{name}.png"
    scene.render.filepath = str(out)
    bpy.ops.render.render(write_still=True)
    return out
