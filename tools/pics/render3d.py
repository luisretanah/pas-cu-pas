# Collection pictures for vehicles whose photo is their own 3D model (no photo of exactly that model with a usable license):
# renders models/<id>.glb to pics/cars/<id>.webp (960 px wide, see-through background). Credits: the model's row in extra.json ("rendered": true).
#   python3 tools/pics/render3d.py <id> [...]     (the test server must run in the repo on port 8771), then tools/pics/thumbs.py
#   python3 tools/pics/render3d.py --side <id> [...]   side views, nose right, 480 px, to pics/side/ (the games' track and plates)
#   python3 tools/pics/render3d.py --rear <id> [...]   seen from behind, 240 px, to pics/rear/ (the kart steering into a lane)
#   (an id written as id:flip is seen from the other side, for a model whose nose points the other way)
import asyncio, base64, io, os, sys
from PIL import Image
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
async def main(ids, side=False):
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b = await p.chromium.launch(args=ARGS)
        for i in ids:
            i, flip = (i.split(':') + [''])[:2]
            pg = await b.new_page(viewport={'width': 1920, 'height': 1080})
            await pg.goto('http://127.0.0.1:8771/tools/pics/render3d.html'); await pg.wait_for_function('window.ok === true', timeout=60000)
            url = await pg.evaluate('([id, v]) => window.render(id, v)', [i, (side if side == 'rear' else 'flip' if flip else 'side') if side else None])
            im = Image.open(io.BytesIO(base64.b64decode(url.split(',', 1)[1]))).convert('RGBA')
            x0, y0, x1, y1 = im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
            pad = int((x1 - x0) * 0.04); im = im.crop((max(0, x0 - pad), max(0, y0 - pad), min(im.width, x1 + pad), min(im.height, y1 + pad)))
            w = 240 if side == 'rear' else 480 if side else 960
            im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
            out = side if side == 'rear' else 'side' if side else 'cars'
            os.makedirs(f'{REPO}/pics/{out}', exist_ok=True)
            im.save(f'{REPO}/pics/{out}/{i}.webp', 'WEBP', quality=84, method=6); print(i, im.size); await pg.close()
        await b.close()
side = 'rear' if '--rear' in sys.argv else '--side' in sys.argv
asyncio.run(main([a for a in sys.argv[1:] if a not in ('--side', '--rear')], side))
