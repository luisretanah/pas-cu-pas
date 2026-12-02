# App icon: warm orange tile with three white steps rising left to right and a small yellow star.
from PIL import Image, ImageDraw
def icon(size, out, pad=0.0):
    S = 1024
    top, bot = (0xF2, 0x8A, 0x4B), (0xD2, 0x5A, 0x22)
    im = Image.new('RGB', (S, S))
    px = im.load()
    for y in range(S):
        for x in range(S):
            t = min(1, max(0, (x * 0.35 + y * 0.65) / S))
            px[x, y] = tuple(int(top[i] + (bot[i] - top[i]) * t) for i in range(3))
    d = ImageDraw.Draw(im)
    base, w, gap = 770, 170, 26
    for k in range(3):
        x0 = 196 + k * (w + gap); h = 150 + k * 150
        d.rounded_rectangle([x0, base - h, x0 + w, base], radius=34, fill='#FFFFFF')
    cx, cy, r = 742, 250, 78
    d.polygon([(cx, cy - r), (cx + r * .3, cy - r * .3), (cx + r, cy), (cx + r * .3, cy + r * .3), (cx, cy + r), (cx - r * .3, cy + r * .3), (cx - r, cy), (cx - r * .3, cy - r * .3)], fill='#FFD15C')
    if pad:
        bg = Image.new('RGB', (S, S), bot); sm = im.resize((int(S * (1 - pad)),) * 2, Image.LANCZOS)
        bg.paste(sm, ((S - sm.width) // 2,) * 2); im = bg
    im.resize((size, size), Image.LANCZOS).save(out)
icon(180, 'icons/apple-touch-icon.png'); icon(192, 'icons/icon-192.png'); icon(512, 'icons/icon-512.png'); icon(512, 'icons/icon-maskable-512.png', pad=0.18)
print('ok')
