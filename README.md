# PlayGround

<!-- omgithub:readme:start -->
## 🚀 Build, play, and remix with OMGithub

**Created using [OMGithub.com](https://go.ondev.store/).**

[![OMGithub](https://img.shields.io/badge/OMGithub-Open%20project-orange?style=for-the-badge)](https://go.ondev.store/Koorayss/PlayGround)
[![GitHub](https://img.shields.io/badge/GitHub-Source-181717?logo=github&style=for-the-badge)](https://github.com/Koorayss/PlayGround)

- 🎮 [Open the project](https://go.ondev.store/Koorayss/PlayGround).
- ✨ [Remix this project](https://go.ondev.store/Koorayss/PlayGround?remix=1).
- 💻 [Explore the source](https://github.com/Koorayss/PlayGround).
- 🛠️ [Check build runs](https://github.com/Koorayss/PlayGround/actions).
- 🐛 [Report an issue](https://github.com/Koorayss/PlayGround/issues).
- 👤 [Explore the creator's projects](https://go.ondev.store/Koorayss).
- 🌍 [Create with OMGithub](https://go.ondev.store/).
<!-- omgithub:readme:end -->

## 🎁 Oyun: Hediyeyi Uzaya Fırlat

Yılbaşı temalı, sürekli artan bir Roblox oyunu. Kurulum ve detaylar: [game/README.md](game/README.md)

## Roblox + Blender atölyesi

Claude'un Roblox oyunları için **Blender'da script ile** low-poly modeller ürettiği çalışma alanı.

![Modeller](blender/renders/_contact_sheet.png)

| Model | Üçgen | Boyut (stud) | Dosyalar |
|---|---|---|---|
| Kulübe | 248 | 13.9 × 11.6 × 11.0 | [fbx](blender/exports/cottage.fbx) · [glb](blender/exports/cottage.glb) |
| Altın para | 272 | 2.1 × 0.3 × 2.1 | [fbx](blender/exports/gold_coin.fbx) · [glb](blender/exports/gold_coin.glb) |
| Çam ağacı | 80 | 5.2 × 5.3 × 8.9 | [fbx](blender/exports/lowpoly_tree.fbx) · [glb](blender/exports/lowpoly_tree.glb) |
| Kaya kümesi | 60 | 5.1 × 3.1 × 2.3 | [fbx](blender/exports/rock_cluster.fbx) · [glb](blender/exports/rock_cluster.glb) |
| Kılıç | 128 | 1.5 × 0.4 × 5.1 | [fbx](blender/exports/sword.fbx) · [glb](blender/exports/sword.glb) |
| Hazine sandığı | 228 | 4.0 × 2.8 × 2.9 | [fbx](blender/exports/treasure_chest.fbx) · [glb](blender/exports/treasure_chest.glb) |

**Studio'ya aktarma:** Import 3D → `.fbx` dosyasını seç → *File Dimensions: Stud*.

**Yeniden üretme:** `tools/setup_blender.sh && .venv-blender/bin/python blender/build_all.py`

**Kaynak listesi (MCP sunucuları, skill'ler, şablonlar):** [docs/KAYNAKLAR.md](docs/KAYNAKLAR.md)
