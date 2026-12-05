"""5 karelik, kısa çizgi film tarzı 'bariz gerçek' reel'i üretir (1080x1920, 30fps)."""
import math, os, subprocess, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1080, 1920, 30
SCENE = 2.8  # saniye/sahne
OUT = os.path.dirname(os.path.abspath(__file__))
FRAMES = os.path.join(OUT, "frames"); os.makedirs(FRAMES, exist_ok=True)
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
def font(s): return ImageFont.truetype(BOLD, s)
INK = (20, 20, 30)

def ease_pop(t):  # 0..1 -> overshoot pop
    if t <= 0: return 0.0
    if t >= 1: return 1.0
    return 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2

def text_c(d, y, s, size, fill, stroke=10, scale=1.0):
    if scale <= 0.01: return
    f = font(max(8, int(size * scale)))
    w = d.textlength(s, font=f)
    d.text((W / 2 - w / 2, y - size * scale / 2), s, font=f, fill=fill,
           stroke_width=max(1, int(stroke * scale)), stroke_fill=INK)

def wrap_c(d, y, s, size, fill, scale=1.0, maxw=960):
    f = font(size); words = s.split(); lines = [""]
    for w_ in words:
        t = (lines[-1] + " " + w_).strip()
        if d.textlength(t, font=f) <= maxw: lines[-1] = t
        else: lines.append(w_)
    for i, ln in enumerate(lines):
        text_c(d, y + i * size * 1.15, ln, size, fill, scale=scale)

def head(d, cx, cy, r, eyes="open", mouth="smile", t=0.0):
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(255, 214, 170), outline=INK, width=10)
    # saç
    d.chord((cx - r, cy - r - 10, cx + r, cy + r * 0.3), 180, 360, fill=(70, 45, 30), outline=INK, width=10)
    ex = r * 0.38; ey = cy - r * 0.05; er = r * (0.30 if eyes == "huge" else 0.22)
    for sx in (-1, 1):
        x = cx + sx * ex
        if eyes == "closed":
            d.arc((x - er, ey - er, x + er, ey + er), 20, 160, fill=INK, width=10)
            continue
        d.ellipse((x - er, ey - er, x + er, ey + er), fill="white", outline=INK, width=8)
        if eyes == "huge":  # kızarmış damarlar
            for k in range(4):
                a = k * 1.6 + 0.4
                d.line((x + math.cos(a) * er * 0.95, ey + math.sin(a) * er * 0.95,
                        x + math.cos(a) * er * 0.45, ey + math.sin(a) * er * 0.45), fill=(220, 30, 30), width=5)
        pr = er * (0.25 if eyes == "huge" else 0.45)
        jitter = math.sin(t * 60) * 3 if eyes == "huge" else 0
        d.ellipse((x - pr + jitter, ey - pr, x + pr + jitter, ey + pr), fill=INK)
        if eyes == "tired":  # göz altı torbası + yarı kapak
            d.chord((x - er, ey - er, x + er, ey + er), 180, 360, fill=(255, 214, 170), outline=INK, width=8)
            d.arc((x - er, ey, x + er, ey + er * 1.6), 20, 160, fill=(120, 80, 140), width=8)
    my = cy + r * 0.45
    if mouth == "smile":
        d.arc((cx - r * 0.35, my - r * 0.25, cx + r * 0.35, my + r * 0.2), 10, 170, fill=INK, width=10)
    elif mouth == "grin":
        d.chord((cx - r * 0.38, my - r * 0.2, cx + r * 0.38, my + r * 0.3), 0, 180, fill="white", outline=INK, width=9)
    elif mouth == "flat":
        d.line((cx - r * 0.25, my, cx + r * 0.25, my), fill=INK, width=10)
    elif mouth == "o":
        d.ellipse((cx - r * 0.12, my - r * 0.1, cx + r * 0.12, my + r * 0.18), fill=INK)

def bed_scene(d, t, eyes, mouth, clock, glow):
    d.rectangle((0, 0, W, H), fill=(28, 32, 70))
    # pencere + ay
    d.rectangle((90, 380, 430, 720), fill=(15, 18, 45), outline=INK, width=12)
    d.ellipse((240, 430, 360, 550), fill=(250, 240, 180)); d.ellipse((270, 420, 390, 540), fill=(15, 18, 45))
    for sx, sy in ((150, 470), (190, 640), (380, 660)):
        d.text((sx, sy), "*", font=font(40), fill=(250, 240, 180))
    # duvar saati
    cx, cy = 820, 540
    d.ellipse((cx - 120, cy - 120, cx + 120, cy + 120), fill="white", outline=INK, width=12)
    h, m = clock
    ah = math.radians((h % 12) * 30 + m * 0.5 - 90); am = math.radians(m * 6 - 90)
    d.line((cx, cy, cx + 60 * math.cos(ah), cy + 60 * math.sin(ah)), fill=INK, width=14)
    d.line((cx, cy, cx + 95 * math.cos(am), cy + 95 * math.sin(am)), fill=INK, width=9)
    # yatak
    d.rounded_rectangle((60, 1250, 1020, 1520), 40, fill=(120, 70, 50), outline=INK, width=12)
    d.rounded_rectangle((120, 1060, 420, 1200), 50, fill="white", outline=INK, width=10)
    head(d, 300, 1080, 130, eyes, mouth, t)
    d.rounded_rectangle((80, 1150, 1000, 1320), 60, fill=(80, 130, 220), outline=INK, width=12)
    # telefon + ışık
    px, py = 560, 980
    if glow:
        g = int(60 + 30 * math.sin(t * 20))
        d.polygon([(px, py + 60), (180, 900), (440, 1220)], fill=(60 + g, 80 + g, 140 + g))
        head(d, 300, 1080, 130, eyes, mouth, t)
    d.rounded_rectangle((px - 50, py - 90, px + 50, py + 90), 18, fill=(30, 30, 30), outline=INK, width=8)
    d.rounded_rectangle((px - 38, py - 76, px + 38, py + 76), 10, fill=(150, 220, 255))
    d.rounded_rectangle((px + 20, py + 40, px + 110, py + 120), 30, fill=(255, 214, 170), outline=INK, width=8)  # el

def scene_title(d, t):
    d.rectangle((0, 0, W, H), fill=(255, 205, 40))
    for i in range(12):  # dönen ışınlar
        a = i * math.pi / 6 + t * 0.6
        d.polygon([(W / 2, H / 2), (W / 2 + 2000 * math.cos(a), H / 2 + 2000 * math.sin(a)),
                   (W / 2 + 2000 * math.cos(a + 0.22), H / 2 + 2000 * math.sin(a + 0.22))], fill=(255, 225, 90))
    text_c(d, 640, "EĞER", 150, "white", scale=ease_pop(t / 0.35))
    text_c(d, 820, "UYUMAZSAN", 128, "white", scale=ease_pop((t - 0.25) / 0.35))
    s = ease_pop((t - 1.1) / 0.35)
    if s > 0:
        text_c(d, 1080, "UYKUN", 190, (235, 40, 40), stroke=14, scale=s)
        text_c(d, 1290, "GELİR", 190, (235, 40, 40), stroke=14, scale=s)
    text_c(d, 1560, "(bilimsel gerçek)", 60, "white", stroke=6, scale=ease_pop((t - 1.8) / 0.3))

def scene_2300(d, t):
    bed_scene(d, t, "open", "grin", (23, int(t * 8)), True)
    text_c(d, 220, "23:00", 130, "white", scale=ease_pop(t / 0.3))
    wrap_c(d, 1650, "\"Sadece 1 video daha...\"", 72, "white", scale=1)

def scene_0300(d, t):
    bed_scene(d, t, "huge", "grin", (3, int(t * 8)), True)
    text_c(d, 220, "03:00", 130, (255, 90, 90), scale=ease_pop(t / 0.3))
    wrap_c(d, 1650, "\"Tamam bu SON...\"", 78, "white")

def scene_0700(d, t):
    shake = math.sin(t * 70) * 22
    d.rectangle((0, 0, W, H), fill=(170, 220, 255))
    d.ellipse((780, 150, 980, 350), fill=(255, 220, 60), outline=INK, width=10)  # güneş
    # alarm saati zıplıyor
    cx, cy = 540 + shake, 760
    d.ellipse((cx - 230, cy - 230, cx + 230, cy + 230), fill=(235, 60, 60), outline=INK, width=14)
    d.ellipse((cx - 180, cy - 180, cx + 180, cy + 180), fill="white", outline=INK, width=10)
    for sx in (-1, 1):
        d.ellipse((cx + sx * 170 - 70, cy - 300, cx + sx * 170 + 70, cy - 170), fill=(235, 60, 60), outline=INK, width=12)
    d.line((cx, cy, cx, cy - 130), fill=INK, width=12); d.line((cx, cy, cx + 90, cy), fill=INK, width=12)
    if int(t * 8) % 2 == 0:
        for sx in (-1, 1):
            for k in range(3):
                d.arc((cx + sx * (280 + k * 40) - 60, cy - 120, cx + sx * (280 + k * 40) + 60, cy + 120),
                      -40 if sx > 0 else 140, 40 if sx > 0 else 220, fill=INK, width=8)
    text_c(d, 200, "07:00", 130, "white", scale=ease_pop(t / 0.3))
    text_c(d, 1100, "DIRRRRRRR!", 120, (255, 230, 60), scale=ease_pop((t - 0.2) / 0.3))
    head(d, 540, 1470, 190, "tired", "flat", t)
    wrap_c(d, 1760, "Beyin: 404 bulunamadı", 66, "white")

def scene_cereal(d, t):
    d.rectangle((0, 0, W, H), fill=(250, 235, 210))
    d.rectangle((0, 1250, W, H), fill=(190, 130, 80)); d.line((0, 1250, W, 1250), fill=INK, width=12)
    drop = min(1, max(0, (t - 0.4) / 0.25))  # kafa kaseye düşüyor
    hy = 900 + drop * 300
    if drop < 1:
        head(d, 540, int(hy), 200, "tired", "flat", t)
    else:
        # kaseye gömülmüş kafa (ense görünüyor)
        d.ellipse((340, 1000, 740, 1300), fill=(70, 45, 30), outline=INK, width=10)
        for k in range(6):  # sıçrayan süt
            a = k * 0.5 + 3.4
            r = 40 + (t - 0.65) * 300
            if r < 260:
                x = 540 + math.cos(a) * (220 + r * 0.6); y = 1150 + math.sin(a) * r
                d.ellipse((x - 18, y - 18, x + 18, y + 18), fill="white", outline=INK, width=5)
    d.chord((260, 1050, 820, 1500), 0, 180, fill=(80, 160, 220), outline=INK, width=12)  # kase
    d.line((260, 1275, 820, 1275), fill=INK, width=12)
    if t > 0.9:
        for k in range(3):
            tt = (t - 0.9 - k * 0.35)
            if tt > 0:
                x = 760 + k * 70 + math.sin(tt * 4) * 20; y = 950 - tt * 220 - k * 30
                d.text((x, y), "Z", font=font(70 + k * 25), fill=(60, 60, 160), stroke_width=4, stroke_fill="white")
    text_c(d, 260, "07:05", 130, INK, stroke=0, scale=ease_pop(t / 0.3))
    s = ease_pop((t - 1.2) / 0.35)
    wrap_c(d, 1620, "Bilim insanları ŞOKTA", 80, (235, 40, 40), scale=s)
    text_c(d, 1850, "Uyuyun.", 70, "white", stroke=8, scale=ease_pop((t - 1.9) / 0.3))

SCENES = [scene_title, scene_2300, scene_0300, scene_0700, scene_cereal]

def render():
    n = int(SCENE * FPS); idx = 0
    for si, fn in enumerate(SCENES):
        for i in range(n):
            t = i / FPS
            img = Image.new("RGB", (W, H)); d = ImageDraw.Draw(img)
            fn(d, t)
            # "kare" sayacı (5 kare serisi)
            d.rounded_rectangle((40, 40, 250, 130), 30, fill=INK)
            d.text((80, 52), f"{si + 1}/5", font=font(60), fill="white")
            # flash geçiş
            if i < 3:
                img = Image.blend(img, Image.new("RGB", (W, H), "white"), 0.7 - i * 0.22)
            img.save(os.path.join(FRAMES, f"f{idx:05d}.png"), compress_level=1); idx += 1
    return idx

def audio(total_s):
    sr = 44100; a = np.zeros(int(total_s * sr) + sr)
    def add(start, sig):
        s = int(start * sr); a[s:s + len(sig)] += sig[:len(a) - s]
    def tone(f, dur, vol=0.3, kind="sine"):
        tt = np.arange(int(dur * sr)) / sr
        w = np.sin(2 * np.pi * f * tt) if kind == "sine" else np.sign(np.sin(2 * np.pi * f * tt))
        return vol * w * np.exp(-tt * 6)
    def sweep(f0, f1, dur, vol=0.3):
        tt = np.arange(int(dur * sr)) / sr; f = np.linspace(f0, f1, len(tt))
        return vol * np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-tt * 4)
    for k in range(5):  # sahne geçiş "whoosh"
        add(k * SCENE, sweep(300, 1400, 0.25, 0.25))
    add(0.0, tone(520, 0.3)); add(0.25, tone(660, 0.3)); add(1.1, sweep(200, 900, 0.5, 0.45))
    for k in range(int(SCENE * 2)):  # tik-tak
        add(SCENE + k * 0.5, tone(1800 if k % 2 else 1400, 0.05, 0.25))
        add(2 * SCENE + k * 0.25, tone(1800 if k % 2 else 1400, 0.05, 0.3))
    for k in range(int(SCENE * 8)):  # alarm
        if k % 2 == 0: add(3 * SCENE + k / 8, 0.18 * np.sign(np.sin(2 * np.pi * 1000 * np.arange(int(sr / 9)) / sr)))
    add(4 * SCENE + 0.6, sweep(900, 120, 0.4, 0.5))  # düşüş
    add(4 * SCENE + 0.65, 0.35 * np.random.randn(int(0.15 * sr)) * np.exp(-np.arange(int(0.15 * sr)) / sr * 25))  # şlap
    for k in range(3):  # horlama
        tt = np.arange(int(0.6 * sr)) / sr
        sn = 0.2 * np.sin(2 * np.pi * 90 * tt) * (0.5 + 0.5 * np.random.rand(len(tt))) * np.sin(np.pi * tt / 0.6)
        add(4 * SCENE + 1.0 + k * 0.6, sn)
    add(4 * SCENE + 1.2, tone(392, 0.4)); add(4 * SCENE + 1.35, tone(330, 0.5))  # "wah wah"
    a = np.clip(a, -1, 1); pcm = (a * 32767).astype(np.int16)
    p = os.path.join(OUT, "audio.wav")
    with wave.open(p, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(pcm.tobytes())
    return p

if __name__ == "__main__":
    n = render(); wav = audio(n / FPS)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", os.path.join(FRAMES, "f%05d.png"),
                    "-i", wav, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-c:a", "aac", "-b:a", "160k",
                    "-shortest", "-movflags", "+faststart", os.path.join(OUT, "uyumazsan_reel.mp4")], check=True)
    print("ok", n, "frames")
