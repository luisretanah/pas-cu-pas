import json, re, os, unicodedata, html
from PIL import Image, ImageDraw
L = json.load(open('lead.json')); keys = list(L.keys())
OUT = '/Users/luis/Developer/pas-cu-pas/pics'; os.makedirs(OUT, exist_ok=True)
SCENE = {'nor', 'nori', 'mare', 'ploaie', 'ochi', 'copac', 'pat', 'drum', 'soare'}
CROP = {'soare': (0, 0, 1, 0.74)}
S = 256
def slug(w): return re.sub(r'[^a-z]', '', unicodedata.normalize('NFKD', w).encode('ascii', 'ignore').decode().lower())
pics, credits = {}, []
for n, e in enumerate(keys):
    v = L[e]; w = v['w']
    if 'GFDL' in v.get('lic', ''): print('SKIP GFDL', w); continue
    raw, cut = f'raw/{n:03}_0.jpg', f'cut/{n:03}_0.png'
    if w in SCENE:
        im = Image.open(raw).convert('RGB')
        if w in CROP: a, b, c, d = CROP[w]; im = im.crop((int(a * im.width), int(b * im.height), int(c * im.width), int(d * im.height)))
        m = min(im.size); im = im.crop(((im.width - m) // 2, (im.height - m) // 2, (im.width + m) // 2, (im.height + m) // 2)).resize((S, S), Image.LANCZOS).convert('RGBA')
        mask = Image.new('L', (S, S), 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, S - 1, S - 1), 34, fill=255); im.putalpha(mask)
    else:
        if not os.path.exists(cut): print('NO CUT', w); continue
        im = Image.open(cut).convert('RGBA'); im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 24 else 0).getbbox())
        im.thumbnail((S, S), Image.LANCZOS)
    f = slug(w); im.save(f'{OUT}/{f}.webp', 'WEBP', quality=80, method=6)
    pics[e.replace('️', '')] = f
    artist = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', v.get('artist') or ''))).strip() or 'unknown'
    credits.append((w, v['en'], artist, v['lic'], v['page']))
js = '// Real photos for the word pictures, cut out or cropped from Wikimedia Commons (credits: pics/credits.html).\n// emoji -> file in pics/ (made by the picture pipeline; see PLAN.md).\nconst PICS = ' + json.dumps(pics, ensure_ascii=False, separators=(', ', ': ')) + ';\n'
open('/Users/luis/Developer/pas-cu-pas/pics.js', 'w').write(js)
rows = '\n'.join(f'<tr><td><img src="{slug(w)}.webp" alt=""></td><td>{html.escape(w)}<br><small>{html.escape(en)}</small></td><td>{html.escape(a)}</td><td>{html.escape(l)}</td><td><small>{html.escape(p)}</small></td></tr>' for w, en, a, l, p in credits)
open(f'{OUT}/credits.html', 'w').write(f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Photo credits</title>
<style>body{{font:15px/1.45 system-ui,sans-serif;background:#0B0D11;color:#E8ECF2;margin:0;padding:20px 16px}}h1{{font-size:20px}}p{{color:#9AA4B2;max-width:640px}}table{{border-collapse:collapse;width:100%}}td small{{word-break:break-all}}td{{border-top:1px solid #232936;padding:8px 6px;vertical-align:middle}}img{{width:48px;height:48px;object-fit:contain}}a{{color:#7FB8FF}}small{{color:#9AA4B2}}</style></head><body>
<p><a href="../#/">&larr; Turbo</a></p><h1>Photo credits</h1><p>The pictures are photographs from Wikimedia Commons, cut out from their background or cropped and resized for this app. Each adapted picture keeps the license of its original, listed here with its author and a link to the original.</p>
<table>{rows}</table></body></html>''')
tot = sum(os.path.getsize(f'{OUT}/{x}') for x in os.listdir(OUT))
print(len(pics), 'pictures,', round(tot / 1024), 'KB')
