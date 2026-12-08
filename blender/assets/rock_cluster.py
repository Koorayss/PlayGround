"""Kaya kümesi — harita süsü."""
import roblox_kit as rk

def build():
    s1 = rk.mat("Rock", "#8A8F96", roughness=1.0)
    s2 = rk.mat("RockDark", "#6C7178", roughness=1.0)
    p = [rk.jitter(rk.sphere("R1", 1.6, (0, 0, 1.0), subdiv=1, mat=s1, scale=(1.2, 1, 0.75)), 0.25, 1),
         rk.jitter(rk.sphere("R2", 1.0, (1.9, 0.6, 0.6), subdiv=1, mat=s2, scale=(1, 1.1, 0.8)), 0.2, 2),
         rk.jitter(rk.sphere("R3", 0.7, (-1.6, -0.9, 0.4), subdiv=1, mat=s1), 0.15, 3)]
    r = rk.join("RockCluster", p)
    rk.set_origin_bottom(r)
    return [r]
