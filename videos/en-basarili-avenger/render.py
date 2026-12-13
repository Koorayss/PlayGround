"""'En Başarılı Avenger Kim? (MCU)' dikey video render'ı (1080x1920, 30fps).
Ses: audio/sXX.wav (Chatterbox Multilingual). Görseller tamamen kodla çizilir (resmi Marvel görseli yok).
Kullanım: python render.py [--preview SANIYE]
"""
import json, math, pathlib, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = pathlib.Path(__file__).parent
W, H, FPS = 1080, 1920, 30
GAP = 0.30  # segmentler arası sessizlik (sn)
FONT_BLACK = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"
FONT_BOLD = "/usr/share/fonts/opentype/inter/Inter-Bold.otf"
_fc = {}
def font(size, path=FONT_BLACK):
    k = (size, path)
    if k not in _fc:
        _fc[k] = ImageFont.truetype(path, size)
    return _fc[k]

WHITE = (255, 255, 255); YELLOW = (255, 214, 10); RED = (230, 45, 45); GREEN = (40, 210, 110)
GREY = (150, 150, 165)
ACCENT = {"thor": (90, 170, 255), "ironman": (235, 60, 50), "cap": (60, 110, 230),
          "hawkeye": (150, 80, 255), "neutral": (255, 190, 40)}

# ---------------------------------------------------------------- data
SCRIPT = json.loads((HERE / "script.json").read_text())
SEGS = SCRIPT["segments"]

HEROES = {
    "thor": dict(name="THOR", icon="hammer", items=[
        ("New York", 1, None), ("Hela'ya karşı", 0, "Hela"), ("Asgard", 0, "Asgard"),
        ("Thanos'un gemisi", 0, "Wakanda"), ("Wakanda", 0, "kafaya"), ("Endgame", 1, "yarısı")]),
    "ironman": dict(name="IRON MAN", icon="reactor", items=[
        ("New York", 1, None), ("Ultron (kendi yarattı)", 0, "Ultron"), ("Siberya", 0, "Siberya"),
        ("Titan", 0, "Titan"), ("Endgame", 1, "kaybetti.")]),
    "cap": dict(name="CAPTAIN AMERICA", icon="shield", items=[
        ("New York", 1, None), ("Sokovia", 1, None), ("Havalimanı", 0, "Havalimanı"),
        ("Wakanda", 0, "Wakanda'yı"), ("Thanos düellosu", 0, "kalkanı"), ("Endgame", 1, "parçalandı.")]),
    "hawkeye": dict(name="HAWKEYE", icon="bow", items=[
        ("New York", 1, "New"), ("Sokovia", 1, "Sokovia:"), ("Havalimanı*", 1, "Havalimanı?"),
        ("Infinity War", 2, "Infinity"), ("Tokyo", 1, "Tokyo,"), ("Vormir", 1, "Vormir,"),
        ("Endgame", 1, "Endgame:"), ("Noel (dizi)", 1, "Dizisinde")]),
}
def winrate(key):
    it = [w for _, w, _ in HEROES[key]["items"] if w != 2]
    return round(100 * sum(it) / len(it))

# ---------------------------------------------------------------- timeline
def wav_len(p):
    with wave.open(str(p)) as w:
        return w.getnframes() / w.getframerate()

def build_timeline():
    t = 0.6  # kısa açılış
    tl = []
    for s in SEGS:
        p = HERE / "audio" / f"{s['id']}.wav"
        d = wav_len(p) if p.exists() else len(s["caption"]) / 15
        tl.append(dict(seg=s, start=t, dur=d))
        t += d + GAP
    return tl, t + 1.2

def word_times(seg, start, dur):
    """Kelime başına zaman (karakter uzunluğuna orantılı)."""
    words = seg["caption"].split()
    weights = [len(w) + 2.5 + (4 if w[-1] in ".?!:;" else 1.5 if w[-1] == "," else 0) for w in words]
    tot = sum(weights); acc = 0; res = []
    for w, wt in zip(words, weights):
        res.append((w, start + dur * 0.03 + dur * 0.94 * acc / tot)); acc += wt
    return res

def keyword_time(seg, start, dur, kw, idx, n):
    if kw:
        for w, t in word_times(seg, start, dur):
            if w.startswith(kw):
                return t
    return start + dur * (0.08 + 0.7 * idx / max(1, n))

# ---------------------------------------------------------------- helpers
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def ease_out(x): x = clamp(x); return 1 - (1 - x) ** 3
def ease_back(x):
    x = clamp(x); c1 = 1.70158; c3 = c1 + 1
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2
def tru(x): return x.replace("i", "İ").replace("ı", "I").upper()
def lerp(a, b, t): return a + (b - a) * t
def mix(c1, c2, t): return tuple(int(lerp(a, b, t)) for a, b in zip(c1, c2))

def text_c(d, xy, txt, size, fill=WHITE, path=FONT_BLACK, stroke=0, sfill=(0, 0, 0), anchor="mm"):
    if size < 6: return
    d.text(xy, txt, font=font(size, path), fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=sfill)

def fit_size(txt, maxw, size, path=FONT_BLACK):
    while size > 20 and font(size, path).getlength(txt) > maxw:
        size -= 4
    return size

rng = np.random.default_rng(3)
STARS = rng.random((140, 3))
_yy, _xx = np.mgrid[0:H, 0:W].astype(np.float32)
_rad = np.sqrt(((_xx - W / 2) / W) ** 2 + ((_yy - H * 0.42) / H) ** 2)

def background(t, accent):
    g = np.clip(1.0 - _rad * 1.6, 0, 1)[..., None]
    base = np.array([10, 10, 20], np.float32)
    acc = np.array(accent, np.float32) * 0.35
    img = base + g ** 2 * acc
    im = Image.fromarray(img.astype(np.uint8))
    d = ImageDraw.Draw(im)
    for i, (x, y, s) in enumerate(STARS):
        yy = (y * H - t * (20 + 60 * s)) % H
        r = 1 + 2.5 * s
        a = int(80 + 120 * s * (0.6 + 0.4 * math.sin(t * 2 + i)))
        d.ellipse([x * W - r, yy - r, x * W + r, yy + r], fill=(a, a, min(255, a + 30)))
    return im

def check(d, cx, cy, s, col=GREEN):
    d.line([(cx - s * .5, cy), (cx - s * .15, cy + s * .38), (cx + s * .55, cy - s * .42)], fill=col, width=int(s * .2), joint="curve")
def cross(d, cx, cy, s, col=RED):
    w = int(s * .2)
    d.line([(cx - s * .42, cy - s * .42), (cx + s * .42, cy + s * .42)], fill=col, width=w)
    d.line([(cx + s * .42, cy - s * .42), (cx - s * .42, cy + s * .42)], fill=col, width=w)
def dash(d, cx, cy, s, col=GREY):
    d.line([(cx - s * .4, cy), (cx + s * .4, cy)], fill=col, width=int(s * .2))

def draw_icon(im, kind, cx, cy, s, t, accent):
    """Basit, jenerik semboller (resmi logo değil)."""
    if s < 4: return
    glow = Image.new("RGBA", im.size, (0, 0, 0, 0)); g = ImageDraw.Draw(glow)
    g.ellipse([cx - s, cy - s, cx + s, cy + s], fill=accent + (90,))
    glow = glow.filter(ImageFilter.GaussianBlur(s * 0.35))
    im.paste(glow, (0, 0), glow)
    d = ImageDraw.Draw(im)
    if kind == "hammer":
        ang = math.sin(t * 3) * 0.12
        def rot(x, y):
            return (cx + x * math.cos(ang) - y * math.sin(ang), cy + x * math.sin(ang) + y * math.cos(ang))
        d.polygon([rot(-s * .1, -s * .2), rot(s * .1, -s * .2), rot(s * .1, s * .85), rot(-s * .1, s * .85)], fill=(120, 80, 50))
        d.polygon([rot(-s * .6, -s * .7), rot(s * .6, -s * .7), rot(s * .6, -s * .15), rot(-s * .6, -s * .15)], fill=(185, 190, 200), outline=(90, 95, 110))
        for k in range(3):  # şimşek
            if (int(t * 8) + k) % 3 == 0:
                x0 = cx + (k - 1) * s * .7
                d.line([(x0, cy - s * 1.1), (x0 + s * .15, cy - s * .8), (x0 - s * .05, cy - s * .7), (x0 + s * .1, cy - s * .45)], fill=(200, 230, 255), width=6)
    elif kind == "reactor":
        p = 0.85 + 0.15 * math.sin(t * 6)
        for r, c in [(.75, (60, 60, 70)), (.6, (150, 220, 255)), (.45, (40, 60, 80)), (.32 * p, (220, 245, 255))]:
            d.ellipse([cx - s * r, cy - s * r, cx + s * r, cy + s * r], fill=c)
        for k in range(10):
            a = k * math.pi / 5 + t * .5
            d.line([(cx + math.cos(a) * s * .48, cy + math.sin(a) * s * .48), (cx + math.cos(a) * s * .6, cy + math.sin(a) * s * .6)], fill=(90, 160, 200), width=8)
    elif kind == "shield":
        for r, c in [(.8, (200, 30, 40)), (.64, (235, 235, 240)), (.48, (200, 30, 40)), (.32, (40, 70, 170))]:
            d.ellipse([cx - s * r, cy - s * r, cx + s * r, cy + s * r], fill=c)
        sh = cx + math.cos(t * 2) * s * .3
        d.ellipse([sh - s * .12, cy - s * .55, sh + s * .02, cy - s * .4], fill=(255, 255, 255))
    elif kind == "bow":
        box = [cx - s * .9, cy - s, cx + s * .5, cy + s]
        d.arc(box, -70, 70, fill=(170, 110, 255), width=int(s * .12))
        top = (cx - s * .2 + s * .7 * math.cos(math.radians(-70)), cy + s * math.sin(math.radians(-70)))
        bot = (top[0], cy - (top[1] - cy))
        pull = s * .25 * (0.5 + 0.5 * math.sin(t * 2))
        d.line([top, (cx - s * .35 - pull, cy), bot], fill=(230, 230, 240), width=4)
        d.line([(cx - s * .35 - pull, cy), (cx + s * .9, cy)], fill=(230, 230, 240), width=8)
        d.polygon([(cx + s * .9, cy - s * .12), (cx + s * 1.15, cy), (cx + s * .9, cy + s * .12)], fill=(170, 110, 255))
    elif kind == "q":
        text_c(d, (cx, cy), "?", int(s * 1.6), fill=accent, stroke=6)

def rrect(d, box, r, **kw): d.rounded_rectangle(box, r, **kw)

def bar(d, x, y, w, h, frac, col, label=None):
    rrect(d, [x, y, x + w, y + h], h // 2, fill=(40, 40, 55))
    if frac > 0.01:
        rrect(d, [x, y, x + max(h, w * frac), y + h], h // 2, fill=col)
    if label:
        text_c(d, (x + w / 2, y + h / 2), label, int(h * .62), stroke=4)

# ---------------------------------------------------------------- captions
def draw_caption(d, t, seg, start, dur):
    wt = word_times(seg, start, dur)
    if t < start or t > start + dur + GAP:
        return
    # 3-4 kelimelik gruplar
    groups, cur = [], []
    for i, (w, ts) in enumerate(wt):
        cur.append(i)
        clen = sum(len(wt[j][0]) + 1 for j in cur)
        nxt = len(wt[i + 1][0]) if i + 1 < len(wt) else 0
        if len(cur) >= 4 or w[-1] in ".?!:" or (len(cur) >= 3 and w[-1] == ",") or clen + nxt > 22:
            groups.append(cur); cur = []
    if cur: groups.append(cur)
    gi = 0
    for k, g in enumerate(groups):
        if wt[g[0]][1] <= t: gi = k
    g = groups[gi]
    words = [wt[i][0] for i in g]
    size = 78
    line = tru(" ".join(words))
    size = fit_size(line, W - 120, size)
    f = font(size)
    total = f.getlength(line)
    x = (W - total) / 2; y = int(H * 0.79)
    pop = ease_back((t - wt[g[0]][1]) / 0.18)
    for i, w in zip(g, words):
        active = wt[i][1] <= t and (i + 1 >= len(wt) or wt[i + 1][1] > t)
        col = YELLOW if active else WHITE
        d.text((x, y), tru(w), font=font(int(size * (0.9 + 0.1 * pop))), fill=col, anchor="lm", stroke_width=8, stroke_fill=(0, 0, 0))
        x += f.getlength(tru(w) + " ")

# ---------------------------------------------------------------- scenes
def scene_hook(im, d, t, lt, dur):
    p = ease_back(lt / 0.5)
    text_c(d, (W / 2, 520), "MCU'NUN", int(90 * p), fill=WHITE, stroke=6)
    text_c(d, (W / 2, 660), "EN BAŞARILI", int(130 * p), fill=YELLOW, stroke=8)
    text_c(d, (W / 2, 800), "AVENGER'I", int(130 * p), fill=WHITE, stroke=8)
    pulse = 1 + 0.08 * math.sin(lt * 8)
    text_c(d, (W / 2, 950), "KİM?", int(150 * p * pulse), fill=RED, stroke=8)
    keys = ["thor", "ironman", "cap", "hawkeye"]
    for i, k in enumerate(keys):
        a = ease_out((lt - 0.6 - i * 0.25) / 0.4)
        if a <= 0: continue
        cx = 165 + i * 250; cy = 1230 + (1 - a) * 200
        rrect(d, [cx - 105, cy - 130, cx + 105, cy + 130], 26, fill=(25, 25, 40), outline=ACCENT[k], width=6)
        draw_icon(im, "q", cx, cy, 80, t, ACCENT[k]); d = ImageDraw.Draw(im)
    return d

def scene_hero(key):
    hero = HEROES[key]
    def fn(im, d, t, lt, dur, seg=None, start=0):
        acc = ACCENT[key]
        a = ease_back(lt / 0.45)
        draw_icon(im, hero["icon"], W / 2, 420, int(150 * a), t, acc); d = ImageDraw.Draw(im)
        sz = fit_size(hero["name"], W - 100, 110)
        text_c(d, (W / 2, 640), hero["name"], int(sz * a), fill=WHITE, stroke=8, sfill=mix(acc, (0, 0, 0), .5))
        items = hero["items"]; n = len(items)
        y0 = 760; lh = min(80, 540 // n)
        last_t = 0
        shown = 0
        for i, (label, win, kw) in enumerate(items):
            ti = keyword_time(seg, start, dur, kw, i, n) if kw else start + 0.25 + i * 0.25
            last_t = max(last_t, ti)
            e = ease_out((t - ti) / 0.3)
            if e <= 0: continue
            shown += 1
            y = y0 + i * lh; x = 200 + (1 - e) * 300
            rrect(d, [x - 40, y - 34, x + 680, y + 34], 18, fill=(20, 20, 32))
            (check if win == 1 else cross if win == 0 else dash)(d, x + 5, y, 44)
            if win == 2:
                d.text((x + 660, y), "kaybetmedi", font=font(34, FONT_BOLD), fill=GREY, anchor="rm")
            d.text((x + 60, y), label, font=font(48, FONT_BOLD), fill=WHITE, anchor="lm")
        # kazanma oranı
        if shown < n:
            return d
        fr = winrate(key) / 100 * ease_out((t - last_t - 0.4) / 0.8)
        by = y0 + n * lh + 30
        d.text((160, by), "KAZANMA ORANI", font=font(44), fill=GREY, anchor="lm")
        bar(d, 160, by + 40, 760, 70, fr, RED if fr < .6 else GREEN, f"%{round(fr * 100)}")
        return d
    return fn

def scene_tease(im, d, t, lt, dur):
    text_c(d, (W / 2, 380), "SAVAŞ KAZANMA ORANI", 76, fill=YELLOW, stroke=6)
    rows = [("THOR", winrate("thor"), ACCENT["thor"]), ("IRON MAN", winrate("ironman"), ACCENT["ironman"]),
            ("CAPTAIN AMERICA", winrate("cap"), ACCENT["cap"]), ("???", 100, ACCENT["hawkeye"])]
    for i, (nm, v, c) in enumerate(rows):
        e = ease_out((lt - i * 0.35) / 0.6)
        y = 560 + i * 200
        d.text((140, y), nm, font=font(52), fill=WHITE, anchor="lm", stroke_width=4, stroke_fill=(0, 0, 0))
        if nm == "???":
            shake = math.sin(lt * 40) * 6 * clamp(lt / dur)
            bar(d, 140 + shake, y + 40, 800, 80, e * v / 100, c, "%" + str(int(e * v)))
        else:
            bar(d, 140, y + 40, 800, 80, e * v / 100, c, f"%{int(e * v)}")
    return d

def draw_thumb(d, cx, cy, s, col):
    rrect(d, [cx - s * .55, cy - s * .05, cx - s * .25, cy + s * .6], 8, fill=col)
    rrect(d, [cx - s * .2, cy - s * .1, cx + s * .55, cy + s * .6], 18, fill=col)
    d.polygon([(cx - s * .2, cy), (cx + s * .05, cy - s * .65), (cx + s * .25, cy - s * .55), (cx + s * .15, cy - s * .05)], fill=col)

def scene_cta(im, d, t, lt, dur, final=False):
    # abone ol butonu: önce kırmızı, tıklanınca gri
    click = dur * (0.25 if not final else 0.55)
    pressed = lt > click
    sc = 1 - 0.08 * math.exp(-((lt - click) * 12) ** 2)
    bw, bh = 640 * sc, 150 * sc; cx, cy = W / 2, 700 if not final else 1080
    e = ease_back(lt / 0.4)
    if e > 0:
        col = (90, 90, 100) if pressed else (220, 20, 30)
        rrect(d, [cx - bw / 2 * e, cy - bh / 2 * e, cx + bw / 2 * e, cy + bh / 2 * e], int(30 * e), fill=col)
        text_c(d, (cx, cy), "ABONE OLUNDU ✓" if pressed else "ABONE OL", int(68 * e), path=FONT_BLACK)
    if not final:
        like_t = dur * 0.45; share_t = dur * 0.62
        le = ease_back((lt - like_t) / 0.35)
        if le > 0:
            lx, ly = W / 2 - 200, 1000
            rrect(d, [lx - 140, ly - 120, lx + 140, ly + 120], 40, fill=(30, 30, 45))
            draw_thumb(d, lx, ly - 10, 140 * le, (60, 140, 255))
            text_c(d, (lx, ly + 95), "LIKE", 40)
        se = ease_back((lt - share_t) / 0.35)
        if se > 0:
            sx, sy = W / 2 + 200, 1000
            rrect(d, [sx - 140, sy - 120, sx + 140, sy + 120], 40, fill=(30, 30, 45))
            s = 90 * se
            d.polygon([(sx + s * .9, sy - 10), (sx + s * .1, sy - s * .7), (sx + s * .1, sy - s * .3),
                       (sx - s * .8, sy - s * .2), (sx - s * .9, sy + s * .5), (sx + s * .1, sy + s * .1),
                       (sx + s * .1, sy + s * .5)], fill=GREEN)
            text_c(d, (sx, sy + 95), "PAYLAŞ", 40)
        # imleç
        cur_x = lerp(W / 2 + 300, W / 2, ease_out(lt / click))
        cur_y = lerp(1100, cy + 20, ease_out(lt / click))
        if lt > like_t: cur_x, cur_y = lerp(cur_x, W / 2 - 180, ease_out((lt - like_t + 0.3) / 0.3)), lerp(cur_y, 1000, ease_out((lt - like_t + 0.3) / 0.3))
        if lt > share_t: cur_x, cur_y = lerp(cur_x, W / 2 + 220, ease_out((lt - share_t + 0.3) / 0.3)), lerp(cur_y, 1010, ease_out((lt - share_t + 0.3) / 0.3))
        d.polygon([(cur_x, cur_y), (cur_x, cur_y + 70), (cur_x + 18, cur_y + 52), (cur_x + 34, cur_y + 85),
                   (cur_x + 46, cur_y + 79), (cur_x + 31, cur_y + 47), (cur_x + 55, cur_y + 47)], fill=WHITE, outline=(0, 0, 0))
        text_c(d, (W / 2, 420), "AMA ÖNCE...", 100, fill=YELLOW, stroke=8)
    return d

def scene_reveal(im, d, t, lt, dur):
    flash = clamp(1 - lt / 0.35)
    if flash > 0:
        im.paste(Image.new("RGB", im.size, mix((0, 0, 0), (255, 255, 255), flash)), (0, 0),
                 Image.new("L", im.size, int(255 * flash * 0.9)))
        d = ImageDraw.Draw(im)
    e = ease_back(lt / 0.5)
    draw_icon(im, "bow", W / 2, 640, int(230 * e), t, ACCENT["hawkeye"]); d = ImageDraw.Draw(im)
    text_c(d, (W / 2, 990), "HAWKEYE", int(170 * e), fill=WHITE, stroke=10, sfill=(60, 20, 120))
    text_c(d, (W / 2, 1180), "%100", int(190 * ease_back((lt - 0.35) / 0.4)), fill=GREEN, stroke=10)
    return d

def scene_punch(im, d, t, lt, dur, seg=None, start=0):
    items = [("TANRI", "Tanrı"), ("ZIRH", "zırh"), ("SÜPER SERUM", "süper")]
    for i, (lbl, kw) in enumerate(items):
        ti = keyword_time(seg, start, dur, kw, i, 3)
        e = ease_back((t - ti) / 0.3)
        if e <= 0: continue
        y = 460 + i * 170
        text_c(d, (W / 2, y), lbl, int(110 * e), fill=GREY, stroke=6)
        ce = ease_out((t - ti - 0.35) / 0.2)
        if ce > 0:
            w = font(110).getlength(lbl) / 2 + 30
            d.line([(W / 2 - w, y), (W / 2 - w + 2 * w * ce, y)], fill=RED, width=16)
    ti = keyword_time(seg, start, dur, "Sadece", 3, 3)
    e = ease_back((t - ti) / 0.4)
    if e > 0:
        draw_icon(im, "bow", W / 2 - 230, 1110, int(110 * e), t, ACCENT["hawkeye"]); d = ImageDraw.Draw(im)
        text_c(d, (W / 2 + 120, 1110), "= %100", int(140 * e), fill=GREEN, stroke=8)
    return d

def scene_outro(im, d, t, lt, dur):
    e = ease_back(lt / 0.4)
    text_c(d, (W / 2, 330), "SENCE EN BAŞARILI", int(80 * e), fill=WHITE, stroke=6)
    text_c(d, (W / 2, 430), "AVENGER KİM?", int(100 * e), fill=YELLOW, stroke=8)
    # yorum kutusu
    ce = ease_out((lt - 0.8) / 0.5)
    if ce > 0:
        y = 560 + (1 - ce) * 80
        rrect(d, [90, y, W - 90, y + 300], 30, fill=(28, 28, 42), outline=(80, 80, 110), width=3)
        d.ellipse([130, y + 40, 210, y + 120], fill=ACCENT["hawkeye"])
        d.text((240, y + 60), "@sen", font=font(40, FONT_BOLD), fill=GREY, anchor="lm")
        typed = "Tabii ki Hawkeye 🏹"[:int(clamp((lt - 1.2) / 1.5) * 18)]
        d.text((240, y + 130), typed.replace("🏹", ""), font=font(52, FONT_BOLD), fill=WHITE, anchor="lm")
        draw_thumb(d, 260, y + 230, 50, (60, 140, 255))
        likes = int(clamp((lt - 2.5) / (dur * .6)) * 12400)
        d.text((310, y + 235), f"{likes:,}".replace(",", "."), font=font(40, FONT_BOLD), fill=WHITE, anchor="lm")
        if lt > dur * 0.55:
            be = ease_back((lt - dur * 0.55) / 0.35)
            rrect(d, [W - 420, y + 200, W - 120, y + 270], 35, fill=YELLOW)
            text_c(d, (W - 270, y + 235), "VİDEO OLUYOR!", int(34 * be), fill=(0, 0, 0))
    return scene_cta(im, d, t, lt, dur, final=True)

SCENES = {"hook": scene_hook, "tease": scene_tease, "cta_mid": scene_cta, "reveal": scene_reveal,
          "outro": scene_outro}
SEG_AWARE = {"thor": scene_hero("thor"), "ironman": scene_hero("ironman"), "cap": scene_hero("cap"),
             "hawkeye_list": scene_hero("hawkeye"), "punch": scene_punch}
SCENE_ACCENT = {"thor": "thor", "ironman": "ironman", "cap": "cap", "reveal": "hawkeye",
                "hawkeye_list": "hawkeye", "punch": "hawkeye", "outro": "hawkeye"}

# ---------------------------------------------------------------- frame
def frame(t, tl, total):
    cur = tl[0]
    for e in tl:
        if t >= e["start"] - 0.15: cur = e
    sc = cur["seg"]["scene"]
    acc = ACCENT[SCENE_ACCENT.get(sc, "neutral")]
    im = background(t, acc)
    d = ImageDraw.Draw(im)
    lt = t - cur["start"] + 0.15
    if sc in SEG_AWARE:
        d = SEG_AWARE[sc](im, d, t, lt, cur["dur"], seg=cur["seg"], start=cur["start"])
    else:
        d = SCENES[sc](im, d, t, lt, cur["dur"])
    # üst başlık şeridi
    rrect(d, [60, 90, W - 60, 190], 50, fill=(0, 0, 0))
    text_c(d, (W / 2, 140), "EN BAŞARILI AVENGER KİM? (MCU)", 46, fill=YELLOW)
    # ilerleme çubuğu
    d.rectangle([0, H - 14, W * t / total, H], fill=YELLOW)
    draw_caption(d, t, cur["seg"], cur["start"], cur["dur"])
    return im

# ---------------------------------------------------------------- audio mix
def build_audio(tl, total):
    sr = 44100
    out = np.zeros(int(total * sr) + sr, np.float32)
    import torchaudio  # noqa (venv'de var); yoksa scipy
    for e in tl:
        wav, s = torchaudio.load(str(HERE / "audio" / f"{e['seg']['id']}.wav"))
        if s != sr: wav = torchaudio.functional.resample(wav, s, sr)
        v = wav.mean(0).numpy(); v = v / (np.abs(v).max() + 1e-6) * 0.9
        i = int(e["start"] * sr); out[i:i + len(v)] += v
    # basit epik müzik yatağı: düşük drone + vuruş
    n = len(out); tt = np.arange(n) / sr
    drone = 0.05 * (np.sin(2 * np.pi * 55 * tt) + 0.5 * np.sin(2 * np.pi * 82.4 * tt) + 0.3 * np.sin(2 * np.pi * 110 * tt + np.sin(tt * .5)))
    beat = np.zeros(n, np.float32)
    bpm = 100; step = int(sr * 60 / bpm)
    k = np.exp(-np.arange(int(sr * .25)) / (sr * .05)) * np.sin(2 * np.pi * 60 * np.arange(int(sr * .25)) / sr * (1 + np.exp(-np.arange(int(sr * .25)) / (sr * .02))))
    for i in range(0, n - len(k), step): beat[i:i + len(k)] += 0.12 * k
    music = (drone + beat).astype(np.float32)
    # reveal: sessizlik + boom
    rv = next(e for e in tl if e["seg"]["scene"] == "reveal")
    r0 = int((rv["start"] - 0.5) * sr)
    music[r0:r0 + int(sr * .6)] *= np.linspace(1, 0, int(sr * .6))
    boomlen = int(sr * 1.5); bt = np.arange(boomlen) / sr
    boom = 0.6 * np.exp(-bt * 3) * np.sin(2 * np.pi * (40 + 60 * np.exp(-bt * 8)) * bt) + 0.15 * np.exp(-bt * 10) * rng.standard_normal(boomlen)
    out[r0 + int(sr * .5): r0 + int(sr * .5) + boomlen] += boom.astype(np.float32)
    # whoosh'lar sahne geçişlerinde
    for e in tl[1:]:
        i = int((e["start"] - 0.25) * sr); L = int(sr * .35)
        wh = rng.standard_normal(L).astype(np.float32) * np.hanning(L).astype(np.float32) * 0.06
        out[i:i + L] += wh
    # konuşma altında müziği kıs (ducking)
    env = np.abs(out); win = int(sr * .2)
    env = np.convolve(env, np.ones(win) / win, mode="same")
    duck = 1 - 0.55 * np.clip(env / 0.05, 0, 1)
    out = out + music * duck
    out = np.clip(out / max(1.0, np.abs(out).max() / 0.95), -1, 1)
    p = HERE / "build" / "mix.wav"; p.parent.mkdir(exist_ok=True)
    with wave.open(str(p), "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes((out * 32767).astype(np.int16).tobytes())
    return p

def main():
    tl, total = build_timeline()
    preview = None
    if "--preview" in sys.argv:
        preview = [float(x) for x in sys.argv[sys.argv.index("--preview") + 1].split(",")]
        (HERE / "build").mkdir(exist_ok=True)
        for s in preview:
            frame(s, tl, total).save(HERE / "build" / f"preview_{s:05.1f}.png")
        print("total", total); return
    audio = build_audio(tl, total)
    outp = HERE / "En_Basarili_Avenger_Kim.mp4"
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
           "-i", str(audio), "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
           "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", str(outp)]
    pr = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    nf = int(total * FPS)
    for i in range(nf):
        pr.stdin.write(frame(i / FPS, tl, total).tobytes())
        if i % 150 == 0: print(f"{i}/{nf}", flush=True)
    pr.stdin.close(); pr.wait()
    print("done", outp, total)

if __name__ == "__main__":
    main()
