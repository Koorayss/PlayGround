# Ya X-genin Aktifleşseydi? (Fasulye Evren, TikTok)

**Başlık (önerilen):** Ya X-genin Aktifleşseydi? Sadece 1 Güç Seçebilirsin 🧬
Alternatifler:
- 3 Süper Güç, 3 Büyük Sorun: Hangisini Seçerdin? 😳
- Thanos Bile Bu Güce Karşı Çaresiz ⏸

**Açıklama:**
Bir sabah uyandın ve X-genin aktifleşti! Işınlanma mı, zihin okuma mı, zamanı durdurmak mı? Ama her gücün bir bedeli var 😅
Sen hangisini isterdin? Yorumlara 1, 2 ya da 3 yaz, takip edenlerin en çok beğeni alan yorumu video oluyor 🔔
#xmen #marvel #süpergüç #mutant #keşfet #fyp

## Akış
1. Uyanıyorsun, X-GEN AKTİF ✔ — ama SADECE 1 GÜÇ
2. #1 Işınlanma: okula 1 saniyede… ama öğretmenler odasına çıkıyorsun 😱
3. #2 Zihin okuma: herkesin düşüncesini duyuyorsun… ama sesler hiç susmuyor
4. #3 ??? — Thanos bile seni yenemez → ortada takip/like/gönder hatırlatması
5. #3 Zamanı durdurmak: dünya donup kalıyor… ama sen yaşlanıyorsun (+60 YAŞ 👴)
6. "Hangisini isterdin? 1, 2, 3" + yorum kartı "3! ama yaşlanmasam 😅"

## Akıcılık
Bu videoda sahneler arası boşluk yok: `trim.py` her sesin baş/son sessizliğini keser ve cümle içi uzun duraksamaları 0.18 sn'ye indirir; `words.py` bölümler arasına sadece 0.1 sn koyar.

## Yeniden üretim
`SEED=11 python tts.py` (s08 `SEED=7 python tts.py s08`) → `python check.py` (telaffuz kontrolü) → `python trim.py` → `python words.py` → `node dump_events.mjs` → `python mix.py` → `../fasulye-evren` içinde `XGen` render + ffmpeg ile ses birleştirme.
