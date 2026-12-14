# Doomsday — Bölüm 4: Doom vs Thanos (TikTok)

**Yayın:** Salı 20.30 (Bölüm 3'ten sonra, aynı gün)

**Başlık (önerilen):** Doom, Thanos'un Omuriliğini Söküp Aldı 😳 (Çizgi Romanda Gerçekten Var) | Doomsday Bölüm 4
Alternatifler:
- Thanos Tek Yumruk Attı… Sonra Omuriliğini Kaybetti 💀
- Doom vs Thanos: Eldivensiz Thanos'un Sonu ⚡

**Açıklama:**
Thanos, Doom'un makinesini istedi. Doom ise Tanrı İmparator oldu… ve bu sahne Secret Wars #8'de (2015) gerçekten var! 📖
Sence Reed Richards, Doom'u yenebilir mi? Yorumlara yaz! Takip edenlerin en çok beğeni alan yorumu video oluyor 🔔
#doomsday #doctordoom #thanos #secretwars #marvel #keşfet #fyp

## Kaynak
- Secret Wars #8 (2015), Jonathan Hickman & Esad Ribić: Tanrı İmparator Doom, Sonsuzluk Eldiveni olmayan Thanos'u omuriliğini sökerek öldürür.

## Yeniden üretim
1. `SEED=7 python tts.py` (Chatterbox Multilingual), ardından `python trim.py`. s04 ve s06 `SEED=23` ile üretildi:
   `SEED=23 python tts.py s04 s06 && python trim.py s04 s06`. Telaffuz kontrolü: `python check.py`
2. `python words.py` → `../fasulye-evren/src/doom4/timeline.json`
3. `cd ../fasulye-evren && node ../doomsday-4/dump_events.mjs` → `events.json`
4. `python mix.py` → `build/mix.wav`
5. `../fasulye-evren` içinde `Doom4` kompozisyonunu render et (README), sonra:
   `ffmpeg -i out/doom4.mp4 -i ../doomsday-4/build/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -shortest ../doomsday-4/Doomsday_Bolum4.mp4`
