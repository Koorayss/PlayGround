# Fasulye Evren — animasyon motoru

Kanalın video stili: renkli 3D dünyalarda, mürekkep konturlu, fasulye kafalı 2D çizgi karakterler.
Ekranda kelime kelime altyazı, "KALAN EVREN" tarzı sayaç, etiketler ve etkileşim ekranları var:
"AMA ÖNCE..." (abone / like / paylaş) ve sonda "en çok beğeni alan yorum video oluyor".

- Seslendirme: Chatterbox Multilingual (Türkçe). Kelime zamanları faster-whisper ile alınır (`words.py`).
- Her video kendi `src/<video>/shots.ts` + `timeline.json` dosyasına sahip; kompozisyonlar `src/Root.tsx` içinde.
- Render: `npx remotion render src/index.ts <Comp> out/x.mp4 --codec h264 --crf 18 --gl=swangle --concurrency 1 --browser-executable /opt/pw-browsers/chromium`
  (concurrency 1 şart: daha yüksek değerde swangle karelerde döşeme bozulması yapıyor).
- Videolar: `../en-basarili-avenger` (Hawkeye), `../spider-venom` (Spider-Man/Venom), `../doomsday-3` (Doomsday Bölüm 3), `../doomsday-4` (Doomsday Bölüm 4: Doom vs Thanos), `../dogum-ayi` (Doğum ayına göre Marvel karakteri).
