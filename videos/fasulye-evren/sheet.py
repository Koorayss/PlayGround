import sys, glob
from PIL import Image
fs = sys.argv[2:]; cols = 5
ims = [Image.open(f).resize((216, 384)) for f in fs]
rows = (len(ims) + cols - 1) // cols
s = Image.new('RGB', (216 * cols, 384 * rows))
for i, im in enumerate(ims): s.paste(im, ((i % cols) * 216, (i // cols) * 384))
s.save(sys.argv[1])
