"""Oyun: Şeker kamışı desenli fırlatma topu — platformun ortasında durur. ReplicatedStorage/Assets/Launcher."""
import roblox_kit as rk

def build():
    red = rk.mat("CandyRed", "#E63946", roughness=0.4)
    white = rk.mat("CandyWhite", "#F8F9FA", roughness=0.4)
    green = rk.mat("PineGreen", "#2D6A4F", roughness=0.7)
    gold = rk.mat("Gold", "#FFC93C", roughness=0.35, metallic=0.35)
    dark = rk.mat("Dark", "#22223B", roughness=0.6)
    p = [
        rk.cylinder("Base", 4.2, 1.2, (0, 0, 0.6), verts=16, mat=green, bevel=0.1),
        rk.cylinder("BaseRim", 4.4, 0.4, (0, 0, 1.25), verts=16, mat=gold),
        rk.cylinder("Turret", 2.6, 1.6, (0, 0, 2.2), verts=12, mat=red),
    ]
    # eğik namlu: halkalar kırmızı/beyaz
    import math
    tilt = 20  # derece, dikeyden
    for i in range(7):
        z = 3.0 + i * 0.95 * math.cos(math.radians(tilt))
        y = -i * 0.95 * math.sin(math.radians(tilt))
        p.append(rk.cylinder(f"Barrel{i}", 1.45 - i * 0.04, 0.95, (0, y, z), rotation=(tilt, 0, 0),
                             verts=12, mat=red if i % 2 == 0 else white))
    ztop = 3.0 + 7 * 0.95 * math.cos(math.radians(tilt))
    ytop = -7 * 0.95 * math.sin(math.radians(tilt))
    p.append(rk.torus("Muzzle", 1.45, 0.3, (0, ytop, ztop - 0.3), rotation=(tilt, 0, 0),
                      major_seg=14, minor_seg=5, mat=gold))
    p.append(rk.cylinder("Hole", 1.05, 0.3, (0, ytop + 0.05, ztop - 0.15), rotation=(tilt, 0, 0),
                         verts=12, mat=dark))
    for side in (-1, 1):
        p.append(rk.cylinder(f"Wheel{side}", 1.3, 0.5, (side * 2.9, 0.4, 1.9), rotation=(0, 90, 0),
                             verts=10, mat=gold))
    l = rk.join("Launcher", p)
    rk.set_origin_bottom(l)
    return [l]
