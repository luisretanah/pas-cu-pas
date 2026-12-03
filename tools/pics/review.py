import json, os, sys
from PIL import Image, ImageDraw, ImageFont
L = json.load(open('lead.json')); keys = list(L.keys())
words = sys.argv[2].split(',')
font = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf', 16)
C = 170; cols = 5; rows = (len(words) + cols - 1) // cols
sheet = Image.new('RGB', (cols * C * 2, rows * (C + 22)), (11, 13, 17)); d = ImageDraw.Draw(sheet)
for i, w in enumerate(words):
    n = next(k for k, e in enumerate(keys) if L[e]['w'] == w)
    x, y = (i % cols) * C * 2, (i // cols) * (C + 22)
    for j, p in enumerate([f'raw/{n:03}_0.jpg', f'cut/{n:03}_0.png']):
        if not os.path.exists(p): continue
        try: im = Image.open(p).convert('RGBA')
        except Exception: continue
        im.thumbnail((C - 8, C - 8)); sheet.paste(im, (x + j * C + 4, y + 4), im)
    d.text((x + 4, y + C), f'{n} {w}', fill=(245, 197, 66), font=font)
sheet.save(sys.argv[1])
