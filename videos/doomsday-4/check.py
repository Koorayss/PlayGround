"""Whisper ile her ses dosyasında ne duyulduğunu yazdırır (telaffuz kontrolü). Kullanım: python check.py [s01 s02 ...] veya dosya yolları"""
import sys, pathlib, numpy as np, soundfile as sf
from faster_whisper import WhisperModel
here = pathlib.Path(__file__).parent
def a16(p):
    x, sr = sf.read(str(p), dtype="float32")
    if x.ndim > 1: x = x.mean(1)
    return np.interp(np.arange(int(len(x) * 16000 / sr)) * sr / 16000, np.arange(len(x)), x).astype(np.float32)
args = sys.argv[1:] or sorted(p.stem for p in (here / "audio").glob("s*.wav"))
m = WhisperModel("small", device="cpu", compute_type="int8")
for a in args:
    p = pathlib.Path(a) if a.endswith(".wav") else here / "audio" / f"{a}.wav"
    r, _ = m.transcribe(a16(p), language="tr")
    print(p.stem, "|", " ".join(x.text.strip() for x in r), flush=True)
