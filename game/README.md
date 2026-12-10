# 🎁 Hediyeyi Uzaya Fırlat

Yılbaşı temalı, **sürekli artan** (incremental) bir Roblox oyunu. Hediyeyi fırlatıyorsun, para kazanıyorsun, yükseltme alıyorsun ve her seferinde daha yükseğe çıkıyorsun: Karlı Tepe → Bulutlar → Uzay → Ay → Mars → … → Evrenin Kıyısı.

## Oyunun döngüsü

| Sistem | Açıklama |
|---|---|
| **Fırlat** | Butona bas, hediye uçar. Yükseklik × bölge bonusu kadar para kazanırsın. |
| **Yükseltmeler** | 🚀 Fırlatma Gücü, 🪂 Süzülme (yükseklik), 🧲 Para Mıknatısı (para), 🦌 Ren Geyiği (saniyelik pasif gelir). Her 25 seviyede etki ikiye katlanır. |
| **12 bölge** | Her bölge daha yüksek para çarpanı verir (x1'den x100'e kadar). Uçarken gökyüzünün rengi değişir. |
| **Yeniden doğ** | Para ve yükseltmeler sıfırlanır, karşılığında kalıcı olarak her şey +x0.5 artar. |
| **Çevrimdışı kazanç** | Oyunda değilken, en çok 8 saat boyunca gelirinin yarısı birikir. |
| **Kayıt** | DataStore ile otomatik kayıt (90 sn'de bir ve oyundan çıkışta). Oturum kilidi sayesinde oyuncu sunucu değiştirirken ilerlemesi kaybolmaz. |

**Denge:** `tools/simulate_economy.py` ile test edildi. Bölgelere ulaşma süreleri:
- Bulutlar: 3 dk
- İlk rebirth: yaklaşık 25 dk
- Uzay: 1 saat
- Mars: 3 saat
- Satürn: yaklaşık 15 saat
- Sonrası: günler

## Robux ürünleri (`src/shared/Config.luau`)

| Ürün | Tür | Önerilen fiyat |
|---|---|---|
| 💰 2x Para | Game Pass | 149 R$ |
| 🤖 Otomatik Fırlatma | Game Pass | 199 R$ |
| 🪙 Para Paketi (yaklaşık 15 dk'lık kazanç) | Developer Product | 25 R$ |
| ⚡ 15 dk 2x Takviye | Developer Product | 35 R$ |

Bunları Creator Dashboard'da oluşturduktan sonra `Id = 0` yazan yerlere kendi Id'lerini yaz. Id'ler 0 kaldığı sürece butonlar "henüz ayarlanmadı" uyarısı verir.

## Kurulum (Studio'da ilk açılış)

1. **Studio'da yeni bir Baseplate oyunu aç ve yayınla:** File → Publish to Roblox. DataStore'un çalışması için oyunun yayınlanmış olması gerekir.
2. **Ayarları aç:** Game Settings → Security altında *Enable Studio Access to API Services* ve *Allow HTTP Requests* ayarlarını aç.
3. **Kodu bağla:** Bu klasörde `rojo serve` komutunu çalıştır, sonra Studio'daki Rojo eklentisinden **Connect**'e bas. Kod otomatik olarak Studio'ya aktarılır.
4. **Modelleri ekle** (isteğe bağlı; modeller yoksa basit yer tutucular kullanılır):
   - Studio'da Import 3D ile `blender/exports/` klasöründeki `gift.fbx`, `launcher.fbx`, `snowman.fbx` ve `lowpoly_tree.fbx` dosyalarını içe aktar (File Dimensions: **Stud**).
   - ReplicatedStorage içinde `Assets` adında bir klasör oluştur.
   - Modellerin adlarını **Gift**, **Launcher**, **Snowman** ve **PineTree** olarak değiştirip bu klasöre taşı.
5. **Oyna:** Play'e bas.

## Mağaza görselleri

- İkon (512×512): `blender/renders/store/icon_512.png`
- Küçük resim (1920×1080): `blender/renders/store/thumbnail_1920x1080.png`

Yeniden üretmek için: `.venv-blender/bin/python blender/scenes/store_art.py && python3 tools/store_text.py`

## Dosyalar

```
src/shared/  Config (tüm denge ayarları), Format (1.2K, 3.4M...), Remotes
src/server/  DataService (kayıt), GameService (oyun mantığı), Monetization, MapBuilder (harita)
src/client/  Hud (arayüz, tamamen kodla), Flight (uçuş animasyonu)
```

Tüm hesaplar sunucuda yapılır; istemci sadece istek gönderir ve animasyonu oynatır. Böylece para veya seviye hilesi yapmak çok zorlaşır.
