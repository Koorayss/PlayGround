"""Oyun: Hediye paketi (uçan obje) — 4 stud küp, kurdele ve fiyonk. ReplicatedStorage/Assets/Gift."""
import roblox_kit as rk

def build():
    red = rk.mat("GiftRed", "#D62839", roughness=0.5)
    gold = rk.mat("Ribbon", "#FFC93C", roughness=0.35, metallic=0.35)
    p = [
        rk.box("Box", (4, 4, 3.4), (0, 0, 1.7), mat=red, bevel=0.08),
        rk.box("Lid", (4.3, 4.3, 0.7), (0, 0, 3.6), mat=red, bevel=0.08),
        rk.box("RibbonX", (4.36, 0.7, 4.0), (0, 0, 2.0), mat=gold),
        rk.box("RibbonY", (0.7, 4.36, 4.0), (0, 0, 2.0), mat=gold),
    ]
    for side in (-1, 1):
        loop = rk.torus(f"Bow{side}", 0.65, 0.2, (side * 0.75, 0, 4.4), rotation=(90, 0, side * 25),
                        major_seg=10, minor_seg=5, mat=gold)
        loop.scale = (1, 1, 0.75)
        p.append(loop)
    p.append(rk.sphere("Knot", 0.35, (0, 0, 4.15), subdiv=1, mat=gold))
    g = rk.join("Gift", p)
    rk.set_origin_bottom(g)
    return [g]
