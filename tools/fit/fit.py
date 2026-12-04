# Fit a downloaded 3D model for the app. The raw models live outside the repo (RAW/<id>/model.glb); the fitted copy goes to models/<id>.glb.
#   python3 tools/fit/fit.py inspect <id> [out_dir]     what is in the raw model (meshes, materials, a four-view sheet)
#   python3 tools/fit/fit.py build <id>|all [out_dir]   write models/<id>.glb from tools/fit/cars.json, with a sheet to check it
#   python3 tools/fit/fit.py index                      write models.js and models/credits.html again from cars.json and built.json
# The work happens in a headless browser page (fit.html); this script only hands it the file and writes the result.
# The test server must run in the repo: python3 -m http.server 8771 --bind 127.0.0.1
import asyncio, base64, hashlib, html, json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.dirname(os.path.dirname(HERE))
RAW = os.path.expanduser('~/Developer/turbo-models')
ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
B = 'http://127.0.0.1:8771/'


# models.js (which cars have a model, read by the app) and models/credits.html (who made each one)
def index(cars, built):
    ids = [k for k in cars if k in built and not k.startswith('_') and os.path.exists(os.path.join(REPO, 'models', k + '.glb'))]
    rows = ', '.join("%s: { paint: %d, v: '%s' }" % (k, built[k]['paint'], built[k]['v']) for k in ids)
    open(os.path.join(REPO, 'models.js'), 'w').write('// Cars with a fitted 3D model in models/ (written by tools/fit/fit.py). paint: its panels take a colour; v: the version of the file.\nwindow.M3D = { %s };\n' % rows)
    e = html.escape
    trs = ''.join('<tr><td>%s</td><td><a href="%s">%s</a> by %s<br><small>%s, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></small></td></tr>' % (e(cars[k]['credit']['car']), e(cars[k]['credit']['url']), e(cars[k]['credit']['title']), e(cars[k]['credit']['author']), e(cars[k]['credit'].get('note', 'Sketchfab'))) for k in ids)
    open(os.path.join(REPO, 'models', 'credits.html'), 'w').write('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>3D model credits</title>\n'
        '<style>body{font:15px/1.45 system-ui,sans-serif;background:#0B0D11;color:#E8ECF2;margin:0;padding:20px 16px}h1{font-size:20px}p{color:#9AA4B2;max-width:640px}table{border-collapse:collapse;width:100%%}td{border-top:1px solid #232936;padding:8px 6px;vertical-align:top}a{color:#7FB8FF}small{color:#9AA4B2}</style></head><body>\n'
        '<p><a href="../#/">&larr; Turbo</a></p><h1>3D model credits</h1><p>The 3D cars below the Ferrari are models shared by their authors on Sketchfab under the Creative Commons Attribution license. Each was changed for this app: made lighter (fewer triangles, smaller pictures), turned, scaled and set on its wheels, and where its paint is one plain colour, that colour made changeable.</p>\n'
        '<table><tr><td>Ferrari 458 Italia</td><td>Ferrari 458 Italia by vicent091036<br><small>from the <a href="https://threejs.org/examples/#webgl_materials_car">three.js examples</a>, credited as three.js credits it. three.js names no license for it and its Sketchfab page is no longer online.</small></td></tr>%s</table></body></html>\n' % trs)


def serve(path):  # the raw file is handed to the page from outside the repo
    async def h(route): await route.fulfill(path=path, content_type='model/gltf-binary')
    return h


async def main(cmd, ids, out):
    from playwright.async_api import async_playwright
    os.makedirs(out, exist_ok=True)
    cars = json.load(open(os.path.join(HERE, 'cars.json')))
    bp = os.path.join(HERE, 'built.json'); built = json.load(open(bp)) if os.path.exists(bp) else {}
    if ids == ['all']: ids = [k for k in cars if not k.startswith('_')]
    async with async_playwright() as p:
        b = await p.chromium.launch(args=ARGS)
        for cid in ids:
            cfg = cars.get(cid, {})
            src = cfg.get('src') or os.path.join(RAW, cid, 'model.glb')
            pg = await b.new_page(viewport={'width': 1400, 'height': 900})
            pg.on('console', lambda m: print('  [page]', m.text[:300]) if m.type in ('error', 'warning') and 'GPU stall' not in m.text else None)
            pg.on('pageerror', lambda e: print('  [pageerror]', str(e)[:600]))
            if not src.startswith('http'):
                await pg.route('**/_raw/model.glb', serve(src)); url = B + '_raw/model.glb'
            else: url = src
            await pg.goto(B + 'tools/fit/fit.html'); await pg.wait_for_function('window.ok === true', timeout=60000)
            info = await pg.evaluate('u => window.load(u)', url); print(cid, 'raw:', info)
            if cmd == 'inspect':
                await pg.evaluate('window.shotRaw()'); await pg.locator('#c').screenshot(path=f'{out}/{cid}-raw.png')
                print('MATERIALS'); [print('  %-34s %7d tris  #%s  map %-10s %-28s alpha %s%s' % (m['name'][:34], m['tris'], m['color'], m['map'], m['maps'], m['alpha'], ' GLASS' if m.get('glass') else '')) for m in await pg.evaluate('window.materials()')]
                rows = await pg.evaluate('window.tree()'); print('MESHES', len(rows))
                for r in sorted(rows, key=lambda r: -r['tris'])[:int(os.environ.get('ROWS', '70'))]: print('  %7d  c %-24s s %-22s %-60s %s' % (r['tris'], r['c'], r['s'], r['path'][-60:], r['mat'][:70]))
            else:
                res = await pg.evaluate('c => window.build(c)', cfg)
                data = base64.b64decode(res.pop('b64')); os.makedirs(os.path.join(REPO, 'models'), exist_ok=True)
                dst = os.path.join(REPO, 'models', cid + '.glb'); open(dst, 'wb').write(data)
                await pg.locator('#c').screenshot(path=f'{out}/{cid}-fit.png')
                mats = res.pop('mats'); pics = res.pop('pics'); wheels = res.pop('wheels')
                print('  fit:', json.dumps(res))
                for w, v in wheels.items(): print('  wheel', w, v)
                print('  pictures:', ', '.join(pics) or 'none'); print('  materials:', ' | '.join(mats))
                print('  wrote', dst, round(len(data) / 1e6, 2), 'MB (unpacked %.2f MB)' % (res['plain'] / 1e6))
                if not cid.startswith('_'):
                    built[cid] = {'paint': 1 if res['paint'] and not res['paintMap'] else 0, 'v': hashlib.sha1(data).hexdigest()[:6], 'bytes': len(data), 'tris': res['after'], 'dims': res['dims']}
                    json.dump(built, open(bp, 'w'), indent=1, sort_keys=True); index(cars, built)
            await pg.close()
        await b.close()

if sys.argv[1] == 'index':
    index(json.load(open(os.path.join(HERE, 'cars.json'))), json.load(open(os.path.join(HERE, 'built.json'))))
else:
    out = sys.argv[-1] if len(sys.argv) > 3 and os.sep in sys.argv[-1] else '/tmp'
    asyncio.run(main(sys.argv[1], [a for a in sys.argv[2:] if a != out], out))
