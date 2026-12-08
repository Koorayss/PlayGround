"""Basit kılıç (Tool için) — ~5 stud boy. Handle'ı tutma noktası en alttadır."""
import roblox_kit as rk

def build():
    steel = rk.mat("Steel", "#8E9AA8", roughness=0.4, metallic=0.35)
    grip = rk.mat("Grip", "#3B2A20", roughness=0.9)
    gold = rk.mat("Gold", "#F2C230", roughness=0.35, metallic=0.35)
    gem = rk.mat("Gem", "#E0245E", roughness=0.1, emission=0.6)
    blade = rk.prism("Blade", [(-0.22, 0), (0.22, 0), (0.22, 3.0), (0, 3.55), (-0.22, 3.0)],
                     0.16, (0, 0, 1.55), mat=steel)
    parts = [
        blade,
        rk.box("Guard", (1.5, 0.3, 0.25), (0, 0, 1.45), mat=gold, bevel=0.05),
        rk.cylinder("Handle", 0.13, 1.1, (0, 0, 0.8), verts=8, mat=grip),
        rk.sphere("Pommel", 0.2, (0, 0, 0.2), subdiv=1, mat=gold),
        rk.sphere("Gem", 0.12, (0, -0.16, 1.45), subdiv=1, mat=gem),
    ]
    s = rk.join("Sword", parts)
    rk.set_origin_bottom(s)
    return [s]
