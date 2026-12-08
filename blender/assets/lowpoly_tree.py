"""Low-poly çam ağacı — ~9 stud boy."""
import roblox_kit as rk

def build():
    bark = rk.mat("Bark", "#6B4226", roughness=0.95)
    leaf = rk.mat("Leaves", "#3E8E41", roughness=0.9)
    leaf2 = rk.mat("LeavesLight", "#5DB85B", roughness=0.9)
    parts = [rk.jitter(rk.cylinder("Trunk", 0.45, 2.4, (0, 0, 1.2), verts=7, mat=bark), 0.05, 3)]
    for i, (r, z) in enumerate([(2.6, 3.4), (2.1, 5.0), (1.5, 6.5), (0.9, 7.8)]):
        c = rk.cone(f"Leaf{i}", r1=r, depth=2.2, location=(0, 0, z), verts=8,
                    mat=leaf if i % 2 == 0 else leaf2)
        parts.append(rk.jitter(c, 0.12, i + 10))
    tree = rk.join("PineTree", parts)
    rk.set_origin_bottom(tree)
    return [tree]
