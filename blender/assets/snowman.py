"""Oyun: Kardan adam — harita süsü. ReplicatedStorage/Assets/Snowman."""
import roblox_kit as rk

def build():
    snow = rk.mat("Snow", "#F4F8FF", roughness=0.9)
    coal = rk.mat("Coal", "#2B2D42", roughness=0.8)
    carrot = rk.mat("Carrot", "#F77F00", roughness=0.6)
    scarf = rk.mat("Scarf", "#D62839", roughness=0.8)
    p = [
        rk.sphere("Bottom", 1.6, (0, 0, 1.5), subdiv=2, mat=snow, scale=(1, 1, 0.92)),
        rk.sphere("Middle", 1.15, (0, 0, 3.6), subdiv=2, mat=snow, scale=(1, 1, 0.92)),
        rk.sphere("Head", 0.85, (0, 0, 5.2), subdiv=2, mat=snow),
        rk.cylinder("Scarf", 0.95, 0.35, (0, 0, 4.45), verts=12, mat=scarf),
        rk.box("ScarfTail", (0.4, 0.15, 1.0), (0.5, -0.8, 4.0), rotation=(0, 15, 0), mat=scarf),
        rk.cone("Nose", r1=0.15, depth=0.8, location=(0, -1.15, 5.2), rotation=(90, 0, 0), verts=6, mat=carrot),
        rk.cylinder("HatBrim", 0.9, 0.12, (0, 0, 5.95), verts=12, mat=coal),
        rk.cylinder("Hat", 0.6, 0.9, (0, 0, 6.45), verts=12, mat=coal),
    ]
    for x in (-0.3, 0.3):
        p.append(rk.sphere(f"Eye{x}", 0.1, (x, -0.75, 5.45), subdiv=1, mat=coal))
    for z in (3.3, 3.75, 4.15):
        p.append(rk.sphere(f"Button{z}", 0.12, (0, -1.08 + (z - 3.3) * 0.12, z), subdiv=1, mat=coal))
    for side in (-1, 1):
        p.append(rk.cylinder(f"Arm{side}", 0.07, 1.8, (side * 1.7, 0, 3.9), rotation=(0, side * 60, 0),
                             verts=5, mat=rk.mat("Stick", "#6B4226")))
    s = rk.join("Snowman", p)
    rk.set_origin_bottom(s)
    return [s]
