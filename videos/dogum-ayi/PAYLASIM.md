# Doğum Ayına Göre Hangi Marvel Karakterisin? (TikTok)

**Yayın önerisi:** Akşam 19.00–21.00 arası (Avengers: Doomsday haftası; film 18 Aralık 2026'da vizyonda)

**Başlık (önerilen):** Doğum Ayına Göre Hangi Marvel Karakterisin? 😳 Aralık Doğumlular Şoka Girecek
Alternatifler:
- Doğum Ayın Hangi Avenger? Yorumlara Ayını Yaz 👇
- Aralık Doğumlular Bu Videoyu Kaçırmasın 😈 | Doğum Ayına Göre Marvel

**Açıklama:**
Senin ayın hangisi? Yorumlara yaz 👇 Aralık doğumlu arkadaşını etiketle 😈
Takip edenlerin en çok beğeni alan yorumu video oluyor 🔔
#marvel #doğumayı #avengers #doctordoom #avengersdoomsday #keşfet #fyp #burç

**İlk yorum (sabitle):** "Ayını yaz, en çok beğenilen ayın karakterine özel video gelecek 👀"

## Yeniden üretim
1. `SEED=7 python tts.py`, ardından `python trim.py`. s08 `SEED=23` ile üretildi: `SEED=23 python tts.py s08 && python trim.py s08`. Kontrol: `python check.py`
2. `python words.py` → `../fasulye-evren/src/ay/timeline.json`
3. `cd ../fasulye-evren && node ../dogum-ayi/dump_events.mjs`, sonra `python mix.py` → `build/mix.wav`
4. `../fasulye-evren` içinde `DogumAyi` kompozisyonunu render et (README), sonra:
   `ffmpeg -i out/dogumayi.mp4 -i ../dogum-ayi/build/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -shortest ../dogum-ayi/Dogum_Ayi_Marvel.mp4`
