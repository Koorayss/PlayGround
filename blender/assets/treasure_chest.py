"""Hazine sandığı — 4x2.6x2.8 stud, tek MeshPart."""
import roblox_kit as rk

def build():
    wood = rk.mat("ChestWood", "#8B5A2B", roughness=0.85)
    wood_dark = rk.mat("ChestWoodDark", "#5E3A1A", roughness=0.9)
    gold = rk.mat("Gold", "#F2C230", roughness=0.35, metallic=0.35)
    parts = [
        rk.box("Base", (4, 2.6, 1.6), (0, 0, 0.8), mat=wood, bevel=0.06),
        rk.cylinder("Lid", radius=1.3, depth=4, location=(0, 0, 1.6), rotation=(0, 90, 0),
                    verts=10, mat=wood_dark),
    ]
    # lid only top half: cut by a box boolean
    cutter = rk.box("Cut", (5, 3, 1.4), (0, 0, 0.9))
    b = parts[1].modifiers.new("Half", "BOOLEAN"); b.operation = "DIFFERENCE"; b.object = cutter
    import bpy
    bpy.context.view_layer.objects.active = parts[1]
    bpy.ops.object.modifier_apply(modifier="Half")
    bpy.data.objects.remove(cutter)
    for x in (-1.6, 0, 1.6):
        parts.append(rk.box(f"Band{x}", (0.25, 2.7, 1.62), (x, 0, 0.8), mat=gold))
        parts.append(rk.cylinder(f"LidBand{x}", radius=1.34, depth=0.25,
                                 location=(x, 0, 1.6), rotation=(0, 90, 0), verts=10, mat=gold))
        c = rk.box("C", (1, 3, 1.4), (x, 0, 0.9))
        m = parts[-1].modifiers.new("Half", "BOOLEAN"); m.operation = "DIFFERENCE"; m.object = c
        bpy.context.view_layer.objects.active = parts[-1]
        bpy.ops.object.modifier_apply(modifier="Half"); bpy.data.objects.remove(c)
    parts.append(rk.box("Lock", (0.6, 0.2, 0.7), (0, -1.38, 1.5), mat=gold, bevel=0.05))
    chest = rk.join("TreasureChest", parts)
    rk.set_origin_bottom(chest)
    return [chest]
