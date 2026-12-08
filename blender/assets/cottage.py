"""Küçük kulübe — 12x10x11 stud; bina modülü."""
import roblox_kit as rk

def build():
    wall = rk.mat("Plaster", "#F1E3C8", roughness=0.9)
    beam = rk.mat("Beam", "#6B4226", roughness=0.9)
    roof = rk.mat("Roof", "#B5452F", roughness=0.8)
    stone = rk.mat("Stone", "#8C8C8C", roughness=0.95)
    glass = rk.mat("Glass", "#9AD7F5", roughness=0.1, emission=0.15)
    door = rk.mat("Door", "#7A4A24", roughness=0.85)
    W, D, H = 12, 10, 6
    p = [rk.box("Found", (W + 0.6, D + 0.6, 0.6), (0, 0, 0.3), mat=stone, bevel=0.08),
         rk.box("Walls", (W, D, H), (0, 0, 0.6 + H / 2), mat=wall)]
    for x in (-W/2, W/2):
        for y in (-D/2, D/2):
            p.append(rk.box("Post", (0.6, 0.6, H), (x, y, 0.6 + H/2), mat=beam))
    p.append(rk.prism("Roof", [(-W/2 - 1, 0), (W/2 + 1, 0), (0, 4.4)], D + 1.6,
                      (0, 0, 0.6 + H), mat=roof, bevel=0.05))
    p.append(rk.prism("Gable", [(-W/2, 0), (W/2, 0), (0, 3.6)], D - 0.2, (0, 0, 0.6 + H), mat=wall))
    p.append(rk.box("Door", (2.2, 0.2, 3.6), (0, -D/2 - 0.05, 0.6 + 1.8), mat=door, bevel=0.04))
    for x in (-3.6, 3.6):
        p.append(rk.box("Win", (1.8, 0.2, 1.8), (x, -D/2 - 0.05, 0.6 + 3.3), mat=glass))
        p.append(rk.box("WinFrame", (2.2, 0.15, 0.25), (x, -D/2 - 0.12, 0.6 + 2.3), mat=beam))
    p.append(rk.box("Chimney", (1.2, 1.2, 3), (3, 2, 0.6 + H + 2.8), mat=stone))
    house = rk.join("Cottage", p)
    rk.set_origin_bottom(house)
    return [house]
