"""blender/renders/*.png -> blender/renders/_contact_sheet.png (needs Pillow)."""
from pathlib import Path
from PIL import Image, ImageDraw
d = Path(__file__).resolve().parents[1] / "blender" / "renders"
ims = [p for p in sorted(d.glob("*.png")) if not p.name.startswith("_")]
t, cols = 360, 3
rows = (len(ims) + cols - 1) // cols
sheet = Image.new("RGB", (cols * t, rows * (t + 28)), "white")
dr = ImageDraw.Draw(sheet)
for i, p in enumerate(ims):
    x, y = (i % cols) * t, (i // cols) * (t + 28)
    sheet.paste(Image.open(p).convert("RGB").resize((t, t)), (x, y))
    dr.text((x + 8, y + t + 6), p.stem, fill="black")
sheet.save(d / "_contact_sheet.png")
print(d / "_contact_sheet.png")
