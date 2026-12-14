# Doomsday — Bölüm 3: Doom Avengerları Yargılıyor (TikTok)

**Yayın:** Salı 16.30 (Bölüm 4 — Doom vs Thanos — aynı gün 20.30)

**Başlık (önerilen):** Doom Bütün Avengerları Tek Tek Yok Etti… Ama Haklıydı 😳 | Doomsday Bölüm 3
Alternatifler:
- Avengerlar Özgürlük İstedi, Doom Bedelini Ödetti ⚡
- Doom vs Avengers: Kimse Kurtulamadı… Sonra Thanos Geldi 💜

**Açıklama:**
Doom evreni kurtaran makineyi korudu, Avengerlar onu yok etmeye geldi. Sence kim haklıydı? 🤔
Doom mu kazanır, Thanos mu? Yorumlara yaz! Abone olanların en çok beğeni alan yorumu video oluyor 🔔
Bölüm 4 bu akşam 20.30'da!
#doomsday #doctordoom #marvel #avengers #thanos #keşfet #fyp

## Yeniden üretim
1. `python tts.py` (Chatterbox Multilingual, `SEED=7`), ardından `python words.py` → `../fasulye-evren/src/doom3/timeline.json`
2. `node dump_events.mjs` → `events.json` (mix.py bunu okur)
3. `python mix.py` → `build/mix.wav`
4. `../fasulye-evren` içinde `Doom3` kompozisyonunu render et (README), sonra:
   `ffmpeg -i out/doom3.mp4 -i ../doomsday-3/build/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -shortest Doomsday_Bolum3.mp4`
