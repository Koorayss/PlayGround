"""
Ekonomi simülasyonu: game/src/shared/Config.luau'daki formüllerin Python kopyası.
Akıllı bir oyuncuyu (hep en ucuz yükseltmeyi alan, parası yetince rebirth yapan) simüle eder
ve bölgelere / rebirth'lere kaç dakikada ulaştığını yazar.

    python3 tools/simulate_economy.py [saat=40]

Config.luau'da denge değiştirirsen buradaki sabitleri de güncelle.
"""
import math
import random
import sys

# Config.Upgrades: (BaseCost, CostGrowth, PerLevel)
UPGRADES = {"Power": (15, 1.25, 0.25), "Glide": (80, 1.28, 0.15), "Magnet": (150, 1.27, 0.2)}
REINDEER = (250, 1.22, 1.0)  # BaseCost, CostGrowth, IncomePerLevel
MILESTONE_EVERY = 25
BASE_HEIGHT, COINS_PER_METER, RANDOMNESS = 40, 0.25, 0.12
REBIRTH_BASE, REBIRTH_GROWTH, REBIRTH_PER = 500_000, 8, 0.5
ZONES = [("Karlı Tepe", 0, 1), ("Bulutlar", 300, 1.25), ("Uçak Katmanı", 2_000, 1.6),
         ("Kuzey Işıkları", 12_000, 2.2), ("Uzay", 75_000, 3), ("Ay", 400_000, 4.5),
         ("Mars", 2_500_000, 7), ("Satürn Halkaları", 2e7, 11), ("Güneş Sistemi Dışı", 2e8, 18),
         ("Samanyolu", 5e9, 30), ("Başka Galaksi", 2e11, 55), ("Evrenin Kıyısı", 1e13, 100)]


def effect(per, lvl):
    return (1 + per * lvl) * 2 ** (lvl // MILESTONE_EVERY)


def income(lvl):
    return REINDEER[2] * lvl * 2 ** (lvl // MILESTONE_EVERY)


def zone(h):
    return max(i for i, z in enumerate(ZONES) if h >= z[1])


def simulate(hours):
    rng = random.Random(2)
    lv = {k: 0 for k in [*UPGRADES, "Reindeer"]}
    coins = t = rebirths = max_zone = 0
    while t < hours * 3600:
        rm = 1 + REBIRTH_PER * rebirths
        hm = effect(UPGRADES["Power"][2], lv["Power"]) * effect(UPGRADES["Glide"][2], lv["Glide"]) * rm
        cm = effect(UPGRADES["Magnet"][2], lv["Magnet"]) * rm
        h = BASE_HEIGHT * hm * rng.uniform(1 - RANDOMNESS, 1 + RANDOMNESS)
        z = zone(h)
        coins += h * COINS_PER_METER * cm * ZONES[z][2]
        flight = min(7, max(3, 2.5 + math.log10(h + 1) * 0.45)) + 0.6  # istemci animasyonu
        coins += income(lv["Reindeer"]) * rm * flight
        t += flight
        if z > max_zone:
            max_zone = z
            print(f"{t / 60:8.1f} dk ({t / 3600:5.1f} sa)  bölge: {ZONES[z][0]}")
        if coins >= REBIRTH_BASE * REBIRTH_GROWTH ** rebirths:
            rebirths += 1
            coins = 0
            lv = {k: 0 for k in lv}
            print(f"{t / 60:8.1f} dk ({t / 3600:5.1f} sa)  REBIRTH {rebirths}")
            continue
        while True:
            costs = {k: math.floor(b * g ** lv[k]) for k, (b, g, _) in UPGRADES.items()}
            costs["Reindeer"] = math.floor(REINDEER[0] * REINDEER[1] ** lv["Reindeer"])
            k = min(costs, key=costs.get)
            if coins < costs[k]:
                break
            coins -= costs[k]
            lv[k] += 1
    print("son seviyeler:", lv, "rebirth:", rebirths)


if __name__ == "__main__":
    simulate(float(sys.argv[1]) if len(sys.argv) > 1 else 40)
