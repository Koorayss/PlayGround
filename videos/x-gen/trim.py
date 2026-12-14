"""Akıcılık için: audio/sXX.wav dosyalarının baş/son sessizliğini keser ve cümle içindeki uzun duraksamaları kısaltır (yerinde)."""
import sys, pathlib
import numpy as np, soundfile as sf

here = pathlib.Path(__file__).parent
MAX_PAUSE, KEEP_EDGE, THR, WIN = 0.18, 0.04, 0.015, 0.02  # sn, sn, genlik, sn
files = sorted((here / "audio").glob("s*.wav")) if len(sys.argv) < 2 else [here / "audio" / f"{a}.wav" for a in sys.argv[1:]]
for p in files:
    x, sr = sf.read(str(p), dtype="float32")
    if x.ndim > 1: x = x.mean(1)
    w = int(WIN * sr); n = len(x) // w
    loud = np.array([np.sqrt((x[i * w:(i + 1) * w] ** 2).mean()) > THR for i in range(n)])
    if not loud.any(): continue
    first, last = np.argmax(loud), n - 1 - np.argmax(loud[::-1])
    keep = []; i = first; maxq = int(MAX_PAUSE / WIN)
    while i <= last:
        if loud[i]: keep.append(i); i += 1; continue
        j = i
        while j <= last and not loud[j]: j += 1
        run = list(range(i, j))
        keep += run if len(run) <= maxq else run[:maxq // 2] + run[-(maxq - maxq // 2):]
        i = j
    e = int(KEEP_EDGE * sr)
    y = np.concatenate([x[max(0, first * w - e):first * w]] + [x[k * w:(k + 1) * w] for k in keep] + [x[(last + 1) * w:(last + 1) * w + e]])
    fade = int(0.008 * sr); y[:fade] *= np.linspace(0, 1, fade); y[-fade:] *= np.linspace(1, 0, fade)
    sf.write(str(p), y, sr, subtype="PCM_16")
    print(p.stem, f"{len(x)/sr:.2f}s -> {len(y)/sr:.2f}s")
