# Downloads each candidate thumbnail, lifts the subject on the Mac, and draws contact sheets to pick from.
import json, os, subprocess, time, urllib.request, urllib.error
from PIL import Image, ImageDraw, ImageFont
os.makedirs('raw', exist_ok=True); os.makedirs('cut', exist_ok=True); os.makedirs('sheets', exist_ok=True)
C = json.load(open('cands.json'))
keys = list(C.keys())
UA = {'User-Agent': 'family-learning-app/1.0 (private, non-commercial)'}
def get(url, dest):
    for k in range(6):
        try:
            data = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()
            open(dest, 'wb').write(data); return True
        except urllib.error.HTTPError as e:
            if e.code != 429: print('HTTP', e.code, url); return False
            time.sleep(15 * (k + 1))
    return False
jobs = []
for n, e in enumerate(keys):
    for k, c in enumerate(C[e]['cands']):
        raw, cut = f'raw/{n:03}_{k}.jpg', f'cut/{n:03}_{k}.png'
        if not os.path.exists(raw):
            if not c.get('thumb') or not get(c['thumb'], raw): continue
            time.sleep(0.8)
        if not os.path.exists(cut): jobs += [raw, cut]
print('downloaded; lifting', len(jobs) // 2)
for i in range(0, len(jobs), 40):
    print(subprocess.run(['./lift'] + jobs[i:i + 40], capture_output=True, text=True).stdout, end='')
# contact sheets: 10 words per sheet, 4 candidates each (cut-out on the app's dark background), raw beneath
font = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf', 18)
CELL = 180
for s in range(0, len(keys), 10):
    sheet = Image.new('RGB', (110 + 4 * CELL, 10 * CELL), (11, 13, 17)); d = ImageDraw.Draw(sheet)
    for r, e in enumerate(keys[s:s + 10]):
        n = s + r; d.text((6, r * CELL + 70), f'{n} {C[e]["w"]}', fill=(255, 255, 255), font=font)
        for k in range(4):
            p = f'cut/{n:03}_{k}.png'
            if not os.path.exists(p): continue
            im = Image.open(p).convert('RGBA'); im.thumbnail((CELL - 16, CELL - 30))
            x, y = 110 + k * CELL + (CELL - im.width) // 2, r * CELL + (CELL - 24 - im.height) // 2
            sheet.paste(im, (x, y), im); d.text((110 + k * CELL + 4, r * CELL + CELL - 22), str(k), fill=(245, 197, 66), font=font)
    sheet.save(f'sheets/sheet_{s // 10}.png')
print('sheets done')
