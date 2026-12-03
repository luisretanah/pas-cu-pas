# The light shelf pictures: pics/cars/s/<id>.webp (360 px wide) for every pics/cars/<id>.webp. Run after extra.py.
# usage: python3 tools/pics/thumbs.py
import os, site; site.addsitedir(site.getusersitepackages())
from PIL import Image
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); D = REPO + '/pics/cars'
os.makedirs(D + '/s', exist_ok=True); n = 0
for f in sorted(os.listdir(D)):
    if not f.endswith('.webp'): continue
    src, dst = f'{D}/{f}', f'{D}/s/{f}'
    if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src): continue
    im = Image.open(src).convert('RGBA'); im.thumbnail((360, 360), Image.LANCZOS); im.save(dst, 'WEBP', quality=80, method=6); n += 1
for f in os.listdir(D + '/s'):
    if not os.path.exists(f'{D}/{f}'): os.remove(f'{D}/s/{f}'); print('removed', f)
print(n, 'written,', len(os.listdir(D + '/s')), 'in all')
