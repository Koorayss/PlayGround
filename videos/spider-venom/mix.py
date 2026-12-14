"""Spider-Man/Venom ses miksi (olay zamanları events.json'dan; üret: README'deki esbuild komutu): Chatterbox seslendirme + sentez müzik + efektler -> build/mix.wav (48 kHz, video süresiyle aynı)."""
import json, re, wave, pathlib
import numpy as np

HERE = pathlib.Path(__file__).parent
SR = 48000
TL = json.loads((HERE / "../fasulye-evren/src/spidey/timeline.json").read_text())
EV = json.loads((HERE / "events.json").read_text())
total = TL["total"]
N = int(total * SR)
rng = np.random.default_rng(5)
t_all = np.arange(N) / SR

def load(p):
    with wave.open(str(p)) as w:
        sr, n, ch, sw = w.getframerate(), w.getnframes(), w.getnchannels(), w.getsampwidth()
        x = np.frombuffer(w.readframes(n), dtype=np.int16 if sw == 2 else np.int32).astype(np.float32)
        x /= 32768.0 if sw == 2 else 2 ** 31
        if ch > 1: x = x.reshape(-1, ch).mean(1)
    if sr != SR:
        x = np.interp(np.arange(int(len(x) * SR / sr)) * sr / SR, np.arange(len(x)), x).astype(np.float32)
    return x

def put(buf, x, t, g=1.0):
    i = int(t * SR); j = min(len(buf), i + len(x))
    if i < len(buf): buf[i:j] += g * x[: j - i]

env = lambda n, a, d: np.minimum(1, np.arange(n) / max(1, a * SR)) * np.exp(-np.arange(n) / (d * SR))
def tone(f, dur, a=0.005, d=0.3, kind="sine"):
    n = int(dur * SR); tt = np.arange(n) / SR
    ph = 2 * np.pi * f * tt
    w = np.sin(ph) if kind == "sine" else np.sign(np.sin(ph)) * 0.5 if kind == "sq" else 2 * ((f * tt) % 1) - 1
    return (w * env(n, a, d)).astype(np.float32)

# ---------------- voice ----------------
voice = np.zeros(N, np.float32)
for s in TL["segments"]:
    x = load(HERE / "audio" / f"{s['id']}.wav")
    x = x / (np.abs(x).max() + 1e-6) * 0.85
    put(voice, x, s["start"])

# ---------------- music: upbeat quirky loop, 112 bpm ----------------
bpm = 112; beat = 60 / bpm
music = np.zeros(N, np.float32)
prog = [(57, 60, 64), (53, 57, 60), (55, 59, 62), (52, 55, 59)]  # Am F G Em
mf = lambda m: 440 * 2 ** ((m - 69) / 12)
nb = int(total / beat) + 1
for b in range(nb):
    t0 = b * beat; bar = (b // 4) % 4; ch = prog[bar]
    # kick on 1 & 3, snare-ish on 2 & 4, hats on 8ths
    if b % 2 == 0:
        n = int(0.25 * SR); tt = np.arange(n) / SR
        put(music, (np.sin(2 * np.pi * (50 + 90 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 14)).astype(np.float32), t0, 0.55)
    else:
        n = int(0.18 * SR); put(music, (rng.standard_normal(n) * np.exp(-np.arange(n) / (0.04 * SR))).astype(np.float32), t0, 0.16)
    for h in (0, 0.5):
        n = int(0.05 * SR); hh = rng.standard_normal(n).astype(np.float32); hh = np.diff(hh, prepend=0) * np.exp(-np.arange(n) / (0.012 * SR))
        put(music, hh, t0 + h * beat, 0.09)
    # bass
    put(music, tone(mf(ch[0] - 24), beat * 0.9, 0.005, 0.25, "saw") * 0.5, t0, 0.32)
    # plucky chord stabs on the off-beat
    for m in ch: put(music, tone(mf(m + 12), 0.25, 0.002, 0.09, "sq"), t0 + beat * 0.5, 0.07)
    # little melody every other bar
    if (b // 4) % 2 == 1 and b % 4 in (0, 1, 2):
        put(music, tone(mf(ch[(b % 3)] + 24), 0.22, 0.003, 0.12), t0 + beat * 0.25, 0.08)
# music drops out for the reveal, then hits back
rv = EV["flash"][1]
i0, i1 = int((rv - 0.6) * SR), int((rv + 1.2) * SR)
music[i0:i1] *= np.concatenate([np.linspace(1, 0, int(0.6 * SR)), np.zeros(i1 - i0 - int(0.6 * SR))])
music[i1:i1 + int(0.4 * SR)] *= np.linspace(0, 1, int(0.4 * SR))
music[int((total - 1.5) * SR):] *= np.linspace(1, 0, N - int((total - 1.5) * SR))

# ---------------- sfx ----------------
sfx = np.zeros(N, np.float32)
def whoosh(t, g=0.18):
    n = int(0.32 * SR); x = rng.standard_normal(n).astype(np.float32)
    k = np.hanning(n).astype(np.float32); y = np.zeros(n, np.float32); a = 0.0
    for i in range(n): a += (0.02 + 0.25 * k[i]) * (x[i] - a); y[i] = a
    put(sfx, y * k * 3, t - 0.16, g)
def ding(t):
    for f, g in ((1318.5, 0.25), (1975.5, 0.15)): put(sfx, tone(f, 0.6, 0.002, 0.18), t, g)
def buzz(t):
    put(sfx, tone(110, 0.35, 0.005, 0.2, "sq"), t, 0.25); put(sfx, tone(116, 0.35, 0.005, 0.2, "sq"), t, 0.2)
def boom(t):
    n = int(1.6 * SR); tt = np.arange(n) / SR
    put(sfx, (np.sin(2 * np.pi * (38 + 70 * np.exp(-tt * 7)) * tt) * np.exp(-tt * 2.5) + 0.3 * rng.standard_normal(n) * np.exp(-tt * 9)).astype(np.float32), t, 0.7)
def click(t): put(sfx, tone(2200, 0.04, 0.0005, 0.01), t, 0.35); put(sfx, tone(900, 0.06, 0.0005, 0.02), t + 0.01, 0.25)
def pop(t): n = int(0.12 * SR); tt = np.arange(n) / SR; put(sfx, (np.sin(2 * np.pi * (300 + 900 * tt / 0.12) * tt) * np.exp(-tt * 30)).astype(np.float32), t, 0.35)
def thud(t): n = int(0.4 * SR); tt = np.arange(n) / SR; put(sfx, (np.sin(2 * np.pi * (60 + 50 * np.exp(-tt * 20)) * tt) * np.exp(-tt * 9)).astype(np.float32), t, 0.5)
def snap(t): n = int(0.05 * SR); put(sfx, (rng.standard_normal(n) * np.exp(-np.arange(n) / (0.006 * SR))).astype(np.float32), t, 0.6)

def splat(t, g=0.45):
    n = int(0.45 * SR); tt = np.arange(n) / SR; x = rng.standard_normal(n).astype(np.float32)
    y = np.convolve(x, np.ones(40) / 40, mode="same") * np.exp(-tt * 9) + np.sin(2 * np.pi * (180 - 120 * tt) * tt) * np.exp(-tt * 12) * 0.6
    put(sfx, y.astype(np.float32), t, g)
def thwip(t):
    n = int(0.16 * SR); tt = np.arange(n) / SR
    put(sfx, (np.sin(2 * np.pi * (2400 * np.exp(-tt * 18) + 300) * tt) * np.exp(-tt * 22) + 0.3 * rng.standard_normal(n) * np.exp(-tt * 40)).astype(np.float32), t, 0.3)
def bell(t):
    for f, g, d in ((196, 0.45, 2.6), (392.8, 0.25, 1.8), (470, 0.18, 1.2), (588, 0.14, 1.0), (784, 0.1, 0.7), (98, 0.3, 2.8)):
        put(sfx, tone(f, 3.0, 0.002, d), t, g)

for a in EV["cuts"][1:]: whoosh(a)
for col, t, txt in EV["tags"]:
    if txt == "DONG!": continue
    if col == "green": ding(t)
    elif col == "red": buzz(t)
    else: pop(t)
for t in EV["kicks"]: thud(t)
c, o = EV["ui"]["cta"], EV["ui"]["outro"]
hook_goo = EV["tags"][0][1] - 0.25
splat(hook_goo, 0.55); splat(24.39, 0.3)   # hook goo + suit taking over in the tease ("kostüm")
for t in (5.91, 6.43, 6.95): thwip(t - 0.05)              # web shots in the swing shot
boom(rv); bell(EV["tags"][-1][1])
click(c["sub"] + 0.3); pop(c["like"]); pop(c["share"])
pop(o["card"]); click(o["subPress"]); pop(o["video"])
for i in range(16): click(o["typeAt"] + i / 9) if i % 2 == 0 else None

# ---------------- mix: duck music under the voice ----------------
envv = np.convolve(np.abs(voice), np.ones(int(0.25 * SR)) / int(0.25 * SR), mode="same")
duck = 1 - 0.6 * np.clip(envv / 0.04, 0, 1)
out = voice * 1.0 + music * 0.55 * duck + sfx * 0.8
out = out / max(1.0, np.abs(out).max() / 0.97)
(HERE / "build").mkdir(exist_ok=True)
with wave.open(str(HERE / "build/mix.wav"), "w") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((out * 32767).astype(np.int16).tobytes())
print("ok", total, "peak", float(np.abs(out).max()), "rms", float(np.sqrt((out ** 2).mean())))
