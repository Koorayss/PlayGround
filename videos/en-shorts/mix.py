"""English shorts mix: Chatterbox voice + synthesized music + sfx -> build/<key>.wav. usage: mix.py hunter hunter_tt ..."""
import json, sys, wave, pathlib
import numpy as np
HERE = pathlib.Path(__file__).parent; SR = 48000; ALL = json.loads((HERE/"build/events.json").read_text())
MUS = {"hunter": (112, [(45,48,52),(41,45,48),(48,52,55),(43,47,50)]), "snail": (100, [(45,48,52),(44,47,52),(43,46,51),(40,44,47)]), "powers": (120, [(50,53,57),(46,50,53),(48,52,55),(45,49,52)])}
for KEY in sys.argv[1:]:
    VID = KEY.replace("_tt", ""); EV = ALL[KEY]; TL = json.loads((HERE/f"../fasulye-evren/src/en/tl/{KEY}.json").read_text()); total = int(TL["total"]*30)/30; N = int(total*SR); rng = np.random.default_rng(5)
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

    # voice
    voice = np.zeros(N, np.float32)
    for s in TL["segments"]:
        x = load(HERE/"audio_trim"/VID/f"{s['file']}.wav"); r = np.sqrt((x[np.abs(x) > .02]**2).mean()) if (np.abs(x) > .02).any() else 1
        put(voice, np.tanh(x * (.17/r)), s["start"])
    bpm, prog = MUS[VID]; beat = 60/bpm; music = np.zeros(N, np.float32); mf = lambda m: 440*2**((m-69)/12)
    for b in range(int(total/beat)+1):
        t0 = b*beat; ch = prog[(b//4) % 4]; n = int(.4*SR); tt = np.arange(n)/SR
        if b % 2 == 0: put(music, (np.sin(2*np.pi*(48*tt+4*(1-np.exp(-tt*22))))*np.exp(-tt*9)).astype(np.float32), t0, .6)
        else: n2 = int(.16*SR); put(music, (rng.standard_normal(n2)*np.exp(-np.arange(n2)/(.035*SR))).astype(np.float32), t0, .14)
        for h in range(4):
            put(music, tone(mf(ch[(h+b) % 3]+12+(12 if h == 3 else 0)), beat*.24, .003, .09, "sq"), t0+h*beat/4, .05)
            n3 = int(.03*SR); put(music, (rng.standard_normal(n3)*np.exp(-np.arange(n3)/(.006*SR))).astype(np.float32), t0+h*beat/4, .05)
        put(music, tone(mf(ch[0]-12), beat*.9, .01, .3, "saw"), t0, .13)
    X = EV["fx"]; sh = {s[0]: s[1:] for s in EV["shots"]}
    def gate(a, b, g=0.0):
        i, j, r = int(a*SR), min(N, int(b*SR)), int(.04*SR); e = np.full(j-i, g, np.float32); e[:r] = np.linspace(1, g, r); e[-r:] = np.linspace(g, 1, r); music[i:j] *= e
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

    def zap(t, g=0.4):  # Doom's energy blast
        n = int(0.55 * SR); tt = np.arange(n) / SR
        y = np.sign(np.sin(2 * np.pi * (900 * np.exp(-tt * 6) + 120) * tt)) * 0.4 + 0.5 * rng.standard_normal(n) * np.exp(-tt * 12)
        put(sfx, (y * np.exp(-tt * 5)).astype(np.float32), t, g)
    def thunder(t):
        n = int(1.4 * SR); tt = np.arange(n) / SR; x = rng.standard_normal(n).astype(np.float32)
        put(sfx, (np.convolve(x, np.ones(60) / 60, mode="same") * 4 * np.exp(-tt * 2.2) + x * 0.3 * np.exp(-tt * 25)).astype(np.float32), t, 0.5)
    def drone(t, d=2.5):
        n = int(d * SR); tt = np.arange(n) / SR
        put(sfx, ((np.sin(2 * np.pi * 55 * tt) + 0.5 * np.sin(2 * np.pi * 82.4 * tt * (1 + 0.02 * tt))) * np.minimum(1, tt / 0.8) * np.exp(-tt * 0.6)).astype(np.float32), t, 0.35)

    def poof(t, g):
        n = int(.9*SR); tt = np.arange(n)/SR; put(sfx, (np.convolve(rng.standard_normal(n), np.ones(25)/25, mode='same')*3*np.minimum(1, tt/.08)*np.exp(-tt*4)).astype(np.float32), t, g)
    def tick(t): click(t); put(sfx, tone(1200, .09, .001, .03), t, .3)
    def glass(t):
        for q in range(16): put(sfx, tone(2200+4200*rng.random(), .3, .0005, .05+.06*rng.random()), t+.25*rng.random()**2, .13)
        snap(t); thud(t)
    def riser(a, b):
        n = max(1, int((b-a)*SR)); tt = np.arange(n)/SR; k = tt/(b-a); put(sfx, (np.sin(2*np.pi*(200*tt+250*tt*k))*k**2*.4+rng.standard_normal(n)*k**3*.12).astype(np.float32), a, .4)
    for a, b in X.get("mono", []): gate(a, b, 0); drone(a, min(2.5, b-a+.2))
    for a, b in X.get("black", []): gate(a, b, 0); thud(a)
    P = X["pick"]; gate(P["three"], P["lock"], .12); [tick(P[q]) for q in ("three", "two", "one")]; bell(P["lock"]); snap(P["lock"])
    gate(sh["cta"][0], sh["cta"][1], .35); tw = sh.get("twist", sh.get("eye"))[0]; riser(max(sh["cta"][1]-1.6, 0), tw); boom(tw)
    for a in EV["cuts"][1:]: whoosh(a, .15)
    for a in X.get("flip", []): whoosh(a+.1, .4); whoosh(a+.35, .3)
    for c in X.get("crack", []): glass(c["a"])
    for c in X.get("circle", []): ding(c["a"])
    for col, t in EV["tags"]: (ding if col == "green" else buzz if col == "red" else pop)(t)
    for t in EV["kicks"]: thud(t)
    for t in EV["steps"]:
        for q in range(6): click(t+q*.055)
    whoosh(X["thrown"]["at"]+.5, .4)
    if VID == "powers": poof(sh["fire"][0], .4); [put(sfx, tone(f, .8, .02, 1.5, "saw"), sh["car"][0]+.35, .16) for f in (349, 440)]
    if VID == "snail": [splat(sh[q][0]+.1, .3) for q in ("snail", "touch", "crawl")]
    c, o = EV["ui"]["cta"], EV["ui"]["outro"]
    click(c["sub"]+.3); ding(c["sub"]+.35); pop(c["like"]); pop(c["share"]); pop(o["card"]); click(o["subPress"]); pop(o["video"])
    for i in range(0, 24, 2): click(o["typeAt"]+i/9)
    envv = np.convolve(np.abs(voice), np.ones(4800)/4800, mode="same"); duck = 1-.62*np.clip(envv/.04, 0, 1)
    out = voice + music*.42*duck + sfx*.5*(1-.35*np.clip(envv/.04, 0, 1)); out = np.tanh(out*1.05)*.93
    out[-int(.12*SR):] *= np.linspace(1, 0, int(.12*SR))
    with wave.open(str(HERE/f"build/{KEY}.wav"), "w") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes())
    print(KEY, round(total, 1), "peak", round(float(np.abs(out).max()), 2))
