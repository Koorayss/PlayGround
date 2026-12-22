import sys, glob
from PIL import Image
fs = sys.argv[2:]; cols = 5
ims = [Image.open(f).resize((270, 480)) for f in fs]
rows = (len(ims) + cols - 1) // cols
s = Image.new('RGB', (270 * cols, 480 * rows))
for i, im in enumerate(ims): s.paste(im, ((i % cols) * 270, (i // cols) * 480))
s.save(sys.argv[1])
