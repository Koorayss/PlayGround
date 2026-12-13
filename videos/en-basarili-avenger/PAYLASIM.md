# En Başarılı Avenger Kim? (MCU) — paylaşım metni

**Başlık (Shorts):** MCU'nun En Başarılı Avenger'ı Kim? 😳 (Cevap Şok Edecek)

**Açıklama:**
Thor mu, Iron Man mi, Captain America mı? Savaş kazanma oranına bakınca cevap herkesi şaşırtıyor... 🏹
Sence en başarılı Avenger kim? Yorumlara yaz — abone olanların en çok beğeni alan yorumu video oluyor! 👇
#marvel #avengers #hawkeye #mcu #thor #ironman #captainamerica #shorts

**Sabitlenecek yorum:** Sen hangi Avenger'ı seçerdin? En çok beğeni alan (aboneler arasından) bir sonraki video oluyor 👀

## Videodaki etkileşim taktikleri (not planına göre)
- Plot twist'ten hemen önce (0:30): "Ama bunu söylemeden önce: abone ol, like at, videoyu 'Thor en güçlüsü' diyen arkadaşına gönder" + ekranda ABONE OL / LIKE / ARKADAŞINA butonları.
- Video sonunda: "Sence en başarılı Avenger kim? Yorumlara yaz. Abone olanların en çok beğeni alan yorumu video oluyor!" + yorum kartı ve "VİDEO OLUYOR!" etiketi.

## Yeniden üretmek
1. `python tts.py` (Chatterbox Multilingual, Türkçe) -> audio/
2. `python words.py` (faster-whisper kelime zamanları) -> anim/src/timeline.json
3. `python mix.py` -> build/mix.wav
4. `cd anim && npx remotion render src/index.ts Hawkeye out/video.mp4 --gl=swangle`
5. `ffmpeg -i anim/out/video.mp4 -i build/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -shortest En_Basarili_Avenger_Kim.mp4`
