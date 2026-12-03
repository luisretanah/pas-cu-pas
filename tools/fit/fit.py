# Fit a downloaded 3D model for the app. The raw models live outside the repo (RAW/<id>/model.glb); the fitted copy goes to models/<id>.glb.
#   python3 tools/fit/fit.py inspect <id> [out_dir]     what is in the raw model (meshes, materials, a four-view sheet)
#   python3 tools/fit/fit.py build <id> [out_dir]       write models/<id>.glb from tools/fit/cars.json, with a sheet to check it
# The work happens in a headless browser page (fit.html); this script only hands it the file and writes the result.
import asyncio, base64, hashlib, html, json, os, sys
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.dirname(os.path.dirname(HERE))
RAW = os.path.expanduser('~/Developer/turbo-models')
ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
B = 'http://127.0.0.1:8771/'


# models.js (which cars have a model, read by the app) and models/credits.html (who made each one)
def index(cars, built):
    ids = [k for k in cars if k in built and os.path.exists(os.path.join(REPO, 'models', k + '.glb'))]
    rows = ', '.join("%s: { paint: %d, v: '%s' }" % (k, built[k]['paint'], built[k]['v']) for k in ids)
    open(os.path.join(REPO, 'models.js'), 'w').write('// Cars with a fitted 3D model in models/ (written by tools/fit/fit.py). paint: its panels take a colour; v: the version of the file.\nwindow.M3D = { %s };\n' % rows)
    e = html.escape
    trs = ''.join('<tr><td>%s</td><td><a href="%s">%s</a> by %s<br><small>%s, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></small></td></tr>' % (e(cars[k]['credit']['car']), e(cars[k]['credit']['url']), e(cars[k]['credit']['title']), e(cars[k]['credit']['author']), e(cars[k]['credit'].get('note', 'Sketchfab'))) for k in ids)
    open(os.path.join(REPO, 'models', 'credits.html'), 'w').write('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>3D model credits</title>\n'
        '<style>body{font:15px/1.45 system-ui,sans-serif;background:#0B0D11;color:#E8ECF2;margin:0;padding:20px 16px}h1{font-size:20px}p{color:#9AA4B2;max-width:640px}table{border-collapse:collapse;width:100%%}td{border-top:1px solid #232936;padding:8px 6px;vertical-align:top}a{color:#7FB8FF}small{color:#9AA4B2}</style></head><body>\n'
        '<p><a href="../#/">&larr; Turbo</a></p><h1>3D model credits</h1><p>The 3D cars are models shared by their authors under the Creative Commons Attribution license. Each was changed for this app: made lighter (fewer triangles, smaller pictures), turned, scaled and set on its wheels, and its paint made changeable.</p>\n'
        '<table><tr><td>Ferrari 458 Italia</td><td><a href="https://sketchfab.com/3d-models/ferrari-458-italia-57bf6cc56931426e87494f554df1dab6">Ferrari 458 Italia</a> by vicent091036<br><small>Sketchfab, from the three.js examples, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></small></td></tr>%s</table></body></html>\n' % trs)


async def main(cmd, cid, out):
    os.makedirs(out, exist_ok=True)
    cars = json.load(open(os.path.join(HERE, 'cars.json')))
    cfg = cars.get(cid, {})
    src = cfg.get('src') or os.path.join(RAW, cid, 'model.glb')
    async with async_playwright() as p:
        b = await p.chromium.launch(args=ARGS)
        pg = await b.new_page(viewport={'width': 1400, 'height': 900})
        pg.on('console', lambda m: print('  [page]', m.text[:300]) if m.type in ('error', 'warning') and 'GPU stall' not in m.text else None)
        pg.on('pageerror', lambda e: print('  [pageerror]', str(e)[:400]))
        if not src.startswith('http'):
            async def raw(route): await route.fulfill(path=src, content_type='model/gltf-binary')
            await pg.route('**/_raw/model.glb', raw); url = B + '_raw/model.glb'
        else: url = src
        await pg.goto(B + 'tools/fit/fit.html'); await pg.wait_for_function('window.ok === true', timeout=60000)
        info = await pg.evaluate('u => window.load(u)', url); print('raw:', info)
        if cmd == 'inspect':
            await pg.evaluate('window.shotRaw()'); await pg.locator('#c').screenshot(path=f'{out}/{cid}-raw.png')
            print('MATERIALS'); [print('  %-34s %7d tris  #%s  map %-10s %-28s alpha %s' % (m['name'][:34], m['tris'], m['color'], m['map'], m['maps'], m['alpha'])) for m in await pg.evaluate('window.materials()')]
            rows = await pg.evaluate('window.tree()'); print('MESHES', len(rows))
            for r in sorted(rows, key=lambda r: -r['tris'])[:int(os.environ.get('ROWS', '70'))]: print('  %7d  c %-24s s %-22s %-60s %s' % (r['tris'], r['c'], r['s'], r['path'][-60:], r['mat'][:70]))
        else:
            res = await pg.evaluate('c => window.build(c)', cfg)
            data = base64.b64decode(res.pop('b64')); os.makedirs(os.path.join(REPO, 'models'), exist_ok=True)
            dst = os.path.join(REPO, 'models', cid + '.glb'); open(dst, 'wb').write(data)
            await pg.locator('#c').screenshot(path=f'{out}/{cid}-fit.png'); print('fit:', json.dumps(res)); print('wrote', dst, round(len(data) / 1e6, 2), 'MB')
            if not cid.startswith('_'):
                bp = os.path.join(HERE, 'built.json'); built = json.load(open(bp)) if os.path.exists(bp) else {}
                built[cid] = {'paint': 1 if res['paint'] and not res['paintMap'] else 0, 'v': hashlib.sha1(data).hexdigest()[:6], 'bytes': len(data), 'tris': res['after'], 'dims': res['dims']}
                json.dump(built, open(bp, 'w'), indent=1, sort_keys=True); index(cars, built)
        await b.close()

asyncio.run(main(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else '/tmp'))
