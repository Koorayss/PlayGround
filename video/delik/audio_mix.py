"""Müzik yatağı + ses efektleri üretir, seslendirmeyle karıştırır -> mix.wav"""
import numpy as np, subprocess, wave, os
SR = 44100; DUR = 40.0; n = int(SR * DUR)
rng = np.random.default_rng(7)
def T(d): return np.arange(int(d * SR)) / SR
def add(buf, t0, sig, g=1.0):
    s = int(t0 * SR); e = min(len(buf), s + len(sig)); buf[s:e] += g * sig[:e - s]
def env(sig, a=0.005, dec=8.0):
    t = np.arange(len(sig)) / SR; return sig * np.minimum(1, t / a) * np.exp(-t * dec)
def sweep(f0, f1, d, kind='sin'):
    f = np.geomspace(f0, f1, int(d * SR)); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) if kind == 'sin' else np.sign(np.sin(ph)) * 0.5
def lpf(x, cutoff):
    from numpy.fft import rfft, irfft, rfftfreq
    X = rfft(x); f = rfftfreq(len(x), 1 / SR); X[f > cutoff] *= 0; return irfft(X, len(x))
def noise(d): return rng.standard_normal(int(d * SR))

# ---------- müzik (120 BPM, La minör) ----------
mus = np.zeros(n); beat = 0.5
bass_notes = [55.0, 55.0, 43.65, 49.0]  # A1 A1 F1 G1 (bar başına)
lead = [440, 523.25, 659.25, 587.33, 523.25, 440, 392, 440]
for b in range(int(DUR / beat)):
    t0 = b * beat; bar = b // 4
    inten = 1.0 if 7.3 <= t0 < 28.5 else 0.7
    if t0 >= 39: break
    kick = np.sin(2 * np.pi * np.cumsum(np.geomspace(150, 45, int(0.18 * SR))) / SR)
    add(mus, t0, env(kick, 0.001, 18), 0.55 * inten)
    hat = lpf(noise(0.04), 12000) - lpf(noise(0.04), 6000)
    add(mus, t0 + beat / 2, env(hat, 0.001, 60), 0.18)
    if b % 4 in (1, 3):
        sn = noise(0.15); add(mus, t0, env(lpf(sn, 5000), 0.001, 22), 0.22 * inten)
    f = bass_notes[bar % 4]
    for k in (0, 0.25):
        tb = T(0.22); add(mus, t0 + k, env(np.sign(np.sin(2 * np.pi * f * tb)) * 0.5 + np.sin(2 * np.pi * f * 2 * tb) * 0.3, 0.003, 9), 0.30)
    if 7.3 <= t0 < 34:  # pluck melodi
        fl = lead[b % 8] * (1 if t0 < 17.6 else 1.122)
        tb = T(0.3); add(mus, t0, env(np.sin(2 * np.pi * fl * tb) + 0.3 * np.sin(4 * np.pi * fl * tb), 0.002, 10), 0.10)
fade = np.ones(n); fe = int(38.6 * SR); fade[fe:] = np.linspace(1, 0, n - fe); mus *= fade

# ---------- efektler ----------
fx = np.zeros(n)
add(fx, 0.0, env(sweep(200, 1200, 0.35), 0.01, 6), 0.25)                       # başlık
for k in range(3): add(fx, 2.95 + k * 0.33, env(lpf(noise(0.2), 400) * 3, 0.001, 20), 0.5)   # kazma
add(fx, 5.95, env(sweep(180, 900, 0.35), 0.005, 5), 0.35)                       # zıplama
add(fx, 6.7, env(sweep(1800, 500, 0.6), 0.01, 2.5), 0.18)                       # düşüş ıslığı
wind = lpf(noise(21.2), 900); wind /= np.abs(wind).max()
wt = np.linspace(7.3, 28.5, len(wind)); wind *= np.interp(wt, [7.3, 8, 17, 26, 28.5], [0, 0.25, 0.45, 0.5, 0.0])
add(fx, 7.3, wind)
rum = lpf(noise(14.9), 120); rum /= np.abs(rum).max()
rt = np.linspace(13.6, 28.5, len(rum)); rum *= np.interp(rt, [13.6, 15, 18, 26, 28.5], [0, 0.35, 0.6, 0.6, 0])
add(fx, 13.6, rum)
for k, f in enumerate([523, 659, 784, 1047, 1319]): add(fx, 24.9 + k * 0.06, env(np.sin(2 * np.pi * f * T(0.4)), 0.002, 7), 0.18)  # kıyafet
for k in range(26): add(fx, 26.1 + k * 0.08, env(np.sin(2 * np.pi * 2000 * T(0.03)), 0.001, 80), 0.15)  # saat tik
add(fx, 27.0, env(sweep(200, 1500, 1.4), 0.6, 0.4), 0.12)                       # yükselen
def splash(g):
    s = lpf(noise(1.2), 3000) + 0.5 * lpf(noise(1.2), 600); return env(s / np.abs(s).max(), 0.005, 3.5) * g
add(fx, 29.8, splash(0.6)); add(fx, 29.8, env(sweep(300, 1600, 0.8), 0.02, 3), 0.2)
add(fx, 31.2, env(lpf(noise(0.5), 2500), 0.15, 6), 0.4)                         # geçiş
add(fx, 31.5, env(np.sin(2 * np.pi * 880 * T(0.15)), 0.001, 25), 0.3); add(fx, 32.9, env(np.sin(2 * np.pi * 660 * T(0.15)), 0.001, 25), 0.3)
add(fx, 34.0, env(sweep(1600, 400, 0.7), 0.01, 2), 0.18); add(fx, 34.7, splash(0.75))
for k in range(5):  # gerilim nabzı
    tt = 36.2 + k * (0.7 - k * 0.08)
    add(fx, tt, env(np.sin(2 * np.pi * 73.4 * T(0.35)) + 0.4 * np.sin(2 * np.pi * 146.8 * T(0.35)), 0.005, 7), 0.45)
add(fx, 38.4, env(sweep(300, 1000, 0.3), 0.005, 8), 0.25)

# ---------- seslendirme ve ducking ----------
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'voice.mp3', '-ac', '1', '-ar', str(SR), '-f', 's16le', 'voice.raw'], check=True)
vo = np.frombuffer(open('voice.raw', 'rb').read(), dtype=np.int16).astype(np.float64) / 32768; os.remove('voice.raw')
voice = np.zeros(n); voice[:min(n, len(vo))] = vo[:n]
envv = np.convolve(np.abs(voice), np.ones(int(0.25 * SR)) / int(0.25 * SR), mode='same')
duck = 1 - 0.55 * np.clip(envv / (envv.max() * 0.3), 0, 1)
mix = voice * 1.0 + mus * 0.55 * duck + fx * 0.8
mix /= max(1.0, np.abs(mix).max() / 0.95)
with wave.open('mix.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('mix ok')
