"""Mağaza görsellerine yazı ekler (Pillow).
blender/renders/store/{icon_raw,thumb_raw}.png -> icon_512.png, thumbnail_1920x1080.png
Font: Inter ExtraBold (yoksa DejaVu Sans Bold)."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

D = Path(__file__).resolve().parents[1] / "blender" / "renders" / "store"
FONTS = ["/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf",
         "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]


def font(size):
    for f in FONTS:
        if Path(f).exists():
            return ImageFont.truetype(f, size)
    return ImageFont.load_default()


def outlined(draw, xy, text, size, fill, stroke=10, anchor="la"):
    draw.text(xy, text, font=font(size), fill=fill, stroke_width=stroke, stroke_fill="#120C33", anchor=anchor)


# ikon: Roblox 512x512 ister; yazısız, sade
Image.open(D / "icon_raw.png").convert("RGB").resize((512, 512), Image.LANCZOS).save(D / "icon_512.png")

# küçük resim: solda başlık
im = Image.open(D / "thumb_raw.png").convert("RGB")
d = ImageDraw.Draw(im)
outlined(d, (90, 250), "HEDİYEYİ", 150, "#FFFFFF", 14)
outlined(d, (90, 420), "UZAYA", 190, "#FFD166", 16)
outlined(d, (90, 630), "FIRLAT!", 190, "#FF5C70", 16)
outlined(d, (95, 880), "12 BÖLGE  •  SONSUZ YÜKSELİŞ", 58, "#9FD3FF", 8)
im.save(D / "thumbnail_1920x1080.png")
print("ok")
