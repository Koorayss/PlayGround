# Ya ... olsaydı? (What-If) serisi

Ekranda yalnızca kanalın kendi karakterleri var (`fasulye-evren/src/cast.ts`). Marvel konusu yalnızca anlatımda ve yazılarda geçiyor.
Hikayeler `stories.py` içinde yazılı. Her hikayeden iki video çıkıyor: TikTok (takip et) ve YouTube (abone ol).

Tek komutla üretim (venv python'u ile):

    python3 stories.py                       # senaryolar -> <key>/script.json
    python tts.py ultron xmen ...            # bütün sesler tek model yüklemesiyle (var olanları atlar)
    SEED=23 python tts.py ultron:s08         # kötü çıkan tek satırı yeniden üret
    python words.py ultron xmen ...          # zamanlama + telaffuz kontrolü + Root kaydı (src/stories/index.ts)
    node events.mjs                          # efekt/kesme zamanları
    printf "ultron\nultron yt\n" | xargs -P3 -L1 ./render.sh   # paralel render + miks + mux

Çıktı: `<key>/WhatIf_<key>.mp4` (TikTok) ve `<key>/WhatIf_<key>_YouTube.mp4`.
