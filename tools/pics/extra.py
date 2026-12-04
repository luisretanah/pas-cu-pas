# Collector cars, car parts and single replacement word pictures: rebuilds pics/cars/<id>.webp, pics/parts/<id>.webp
# (and pics/<id>.webp for set "words") from the photos listed in extra.json, which is also the credits list.
# Each entry: set, id, label, title (Commons file), author, license, page, mirrored, src (download URL),
# optional crop [x0, y0, x1, y1] (fractions of the photo, applied before lifting), keep "all" (keep every lifted piece),
# rotate (degrees, counter-clockwise, for long thin parts) and trim [x0, y0, x1, y1] (fractions of the cut-out, e.g. to drop a display stand).
# ellipse [x0, y0, x1, y1] or poly [[x, y], ...] (fractions of the photo) clip the cut-out to that shape, for round parts and for parts
# that sit in a car; with lift false the shape alone is the cut-out (no subject lifting). holes [[[x, y], ...], ...] are outlines cut out of it
# (window openings that show the hall behind a bodyshell).
# Run in a scratch folder, never in the repo, with the compiled lift beside this script or in the scratch folder:
#   python3 -I extra.py [id ...]         download, cut out, write the WebP files
#   python3 -I extra.py --sheet out.png  contact sheet of every picture on the app's dark background
#   python3 -I extra.py --credits        put every listed photo into pics/credits.html (final.py writes the same rows when it rebuilds the page)
import sys, os, site; site.addsitedir(site.getusersitepackages())
import json, re, subprocess, time, html, urllib.request, urllib.error
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.environ.get('PAS_CU_PAS', '/Users/luis/Developer/pas-cu-pas')
LIST = REPO + '/tools/pics/extra.json'
OUT = {'cars': ('pics/cars', (960, 4000), 84), 'parts': ('pics/parts', (560, 560), 84), 'words': ('pics', (256, 256), 80)}
UA = {'User-Agent': 'family-learning-app/1.0'}
def get(url, dest):
    for k in range(5):
        try:
            data = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120).read(); open(dest, 'wb').write(data); return True
        except urllib.error.HTTPError as e:
            if e.code != 429: print('HTTP', e.code, url); return False
            wait = int(e.headers.get('Retry-After') or 20)
            if wait > 90: print('THROTTLED', wait, 's', url, flush=True); return False
            time.sleep(wait + 5)
        except Exception as e: print('ERR', e); time.sleep(5)
    return False
def main_object(im):
    # keep the largest connected piece of the mask (and pieces at least a quarter of its size); drops stray people, cars, signs
    a = np.array(im.getchannel('A')); h, w = a.shape; f = max(1, max(h, w) // 320)
    m = a[::f, ::f] > 40; lab = np.zeros(m.shape, np.int32); sizes = [0]; n = 0
    for y, x in zip(*np.nonzero(m)):
        if lab[y, x]: continue
        n += 1; lab[y, x] = n; st = [(y, x)]; c = 0
        while st:
            cy, cx = st.pop(); c += 1
            for ny, nx in ((cy + 1, cx), (cy - 1, cx), (cy, cx + 1), (cy, cx - 1)):
                if 0 <= ny < m.shape[0] and 0 <= nx < m.shape[1] and m[ny, nx] and not lab[ny, nx]: lab[ny, nx] = n; st.append((ny, nx))
        sizes.append(c)
    if n <= 1: return im
    big = max(sizes); keep = np.isin(lab, [i for i, s in enumerate(sizes) if i and s >= big * 0.25])
    keep = np.kron(keep, np.ones((f, f), bool))[:h, :w]; k2 = np.zeros(a.shape, bool); k2[:keep.shape[0], :keep.shape[1]] = keep
    out = im.copy(); out.putalpha(Image.fromarray(np.where(k2, a, 0).astype(np.uint8))); return out
def offset(pre, lifted):
    # the lifted picture comes back cropped to the subject; find where it sits in the photo by matching a handful of opaque pixels
    P = np.array(pre.convert('RGB')).astype(np.int32); L = np.array(lifted); H, W = P.shape[:2]; h, w = L.shape[:2]
    if (h, w) == (H, W): return 0, 0
    ys, xs = np.nonzero(L[..., 3] == 255); pick = np.linspace(0, len(ys) - 1, 60).astype(int); score = np.zeros((H - h + 1, W - w + 1))
    for y, x in zip(ys[pick], xs[pick]): score += np.abs(P[y:y + H - h + 1, x:x + W - w + 1] - L[y, x, :3].astype(np.int32)).sum(axis=2)
    oy, ox = np.unravel_index(score.argmin(), score.shape); return int(ox), int(oy)
def path(e): return f'{REPO}/{OUT[e["set"]][0]}/{e["id"]}.webp'
def build(e):
    key = f'{e["set"]}_{e["id"]}'; raw, pre, lifted = f'raw/{key}.jpg', f'cut/{key}_pre.png', f'cut/{key}.png'
    os.makedirs('raw', exist_ok=True); os.makedirs('cut', exist_ok=True)
    stamp = json.dumps([e['src'], e.get('crop'), e.get('lift', True)])
    if not os.path.exists(raw) or not os.path.exists(raw + '.txt') or open(raw + '.txt').read() != e['src']:
        if not get(e['src'], raw): return print('NO DOWNLOAD', key)
        open(raw + '.txt', 'w').write(e['src']); time.sleep(1)
    if not os.path.exists(lifted) or not os.path.exists(pre + '.txt') or open(pre + '.txt').read() != stamp:
        im = Image.open(raw).convert('RGB')
        if e.get('crop'): a, b, c, d = e['crop']; im = im.crop((int(a * im.width), int(b * im.height), int(c * im.width), int(d * im.height)))
        im.thumbnail((2200, 2200), Image.LANCZOS); im.save(pre)
        if e.get('lift', True):
            lift = HERE + '/lift' if os.path.exists(HERE + '/lift') else './lift'
            r = subprocess.run([lift, pre, lifted], capture_output=True, text=True).stdout
            if ' OK ' not in r: return print('LIFT FAILED', key, r.strip())
        else: im.convert('RGBA').save(lifted)
        open(pre + '.txt', 'w').write(stamp)
    im = Image.open(lifted).convert('RGBA')
    if e.get('ellipse') or e.get('poly'):
        p = Image.open(pre); ox, oy = offset(p, im); a, b, c, d = e.get('crop') or (0, 0, 1, 1); k = 3
        fx = lambda x: ((x - a) / (c - a) * p.width - ox) * k; fy = lambda y: ((y - b) / (d - b) * p.height - oy) * k
        m = Image.new('L', (im.width * k, im.height * k), 0); dr = ImageDraw.Draw(m)
        if e.get('ellipse'): x0, y0, x1, y1 = e['ellipse']; dr.ellipse((fx(x0), fy(y0), fx(x1), fy(y1)), fill=255)
        else: dr.polygon([(fx(x), fy(y)) for x, y in e['poly']], fill=255)
        im.putalpha(Image.fromarray(np.minimum(np.array(im.getchannel('A')), np.array(m.resize(im.size, Image.LANCZOS)))))
    if e.get('holes'):
        p = Image.open(pre); ox, oy = offset(p, im); a, b, c, d = e.get('crop') or (0, 0, 1, 1); k = 3
        m = Image.new('L', (im.width * k, im.height * k), 255); dr = ImageDraw.Draw(m)
        for hole in e['holes']: dr.polygon([(((x - a) / (c - a) * p.width - ox) * k, ((y - b) / (d - b) * p.height - oy) * k) for x, y in hole], fill=0)
        im.putalpha(Image.fromarray(np.minimum(np.array(im.getchannel('A')), np.array(m.resize(im.size, Image.LANCZOS)))))
    if e.get('keep') != 'all': im = main_object(im)
    im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 24 else 0).getbbox())
    if e.get('trim'):
        a, b, c, d = e['trim']; im = im.crop((int(a * im.width), int(b * im.height), int(c * im.width), int(d * im.height)))
        im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 24 else 0).getbbox())
    if e.get('rotate'):
        im = im.rotate(e['rotate'], Image.BICUBIC, expand=True); im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 24 else 0).getbbox())
    if e.get('mirrored'): im = ImageOps.mirror(im)
    folder, box, q = OUT[e['set']]; os.makedirs(f'{REPO}/{folder}', exist_ok=True)
    im.thumbnail(box, Image.LANCZOS); im.save(path(e), 'WEBP', quality=q, method=6)
    print('wrote', path(e).replace(REPO + '/', ''), im.size, os.path.getsize(path(e)) // 1024, 'KB')
def sheet(dest):
    E = [e for e in json.load(open(LIST)) if os.path.exists(path(e))]; cols = 6; CW, CH = 330, 250
    font = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf', 15)
    s = Image.new('RGB', (cols * CW, ((len(E) + cols - 1) // cols) * CH), (11, 13, 17)); d = ImageDraw.Draw(s)
    for k, e in enumerate(E):
        x, y = (k % cols) * CW, (k // cols) * CH; im = Image.open(path(e)).convert('RGBA'); im.thumbnail((CW - 20, CH - 40), Image.LANCZOS)
        if e['set'] == 'parts': d.rounded_rectangle((x + 6, y + 6, x + CW - 6, y + CH - 28), 12, fill=(226, 229, 234))
        s.paste(im, (x + (CW - im.width) // 2, y + (CH - 26 - im.height) // 2), im); d.text((x + 8, y + CH - 22), f'{e["id"]}  ({e["label"]})'[:40], fill=(245, 197, 66), font=font)
    s.save(dest); print('sheet', dest, len(E))
def credits():
    f = REPO + '/pics/credits.html'; s = open(f).read(); n = 0
    for e in json.load(open(LIST)):
        src = ('' if e['set'] == 'words' else e['set'] + '/') + e['id'] + '.webp'
        m = re.search(r'<tr><td><img src="%s" alt=""></td><td>(.*?)</td><td>.*?</tr>' % re.escape(src), s)
        name = m.group(1) if m and e['set'] == 'words' else html.escape(e['label']) + ('<br><small>mirrored</small>' if e.get('mirrored') else '')
        row = f'<tr><td><img src="{src}" alt=""></td><td>{name}</td><td>{html.escape(e["author"])}</td><td>{html.escape(e["license"])}</td><td><small>{html.escape(e["page"])}</small></td></tr>'
        s = s.replace(m.group(0), row) if m else s.replace('</table>', '\n' + row + '</table>'); n += 1
    open(f, 'w').write(s); print('credits', n, 'rows')
if __name__ == '__main__':
    if sys.argv[1:2] == ['--sheet']: sheet(sys.argv[2])
    elif sys.argv[1:2] == ['--credits']: credits()
    else:
        for e in json.load(open(LIST)):
            if e.get('rendered'): continue   # its picture comes from its 3D model (render3d.py)
            if not sys.argv[1:] or e['id'] in sys.argv[1:]: build(e)
