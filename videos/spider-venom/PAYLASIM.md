# Ya Spider-Man Venom'u Hiç Bırakmasaydı? — paylaşım

**Başlık (önerilen):** Spider-Man Venom'u Hiç Bırakmasaydı Ne Olurdu? 😳🕷️
Alternatifler:
- Örümcek Adam Siyah Kostümü Hiç Çıkarmasaydı… 😱
- Venom Kazansaydı Spider-Man'e Ne Olurdu? 🕷️🖤

**Açıklama:**
Peki ya Peter Parker siyah kostümü hiç bırakmasaydı? Daha güçlü, daha hızlı... ama bedeli çok ağır. 🖤
Yorumlara yaz: Peter kurtulabilir miydi? Abone olanların en çok beğeni alan yorumu video oluyor! 🔔
#spiderman #venom #marvel #örümcekadam #shorts

## Yeniden üretim
1. `python tts.py` (Chatterbox Multilingual, s01 için `SEED=23`), ardından `python words.py`
2. Olay zamanları: `../fasulye-evren` içinde esbuild ile `src/spidey/shots.ts`'ten `events.json` dök (mix.py bunu okur)
3. `python mix.py` → `build/mix.wav`
4. `../fasulye-evren` içinde `Spidey` kompozisyonunu render et (README), sonra:
   `ffmpeg -i out/spidey.mp4 -i ../spider-venom/build/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -shortest Spider_Venom.mp4`
