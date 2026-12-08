# Roblox + Claude + Blender: seçilmiş GitHub kaynakları

GitHub'da 8 farklı aramayla taranıp seçildi (Aralık 2026). Yıldız sayıları tarama
anındaki değerlerdir. Seçim ölçütleri: kurumsal kaynak ya da uzun süredir yaşayan proje,
açık lisans, çok sayıda fork, net kurulum adımları ve Claude Code desteği.

## 1. Roblox Studio ↔ Claude bağlantısı (MCP sunucuları)

Bu sunucular sayesinde Claude, Studio'daki oyunu doğrudan okuyup değiştirebilir: script
yazar, parça ekler, playtest başlatır.

| Repo | ★ | Neden | Kurulum (Claude Code) |
|---|---|---|---|
| [Roblox/studio-rust-mcp-server](https://github.com/Roblox/studio-rust-mcp-server) | 511 | **Roblox'un resmî** MCP sunucusu (MIT). Kararlı, sade bir araç seti sunar. | [Releases](https://github.com/Roblox/studio-rust-mcp-server/releases) sayfasından installer'ı indirip çalıştır, sonra `claude mcp add --transport stdio Roblox_Studio -- "<yol>/rbx-studio-mcp" --stdio` |
| [boshyxd/robloxstudio-mcp](https://github.com/boshyxd/robloxstudio-mcp) | 505 | Topluluğun en popüler sunucusu (MIT, 102 fork). Çok sayıda araç içerir; salt-okunur `inspector` modu da var. **Bu repodaki `.mcp.json` bunu kullanır.** | Studio eklentisini [Releases](https://github.com/boshyxd/robloxstudio-mcp/releases) sayfasından Plugins klasörüne at → `claude mcp add robloxstudio -- npx -y robloxstudio-mcp@latest` |
| [Chrrxs/robloxstudio-mcp](https://github.com/Chrrxs/robloxstudio-mcp) | 418 | Çalışma anı hata ayıklama, playtest kontrolü, ekran görüntüsü ve çok oyunculu test. Oyunu test ettirmek için en iyisi. | README'deki adımlar |

> Üçünü aynı anda kullanma. **Önerim:** başlangıç için boshyxd, sorun çıkarsa resmî Roblox sunucusu.

## 2. Claude'a Roblox bilgisi veren Skill'ler

| Repo | ★ | Ne veriyor | Kurulum |
|---|---|---|---|
| [EL4CTEO/roblox-skills](https://github.com/EL4CTEO/roblox-skills) | 211 | **En kapsamlı ve düzenli seçenek** (MIT). 23 skill: Luau, DataStore, networking, güvenlik (exploit önleme), UI, performans, monetization, NPC AI, Open Cloud, Studio MCP… | `/plugin marketplace add EL4CTEO/roblox-skills` → `/plugin install roblox-skills@roblox-skills` |
| [brockmartin/roblox-game-skill](https://github.com/brockmartin/roblox-game-skill) | 583 | Popüler, tek parça bir "Roblox oyun geliştirme" skill'i. *Lisans belirtilmemiş.* | README |
| [MSayib/roblox-dev-skill](https://github.com/MSayib/roblox-dev-skill) | 151 | Luau, motor API'leri ve mimari bilgisi (MIT). | README |
| [SyphoDev-yt/roblox-ai-skills](https://github.com/SyphoDev-yt/roblox-ai-skills) | 293 | Kod, UI, harita, 3D model, VFX, SFX ve animasyon skill'leri. | README |
| [isaiahagi/roblox-ai](https://github.com/isaiahagi/roblox-ai) | 355 | Claude'un örnek alacağı Roblox UI referans koleksiyonu (MIT). | README |
| [gamedev-skills/awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) | 13 960 | Roblox, Godot, Unity ve Unreal için 79 oyun geliştirme skill'i ile bir yönlendirici (Apache-2.0). | README |

## 3. Proje şablonları ve araç zinciri

| Repo | ★ | Neden |
|---|---|---|
| [rojo-rbx/rojo](https://github.com/rojo-rbx/rojo) | 1 949 | **Olmazsa olmaz.** Kodu dosya sisteminde tutar ve Studio'ya senkronlar. Claude'un kodu git'le yönetmesini sağlar. |
| [frrazer/roblox-game-boilerplate](https://github.com/frrazer/roblox-game-boilerplate) | 123 | AI ajanları için hazırlanmış şablon: Rojo, Wally, tipli networking, ProfileStore, strict Luau. |
| [rodrigo-guerraa/roblox-hub](https://github.com/rodrigo-guerraa/roblox-hub) | 19 | Yayınlanmış oyunlardan çıkarılmış bir Rojo şablonu ve Claude Code iş akışı. |

## 4. Blender ↔ Claude

| Repo | ★ | Neden | Kurulum |
|---|---|---|---|
| [ahujasid/mcp-for-blender](https://github.com/ahujasid/mcp-for-blender) (eski adı *blender-mcp*) | 37 920 | **Standart Blender MCP'si.** Claude, açık Blender'da canlı olarak obje, materyal ve ışık oluşturur, sahneyi okur ve Python çalıştırır. **Bu repodaki `.mcp.json` bunu kullanır.** | `uvx mcp-for-blender setup` (addon'u da kurar) ya da `claude mcp add blender uvx mcp-for-blender` |
| [EL4CTEO/blender-skills](https://github.com/EL4CTEO/blender-skills) | 5 265 | Blender 5.3 için profesyonel iş akışlarını içeren Agent Skill'ler: modelleme, UV, rig, export (MIT). | README |
| [arjun988/blender-skills](https://github.com/arjun988/blender-skills) | 6 399 | MCP tabanlı üretim hattı için 94 uzman Blender skill'i (MIT). | README |
| [agmmnn/awesome-blender](https://github.com/agmmnn/awesome-blender) | 7 897 | Blender eklentileri ve AI/MCP araçları için en iyi derleme listesi (CC0). | — |

## ⚠️ Uzak durulması gerekenler

Aramalarda adında "2026", "Official", "Fix", "Live Sync" geçen; birkaç gün önce açılmış,
~70-80 yıldızlı ve neredeyse hiç fork'u olmayan çok sayıda repo çıktı. Örnekler:
`Arther-hup/forge-context-engine`, `AallamR/RobloxForge-Intelligence`,
`yarik-contr/mcp-forge-studio-bridge`, `arad01486-hash/studio-pulse-relay`,
`tbee6061-ctrl/studio-live-window-capture`, `coniieq/luau-guardrail`, `BoyToy-Hub/RoBo-Sync-Studio`.
Bu desen, **sahte yıldızla şişirilmiş zararlı yazılım tuzaklarının** tipik görünümüdür.
"Executor", "free Robux" ya da "script hub" vaat eden ve `.exe` indirten repolar da aynı
kategoridedir. İndirmeden önce repo yaşına, fork sayısına ve kodun gerçekten repoda
durup durmadığına bak.

## Önerilen kurulum (kendi bilgisayarında)

```bash
# 1) Blender MCP (Blender açıkken Claude'un sahneye erişmesi için)
uvx mcp-for-blender setup

# 2) Roblox Studio MCP (Studio eklentisini Releases sayfasından kurduktan sonra)
claude mcp add robloxstudio -- npx -y robloxstudio-mcp@latest

# 3) Roblox bilgi skill'leri (Claude Code içinde)
/plugin marketplace add EL4CTEO/roblox-skills
/plugin install roblox-skills@roblox-skills

# 4) Rojo (kodu git'te tutmak için): https://rojo.space/docs/v7/getting-started/installation/
```

Bu repoyu açtığında `.mcp.json` dosyası 1. ve 2. adımdaki sunucuları zaten tanımlar;
Claude Code ilk açılışta onay ister.
