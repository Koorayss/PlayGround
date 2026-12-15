"""Ses miksi: seslendirme + sentez müzik + efektler -> <key>/build/mix{,_yt}.wav. Kullanım: python mix.py ultron [yt]"""
import json, sys, wave, pathlib
import numpy as np
HERE = pathlib.Path(__file__).parent; SR = 48000
key, yt = sys.argv[1], len(sys.argv) > 2 and sys.argv[2] == "yt"
TL = json.loads((HERE / f"../fasulye-evren/src/stories/{key}/timeline{'_yt' if yt else ''}.json").read_text())
EV = json.loads((HERE / key / f"events{'_yt' if yt else ''}.json").read_text())
SC = json.loads((HERE / key / "script.json").read_text())
total = TL["total"]; N = int(total * SR); rng = np.random.default_rng(5)
def load(p):
    with wave.open(str(p)) as w:
        sr, n, ch, sw = w.getframerate(), w.getnframes(), w.getnchannels(), w.getsampwidth()
        x = np.frombuffer(w.readframes(n), dtype=np.int16 if sw == 2 else np.int32).astype(np.float32) / (32768.0 if sw == 2 else 2 ** 31)
        if ch > 1: x = x.reshape(-1, ch).mean(1)
    return np.interp(np.arange(int(len(x) * SR / sr)) * sr / SR, np.arange(len(x)), x).astype(np.float32) if sr != SR else x
def put(buf, x, t, g=1.0):
    i = int(t * SR); j = min(len(buf), i + len(x))
    if 0 <= i < len(buf): buf[i:j] += g * x[: j - i]
env = lambda n, a, d: np.minimum(1, np.arange(n) / max(1, a * SR)) * np.exp(-np.arange(n) / (d * SR))
def tone(f, dur, a=0.005, d=0.3, kind="sine"):
    n = int(dur * SR); tt = np.arange(n) / SR; ph = 2 * np.pi * f * tt
    w = np.sin(ph) if kind == "sine" else np.sign(np.sin(ph)) * 0.5 if kind == "sq" else 2 * ((f * tt) % 1) - 1
    return (w * env(n, a, d)).astype(np.float32)
voice = np.zeros(N, np.float32)
for s in TL["segments"]:
    p = HERE / key / "audio_yt" / f"{s['id']}.wav"
    if not (yt and p.exists()): p = HERE / key / "audio" / f"{s['id']}.wav"
    x = load(p); put(voice, x / (np.abs(x).max() + 1e-6) * 0.85, s["start"])
# music: mysterious epic loop; key/tempo vary per story
mood = SC.get("music", {}); bpm = mood.get("bpm", 92); beat = 60 / bpm; tr = mood.get("transpose", 0)
music = np.zeros(N, np.float32)
prog = [(50, 53, 57), (46, 50, 53), (48, 52, 55), (45, 49, 52)]
mf = lambda m: 440 * 2 ** ((m + tr - 69) / 12)
for b in range(int(total / beat) + 1):
    t0 = b * beat; ch = prog[(b // 4) % 4]
    if b % 4 in (0, 2) or b % 8 == 7:
        n = int(0.5 * SR); tt = np.arange(n) / SR
        put(music, (np.sin(2 * np.pi * (45 + 60 * np.exp(-tt * 18)) * tt) * np.exp(-tt * 7)).astype(np.float32), t0, 0.55)
    if b % 4 == 3: n = int(0.2 * SR); put(music, (rng.standard_normal(n) * np.exp(-np.arange(n) / (0.05 * SR))).astype(np.float32), t0, 0.12)
    if b % 4 == 0:
        for m, g in ((ch[0] - 12, 0.16), (ch[0], 0.07), (ch[2] - 12, 0.06)):
            put(music, tone(mf(m), beat * 4.1, 0.25, 2.5, "saw") * np.hanning(int(beat * 4.1 * SR)).astype(np.float32) ** 0.3, t0, g)
    for h in (0, 0.5): put(music, tone(mf(ch[int(h * 2 + b) % 3] + 12), beat * 0.45, 0.003, 0.12, "sq"), t0 + h * beat, 0.04)
sh = dict(EV["shots"]); rv0, rv = sh.get("tease", total), sh.get("twist", total)
if rv > rv0:
    i0, i1 = int((rv0 - 0.4) * SR), int(rv * SR); f = int(0.4 * SR)
    music[i0:i1] *= np.concatenate([np.linspace(1, 0, f), np.zeros(i1 - i0 - f)]); music[i1:i1 + int(0.3 * SR)] *= np.linspace(0, 1, int(0.3 * SR))
music[int((total - 1.5) * SR):] *= np.linspace(1, 0, N - int((total - 1.5) * SR))
sfx = np.zeros(N, np.float32)
def whoosh(t, g=0.18):
    n = int(0.32 * SR); x = rng.standard_normal(n).astype(np.float32); k = np.hanning(n).astype(np.float32); y = np.zeros(n, np.float32); a = 0.0
    for i in range(n): a += (0.02 + 0.25 * k[i]) * (x[i] - a); y[i] = a
    put(sfx, y * k * 3, t - 0.16, g)
def ding(t): [put(sfx, tone(f, 0.6, 0.002, 0.18), t, g) for f, g in ((1318.5, 0.25), (1975.5, 0.15))]
def buzz(t): put(sfx, tone(110, 0.35, 0.005, 0.2, "sq"), t, 0.25); put(sfx, tone(116, 0.35, 0.005, 0.2, "sq"), t, 0.2)
def boom(t, g=0.7):
    n = int(1.6 * SR); tt = np.arange(n) / SR
    put(sfx, (np.sin(2 * np.pi * (38 + 70 * np.exp(-tt * 7)) * tt) * np.exp(-tt * 2.5) + 0.3 * rng.standard_normal(n) * np.exp(-tt * 9)).astype(np.float32), t, g)
def click(t): put(sfx, tone(2200, 0.04, 0.0005, 0.01), t, 0.35); put(sfx, tone(900, 0.06, 0.0005, 0.02), t + 0.01, 0.25)
def pop(t): n = int(0.12 * SR); tt = np.arange(n) / SR; put(sfx, (np.sin(2 * np.pi * (300 + 900 * tt / 0.12) * tt) * np.exp(-tt * 30)).astype(np.float32), t, 0.35)
def thud(t): n = int(0.4 * SR); tt = np.arange(n) / SR; put(sfx, (np.sin(2 * np.pi * (60 + 50 * np.exp(-tt * 20)) * tt) * np.exp(-tt * 9)).astype(np.float32), t, 0.5)
def drone(t, d=2.5):
    n = int(d * SR); tt = np.arange(n) / SR
    put(sfx, ((np.sin(2 * np.pi * 55 * tt) + 0.5 * np.sin(2 * np.pi * 82.4 * tt * (1 + 0.02 * tt))) * np.minimum(1, tt / 0.8) * np.exp(-tt * 0.6)).astype(np.float32), t, 0.35)
for a in EV["cuts"][1:]: whoosh(a)
for col, t, txt in EV["tags"]: ding(t) if col == "green" else buzz(t) if col == "red" else pop(t)
for t in EV["kicks"]: thud(t)
for t in EV["flash"]: boom(t, 0.55)
for t in EV["counterSteps"]: click(t); click(t + 0.12)
c, o = EV["ui"]["cta"], EV["ui"]["outro"]
if rv > rv0: drone(rv0, rv - rv0 + 0.4); boom(rv)
click(c["sub"] + 0.3); pop(c["like"]); pop(c["share"]); pop(o["card"]); click(o["subPress"]); pop(o["video"])
for i in range(0, 24, 2): click(o["typeAt"] + i / 9)
L = int(0.25 * SR); cs = np.concatenate([[0], np.cumsum(np.abs(voice))]); envv = (cs[np.clip(np.arange(N) + L // 2, 0, N)] - cs[np.clip(np.arange(N) - L // 2, 0, N)]) / L
out = voice + music * 0.5 * (1 - 0.6 * np.clip(envv / 0.04, 0, 1)) + sfx * 0.8
out = out / max(1.0, np.abs(out).max() / 0.97)
(HERE / key / "build").mkdir(exist_ok=True)
with wave.open(str(HERE / key / "build" / f"mix{'_yt' if yt else ''}.wav"), "w") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print(key, "yt" if yt else "tt", "mix ok", total)
