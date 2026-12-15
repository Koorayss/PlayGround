"""Bütün What-If videolarının seslerini TEK model yüklemesiyle üretir + sessizlikleri kırpar.
Kullanım: python tts.py ultron xmen ...   (zaten var olan dosyaları atlar; FORCE=1 ile yeniden üretir)
          python tts.py ultron:s04 ultron:yt/s09   (tek segment yeniden; SEED ile)
TikTok sesi -> <key>/audio/sXX.wav ; YouTube'da farklı olan satırlar (tts_yt) -> <key>/audio_yt/sXX.wav"""
import json, sys, os, pathlib, time
import numpy as np, soundfile as sf
HERE = pathlib.Path(__file__).parent
MAX_PAUSE, KEEP_EDGE, THR, WIN = 0.18, 0.04, 0.015, 0.02

def trim(p):
    x, sr = sf.read(str(p), dtype="float32")
    if x.ndim > 1: x = x.mean(1)
    w = int(WIN * sr); n = len(x) // w
    loud = np.array([np.sqrt((x[i * w:(i + 1) * w] ** 2).mean()) > THR for i in range(n)])
    if not loud.any(): return
    first, last = np.argmax(loud), n - 1 - np.argmax(loud[::-1])
    keep = []; i = first; maxq = int(MAX_PAUSE / WIN)
    while i <= last:
        if loud[i]: keep.append(i); i += 1; continue
        j = i
        while j <= last and not loud[j]: j += 1
        run = list(range(i, j)); keep += run if len(run) <= maxq else run[:maxq // 2] + run[-(maxq - maxq // 2):]; i = j
    e = int(KEEP_EDGE * sr)
    y = np.concatenate([x[max(0, first * w - e):first * w]] + [x[k * w:(k + 1) * w] for k in keep] + [x[(last + 1) * w:(last + 1) * w + e]])
    f = int(0.008 * sr); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    sf.write(str(p), y, sr, subtype="PCM_16")

jobs = []  # (text, path)
for a in sys.argv[1:]:
    key, _, one = a.partition(":")
    sc = json.loads((HERE / key / "script.json").read_text())
    for s in sc["segments"]:
        for yt in (False, True):
            if yt and "tts_yt" not in s: continue
            p = HERE / key / ("audio_yt" if yt else "audio") / f"{s['id']}.wav"
            name = ("yt/" if yt else "") + s["id"]
            if one and one != name: continue
            if p.exists() and not one and not os.environ.get("FORCE"): continue
            jobs.append((s["tts_yt"] if yt else s["tts"], p))
print(len(jobs), "segments to voice", flush=True)
if jobs:
    import torch, torchaudio as ta
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    torch.manual_seed(int(os.environ.get("SEED", "7")))
    model = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
    for text, p in jobs:
        t = time.time(); p.parent.mkdir(exist_ok=True)
        wav = model.generate(text, language_id="tr", exaggeration=0.6, cfg_weight=0.5, temperature=0.7)
        ta.save(str(p), wav, model.sr); trim(p)
        print(p.parent.parent.name, p.parent.name, p.stem, f"{wav.shape[-1]/model.sr:.1f}s in {time.time()-t:.0f}s", flush=True)
