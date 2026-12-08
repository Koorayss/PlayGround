"""Toplanabilir altın para — 2 stud çap."""
import roblox_kit as rk

def build():
    gold = rk.mat("Gold", "#F2C230", roughness=0.3, metallic=0.35)
    gold_dark = rk.mat("GoldDark", "#C9971C", roughness=0.35, metallic=0.35)
    parts = [
        rk.cylinder("Disc", 1.0, 0.25, (0, 0, 1.0), rotation=(90, 0, 0), verts=20, mat=gold_dark),
        rk.torus("Rim", 0.95, 0.09, (0, 0, 1.0), rotation=(90, 0, 0), major_seg=20,
                 minor_seg=4, mat=gold),
        # star emblem
        rk.prism("Star", [( 0.0, 0.55), ( 0.13, 0.18), ( 0.52, 0.17), ( 0.21,-0.07),
                          ( 0.32,-0.45), ( 0.0,-0.22), (-0.32,-0.45), (-0.21,-0.07),
                          (-0.52, 0.17), (-0.13, 0.18)], 0.34, (0, 0, 1.0), mat=gold),
    ]
    coin = rk.join("GoldCoin", parts)
    rk.set_origin_bottom(coin)
    return [coin]
